"""Kare + ışıma + renk + yazı -> video.  python post.py <kareler> <çıktı> k/n | --still t1,t2 <çıktı klasörü>"""
import sys, os, subprocess, math, functools, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
import timeline as T
SRC = sys.argv[1]; W, H = 1080, 1920; HERE = os.path.dirname(os.path.abspath(__file__)); BR = T.CHESSLAB + '/chess-shorts/assets/'
GOLD, WHITE, ICE, RED, DIM = (255, 196, 92), (250, 244, 234), (150, 214, 255), (255, 74, 48), (190, 182, 170)
LEFT = 72
@functools.lru_cache(None)
def font(name, size): return ImageFont.truetype(f'{HERE}/fonts/{name}.ttf' if name[:3] != 'Pop' else f'{BR}fonts/{name}.ttf', size)
clamp = lambda x, a=0., b=1.: max(a, min(b, x)); prog = lambda t, a, b: clamp((t - a) / (b - a)); eout = lambda x: 1 - (1 - x) ** 4; ease = lambda x: x * x * (3 - 2 * x)
def blend(f, mask, x, y, col, k=1.):
    """mask (0..1) -> kareye renkle bas"""
    h, w = mask.shape; x0, y0 = max(0, x), max(0, y); x1, y1 = min(W, x + w), min(H, y + h)
    if x1 <= x0 or y1 <= y0 or k <= 0: return
    a = (mask[y0 - y:y1 - y, x0 - x:x1 - x] * k)[..., None]; f[y0:y1, x0:x1] = f[y0:y1, x0:x1] * (1 - a) + np.array(col[::-1], np.float32) * a
@functools.lru_cache(4096)
def glyph(ch, fn, size, pad=14):
    ft = font(fn, size); asc, desc = ft.getmetrics(); w = int(ft.getlength(ch)) + 2 * pad; im = Image.new('L', (max(1, w), asc + desc), 0); ImageDraw.Draw(im).text((pad, asc), ch, font=ft, fill=255, anchor='ls'); return np.asarray(im, np.float32) / 255, asc
@functools.lru_cache(512)
def line_mask(s, fn, size, track, blur=0, grow=0):
    ft = font(fn, size); asc, desc = ft.getmetrics(); P = 70; w = int(width(s, fn, size, track)) + 2 * P; im = Image.new('L', (w, asc + desc + 2 * P), 0); d = ImageDraw.Draw(im); x = P
    for i, c in enumerate(s): d.text((x, P + asc), c, font=ft, fill=255, anchor='ls', stroke_width=grow); x += adv(s, i, fn, size) + track
    a = np.asarray(im, np.float32) / 255; return (cv2.GaussianBlur(a, (0, 0), blur) if blur else a), P, asc
def adv(s, i, fn, size): ft = font(fn, size); return ft.getlength(s[i:i + 2]) - ft.getlength(s[i + 1:i + 2]) if i + 1 < len(s) else ft.getlength(s[i])
def width(s, fn, size, track=0): return sum(adv(s, i, fn, size) for i in range(len(s))) + track * (len(s) - 1)
def fit(s, fn, size, maxw, track=0):
    while width(s, fn, size, track) > maxw: size -= 2
    return size
def title(f, t, a, b, s, fn, size, y, col=WHITE, x=None, align='c', track=0, stag=.028, rise=.5, shadow=.75, tout=.28):
    """Harf harf, görünmez bir çizginin altından yükselen yazı. y: taban çizgisi."""
    if not a <= t < b: return
    w = width(s, fn, size, track); X = (W - w) / 2 if align == 'c' else (LEFT if x is None else x); out = 1 - ease(prog(t, b - tout, b))
    kin = prog(t, a, a + rise)
    for bl, g, k in ((26, 6, shadow), (7, 2, shadow * .8)):
        m, P, asc = line_mask(s, fn, size, track, bl, g); blend(f, m, int(X) - P, y - asc - P, (0, 0, 0), k * kin * out)
    for i, c in enumerate(s):
        p = eout(prog(t, a + i * stag, a + i * stag + rise)); g, asc = glyph(c, fn, size)
        if p > 0 and c != ' ':
            sh = int(round((1 - p) * size * 1.05)); m = g if sh == 0 else np.vstack([np.zeros((sh, g.shape[1]), np.float32), g[:-sh] if sh < g.shape[0] else g[:0]])[:g.shape[0]]
            c_ = col[i] if isinstance(col, list) else col; blend(f, m, int(round(X)) - 14, y - asc, c_, min(1, p * 1.6) * out)
        X += adv(s, i, fn, size) + track
