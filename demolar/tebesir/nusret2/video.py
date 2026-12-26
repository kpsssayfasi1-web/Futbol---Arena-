"""video.py kare 1.2,5 | parca 0 600 | olay.  Her çekim kendi tahtasında; tahtalar yana kayarak değişir."""
import os, sys, json, time, subprocess
import ders as D
from kalem3b import *
from krem import KremTahta, TONLAR
W, H, FPS = 1080, 1920, 30; EN, BOY, G = D.EN, D.BOY, D.G


def _zemin():
    r = np.random.default_rng(5); n = cv2.GaussianBlur(r.standard_normal((BOY, EN)).astype(np.float32), (0, 0), 1.1); n /= n.std(); return np.clip(TONLAR['krem'] * .985 * (1 + .0026 * n[..., None]), 0, 1).astype(np.float32)
def _isik():
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); a, b = xx / W, yy / H; return (1.012 - .085 * np.hypot((a - .42) * .9, b - .38) ** 1.5 + np.exp(-((a - .16 + (b - .26) * .5) / .13) ** 2) * .012)[..., None]
Z0, ISIK = _zemin(), _isik()


class Tahta(KremTahta):
    def sur(s, h, oran=1.0):
        if h.ad == 'ak':
            e = 2 + 3 * h.yum; x0, y0, x1, y1 = max(0, int(h.x.min()) - e), max(0, int(h.y.min()) - e), min(s.W, int(h.x.max()) + 1 + e), min(s.H, int(h.y.max()) + 1 + e)
            if x1 <= x0 or y1 <= y0: return None
            m = np.zeros((y1 - y0, x1 - x0), np.uint8); cv2.fillPoly(m, [np.int32(np.round((q - (x0, y0)) * 16)) for q in (np.c_[h.x, h.y], *h.ic)], 255, cv2.LINE_AA, 4); p = np.s_[y0:y1, x0:x1]; m = cv2.GaussianBlur(m, (0, 0), h.yum) if h.yum else m
            s.A[p] = np.maximum(s.A[p], m.astype(np.float32) / 255 * h.guc); return x0, y0, x1, y1
        if h.ad == 'sil':
            w = super().sur(h, oran); x0, y0, x1, y1 = w; m = np.zeros((y1 - y0, x1 - x0), np.uint8); cv2.fillPoly(m, [np.int32(np.round(np.c_[h.x - x0, h.y - y0] * 16))], 255, cv2.LINE_AA, 4); s.A[y0:y1, x0:x1] *= 1 - m.astype(np.float32) / 255; return w
        if h.ad == 'suboya':  # deniz boyası: kalem geçtikçe altı da açılır
            R = int(h.w0.max() * .6 + 14); p = np.s_[max(0, int(h.y.min()) - R):int(h.y.max()) + R + 1, max(0, int(h.x.min()) - R):int(h.x.max()) + R + 1]; S0 = s.Y[p].sum(-1); w = super().sur(h, oran); s.A[p] = np.maximum(s.A[p], .8 * np.clip((s.Y[p].sum(-1) - S0) * 14, 0, 1)); return w
        if h.ad != 'yazi': return super().sur(h, oran)
        R = h.w0.max() * .6 + 14; p = np.s_[max(0, int(h.y.min() - R)):int(h.y.max() + R) + 1, max(0, int(h.x.min() - R)):int(h.x.max() + R) + 1]  # aynı harfin üst üste gelen hamleleri koyulaşmaz
        if s._kopya and s._kopya[0] is h: Y0, S0, K0 = s._yazi
        else: s._yazi = Y0, S0, K0 = s.Y[p].copy(), s.S[p].copy(), s.K[p].copy()
        w = super().sur(h, oran); a = (np.clip(S0, 0, 1) * (K0 == h.kume))[..., None]; s.Y[p] = s.Y[p] * (1 - a) + np.maximum(Y0, s.Y[p] - Y0) * a; return w
    def yogun(s, p=np.s_[:]): return s.Y[p] - s.A[p][..., None] * np.log(RENK['beyaz'] / s.zemin)  # mürekkep + beyaz kalem
    def yansit(s, x0, y0, x1, y1): p = np.s_[y0:y1, x0:x1]; s.kare[p] = np.clip(s.Z[p] * np.exp(-s.yogun(p)) * 255, 0, 255)[..., ::-1]
    def __init__(s): s._yazi = None; s.A = np.zeros((BOY, EN), np.float32); s.W, s.H = EN, BOY; s.S = np.zeros((BOY, EN), np.float32); s.K = np.zeros((BOY, EN), np.float32); s.Y = np.zeros((BOY, EN, 3), np.float32); s.zemin = TONLAR['krem']; s.Z = Z0; s._kopya = None; s.kare = (Z0 * 255).astype(np.uint8)[..., ::-1].copy()


