"""Beyaz tahta ve keçeli tahta kalemi. Tebeşir için hazırlanan hamleleri kaleme çevirir; mürekkep saydamdır,
kenarda birikir, keçenin lifleri şerit bırakır, üst üste geçişler hafifçe koyulaşır."""
import cv2, numpy as np, numba as nb
from motor import _g1, _g2, _uzaklik, gurultu

MUREKKEP = {k: np.array(v, np.float32) / 255 for k, v in dict(siyah=(30, 32, 38), kirmizi=(218, 34, 44), mavi=(20, 92, 196), yesil=(16, 142, 84), turuncu=(240, 122, 24), sari=(250, 200, 30),
    kahve=(196, 128, 70), ten=(238, 170, 104), acikmavi=(122, 186, 236), gri=(168, 178, 194)).items()}
_AD = {}


@nb.njit(cache=True, fastmath=True, parallel=True)
def _surk(Y, D, SS, UU, x0, y0, w0, bas, top, emme, seed, kati):
    H, W = D.shape; n = len(bas)
    for y in nb.prange(H):
        for x in range(W):
            d = D[y, x]
            if d > 1e8: continue
            s = SS[y, x]; k = s / top * (n - 1); i = min(int(k), n - 2); f = k - i; p = bas[i] * (1 - f) + bas[i + 1] * f; w = (w0[i] * (1 - f) + w0[i + 1] * f) * .5
            if w < 1.2: continue
            u = UU[y, x]; w *= 1 + .022 * _g1(s / (w * 2.2 + 8), seed + (1 if u > 0 else 2)); a = (w - d) / 2.2 + .5
            if a <= 0: continue
            a = min(a, 1.0); q = d / w; lif = _g2(s / 260, u / 3.0, seed + 31); ince = _g2(s / 60, u / 1.7, seed + 63)
            m = .80 + .085 * lif + .035 * ince + .05 * _g1(s / (w * 5 + 60), seed + 7)
            if q > .74: m += .17 * min(1.0, (q - .74) / .18)  # kenarda biriken mürekkep
            uc = min(s, top - s); m += .10 * np.exp(-uc / (w * .7 + 1))
            kuru = (lif * .5 + ince * .5) - (p * 1.5 - .62)  # hızlı/hafif geçişte keçe kurur, ince beyaz çizgiler kalır
            if kuru > 0: m *= max(.42, 1 - kuru * 2.2)
            a *= min(m, 1.12) * kati
            for c in range(3):
                e = a * emme[c]; o = Y[y + y0, x + x0, c]; Y[y + y0, x + x0, c] = max(o, e) + .20 * min(o, e)