def rule(f, t, a, b, y, w=120, col=GOLD, x=None):
    if not a <= t < b: return
    p = eout(prog(t, a, a + .6)) * (1 - ease(prog(t, b - .28, b))); L = int(w * p); x0 = (W - L) // 2 if x is None else x
    if L > 0: blend(f, np.ones((4, L), np.float32), x0, y, col)
# ---------------------------------------------------------------- altyazı
CAPF, CAPS, CAPY = 'Barlow700', 70, 1500
def groups():
    out = []
    for line in T.words():
        g = []
        for w in line:
            if g and (width(' '.join(x[0] for x in g + [w]), CAPF, CAPS) > 800 or (g[-1][0][-1] in ',.' and len(g) > 1)): out.append(g); g = []
            g.append(w)
        if len(g) == 1 and out and out[-1][-1] in line and len(out[-1]) > 2 and out[-1][-1][0][-1] not in ',.': g = [out[-1].pop()] + g
        out.append(g)
    return out
G = groups(); CUTS = [s[1] for s in __import__('shots').SHOTS[1:]]
def caption(f, t):
    for i, g in enumerate(G):
        a = g[0][1] - .08; nx = G[i + 1][0][1] - .08 if i + 1 < len(G) else 99; e = min([nx, g[-1][2] + .32] + [c for c in CUTS if g[-1][2] - .12 <= c])
        if not a <= t < e: continue
        k = min(1, (t - a) / .10) * (min(1, (e - t) / .10) if nx - e > .05 else 1); s = ' '.join(w[0] for w in g); x = (W - width(s, CAPF, CAPS)) / 2; dy = int(12 * (1 - eout(prog(t, a, a + .2))))
        for bl, gr, q in ((22, 8, .85), (6, 3, .8)): m, P, asc = line_mask(s, CAPF, CAPS, 0, bl, gr); blend(f, m, int(x) - P, CAPY - asc - P + dy, (0, 0, 0), q * k)
        cold = T.COLD[0] <= t < T.COLD[1]
        for w, ws, we in g:
            m, P, asc = line_mask(w, CAPF, CAPS, 0); said = t >= ws - .04; now = said and t < we + .06
            hot = RED if w.lower().startswith('mayın') else (ICE if cold else GOLD); c = hot if now or (said and hot == RED) else WHITE
            blend(f, m, int(round(x)) - P, CAPY - asc - P + dy, c, k * (1 if said else .42)); x += width(w + ' ', CAPF, CAPS)
        return
# ---------------------------------------------------------------- hamle künyesi
HEAD = [(2.75, 3.68, 'OYNANAN OYUN', GOLD), (18.45, 23.1, "ŞAH c1'DE KALSAYDI", GOLD), (30.2, 43.95, 'KAÇAN FIRSAT', ICE), (51.65, 57.4, 'OYNANAN OYUN', GOLD), (63.6, 65.15, 'OYNANAN OYUN', GOLD)]
MOVE = [(2.75, 3.68, '26.', 'Şd2', '??'), (20.35, 21.18, '26…', 'Axe5', ''), (21.18, 21.76, '27.', 'Kxg8', ''), (21.76, 22.5, '27…', 'Kxg8', ''), (22.5, 23.1, '28.', 'Kxe5', '+'),
        (31.0, 33.8, '26…', 'Axe5', '!'), (33.8, 35.9, '27.', 'Kxg8', ''), (35.9, 38.15, '27…', 'Axc4+', '!'), (38.15, 39.6, '28.', 'Şd3', ''), (39.6, 40.8, '28…', 'Ab2+', '!'), (40.8, 42.4, '29.', 'Şd2', ''), (42.4, 43.95, '29…', 'Kxg8', ''),
        (51.65, 55.4, '26…', 'a4', '??'), (55.4, 57.4, '27.', 'Şe2', ''), (63.6, 65.15, '38.', 'Ke7+', '')]
