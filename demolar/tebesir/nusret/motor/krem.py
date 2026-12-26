"""Kremden kuma açık tonlu tahta ve renkli tahta kalemi. Mürekkep saydamdır (kalem.py); yazı, ok ve toplar
altındaki çizgileri açar, boyama da kontürün üstüne taşmaz: açık zeminde renkler birbirine karışıp kirlenmez."""
import numpy as np
from motor import _uzaklik
from kalem import BeyazTahta, _surk, cevir as _cevir
from temiz import _bosluk, ACAN, USTTE

TONLAR = {k: np.array(v, np.float32) / 255 for k, v in dict(kirik=(246, 243, 236), krem=(241, 231, 209), kum=(226, 211, 184), gri=(214, 212, 206)).items()}


class KremTahta(BeyazTahta):
    SILGI = 0.0

    def __init__(self, W, H, seed=3, ton='krem'):
        self.S = np.zeros((H, W), np.float32); self.K = np.zeros((H, W), np.float32); super().__init__(W, H, seed); self.Z0 = self.Z / .955; self.tonla(ton)

    def tonla(self, ton): self.zemin = TONLAR[ton]; self.Z = np.clip((1 + (self.Z0 - 1) * .8) * TONLAR[ton], 0, 1).astype(np.float32); self.yansit(0, 0, self.W, self.H)
    def eski_ders(self, hamleler, guc=.022): super().eski_ders(hamleler, guc); self.S[:] = 0; self.K[:] = 0

    def sur(self, h, oran=1.0):
        if h.ad == 'sil':  # öndeki çizimin yeri açılır: altındaki mürekkep kalkar
            import cv2; x0, y0, x1, y1 = max(0, int(h.x.min()) - 2), max(0, int(h.y.min()) - 2), min(self.W, int(h.x.max()) + 3), min(self.H, int(h.y.max()) + 3); m = np.zeros((y1 - y0, x1 - x0), np.uint8)
            cv2.fillPoly(m, [np.int32(np.round(np.c_[h.x - x0, h.y - y0] * 16))], 255, cv2.LINE_AA, 4); m = 1 - m.astype(np.float32) / 255; self.Y[y0:y1, x0:x1] *= m[..., None]; self.S[y0:y1, x0:x1] *= m; self.K[y0:y1, x0:x1] *= m > .5; return x0, y0, x1, y1
        dolgu = h.ad_dolgu; acan = h.ad in ACAN or h.ad == 'dalga'; b = 1.0 if not acan else 9.0 if h.ad in USTTE else 3.0 if h.ad != 'top' or h.renk.sum() < .6 else .5; R = h.w0.max() * .6 + b + 4
        x0, y0, x1, y1 = max(0, int(h.x.min() - R)), max(0, int(h.y.min() - R)), min(self.W, int(h.x.max() + R) + 1), min(self.H, int(h.y.max() + R) + 1)
        if x1 <= x0 or y1 <= y0: return None
        p = np.s_[y0:y1, x0:x1]; kat = (self.Y, self.S, self.K)
        if self._kopya and self._kopya[0] is h:
            for a, q in zip(kat, self._kopya[1]): a[p] = q
        elif oran < 1: self._kopya = (h, [a[p].copy() for a in kat])
        n1 = max(1, int(round(oran * (len(h.x) - 1)))); D = np.empty((y1 - y0, x1 - x0), np.float32); S = np.zeros_like(D); U = np.zeros_like(D); _uzaklik(h.x, h.y, h.s, x0, y0, *D.shape, R, D, S, U, 0, n1, 1.25)
        if dolgu: once = self.Y[p].copy()
        elif acan:
            sil = np.ones_like(D); s, k = self.S[p].copy(), self.K[p].copy(); _bosluk(sil, s, k, D, S, 0, 0, h.w0, h.top, b, True, h.kume); self.Y[p] *= sil[..., None]; self.S[p], self.K[p] = s, k
        else: sil = np.ones_like(D); s, k = self.S[p].copy(), self.K[p].copy(); _bosluk(sil, s, k, D, S, 0, 0, h.w0, h.top, b, False, h.kume); self.S[p], self.K[p] = s, k
        _surk(self.Y, D, S, U, x0, y0, h.w0, h.p, h.top, -np.log(np.clip(h.renk / self.zemin, .03, .995)), h.seed, h.kati)
        if dolgu: s = self.S[p][..., None]; self.Y[p] = once * s + self.Y[p] * (1 - s)
        if oran >= 1: self._kopya = None
        return x0, y0, x1, y1


def cevir(h, bolum='', kume=1):
    dolgu = h.kati < .9; kucuk = h.ad in ('ok',)
    if bolum == 'halka': h.ad = 'halka'
    if bolum in ('deniz', 'dolan') and not dolgu and h.w > 30: h.ad = 'dalga'  # su çizgisi turuncuyla karışıp yeşile dönmesin
    h = _cevir(h, bolum); h.ad_dolgu, h.kume = dolgu, float(kume)
    if kucuk: h.w0 = h.w0 * 1.2; h.w = float(h.w0.max())  # oklar yazıyla aynı ağırlıkta
    return h
