"""python3 video.py kare 1.2,5 | python3 video.py parca 0 120 | python3 video.py olay
Tahta sırayla çizilir; kamera, tebeşir çubuğu ve dökülen toz her karede üstüne biner."""
import sys, os, json, time, importlib, cv2, numpy as np
_D = importlib.import_module(os.environ.get('DERS', 'ders2')); W, H, SURE, ZAMAN, KAMERA, plan, zemin = (getattr(_D, k) for k in 'W H SURE ZAMAN KAMERA plan zemin'.split()); CUBUK = getattr(_D, 'CUBUK', False); KALEM = getattr(_D, 'KALEM', False)
from motor import RENK
EN, BOY, FPS = 1080, 1920, 30


def pchip(t, x, y):
    x, y = np.asarray(x, float), np.asarray(y, float); h = np.diff(x); d = np.diff(y) / h; m = np.zeros_like(y); s = d[:-1] * d[1:] > 0
    m[1:-1][s] = 3 * (h[:-1] + h[1:])[s] / ((2 * h[1:] + h[:-1])[s] / d[:-1][s] + (h[1:] + 2 * h[:-1])[s] / d[1:][s]); i = np.clip(np.searchsorted(x, t) - 1, 0, len(h) - 1); u = (t - x[i]) / h[i]
    return (2 * u**3 - 3 * u**2 + 1) * y[i] + (u**3 - 2 * u**2 + u) * h[i] * m[i] + (3 * u**2 - 2 * u**3) * y[i + 1] + (u**3 - u**2) * h[i] * m[i + 1]


def kamera(t): K = np.array(KAMERA, float); return [float(pchip(t, K[:, 0], K[:, i])) for i in (1, 2, 3)]


def takvim(B):
    """Her hamleye başlangıç/bitiş saniyesi verir; kısa hamleler de göze görünecek kadar sürer."""
    L = []
    for ad, (a, b) in ZAMAN.items():
        hs = B[ad]; g = np.array([h.top ** .62 + 14 for h in hs]); k = np.r_[0, np.cumsum(g)] / g.sum() * (b - a) + a
        L += [(k[i], k[i] + (k[i + 1] - k[i]) * .9, h, ad) for i, h in enumerate(hs)]
    return sorted(L, key=lambda q: q[0])


def cubuk(renk, R=40, L=560, aci=52):
    """Tahtaya eğik basan tebeşir: ucu aşınmış, gövdesi izleyiciye doğru hafifçe büyür. -> (renk, alfa, gölge, uç konumu)"""
    N = 860; yy, xx = np.mgrid[0:N, 0:N].astype(np.float32); ux, uy = 130, 130; a = np.radians(aci); X, Y = xx - ux, yy - uy; s = X * np.cos(a) + Y * np.sin(a); b = -X * np.sin(a) + Y * np.cos(a); r = np.random.default_rng(4)
    g = cv2.GaussianBlur(r.standard_normal((N, N)).astype(np.float32), (0, 0), 2.2); g /= g.std(); rr = R * (1 + .22 * np.clip(s, 0, L) / L); n = np.clip(b / rr, -1, 1); nz = np.sqrt(1 - n * n)
    uc = R * .16 + R * .55 * n * .35 + (1 - nz) * R * .55 + g * 1.4; yan = np.clip((rr - np.abs(b)) / 1.5, 0, 1) * np.clip((s - uc) / 2, 0, 1) * (s < L); k = np.clip(1.5 * (1 - np.sqrt(((s - L) / (rr * .42)) ** 2 + (b / rr) ** 2)) * rr * .42 / 1.5, 0, 1); alfa = np.maximum(yan, k)
    isik = .50 + .56 * np.clip(-n * .55 + nz * .80, 0, 1) - .10 * np.clip(n, 0, 1) + .022 * g; isik = np.where(k > 0, 1.0 + .015 * g, isik); isik *= np.where(s < uc + R * .5, 1.08, 1); c = (RENK[renk] * .82 + .16)[None, None] * isik[..., None]
    a2 = np.radians(aci - 24); s2 = X * np.cos(a2) + Y * np.sin(a2); b2 = -X * np.sin(a2) + Y * np.cos(a2); G = np.zeros((N, N), np.float32); ham = ((np.abs(b2) < R * .92) & (s2 > 0) & (s2 < L * .86)).astype(np.float32)
    for sg, d0, d1 in ((4, 0, 90), (13, 90, 260), (28, 260, 900)): G += cv2.GaussianBlur(ham, (0, 0), sg) * np.clip((s2 - d0 + 40) / 80, 0, 1) * (1 - np.clip((s2 - d1 + 40) / 80, 0, 1))
    return np.clip(c, 0, 1)[..., ::-1].astype(np.float32), alfa.astype(np.float32), np.clip(G, 0, 1) * .55, (ux, uy)