def plate(f, t):
    for a, b, s, c in HEAD:
        if a <= t < b:
            title(f, t, a, b, s, 'Barlow700', 34, 236, c, align='l', x=LEFT + 26, track=4, stag=.012, rise=.35); p = eout(prog(t, a, a + .4)) * (1 - prog(t, b - .2, b)); h = int(150 * p) if a != 30.2 or t > 31 else int(38 * p)
            if h > 0: blend(f, np.ones((h, 5), np.float32), LEFT, 206, c)
    for a, b, no, mv, q in MOVE:
        if a <= t < b:
            if q == '+': q = ''
            title(f, t, a, b, no, 'BarlowC500', 60, 338, DIM, align='l', x=LEFT + 26, stag=.02, rise=.25, tout=.08); x = LEFT + 26 + width(no, 'BarlowC500', 60) + 16
            title(f, t, a + .04, b, mv, 'Anton', 92, 340, WHITE, align='l', x=x, stag=.025, rise=.3, tout=.08); x += width(mv, 'Anton', 92) + 8
            if q: title(f, t, a + .22, b, q, 'Anton', 92, 340, RED if '?' in q else ICE, align='l', x=x, stag=.05, rise=.22, tout=.08)
# ---------------------------------------------------------------- piyon göstergesi
def pawn_mask(h=74):
    im = Image.new('L', (h * 4, h * 4 + 16), 0); d = ImageDraw.Draw(im); c = h * 2; u = h * 4 / 100
    d.ellipse((c - 17 * u, 4 * u, c + 17 * u, 38 * u), fill=255); d.rounded_rectangle((c - 20 * u, 38 * u, c + 20 * u, 45 * u), 3 * u, fill=255); d.polygon([(c - 10 * u, 44 * u), (c + 10 * u, 44 * u), (c + 22 * u, 82 * u), (c - 22 * u, 82 * u)], fill=255); d.rounded_rectangle((c - 30 * u, 82 * u, c + 30 * u, 97 * u), 5 * u, fill=255)
    return cv2.resize(np.asarray(im, np.float32) / 255, (h, h + 4), interpolation=cv2.INTER_AREA)
PM = pawn_mask()
PCAP = [m['t0'] + .62 * (m['t1'] - m['t0']) for m in T.DAL['oyun'] if m['cap'] in ('f7', 'e6', 'a5')]; assert len(PCAP) == 3
LAPSE = [m for m in T.DAL['oyun'] if m['t0'] > 57 and m['t0'] < 62.9]
def lapse(f, t):
    a, b = 57.7, 62.8
    if not a <= t < b: return
    k = prog(t, a, a + .25) * (1 - prog(t, b - .2, b)); done = sum(t >= m['t0'] for m in LAPSE); no = 27 + done // 2
    title(f, t, a, b, 'HAMLE', 'Barlow700', 34, 236, GOLD, align='l', x=LEFT + 26, track=5, stag=.02); blend(f, np.ones((150, 5), np.float32), LEFT, 206, GOLD, k)
    m, P, asc = line_mask(str(no), 'Anton', 118, 0); s, *_ = line_mask(str(no), 'Anton', 118, 0, 20, 4); blend(f, s, LEFT + 22 - P, 360 - asc - P, (0, 0, 0), .6 * k); blend(f, m, LEFT + 22 - P, 360 - asc - P, WHITE, k)
    title(f, t, a + .1, b, 'SİYAHIN PİYONLARI', 'Barlow700', 34, 236, DIM, align='l', x=434, track=3, stag=.012)
    for i in range(6):
        x = 430 + i * 68; j = i - 3; dead = 0
        if j >= 0: tc = PCAP[2 - j]; dead = prog(t, tc, tc + .35); hot = math.exp(-max(0, t - tc) * 5) if t >= tc else 0
        else: hot = 0
        dy = int(26 * ease(dead)); blend(f, PM, x, 262 + dy, tuple(int(WHITE[q] * (1 - hot) + RED[q] * hot) for q in range(3)), k * (1 - .84 * dead) * prog(t, a + .1 + i * .04, a + .3 + i * .04))
