"""Tebeşir motoru: her hamle, tahtanın pürüzüne sürtünen düz uçlu gerçek bir tebeşir gibi hesaplanır.
Tahta ölçüsü pikseldir; video kareleri bu büyük tahtadan kamerayla kesilir."""
import cv2, numpy as np, numba as nb

RENK = {k: np.array(v, np.float32) / 255 for k, v in dict(
    beyaz=(240, 236, 226), sari=(247, 206, 92), mavi=(118, 184, 226), kirmizi=(232, 98, 82),
    turuncu=(226, 144, 82), kahve=(186, 124, 82), yesil=(140, 196, 132), pembe=(236, 150, 160)).items()}


def gurultu(h, w, sigma, r, sy=None):
    g = r.standard_normal((h, w)).astype(np.float32)
    g = cv2.GaussianBlur(g, (0, 0), sigmaX=sigma, sigmaY=sy or sigma)
    return g / g.std()


def esitle(g):
    """Dağılımı 0..1 arasında düzleştirir: basınç doğrudan kaplama oranı olur."""
    s = np.sort(g[::7, ::7].ravel()); return np.interp(g, s, np.linspace(0, 1, len(s))).astype(np.float32)


@nb.njit(cache=True, fastmath=True)
def _g1(x, seed):  # 1B yumuşak gürültü, -1..1
    i = int(np.floor(x)); f = x - i; f = f * f * (3 - 2 * f)
    def h(k):
        n = (k * 374761393 + seed * 668265263) & 0xFFFFFFFF; n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
        return ((n ^ (n >> 16)) & 0xFFFF) / 32767.5 - 1
    return h(i) * (1 - f) + h(i + 1) * f


@nb.njit(cache=True, fastmath=True)
def _g2(x, y, seed):
    j = int(np.floor(y)); f = y - j; f = f * f * (3 - 2 * f)
    return _g1(x, seed + j * 57) * (1 - f) + _g1(x, seed + (j + 1) * 57) * f


@nb.njit(cache=True, fastmath=True)
def _uzaklik(px, py, S, x0, y0, H, W, R, D, SS, UU, n0, n1, kut):
    D[:] = 1e9
    for i in range(n0, n1):
        ax = px[i] - x0; ay = py[i] - y0; bx = px[i + 1] - x0; by = py[i + 1] - y0
        dx = bx - ax; dy = by - ay; L2 = dx * dx + dy * dy
        if L2 < 1e-9: continue
        L = np.sqrt(L2)
        for y in range(max(0, int(min(ay, by) - R)), min(H, int(max(ay, by) + R) + 1)):
            for x in range(max(0, int(min(ax, bx) - R)), min(W, int(max(ax, bx) + R) + 1)):
                t = ((x - ax) * dx + (y - ay) * dy) / L2
                tc = 0.0 if t < 0 else (1.0 if t > 1 else t)
                ex = x - ax - dx * tc; ey = y - ay - dy * tc
                if (t < 0 and i == 0) or (t > 1 and i == len(px) - 2):  # uçlar yuvarlak değil, küt
                    boy = (t * L if t < 0 else (t - 1) * L); yan = ((x - ax) * dy - (y - ay) * dx) / L
                    d = np.sqrt((boy * kut) ** 2 + yan * yan)
                else: d = np.sqrt(ex * ex + ey * ey)
                if d < D[y, x]:
                    D[y, x] = d; SS[y, x] = S[i] + L * tc; UU[y, x] = d if ((x - ax) * dy - (y - ay) * dx) > 0 else -d


