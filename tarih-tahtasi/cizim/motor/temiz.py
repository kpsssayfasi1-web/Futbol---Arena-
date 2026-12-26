"""Temiz tebeşir: tahta kaleminin okunurluğu, tebeşirin dokusu.
Kontürün çevresinde ince siyah bir boşluk kalır (ıslak fırçayla temizlenmiş gibi); boyama toz değil,
ışığa göre kalınlaşan düzgün taramadır; tahta daha sakin, renkler daha canlıdır."""
import numpy as np, numba as nb
from motor import RENK, Tahta, _uzaklik, _sur

CANLI = {k: np.array(v, np.float32) / 255 for k, v in dict(beyaz=(250, 247, 238), sari=(255, 209, 66), mavi=(96, 190, 255), kirmizi=(255, 88, 74), turuncu=(255, 154, 66), kahve=(190, 116, 62), yesil=(126, 220, 134), pembe=(255, 150, 170),
    bez=(196, 201, 206), derin=(58, 136, 206), ahsap=(214, 136, 70)).items()}
KUCUK = {'top', 'lumboz', 'sus', 'tas', 'halat'}; USTTE = {'ok', 'halka', 'yazi'}; ACAN = USTTE | {'lumboz', 'top'}  # altındaki çizgiyi açanlar


@nb.njit(cache=True, fastmath=True, parallel=True)
def _bosluk(A, S, K, D, SS, x0, y0, w0, top, b, ustte, kume):
    """Çizginin yerini ve çevresini boyamadan temizler;
    ustte ise altındaki başka çizgileri de açar. Aynı kümenin (kelime, ok) çizgileri birbirini kesmez."""
    H, W = D.shape; n = len(w0)
    for y in nb.prange(H):
        for x in range(W):
            d = D[y, x]
            if d > 1e8: continue
            k = SS[y, x] / top * (n - 1); i = min(int(k), n - 2); w = (w0[i] * (1 - k + i) + w0[i + 1] * (k - i)) * .5; e = (w + b - d) / (b * .45 + 1)
            if e <= 0: continue
            e = min(e, 1.0); gy, gx = y + y0, x + x0; A[gy, gx] *= 1 - e * (1.0 if (ustte and K[gy, gx] != kume) or K[gy, gx] == 0 else 0.0); S[gy, gx] = max(S[gy, gx], e)
            if d < w: K[gy, gx] = kume


class TemizTahta(Tahta):
    KUT = 1.7  # çizgi ucunun kütlüğü

    def _iz(self, h, D, S, U, x0, y0): _sur(self.A, self.C, self.T, D, S, U, x0, y0, h.w0, h.w0, h.p, h.top, h.renk, h.seed, h.kati, h.cizgili, h.net)

    def __init__(self, W, H, seed=3, sakin=.50):
        super().__init__(W, H, seed); o = self.Z.mean((0, 1)); self.Z = (o * .80 + (self.Z - o) * sakin).astype(np.float32)
        self.S = np.zeros((H, W), np.float32); self.K = np.zeros((H, W), np.float32); self.yansit(0, 0, W, H)

    def eski_ders(self, hamleler, guc=.06): super().eski_ders(hamleler, guc); self.S[:] = 0; self.K[:] = 0

    def sur(self, h, oran=1.0):
        dolgu = h.kati < .9; b = 0 if dolgu else float(np.clip(h.w * .26, 5, 15)); R = max(h.w0.max() * 1.0 + 2, h.w0.max() * .5 + b + 2)
        x0, y0, x1, y1 = max(0, int(h.x.min() - R - 1)), max(0, int(h.y.min() - R - 1)), min(self.W, int(h.x.max() + R) + 2), min(self.H, int(h.y.max() + R) + 2)
        if x1 <= x0 or y1 <= y0: return None
        p = np.s_[y0:y1, x0:x1]; kat = (self.A, self.C, self.S, self.K)
        if self._kopya and self._kopya[0] is h:
            for a, q in zip(kat, self._kopya[1]): a[p] = q
        elif oran < 1: self._kopya = (h, [a[p].copy() for a in kat])
        n1 = max(1, int(round(oran * (len(h.x) - 1)))); D = np.empty((y1 - y0, x1 - x0), np.float32); S = np.zeros_like(D); U = np.zeros_like(D); _uzaklik(h.x, h.y, h.s, x0, y0, *D.shape, R, D, S, U, 0, n1, self.KUT)
        if dolgu: a0, c0 = self.A[p].copy(), self.C[p].copy()
        else: _bosluk(self.A, self.S, self.K, D, S, x0, y0, h.w0, h.top, b, h.ad in ACAN, h.kume)
        self._iz(h, D, S, U, x0, y0)
        if dolgu: s = self.S[p]; self.A[p] = a0 * s + self.A[p] * (1 - s); self.C[p] = c0 * s[..., None] + self.C[p] * (1 - s[..., None])  # boyama çizgiye taşmaz
        if oran >= 1: self._kopya = None
        return x0, y0, x1, y1


def cevir(h, bolum='', kume=1, palet=CANLI):
    h.kume = float(kume)
    ad = next((k for k, v in RENK.items() if np.allclose(v, h.renk)), 'beyaz'); p = h.p
    if bolum == 'halka': h.ad = 'halka'
    if h.kati < .9:  # boyama -> tarama: ışık, basınç yerine kalınlık olur
        if ad == 'beyaz': k = np.where(p < .10, 0, .10 + .70 * p); yeni = 'bez'
        elif ad == 'mavi': k = np.where(p < .06, 0, .18 + .62 * p); yeni = 'derin'
        else: k = np.where(p < .03, 0, .34 + .62 * p); yeni = 'ahsap' if ad == 'turuncu' else 'kahve'
        h.w0 = np.maximum(h.w0 * k, .8); h.p = np.where(k > 0, .92, 0); h.kati = .86; h.net = .75; h.cizgili = .16
    else:
        yeni = ad; h.w0 = h.w0 * (1 if h.ad in USTTE else 1.15 if h.w < 16 else .70 if h.ad in KUCUK else .86)
        h.p = np.clip(p * 1.04, .86, 1.08); h.net = 1.0 if h.ad in USTTE else .85; h.cizgili = min(h.cizgili, .12)
        if h.ad.startswith('yelken') and h.w < 16: yeni = 'bez'
    h.renk = palet[yeni]; h.w = float(max(h.w0.max(), 1)); return h