class Sahne:
    def __init__(s, tahta=True): s.T = zemin() if tahta else None; s.L = takvim(plan()); s.i = 0; s.CB = {}; s.uclar = [s.uc(f / FPS) for f in range(int(SURE * FPS) + 1)]
    def uc(s, t):
        """Çubuğun ucu: çizerken hamlenin ucunda, aralarda havada kalkık."""
        son = None
        for a, b, h, ad in s.L:
            if a <= t <= b: o = (t - a) / max(b - a, 1e-4); return (*h.uc_yeri(o), h.renk, 0.0, ad)
            if t < a:
                if son is None or a - son[0] > 1.2 and not (t - son[0] < .25 or a - t < .3): return None
                u = np.clip((t - son[0]) / max(a - son[0], 1e-4), 0, 1); u = u * u * (3 - 2 * u); p, q = son[1].uc_yeri(1), h.uc_yeri(0); kalk = np.sin(np.pi * u) * min(1, (a - son[0]) * 6); return (p[0] * (1 - u) + q[0] * u, p[1] * (1 - u) + q[1] * u, (h if u > .5 else son[1]).renk, kalk, None)
            son = (b, h)
        return (*son[1].uc_yeri(1), son[1].renk, (t - son[0]) * 4, None) if t - son[0] < .3 else None

    def ilerle(s, t):
        while s.i < len(s.L):
            a, b, h, _ = s.L[s.i]
            if a > t: return
            o = 1.0 if t >= b else max((t - a) / (b - a), .02); w = s.T.sur(h, o)
            if w: s.T.yansit(*w)
            if o < 1: return
            s.i += 1

    def kare(s, f):
        t = f / FPS; s.ilerle(t); cx, cy, gw = kamera(t); z = EN / gw; gh = gw * BOY / EN; x0 = min(max(cx - gw / 2, 0), W - gw); y0 = min(max(cy - gh / 2, 0), H - gh)
        X, Y = int(max(0, x0 - 6)), int(max(0, y0 - 6)); K = s.T.kare[Y:int(min(H, y0 + gh + 8)), X:int(min(W, x0 + gw + 8))]
        if z < .95: K = cv2.GaussianBlur(K, (0, 0), .42 / z)
        I = cv2.warpAffine(K, np.float32([[z, 0, (X - x0) * z], [0, z, (Y - y0) * z]]), (EN, BOY), flags=cv2.INTER_CUBIC if z > .95 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).astype(np.float32) / 255
        if not KALEM: s.toz(I, f, x0, y0, z)
        u = s.uclar[f]
        if u and CUBUK:
            ad = tuple(np.round(u[2], 3)); 
            if ad not in s.CB: s.CB[ad] = cubuk(next(k for k, v in RENK.items() if np.allclose(v, u[2])))
            C, A, G, (ux, uy) = s.CB[ad]; m = z * 1.0 * (1 + .10 * u[3]); x = (u[0] - x0) * z - 10 * u[3] * z; y = (u[1] - y0) * z - 34 * u[3] * z; sall = .05 * np.sin(f * .55); ca, sa = np.cos(sall) * m, np.sin(sall) * m; M = np.float32([[ca, -sa, x - ca * ux + sa * uy], [sa, ca, y - sa * ux - ca * uy]]); Mg = M.copy(); Mg[:, 2] += [30 * u[3] * z, 62 * u[3] * z]
            w = lambda q, N: cv2.warpAffine(q, N, (EN, BOY), flags=cv2.INTER_AREA if m < .6 else cv2.INTER_LINEAR); a = w(A, M)[..., None]; I *= 1 - w(G, Mg)[..., None]; I = I * (1 - a) + w(C, M) * a
        return np.clip(I * 255 + s.serpme(f), 0, 255).astype(np.uint8)

    def serpme(s, f): r = np.random.default_rng(f % 9); return cv2.resize(r.normal(0, .8 if KALEM else 1.5, (BOY // 2, EN // 2)).astype(np.float32), (EN, BOY))[..., None]

    def toz(s, I, f, x0, y0, z):
        """Uçtan dökülen tebeşir tozu: küçük taneler, yer çekimiyle süzülür."""
        for g in range(max(0, f - 26), f + 1):
            u = s.uclar[g]
            if not u or u[4] is None: continue
            r = np.random.default_rng(g * 7 + 1)
            for _ in range(5 if CUBUK else 3):
                e = (f - g) / FPS; vx, vy = r.normal(0, 60), r.uniform(-30, 90); omur = r.uniform(.3, .85); px = (u[0] + r.normal(0, 14) + vx * e - x0) * z; py = (u[1] + 8 + vy * e + 520 * e * e - y0) * z; R = max(.7, r.uniform(1.0, 3.0) * z)
                if e > omur or not (2 < px < EN - 3 and 2 < py < BOY - 3): continue
                cv2.circle(I, (int(px * 16), int(py * 16)), int(R * 16), tuple(float(v) for v in u[2][::-1] * (.80 * (1 - e / omur) + .12)), -1, cv2.LINE_AA, 4)


if __name__ == '__main__':
    t0 = time.time(); k = sys.argv[1]; S = Sahne(k != 'olay')
    if k == 'kare':
        for t in map(float, sys.argv[2].split(',')): cv2.imwrite(f'cikti/k-{t:05.2f}.jpg', S.kare(int(t * FPS)), [1, 90])
    elif k == 'parca':
        import subprocess; a, b = int(sys.argv[2]), min(int(sys.argv[3]), int(SURE * FPS)); p = subprocess.Popen(f'ffmpeg -loglevel error -y -f rawvideo -pix_fmt bgr24 -s {EN}x{BOY} -r {FPS} -i - -c:v libx264 -crf 17 -preset veryfast -threads 2 -pix_fmt yuv420p cikti/p-{a:04d}.mp4'.split(), stdin=subprocess.PIPE)
        for f in range(a, b): p.stdin.write(S.kare(f).tobytes())
        p.stdin.close(); assert p.wait() == 0
    elif k == 'olay':
        H_ = [[a, b, h.w, h.top, float(h.p.mean()), ad, int(h.kati < .9), float(kamera((a + b) / 2)[2])] for a, b, h, ad in S.L]; json.dump(dict(sure=SURE, kalem=KALEM, anlatim=getattr(_D, 'ANLATIM', False), olay=H_), open('cikti/olay.json', 'w'))
    print(k, sys.argv[2:], round(time.time() - t0, 1), 'sn')