@nb.njit(cache=True, fastmath=True, parallel=True)
def _sur(A, C, T, D, SS, UU, x0, y0, w0, w1, bas, top, renk, seed, kati, cizgili, net):
    H, W = D.shape; n = len(bas)
    for y in nb.prange(H):
        for x in range(W):
            d = D[y, x]
            if d > 1e8: continue
            s = SS[y, x]; k = s / top * (n - 1); i = min(int(k), n - 2); f = k - i
            p = bas[i] * (1 - f) + bas[i + 1] * f; w = (w0[i] * (1 - f) + w0[i + 1] * f) * 0.5
            u = UU[y, x]; yan = 1 if u > 0 else 2
            w *= 1 + (1 - 0.72 * net) * (0.07 * _g1(s / (w * 1.7), seed + yan) + 0.05 * _g1(s / (w * 0.35 + 3), seed + 10 + yan))
            q = d / w
            if q > 1.9: continue
            gx = x + x0; gy = y + y0; t = T[gy, gx]
            if q > 1.0:  # kenara savrulan toz
                e = 1.0 - (q - 1.0) / 0.9; a = (0.10 * p * e * e if t > 0.72 else 0.018 * p * e) * (1 - 0.6 * net)
            else:
                k0 = 0.72 + 0.17 * net; kenar = 1.0 if q < k0 else max(0.0, 1 - (q - k0) / (1 - k0)) ** 0.6
                iz = _g2(s / (90 + w * 2), u / (2.2 + w * 0.05), seed + 31) * cizgili  # uçtaki çentiklerin bıraktığı şerit
                dal = _g1(s / (w * 3 + 40), seed + 77) * 0.07
                b = p * (0.62 + 0.38 * kenar) * (0.35 + 0.65 * kenar) + (iz + dal) * p
                c = (b + 0.10 * net * kenar - (1 - t) * (1 - 0.04 * net)) / 0.30
                c = 0.0 if c < 0 else (1.0 if c > 1 else c)
                a = c * kati + 0.20 * p * p * kenar * (0.55 + 0.45 * t)
            if a <= 0: continue
            a = min(a, 1.0); ao = A[gy, gx]; an = ao + (1 - ao) * a; m = a / max(an, 1e-5) if ao < 0.02 else a * 0.85
            m = min(m, 1.0)
            for c3 in range(3): C[gy, gx, c3] = C[gy, gx, c3] * (1 - m) + renk[c3] * m
            A[gy, gx] = an


class Hamle:
    """Tek tebeşir hamlesi. pts: N x 2, w: kalınlık, p: basınç (sayı ya da dizi), uc: uç açısı (derece)"""
    __slots__ = ('x', 'y', 's', 'top', 'w', 'w0', 'p', 'renk', 'seed', 'kati', 'cizgili', 'ad', 'net', 'kume', 'ad_dolgu')

    def __init__(self, pts, w, p=0.8, renk='beyaz', seed=0, uc=-38, yass=0.42, kati=0.93, cizgili=0.2, adim=3.0, uclar=True, ad='', net=0.0):
        pts = np.asarray(pts, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]; top = max(d[-1], 1e-3)
        n = max(3, int(top / max(adim, w * 0.12)) + 1); q = np.linspace(0, top, n)
        self.x = np.interp(q, d, pts[:, 0]); self.y = np.interp(q, d, pts[:, 1])
        p = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, np.size(p)), np.atleast_1d(p)) if np.size(p) > 1 else np.full(n, float(np.ravel(p)[0]))
        if uclar: k = np.minimum(q, top - q) / (w * 0.9 + 1e-6); p = p * (0.80 + 0.20 * np.clip(k, 0, 1)) + 0.10 * np.exp(-q / (w * 0.5))
        a = np.arctan2(np.gradient(self.y), np.gradient(self.x)); a = np.unwrap(a); g = max(1, int(w / max(adim, w * 0.12)))
        a = np.convolve(np.pad(a, g, 'edge'), np.ones(2 * g + 1) / (2 * g + 1), 'valid')
        w0 = w * (1 - yass + yass * np.abs(np.sin(a - np.radians(uc))))
        self.s = np.r_[0, np.cumsum(np.hypot(np.diff(self.x), np.diff(self.y)))]; self.top = max(self.s[-1], 1e-3)
        self.net, self.kume, self.ad_dolgu = net, 1.0, kati < .9; self.w, self.w0, self.p, self.seed, self.kati, self.cizgili, self.ad = w, w0, np.clip(p, 0, 1.15), int(seed) & 0xFFFFFF, kati, cizgili, ad
        self.renk = RENK[renk] if isinstance(renk, str) else np.asarray(renk, np.float32)

    def uc_yeri(self, o): s = o * self.top; return np.interp(s, self.s, self.x), np.interp(s, self.s, self.y)


