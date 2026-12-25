"""Net tebeşir: çizginin biçimi, kalınlığı ve kenarı tahta kalemiyle aynı keskinlikte; tebeşir olduğu yalnız
çizginin içindeki ince taneden ve kuru şeritlerden anlaşılır."""
import numpy as np, numba as nb
from motor import _g1, _g2
from temiz import TemizTahta, CANLI
from parlak import cevir as _cevir


@nb.njit(cache=True, fastmath=True, parallel=True)
def _tebesir(A, C, T, D, SS, UU, x0, y0, w0, bas, top, renk, seed, dolgu, tane):
    H, W = D.shape; n = len(bas)
    for y in nb.prange(H):
        for x in range(W):
            d = D[y, x]
            if d > 1e8: continue
            s = SS[y, x]; k = s / top * (n - 1); i = min(int(k), n - 2); f = k - i; p = bas[i] * (1 - f) + bas[i + 1] * f; w = (w0[i] * (1 - f) + w0[i + 1] * f) * .5
            if w < 1.2 or p < .05: continue
            gy, gx = y + y0, x + x0; t = T[gy, gx]; u = UU[y, x]; w *= 1 + .020 * _g1(s / (w * 2.2 + 8), seed + (1 if u > 0 else 2)); a = (w - d + (t - .5) * 1.1 * tane) / 2.4 + .5  # kenar kalemdeki gibi keskin, ancak bir tane boyu pürüzlü
            if a <= 0: continue
            lif = _g2(s / 260, u / 3.4, seed + 31); kuru = _g1(s / (w * 4 + 50), seed + 7)
            esik = tane * (.050 + .045 * lif + .025 * kuru + (.03 if dolgu else 0.0)); g = (t - esik) / .11 + .5; g = 0.0 if g < 0 else (1.0 if g > 1 else g)
            a = min(a, 1.0) * (1 - .55 * (1 - g)) * (.97 + .02 * lif); ao = A[gy, gx]; an = ao + (1 - ao) * a
            for c in range(3): C[gy, gx, c] = (C[gy, gx, c] * ao * (1 - a) + renk[c] * a) / an
            A[gy, gx] = an


class NetTahta(TemizTahta):
    KUT = 1.2; TANE = 1.0

    def __init__(self, W, H, seed=3): 
        super().__init__(W, H, seed); self.I = np.minimum(.62 + .40 * self.I, 1.04)  # renkler tahtanın her yerinde canlı
        self.Z[:] = np.array([.070, .077, .078], np.float32) + (.010 * (self.T - .5))[..., None]; self.yansit(0, 0, W, H)  # yepyeni tahta: silgi izi, toz bulutu ve eski yazı yok

    def yansit(self, x0, y0, x1, y1):
        p = np.s_[y0:y1, x0:x1]; a = self.A[p][..., None]; ton = (.93 + .09 * self.T[p])[..., None]; self.kare[p] = np.clip((self.Z[p] * (1 - a) + self.C[p] * a * ton) * self.I[p][..., None] * 255, 0, 255)[..., ::-1]

    def _iz(self, h, D, S, U, x0, y0): _tebesir(self.A, self.C, self.T, D, S, U, x0, y0, h.w0, h.p, h.top, h.renk, h.seed, h.kati < .9, self.TANE)


def cevir(h, bolum='', kume=1): return _cevir(h, bolum, kume, CANLI)