def takvim(p):
    L = []
    for ad, a, b, hs in p['b']:
        if not hs: continue
        g = np.array([0. if h.ad in ('sil', 'ak') else h.top ** .62 + 14 for h in hs]); k = np.r_[0, np.cumsum(g)] / max(g.sum(), 1e-6) * (b - a) + a; L += [(k[i], k[i] + (k[i + 1] - k[i]) * .92, h, ad) for i, h in enumerate(hs)]
    return sorted(L, key=lambda q: q[0])


class Leke:
    """Hareketli parça: saydam mürekkep + altını kapatan maske."""
    def __init__(s, q):
        hs = q['h']['h']; k = q['h']['k']; x0 = min(h.x.min() - h.w for h in hs); y0 = min(h.y.min() - h.w for h in hs); x1 = max(h.x.max() + h.w for h in hs); y1 = max(h.y.max() + h.w for h in hs); s.o = (-x0 + 6, -y0 + 6); w, h_ = int(x1 - x0) + 12, int(y1 - y0) + 12
        T = Tahta.__new__(Tahta); T._yazi = None; T.W, T.H = w, h_; T.S = np.zeros((h_, w), np.float32); T.K = T.S.copy(); T.A = T.S.copy(); T.Y = np.zeros((h_, w, 3), np.float32); T.zemin = TONLAR['krem']; T._kopya = None
        for h in hs:
            x, y, ic = h.x, h.y, getattr(h, 'ic', None); h.x, h.y = x + s.o[0], y + s.o[1]
            if ic is not None: h.ic = [q + s.o for q in ic]
            T.sur(h); h.x, h.y = x, y
            if ic is not None: h.ic = ic
        s.T = np.exp(-T.yogun())[..., ::-1]; m = np.zeros((h_, w), np.uint8)
        for p in getattr(k, 'geoms', [k]): cv2.fillPoly(m, [np.int32((np.array(p.exterior.coords) + s.o) * 16)], 255, cv2.LINE_AA, 4)
        s.m = m.astype(np.float32) / 255; s.q = q

    def bas(s, I, t):
        x, y, a, o = s.q['yol'](t); c, d = np.cos(np.radians(a + s.q['a0'])) * o, np.sin(np.radians(a + s.q['a0'])) * o; h, w = s.m.shape; K = np.array([(0, 0), (w, 0), (w, h), (0, h)], float) - s.o; X = np.c_[x + K[:, 0] * c - K[:, 1] * d, y + K[:, 0] * d + K[:, 1] * c]
        x0, y0 = np.maximum(np.floor(X.min(0)).astype(int) - 1, 0); x1, y1 = np.minimum(np.ceil(X.max(0)).astype(int) + 2, (EN, BOY))
        if x1 - x0 < 2 or y1 - y0 < 2: return
        A = np.float32([[c, -d, x - s.o[0] * c + s.o[1] * d - x0], [d, c, y - s.o[0] * d - s.o[1] * c - y0]]); kw = dict(flags=cv2.INTER_AREA if o < .6 else cv2.INTER_LINEAR); T = cv2.warpAffine(s.T, A, (int(x1 - x0), int(y1 - y0)), borderValue=(1, 1, 1), **kw); m = cv2.warpAffine(s.m, A, (int(x1 - x0), int(y1 - y0)), **kw)[..., None]
        if s.q['kes']:  # harita çerçevesinin dışı görünmez
            C = np.array(s.q['kes']); k0, k1 = C.min(0) + 6 - (x0, y0), C.max(0) - 6 - (x0, y0); M = np.zeros(m.shape[:2], bool); M[max(0, int(k0[1])):max(0, int(k1[1])), max(0, int(k0[0])):max(0, int(k1[0]))] = True; m = m * M[..., None]; T = np.where(M[..., None], T, 1)
        p = np.s_[y0:y1, x0:x1]; I[p] = np.clip((I[p] * (1 - m) + Z0[p][..., ::-1] * 255 * m) * T, 0, 255).astype(np.uint8)


class Dizi:
    """Kare kare çizilmiş hareket: her evre ayrı çizimdir."""
    def __init__(s, q): s.q = q; s.L = [Leke({**q, 'h': h}) for h in q['dizi']]
    def bas(s, I, t): i = int(np.clip((t - s.q['once']) / s.q['adim'], 0, len(s.L) - 1)) if not callable(s.q['adim']) else min(s.q['adim'](t - s.q['once']), len(s.L) - 1); s.L[i].bas(I, t)