class Tahta:
    def __init__(self, W, H, seed=3):
        r = np.random.default_rng(seed); self.W, self.H = W, H
        g = gurultu(H, W, 1.05, r) * 0.95 + gurultu(H, W, 2.5, r) * 0.95 + gurultu(H, W, 6, r) * 0.36 + gurultu(H, W, 26, r, 5) * 0.28
        self.T = esitle(g); self.A = np.zeros((H, W), np.float32); self.C = np.zeros((H, W, 3), np.float32)
        # zemin: koyu arduvaz, silinmiş eski derslerin bulanık izi, bez geçişleri
        k = 4; h, w = H // k, W // k; bulut = gurultu(h, w, 90, r, 40) * 0.5 + gurultu(h, w, 30, r, 12) * 0.35
        bez = np.zeros((h, w), np.float32)
        for _ in range(26):
            x, y = r.uniform(-0.1, 1.0) * w, r.uniform(0, 1) * h; L = r.uniform(0.3, 0.9) * w; t = np.linspace(0, 1, 40); e = r.uniform(-0.25, 0.25) * L
            p = np.stack([x + t * L, y + e * t + np.sin(t * 3 + r.uniform(0, 6)) * h * 0.012], 1).astype(np.int32); k1 = np.zeros_like(bez)
            cv2.polylines(k1, [p], False, 1.0, int(r.uniform(24, 60)), cv2.LINE_AA); bez += cv2.GaussianBlur(k1, (0, 0), 5) * r.uniform(0.15, 0.6)
        serit = gurultu(h, w, 60, r, 0.9) * 0.10
        toz = np.clip(0.62 + bulut * 0.30 + bez * 0.62 + serit * 0.28, 0, 2.6); toz = cv2.resize(toz, (W, H), interpolation=cv2.INTER_CUBIC)
        ince = gurultu(H, W, 1.2, r); f = (toz * 1.5 - 0.35) * (0.082 + 0.028 * (self.T - 0.5) * 2) + 0.006 * ince
        self.Z = np.clip(np.array([0.074, 0.085, 0.086], np.float32) + f[..., None] * np.array([1.0, 1.02, 1.0], np.float32), 0, 1).astype(np.float32)
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); d = np.hypot((xx / w - 0.42) * 0.9, (yy / h - 0.34) * 0.95)
        self.I = cv2.resize(np.clip(1.16 - 0.62 * d ** 1.5, 0.55, 1.2), (W, H))
        self.kare = np.zeros((H, W, 3), np.uint8); self.yansit(0, 0, W, H)
        self._kopya = None

    def eski_ders(self, hamleler, guc=0.13):
        """Silinmiş eski yazıların hayaleti: çiz, bezle dağıt, zemine kat."""
        for h in hamleler: self.sur(h)
        k = 2; a = cv2.resize(self.A, None, fx=1 / k, fy=1 / k, interpolation=cv2.INTER_AREA); a = cv2.GaussianBlur(a, (0, 0), 26, sigmaY=5) * 0.75 + cv2.GaussianBlur(a, (0, 0), 3) * 0.25
        self.Z = np.clip(self.Z + cv2.resize(a, (self.W, self.H))[..., None] * guc, 0, 1); self.A[:] = 0; self.C[:] = 0; self.yansit(0, 0, self.W, self.H)

    def _pencere(self, h):
        R = h.w0.max() * 1.05 + 3; return max(0, int(h.x.min() - R)), max(0, int(h.y.min() - R)), min(self.W, int(h.x.max() + R) + 1), min(self.H, int(h.y.max() + R) + 1)

    def sur(self, h, oran=1.0):
        """Hamleyi oran kadar sürer. Yarım kalan hamle bir sonraki çağrıda en baştan, aynı dokuyla sürülür."""
        x0, y0, x1, y1 = self._pencere(h)
        if x1 <= x0 or y1 <= y0: return None
        if self._kopya and self._kopya[0] is h: self.A[y0:y1, x0:x1] = self._kopya[1]; self.C[y0:y1, x0:x1] = self._kopya[2]
        elif oran < 1: self._kopya = (h, self.A[y0:y1, x0:x1].copy(), self.C[y0:y1, x0:x1].copy())
        n1 = max(1, int(round(oran * (len(h.x) - 1)))); D = np.empty((y1 - y0, x1 - x0), np.float32); S = np.zeros_like(D); U = np.zeros_like(D)
        _uzaklik(h.x, h.y, h.s, x0, y0, *D.shape, h.w0.max() * 1.0 + 2, D, S, U, 0, n1, 2.4)
        _sur(self.A, self.C, self.T, D, S, U, x0, y0, h.w0, h.w0, h.p, h.top, h.renk, h.seed, h.kati, h.cizgili, h.net)
        if oran >= 1: self._kopya = None
        return x0, y0, x1, y1

    def ov(self, pts, w, guc=0.5, yay=6):
        """Parmakla/bezle dağıtma: tebeşiri yumuşatır, gözeneklere toz bastırır."""
        pts = np.asarray(pts, float); x0, y0 = np.maximum(pts.min(0) - w * 1.5, 0).astype(int); x1, y1 = np.minimum(pts.max(0) + w * 1.5, [self.W, self.H]).astype(int)
        m = np.zeros((y1 - y0, x1 - x0), np.float32); cv2.polylines(m, [(pts - [x0, y0]).astype(np.int32)], False, 1.0, int(w), cv2.LINE_AA); m = cv2.GaussianBlur(m, (0, 0), w * 0.16) * guc
        a = self.A[y0:y1, x0:x1]; c = self.C[y0:y1, x0:x1]; ab = cv2.GaussianBlur(a, (0, 0), yay * 2, sigmaY=yay); cb = cv2.GaussianBlur(c * a[..., None], (0, 0), yay * 2, sigmaY=yay) / np.maximum(ab, 1e-3)[..., None]
        a2 = a * (1 - m) + ab * 0.85 * m; self.C[y0:y1, x0:x1] = c * (1 - m[..., None]) + cb * m[..., None]; self.A[y0:y1, x0:x1] = a2
        return x0, y0, x1, y1

    def yansit(self, x0, y0, x1, y1):
        """Penceredeki tebeşiri ışıkla birlikte görüntüye çevirir (tebeşirin hafif kabartısı dahil)."""
        X0, Y0 = max(0, x0 - 2), max(0, y0 - 2); a = self.A[Y0:y1, X0:x1]; g = np.zeros_like(a); g[2:, 2:] = a[2:, 2:] - a[:-2, :-2]
        a = a[y0 - Y0:, x0 - X0:]; g = g[y0 - Y0:, x0 - X0:]; t = self.T[y0:y1, x0:x1]
        ton = (0.90 + 0.13 * t + 0.10 * g)[..., None]; r = self.Z[y0:y1, x0:x1] * (1 - a[..., None]) + self.C[y0:y1, x0:x1] * a[..., None] * ton
        r = r * self.I[y0:y1, x0:x1, None]; self.kare[y0:y1, x0:x1] = np.clip(r * 255, 0, 255)[..., ::-1]
