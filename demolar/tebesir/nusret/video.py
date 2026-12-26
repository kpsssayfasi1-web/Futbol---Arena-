"""video.py kare 1.2,5 | video.py parca 0 600 | video.py olay.  Kareler: tahta sırayla çizilir, kamera üstünde gezer."""
import sys, json, time, subprocess, cv2, numpy as np
import ders as D
EN, BOY, FPS = 1080, 1920, 30; SARS = D.z(59.17)
K = np.array(D.KAMERA, float); K[:, 3] = np.log(K[:, 3])


def pchip(t, x, y):
    h = np.diff(x); d = np.diff(y) / h; m = np.zeros_like(y); s = d[:-1] * d[1:] > 0
    m[1:-1][s] = 3 * (h[:-1] + h[1:])[s] / ((2 * h[1:] + h[:-1])[s] / d[:-1][s] + (h[1:] + 2 * h[:-1])[s] / d[1:][s]); i = np.clip(np.searchsorted(x, t) - 1, 0, len(h) - 1); u = np.clip((t - x[i]) / h[i], 0, 1)
    return (2 * u**3 - 3 * u**2 + 1) * y[i] + (u**3 - 2 * u**2 + u) * h[i] * m[i] + (3 * u**2 - 2 * u**3) * y[i + 1] + (u**3 - u**2) * h[i] * m[i + 1]


def kamera(t):
    x, y, w = (float(pchip(t, K[:, 0], K[:, i])) for i in (1, 2, 3)); w = float(np.exp(w)); e = t - SARS
    if 0 <= e < .5: g = w * .011 * np.exp(-e * 8); x += g * np.sin(e * 88); y += g * np.cos(e * 71)  # patlamada kısa sarsıntı
    return x, y, w


def takvim():
    L = []
    for ad, (a, b) in D.ZAMAN.items():
        hs = D.B[ad]; g = np.array([0. if h.ad == 'sil' else h.top ** .62 + 14 for h in hs]); k = np.r_[0, np.cumsum(g)] / g.sum() * (b - a) + a; L += [(k[i], k[i] + (k[i + 1] - k[i]) * .92, h, ad) for i, h in enumerate(hs)]
    return sorted(L, key=lambda q: q[0])


class Sahne:
    def __init__(s): s.T = D.zemin(); s.L = takvim(); s.i = 0
    def ilerle(s, t):
        while s.i < len(s.L):
            a, b, h, _ = s.L[s.i]
            if a > t: return
            o = 1.0 if t >= b or b - a < 1e-4 else max((t - a) / (b - a), .02); w = s.T.sur(h, o)
            if w: s.T.yansit(*w)
            if o < 1: return
            s.i += 1

    def kare(s, f):
        t = f / FPS; s.ilerle(t); cx, cy, gw = kamera(t); z = EN / gw; gh = gw * BOY / EN; W, H = D.W, D.H; x0 = min(max(cx - gw / 2, 0), W - gw); y0 = min(max(cy - gh / 2, 0), H - gh)
        X, Y = int(max(0, x0 - 6)), int(max(0, y0 - 6)); I = s.T.kare[Y:int(min(H, y0 + gh + 8)), X:int(min(W, x0 + gw + 8))]
        if z < .95: I = cv2.GaussianBlur(I, (0, 0), .42 / z)
        I = cv2.warpAffine(I, np.float32([[z, 0, (X - x0) * z], [0, z, (Y - y0) * z]]), (EN, BOY), flags=cv2.INTER_CUBIC if z > .95 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
        r = np.random.default_rng(f % 9); return np.clip(I + cv2.resize(r.normal(0, .8, (BOY // 2, EN // 2)).astype(np.float32), (EN, BOY))[..., None], 0, 255).astype(np.uint8)


if __name__ == '__main__':
    t0 = time.time(); k = sys.argv[1]; N = int(round(D.SURE * FPS))
    if k == 'kare':
        S = Sahne(); [cv2.imwrite(f'cikti/k-{float(t):05.2f}.jpg', S.kare(int(float(t) * FPS)), [1, 90]) for t in sys.argv[2].split(',')]
    elif k == 'parca':
        S = Sahne(); a, b = int(sys.argv[2]), min(int(sys.argv[3]), N); p = subprocess.Popen(f'ffmpeg -loglevel error -y -f rawvideo -pix_fmt bgr24 -s {EN}x{BOY} -r {FPS} -i - -c:v libx264 -crf 14 -preset veryfast -threads 2 -pix_fmt yuv420p cikti/p-{a:04d}.mp4'.split(), stdin=subprocess.PIPE)
        for f in range(a, b): p.stdin.write(S.kare(f).tobytes())
        p.stdin.close(); assert p.wait() == 0
    elif k == 'olay':
        json.dump(dict(sure=D.SURE, kesik=D.KESIK, sus=D.SUS, durak=D.DURAK, zaman=D.ZAMAN, olay=[[a, b, h.w, h.top, ad, int(h.ad_dolgu), kamera((a + b) / 2)[2]] for a, b, h, ad in takvim() if h.ad != 'sil']), open('cikti/olay.json', 'w'))
    print(k, sys.argv[2:], round(time.time() - t0, 1), 'sn')