class Pano:
    def __init__(s, ad): s.T = Tahta(); s.L = takvim(D.P[ad]); s.i = 0; s.s = [Dizi(q) if q.get('dizi') else Leke(q) for q in D.P[ad]['s']]
    def ilerle(s, t):
        while s.i < len(s.L):
            a, b, h, _ = s.L[s.i]
            if a > t: return
            o = 1.0 if t >= b or b - a < 1e-4 else max((t - a) / (b - a), .02); w = s.T.sur(h, o)
            if w: s.T.yansit(*w)
            if o < 1: return
            s.i += 1
    def goster(s, t, kam):
        s.ilerle(t); L = [l for l in s.s if l.q['once'] <= t < l.q['sonra']]; I = s.T.kare.copy() if L else s.T.kare
        for l in L: l.bas(I, t)
        x, y, w = kam; z = W / w; J = cv2.GaussianBlur(I, (0, 0), .40 / z) if z < .95 else I
        return cv2.warpAffine(J, np.float32([[z, 0, W / 2 - x * z], [0, z, H / 2 - y * z]]), (W, H), flags=cv2.INTER_CUBIC if z > .95 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)


def kamera(k, t):
    k = np.array(k, float); i = int(np.clip(np.searchsorted(k[:, 0], t) - 1, 0, len(k) - 2)); u = np.clip((t - k[i, 0]) / (k[i + 1, 0] - k[i, 0]), 0, 1); u = u if len(k) == 2 else u * u * (3 - 2 * u); q = k[i, 1:] * (1 - u) + k[i + 1, 1:] * u
    e = t - D.PATLAMA
    for t0, g in ((D.PATLAMA, .013), (67.58, .005), (68.06, .005), *((b[0], .003) for b in D.BOMBA)):
        e = t - t0
        if 0 <= e < .7: q = q + q[2] * g * np.exp(-e * 6) * np.array([np.sin(e * 83), np.cos(e * 67), 0])
    return q


class Sahne:
    def __init__(s): s.p = {}
    def pano(s, ad): return s.p.setdefault(ad, None) or s.p.__setitem__(ad, Pano(ad)) or s.p[ad]
    def kare(s, f):
        t = f / FPS; C = D.SEKME; i = max(j for j, c in enumerate(C) if c['a'] <= t + 1e-6); g = None
        if i + 1 < len(C) and C[i + 1]['a'] - t < G / 2 and C[i + 1]['p'] != 'patla': g = (i, i + 1)
        elif i and t - C[i]['a'] < G / 2 and C[i]['p'] != 'patla': g = (i - 1, i)
        al = lambda j: s.pano(C[j]['p']).goster(t, kamera(C[j]['k'], t))
        if g is None: I = al(i).astype(np.float32)
        else:
            a = C[g[1]]['a']; v = lambda q: (lambda u: u * u * u * (u * (6 * u - 15) + 10))(np.clip((q - a) / G + .5, 0, 1)); o = v(t) * W; hiz = (v(t + .5 / FPS) - v(t - .5 / FPS)) * W * .55; A, B = al(g[0]), al(g[1]); k = int(round(o)); I = np.hstack([A[:, k:], B[:, :k]]).astype(np.float32)
            if hiz > 2: n = int(hiz) | 1; I = cv2.blur(I, (n, 1), borderType=cv2.BORDER_REFLECT_101)
        gerek = {c['p'] for c in C if c['b'] > t - 1}; [s.p.pop(ad) for ad in list(s.p) if ad not in gerek]
        e = t - D.PATLAMA; I = I * ISIK; I = I + (255 - I) * (.55 * np.exp(-e * 11) if 0 <= e < .5 else 0)
        r = np.random.default_rng(f % 9); return np.clip(I + cv2.resize(r.normal(0, .7, (H // 2, W // 2)).astype(np.float32), (W, H))[..., None], 0, 255).astype(np.uint8)


if __name__ == '__main__':
    t0 = time.time(); k = sys.argv[1]; N = int(round(D.SURE * FPS)); cv2.setNumThreads(1)
    if k == 'kare':  # sahneler bir kez kurulur, kareler dört süreçte çizilir
        L = sorted(float(q) for q in sys.argv[2].split(',')); n = -(-len(L) // 4); C = []
        for i in range(0, len(L), n):
            p = os.fork()
            if p: C.append(p); continue
            S = Sahne(); [cv2.imwrite(f'cikti/k-{t:05.2f}.jpg', S.kare(int(round(t * FPS))), [1, 92]) for t in L[i:i + n]]; os._exit(0)
        assert not any(os.waitpid(p, 0)[1] for p in C)
    elif k == 'parca':
        S = Sahne(); a, b = int(sys.argv[2]), min(int(sys.argv[3]), N); p = subprocess.Popen(f'ffmpeg -loglevel error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r {FPS} -i - -vf scale=in_color_matrix=bt601:out_color_matrix=bt709 -c:v libx264 -crf 12 -preset veryfast -threads 2 -pix_fmt yuv420p cikti/p-{a:04d}.mp4'.split(), stdin=subprocess.PIPE)
        for f in range(a, b): p.stdin.write(S.kare(f).tobytes())
        p.stdin.close(); assert p.wait() == 0
    print(k, sys.argv[2:], round(time.time() - t0, 1), 'sn')