class BeyazTahta:
    SILGI = 1.0  # 0: hiç silinmemiş, yepyeni tahta

    def __init__(self, W, H, seed=3):
        r = np.random.default_rng(seed); self.W, self.H = W, H; k = 4; h, w = H // k, W // k; self.Y = np.zeros((H, W, 3), np.float32)
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); isik = .955 - .10 * np.hypot((xx / w - .40) * .9, (yy / h - .40) * 1.0) ** 1.4
        parlak = np.exp(-(((xx / w - .20) + (yy / h - .32) * .55) / .10) ** 2) * .016 + np.exp(-(((xx / w - .42) + (yy / h - .32) * .55) / .045) ** 2) * .010  # pencerenin yumuşak yansıması
        bez = np.zeros((h, w), np.float32)
        for _ in range(34):  # silgi izleri
            x, y = r.uniform(-.1, .9) * w, r.uniform(0, 1) * h; L = r.uniform(.2, .7) * w; t = np.linspace(0, 1, 40); e = r.uniform(-.35, .1) * L; q = np.zeros_like(bez)
            cv2.polylines(q, [np.stack([x + t * L, y + e * t + np.sin(t * 3 + r.uniform(0, 6)) * h * .008], 1).astype(np.int32)], False, 1.0, int(r.uniform(22, 52)), cv2.LINE_AA); q *= .7 + .3 * np.sin((yy - y) * .9 + (xx - x) * .3); bez += cv2.GaussianBlur(q, (0, 0), 2.2) * r.uniform(.2, .8)
        z = isik + parlak - .013 * self.SILGI * np.clip(bez, 0, 2.2) + .004 * self.SILGI * gurultu(h, w, 70, r); z = cv2.resize(z, (W, H), interpolation=cv2.INTER_CUBIC) + .0028 * gurultu(H, W, 1.1, r)
        self.Z = np.clip(z[..., None] * np.array([.992, 1.0, 1.004], np.float32), 0, 1).astype(np.float32); self.kare = np.zeros((H, W, 3), np.uint8); self._kopya = None; self.yansit(0, 0, W, H)

    def eski_ders(self, hamleler, guc=.030):
        for h in hamleler: self.sur(h)
        a = cv2.resize(self.Y, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); a = cv2.GaussianBlur(a, (0, 0), 16, sigmaY=4) * .6 + cv2.GaussianBlur(a, (0, 0), 2) * .4
        self.Z *= np.exp(-guc * cv2.resize(a, (self.W, self.H))); self.Y[:] = 0; self.yansit(0, 0, self.W, self.H)

    def sur(self, h, oran=1.0):
        R = h.w0.max() * .6 + 4; x0, y0, x1, y1 = max(0, int(h.x.min() - R)), max(0, int(h.y.min() - R)), min(self.W, int(h.x.max() + R) + 1), min(self.H, int(h.y.max() + R) + 1)
        if x1 <= x0 or y1 <= y0: return None
        if self._kopya and self._kopya[0] is h: self.Y[y0:y1, x0:x1] = self._kopya[1]
        elif oran < 1: self._kopya = (h, self.Y[y0:y1, x0:x1].copy())
        n1 = max(1, int(round(oran * (len(h.x) - 1)))); D = np.empty((y1 - y0, x1 - x0), np.float32); S = np.zeros_like(D); U = np.zeros_like(D)
        _uzaklik(h.x, h.y, h.s, x0, y0, *D.shape, R, D, S, U, 0, n1, 1.25); _surk(self.Y, D, S, U, x0, y0, h.w0, h.p, h.top, -np.log(np.clip(h.renk, .03, .995)), h.seed, h.kati)
        if oran >= 1: self._kopya = None
        return x0, y0, x1, y1

    def yansit(self, x0, y0, x1, y1): self.kare[y0:y1, x0:x1] = np.clip(self.Z[y0:y1, x0:x1] * np.exp(-self.Y[y0:y1, x0:x1]) * 255, 0, 255)[..., ::-1]


def cevir(h, bolum=''):
    """Tebeşir hamlesini kaleme uyarlar: beyaz çizgi siyaha döner; ışık yerine gölge taranır."""
    from motor import RENK
    ad = next((k for k, v in RENK.items() if np.allclose(v, h.renk)), 'beyaz'); dolgu = h.kati < .9; p = h.p
    if dolgu:
        if ad == 'beyaz': t = np.clip((.86 if h.ad != 'top' else 1.0) - p, 0, 1); h.w0 = h.w0 * np.where(t < .16, 0, .10 + .72 * t); yeni = 'gri'
        elif ad == 'mavi': h.w0 = h.w0 * (.18 + .62 * np.clip(p, 0, 1)); yeni = 'acikmavi'
        else: h.w0 = h.w0 * np.where(p < .03, 0, .40 + .50 * np.clip(p, 0, 1)); yeni = 'kahve' if ad == 'kahve' else 'ten'
        h.kati = .92; h.p = np.full_like(p, .80)
    else:
        yazi = h.ad == 'yazi'; yeni = 'siyah' if ad == 'beyaz' else ad
        if ad == 'beyaz' and h.ad == 'su': yeni = 'mavi'
        if ad == 'sari' and h.ad != 'flama': yeni = {'yer': 'mavi', 'yil': 'mavi', 'az': 'yesil', 'vasaalt': 'kirmizi', 'metrealt': 'siyah'}.get(bolum, 'turuncu')
        if h.ad.startswith('yelken') and h.w < 16: yeni = 'gri'
        h.w0 = h.w0 * (.90 if yazi else 1.0 if h.w < 16 else .74); h.kati = 1.0; h.p = np.clip(p, .78, 1)
    h.renk = MUREKKEP[yeni]; h.w = float(h.w0.max()); return h