# ---------------------------------------------------------------- büyük anlar
def slam(f, t, a, b, s, size, y, col, fn='Anton', track=0):
    if not a <= t < b: return
    p = prog(t, a, a + .16); sc = 1 + .5 * (1 - p) ** 3 + .010 * (t - a); out = 1 - ease(prog(t, b - .25, b)); m, P, asc = line_mask(s, fn, size, track); h, w = m.shape; bh = int(h * 1.6); M = cv2.getRotationMatrix2D((w / 2, h / 2), 0, sc); M[0, 2] += W / 2 - w / 2; M[1, 2] += bh / 2 - h / 2
    big = cv2.warpAffine(m, M, (W, bh), flags=cv2.INTER_LINEAR); y0 = int(y - asc - P - (bh - h) / 2 + 0); gl = cv2.GaussianBlur(big, (0, 0), 24)
    blend(f, np.clip(cv2.GaussianBlur(big, (0, 0), 18) * 1.7, 0, 1), 0, y0, (0, 0, 0), .8 * p * out)
    yy = max(0, y0); f[yy:y0 + bh] += gl[yy - y0:, :, None] * np.array(col[::-1], np.float32) * .30 * p * out; blend(f, big, 0, y0, col, p * out)
    q = (t - a - .35) / .8
    if 0 < q < 1.3: xx = np.arange(W)[None] / W; yy_ = np.linspace(0, 1, bh)[:, None]; band = np.exp(-((xx - q + yy_ * .15) / .05) ** 2).astype(np.float32); blend(f, big * band, 0, y0, (255, 255, 255), .8 * out)
