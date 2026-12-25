"""Siyah cam tahta ve parlak, opak tahta kalemi: tane ve toz yok. Mürekkep pürüzsüzdür, keçe ucun lifleri
hafif şerit bırakır, kenarda ve üst üste geçişlerde yoğunlaşır."""
import cv2, numpy as np, numba as nb
from motor import _g1, _g2, gurultu
from temiz import TemizTahta, USTTE, cevir as _cevir

PARLAK = {k: np.array(v, np.float32) / 255 for k, v in dict(beyaz=(255, 255, 252), sari=(255, 216, 38), mavi=(66, 184, 255), kirmizi=(255, 66, 72), turuncu=(255, 146, 38), kahve=(178, 98, 44), yesil=(74, 226, 120), pembe=(255, 120, 170),
    bez=(168, 180, 198), derin=(24, 104, 212), ahsap=(214, 124, 48)).items()}


@nb.njit(cache=True, fastmath=True, parallel=True)
def _murekkep(A, C, D, SS, UU, x0, y0, w0, bas, top, renk, seed, dolgu):
    H, W = D.shape; n = len(bas)
    for y in nb.prange(H):
        for x in range(W):
            d = D[y, x]
            if d > 1e8: continue
            s = SS[y, x]; k = s / top * (n - 1); i = min(int(k), n - 2); f = k - i; p = bas[i] * (1 - f) + bas[i + 1] * f; w = (w0[i] * (1 - f) + w0[i + 1] * f) * .5
            if w < 1.2 or p < .05: continue
            u = UU[y, x]; w *= 1 + .020 * _g1(s / (w * 2.2 + 8), seed + (1 if u > 0 else 2)); a = (w - d) / 2.4 + .5
            if a <= 0: continue
            q = d / w; lif = _g2(s / 280, u / 3.2, seed + 31); m = .935 + .045 * lif + .020 * _g2(s / 70, u / 1.8, seed + 63) + .02 * _g1(s / (w * 5 + 60), seed + 7)
            if q > .72: m += .05 * min(1.0, (q - .72) / .2)
            m += .05 * np.exp(-min(s, top - s) / (w * .7 + 1))
            if dolgu: m -= .05
            a = min(a, 1.0) * min(max(m, 0.0), 1.0); gy, gx = y + y0, x + x0; ao = A[gy, gx]; an = ao + (1 - ao) * a
            for c in range(3): C[gy, gx, c] = (C[gy, gx, c] * ao * (1 - a) + renk[c] * a) / an
            A[gy, gx] = an


class SiyahCam(TemizTahta):
    KUT = 1.2; TABAN, KARARTI, TON = .094, .040, (.90, 1.0, 1.14)

    def __init__(self, W, H, seed=3):
        r = np.random.default_rng(seed); self.W, self.H = W, H; k = 4; h, w = H // k, W // k; self.A, self.S, self.K = (np.zeros((H, W), np.float32) for _ in range(3)); self.C = np.zeros((H, W, 3), np.float32)
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); X = xx / w + (yy / h) * .62; z = self.TABAN - self.KARARTI * np.hypot((xx / w - .42) * .9, yy / h - .36) ** 1.3
        z += .024 * np.exp(-((X - .52) / .13) ** 2) + .015 * np.exp(-((X - .80) / .05) ** 2); bez = np.zeros((h, w), np.float32)  # camdaki yumuşak yansıma
        for _ in range(26):  # silgi izleri
            x, y = r.uniform(-.1, .9) * w, r.uniform(0, 1) * h; L = r.uniform(.2, .7) * w; t = np.linspace(0, 1, 40); e = r.uniform(-.35, .1) * L; q = np.zeros_like(bez)
            cv2.polylines(q, [np.stack([x + t * L, y + e * t + np.sin(t * 3 + r.uniform(0, 6)) * h * .008], 1).astype(np.int32)], False, 1.0, int(r.uniform(20, 50)), cv2.LINE_AA); q *= .7 + .3 * np.sin((yy - y) * .9 + (xx - x) * .3); bez += cv2.GaussianBlur(q, (0, 0), 2.4) * r.uniform(.2, .8)
        z = cv2.resize(z + .008 * np.clip(bez, 0, 2) + .0015 * gurultu(h, w, 60, r), (W, H), interpolation=cv2.INTER_CUBIC) + .0012 * gurultu(H, W, 1.1, r)
        self.Z = np.clip(z[..., None] * np.array(self.TON, np.float32), 0, 1).astype(np.float32); self.kare = np.zeros((H, W, 3), np.uint8); self._kopya = None; self.yansit(0, 0, W, H)

    def eski_ders(self, hamleler, guc=.035): super().eski_ders(hamleler, guc)
    def _iz(self, h, D, S, U, x0, y0): _murekkep(self.A, self.C, D, S, U, x0, y0, h.w0, h.p, h.top, h.renk, h.seed, h.kati < .9)

    def yansit(self, x0, y0, x1, y1):
        p = np.s_[y0:y1, x0:x1]; a = self.A[p][..., None]; self.kare[p] = np.clip((self.Z[p] * (1 - a) + self.C[p] * a) * 255, 0, 255)[..., ::-1]


class GriTahta(SiyahCam): TABAN, KARARTI, TON = .252, .075, (.95, 1.0, 1.07)  # antrasit gri


GRI = {**PARLAK, **{k: np.array(v, np.float32) / 255 for k, v in dict(sari=(255, 220, 60), mavi=(112, 208, 255), kirmizi=(255, 92, 88), turuncu=(255, 164, 66), kahve=(176, 98, 46), bez=(190, 199, 212), derin=(44, 132, 232), ahsap=(226, 138, 62)).items()}}


def cevir(h, bolum='', kume=1, palet=PARLAK):
    h = _cevir(h, bolum, kume, palet)
    if h.kati >= .9: h.w0 = h.w0 * (.94 if h.ad in USTTE else .90); h.w = float(h.w0.max())
    return h