def overlays(f, t):
    # kanca başlığı
    title(f, t, 3.80, 5.42, 'İKİ ŞAMPİYON,', 'Anton', 116, 300, WHITE, stag=.02, rise=.35); title(f, t, 3.98, 5.42, 'İKİ HATA', 'Anton', 168, 512, RED, stag=.03, rise=.35)
    title(f, t, 5.75, 8.85, 'Soçi', 'PlayfairI', 120, 270, GOLD, stag=.05); rule(f, t, 5.95, 8.85, 306, 150); title(f, t, 6.05, 8.85, 'DÜNYA ŞAMPİYONLUĞU MAÇI', 'Barlow700', 44, 372, WHITE, track=5, stag=.012); title(f, t, 6.35, 8.85, '6. OYUN', 'Barlow600', 38, 424, DIM, track=8, stag=.02)
    title(f, t, 9.05, 10.68, 'Magnus', 'PlayfairI', 92, 270, GOLD, stag=.035); title(f, t, 9.3, 10.68, 'DÜNYA ŞAMPİYONU · BEYAZ', 'Barlow700', 40, 336, WHITE, track=5, stag=.010)
    title(f, t, 10.85, 13.0, 'Viswanathan', 'PlayfairI', 92, 270, GOLD, stag=.03); title(f, t, 11.1, 13.0, 'ESKİ DÜNYA ŞAMPİYONU · SİYAH', 'Barlow700', 40, 336, WHITE, track=4, stag=.010)
    title(f, t, 27.75, 29.9, 'KAÇAN', 'Anton', 176, 340, WHITE, stag=.045, track=6); title(f, t, 27.95, 29.9, 'FIRSAT', 'Anton', 176, 560, ICE, stag=.045, track=6)
    slam(f, t, 44.05, 46.42, '+2 PİYON', 210, 420, WHITE); title(f, t, 44.45, 46.42, 'SİYAH İKİ PİYON ÖNDE', 'Barlow700', 46, 510, ICE, track=6, stag=.012)
    if 46.45 <= t < 47.8:
        k = min(1, (t - 46.45) / .08) * (1 - prog(t, 47.6, 47.8)); im = Image.new('L', (150, 96), 0); d = ImageDraw.Draw(im); o = int(10 * math.sin(t * 22))
        for x in (76 + o, 12 + o): d.polygon([(x, 48), (x + 56, 10), (x + 56, 86)], fill=255)
        blend(f, np.asarray(im, np.float32) / 255, W // 2 - 75, 250, WHITE, k); title(f, t, 46.5, 47.8, 'BU HİÇ OYNANMADI', 'Barlow700', 52, 420, WHITE, track=6, stag=.008, rise=.25)
    slam(f, t, 65.28, 66.18, 'ANAND TERK ETTİ', fit('ANAND TERK ETTİ', 'Anton', 170, 860), 440, WHITE)
    title(f, t, 69.4, 71.6, 'CARLSEN', 'Barlow700', 44, 310, WHITE, align='l', x=215, track=5, stag=.02, tout=.1); title(f, t, 69.5, 71.6, 'ANAND', 'Barlow700', 44, 310, DIM, align='l', x=W - 215 - width('ANAND', 'Barlow700', 44, 5), track=5, stag=.02, tout=.1)
    title(f, t, 69.5, 71.6, '6,5 – 4,5', 'Anton', 190, 520, [GOLD] * 3 + [DIM] * 6, stag=.03, tout=.1); title(f, t, 69.9, 71.6, 'Carlsen unvanını korudu', 'PlayfairI', 62, 620, GOLD, stag=.012, tout=.1)
    plate(f, t); lapse(f, t); caption(f, t)
wm = Image.open(BR + 'brand/watermark.png').convert('RGBA'); wm = wm.crop(wm.getbbox()); A = np.asarray(wm.getchannel('A'), np.float32); A /= A.max()
def knight(h): return cv2.resize(A, (int(A.shape[1] * h / A.shape[0]), h), interpolation=cv2.INTER_AREA)
KN, KNB = knight(74), knight(330)
def logo(f):
    x, y = W - 176, 176; blend(f, KN, x + 52 - KN.shape[1] // 2, y, WHITE, .62); m, P, asc = line_mask('CHESSLAB', 'PoppinsBold' if 0 else 'Poppins-Bold', 21, 1); blend(f, m, x + 52 - m.shape[1] // 2, y + 104 - asc - P, WHITE, .62)
def endcard(f, t):
    a = T.CARD; p = eout(prog(t, a, a + .6)); q = (t - a - .5) / 1.0; f *= 1 - .93 * prog(t, a, a + .25); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); g = np.exp(-(((xx - W / 2) / 420) ** 2 + ((yy - 830) / 520) ** 2))[..., None]; f += g * np.array([10, 26, 52], np.float32) * p
    s = 1.10 - .10 * p + .01 * (t - a); k = cv2.resize(KNB, None, fx=s, fy=s, interpolation=cv2.INTER_LINEAR); blend(f, k, W // 2 - k.shape[1] // 2, 780 - k.shape[0] // 2, GOLD, p)
    if 0 < q < 1.4: h, w = k.shape; band = np.exp(-((np.arange(w)[None] / w - q + np.linspace(0, .3, h)[:, None]) / .09) ** 2).astype(np.float32); blend(f, k * band, W // 2 - w // 2, 780 - h // 2, (255, 255, 255), .85)
    title(f, t, a + .15, 99, 'CHESSLAB', 'Poppins-ExtraBold', 124, 1090, [WHITE] * 5 + [GOLD] * 3, stag=.035, shadow=0); rule(f, t, a + .4, 99, 1128, 220); title(f, t, a + .5, 99, 'ABONE OL', 'Barlow700', 54, 1212, WHITE, track=14, stag=.03, shadow=0)
    f *= 1 - ease(prog(t, T.DUR - .35, T.DUR))
# ---------------------------------------------------------------- renk ve ışıma
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); VG = (1 - .34 * np.clip(((xx / W - .5) ** 2 * 1.5 + (yy / H - .5) ** 2 * 1.25) * 2, 0, 1) ** 1.3)[..., None]
SCR = (.30 * np.exp(-((yy - 1490) / 130) ** 2) + .30 * np.exp(-((yy - 260) / 190) ** 2))[..., None]
rg = np.random.default_rng(1); GR = [cv2.GaussianBlur(rg.standard_normal((H, W)).astype(np.float32), (0, 0), .8)[..., None] * 2.6 for _ in range(8)]
def grade(f, t, n):
    lm = f @ np.array([.11, .59, .30], np.float32); red = np.clip((f[..., 2] - np.maximum(f[..., 1], f[..., 0]) - 70) / 90, 0, 1)[..., None]           # kızılı doyur: mayın pembeleşmesin
    f = lm[..., None] + (f - lm[..., None]) * (1.02 + .5 * red); f = np.clip(f, 0, 255)
    s = cv2.resize(f, (W // 4, H // 4), interpolation=cv2.INTER_AREA); mx = s.max(2, keepdims=True); mn = s.min(2, keepdims=True); hot = np.clip((mx - 165) / 90, 0, 1) * np.clip((mx - mn - 60) / 110, .10, 1); b = s * hot
    bl = sum(k * cv2.GaussianBlur(b, (0, 0), q) for q, k in ((3, .30), (11, .34), (36, .42))); f = 255 - (255 - f) * (255 - np.clip(cv2.resize(bl, (W, H), interpolation=cv2.INTER_LINEAR), 0, 255)) / 255
    x = np.clip(f / 255, 0, 1); f = 255 * (x * .80 + .20 * (x * x * (3 - 2 * x))) ** .84; f *= VG
    return f + GR[n % 8] * (.6 + .4 * np.exp(-((lm[..., None] - 70) / 70) ** 2))
def frame(n):
    t = n / T.FPS; i = min(n, int(round(T.CARD * T.FPS)) - 1); f = cv2.imread(f'{SRC}/{i:05d}.png')
    if f is None: raise SystemExit(f'kare yok {i}')
    if f.shape[1] != W: f = cv2.resize(f, (W, H), interpolation=cv2.INTER_CUBIC)
    f = f.astype(np.float32)
    if t >= T.CARD: f = cv2.GaussianBlur(f, (0, 0), 1 + 30 * prog(t, T.CARD, T.CARD + .3))
    if 46.45 <= t < 47.75:                                     # geri sarma: renk kayması ve bant
        k = math.sin(math.pi * prog(t, 46.45, 47.75)); d = int(9 * k); r = np.random.default_rng(n); f[..., 2] = np.roll(f[..., 2], d, 1); f[..., 0] = np.roll(f[..., 0], -d, 1)
        for _ in range(int(7 * k)): y = int(r.integers(0, H - 60)); h = int(r.integers(6, 46)); f[y:y + h] = np.roll(f[y:y + h], int(r.integers(-46, 46)), 1)
        f *= (.93 + .07 * np.sin(yy * 1.6 + t * 60))[..., None]
    f = grade(f, t, n)
    if 27.45 <= t < 27.95: q = prog(t, 27.45, 27.95); f += (np.exp(-((xx / W + yy / H * .25 - q * 1.7 + .1) / .16) ** 2) * (1 - q))[..., None] * np.array([255, 190, 110], np.float32) * .9
    if T.BOOM <= t < T.BOOM + .3: f += np.array([90, 150, 255], np.float32) * (1 - (t - T.BOOM) / .3) ** 2 * .75
    if t < T.CARD:
        f *= 1 - SCR; np.clip(f, 0, 255, out=f); overlays(f, t); logo(f)
        if t < .12: f *= .6 + .4 * t / .12
    else: np.clip(f, 0, 255, out=f); endcard(f, t)
    return np.clip(f, 0, 255).astype(np.uint8)
if __name__ == '__main__':
    if sys.argv[2] == '--still':
        os.makedirs(sys.argv[4], exist_ok=True)
        for x in sys.argv[3].split(','): cv2.imwrite(f'{sys.argv[4]}/{float(x):05.2f}.png', frame(int(round(float(x) * T.FPS))))
    else:
        cv2.setNumThreads(1); a, b = map(int, sys.argv[3].split('/')); N = int(round(T.DUR * T.FPS)); r = range(N * a // b, N * (a + 1) // b)
        p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(T.FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-qp', '0', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', '-threads', '1', f'{sys.argv[2]}_{a}.mkv'], stdin=subprocess.PIPE)
        for n in r: p.stdin.write(frame(n).tobytes())
        p.stdin.close(); sys.exit(p.wait())
