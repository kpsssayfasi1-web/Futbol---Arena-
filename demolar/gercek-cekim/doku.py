"""Yüzey dokuları: ceviz ve akçaağaç tahta (tek 4096 görsel), pürüzlülük, ahşap damarı, altın sikke kabartması."""
import cv2, numpy as np
from pathlib import Path
OUT = Path(__file__).parent / 'uretim'; OUT.mkdir(exist_ok=True)
rng = np.random.default_rng(7)

def noise(h, w, cy, cx):
    """Düşük çözünürlüklü gürültüyü büyütür: cy, cx hücre sayısı (tane yönünü oranı belirler)."""
    n = rng.standard_normal((max(2, int(cy)) + 3, max(2, int(cx)) + 3)).astype(np.float32)
    return cv2.resize(n, (w, h), interpolation=cv2.INTER_CUBIC)

def plank(h, w, dark):
    """Tek parça ahşap; damar yatay (x) yönünde. Renk doğrusal değil, sRGB 0..1."""
    y = np.linspace(0, 1, h, dtype=np.float32)[:, None]; asp = w / h
    warp = noise(h, w, 1, .55 * asp) * .055 + noise(h, w, 3, .7 * asp) * .007 + noise(h, w, 9, 2 * asp) * .003
    ring = (y + warp) * rng.uniform(6, 13) + rng.uniform(0, 9)
    f = ring - np.floor(ring); band = np.where(f < .82, f / .82, (1 - f) / .18) ** 1.6
    fibre = noise(h, w, h / 3, 5 * asp) * .5 + noise(h, w, h / 7, 9 * asp) * .5
    pores = np.clip(noise(h, w, h / 2.2, 16 * asp) - 1.15, 0, 1)
    tone = noise(h, w, 2, 2 * asp) * .05 + rng.uniform(-.07, .07)
    if dark: a, b, k = np.array([.475, .325, .215]), np.array([.300, .188, .118]), .75
    else: a, b, k = np.array([.900, .745, .535]), np.array([.785, .590, .380]), .55
    m = np.clip(band * k + fibre * (.13 if dark else .09) + .12, 0, 1)[..., None]
    c = a * (1 - m) + b * m
    c = c * (1 + tone[..., None]) * (1 - pores[..., None] * (.55 if dark else .22))
    return np.clip(c, 0, 1).astype(np.float32), pores + fibre * .12

N, SPAN = 4096, 9.5; U = N / SPAN
px = lambda v: int(round((v + SPAN / 2) * U))
col = np.zeros((N, N, 3), np.float32); hgt = np.zeros((N, N), np.float32)
# çerçeve: dört uzun ceviz parça, gönye birleşim
long_ = [plank(px(-3.9), N, True) for _ in range(4)]
fr = px(-4) + 6
yy, xx = np.mgrid[0:N, 0:N]
for i, (c, p) in enumerate(long_):
    c = c * .62; full = np.zeros_like(col); fp = np.zeros_like(hgt); h = c.shape[0]; full[:h] = c; fp[:h] = p
    full = np.rot90(full, i); fp = np.rot90(fp, i)
    d = [yy, xx, N - 1 - yy, N - 1 - xx][i]; m = d <= np.minimum.reduce([yy, xx, N - 1 - yy, N - 1 - xx])
    col[m] = full[m]; hgt[m] = fp[m]
for r in range(8):
    for f in range(8):
        dark = (r + f) % 2 == 1; x0, x1, y0, y1 = px(f - 4), px(f - 3), px(r - 4), px(r - 3)
        c, p = plank(y1 - y0, x1 - x0, dark)
        col[y0:y1, x0:x1] = c; hgt[y0:y1, x0:x1] = p
joint = np.zeros((N, N), np.float32)
for i in range(9):
    q = px(i - 4)
    cv2.line(joint, (q, px(-4)), (q, px(4)), 1, 3); cv2.line(joint, (px(-4), q), (px(4), q), 1, 3)
col *= (1 - .62 * cv2.GaussianBlur(joint, (0, 0), 1.1)[..., None].clip(0, 1))
# pirinç ince kakma ve harfler
brass = np.zeros((N, N), np.uint8); a, b = px(-4.09), px(4.09); cv2.rectangle(brass, (a, a), (b, b), 255, 9, cv2.LINE_AA)
from PIL import Image, ImageDraw, ImageFont
im = Image.fromarray(brass); dr = ImageDraw.Draw(im); ft = ImageFont.truetype(str(Path(__file__).parent / 'assets/Poppins-SemiBold.ttf'), int(.23 * U))
for i in range(8):
    dr.text((px(i - 3.5), px(4.42)), 'abcdefgh'[i], 210, font=ft, anchor='mm'); dr.text((px(-4.42), px(3.5 - i)), str(i + 1), 210, font=ft, anchor='mm')
brass = np.asarray(im).astype(np.float32) / 255
col = col * (1 - brass[..., None]) + np.array([.86, .66, .36], np.float32) * brass[..., None]
# pürüzlülük: vernik, hafif el izleri, ince çizikler
smud = noise(N, N, 14, 14) * .5 + noise(N, N, 40, 40) * .3
scr = np.zeros((N, N), np.float32)
for _ in range(420):
    x, y, an, l = rng.uniform(0, N), rng.uniform(0, N), rng.uniform(0, 6.28), rng.uniform(40, 420)
    cv2.line(scr, (int(x), int(y)), (int(x + np.cos(an) * l), int(y + np.sin(an) * l)), float(rng.uniform(.2, .8)), 1, cv2.LINE_AA)
rough = np.clip(.30 + .05 * smud + .16 * hgt.clip(-.4, 1) + .10 * scr + .25 * joint, .12, .9) * (1 - brass) + .26 * brass
cv2.imwrite(str(OUT / 'tahta.jpg'), (col[..., ::-1] * 255).round().astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 95])
cv2.imwrite(str(OUT / 'tahta_puruz.png'), cv2.resize((np.dstack([brass, rough, np.ones_like(rough)]) * 255).astype(np.uint8), (2048, 2048), interpolation=cv2.INTER_AREA))
# masa: koyu, geniş ceviz levha
t, tp = plank(1536, 2048, True); cv2.imwrite(str(OUT / 'masa.jpg'), ((t * .50)[..., ::-1] * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 93])

# sikke: boncuk dizisi, at başı kabartması, kenar pervazı -> normal haritası
M = 1024; logo = cv2.imread(str(Path(__file__).parent / 'assets/kapak-logo.png'), cv2.IMREAD_UNCHANGED)[20:420, 20:305]
al = logo[..., 3].astype(np.float32) / 255; lum = cv2.cvtColor(logo[..., :3], cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
s = 560 / al.shape[0]; al = cv2.resize(al, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC); lum = cv2.resize(lum, (al.shape[1], al.shape[0]), interpolation=cv2.INTER_CUBIC)
H = np.zeros((M, M), np.float32); oy, ox = (M - al.shape[0]) // 2, (M - al.shape[1]) // 2
sol = (al > .5).astype(np.uint8); dt = cv2.distanceTransform(sol, cv2.DIST_L2, 5); dome = np.sqrt(np.clip(dt / 60, 0, 1))
H[oy:oy + al.shape[0], ox:ox + al.shape[1]] = dome * .8 + sol * .25 + cv2.GaussianBlur(lum * al, (0, 0), 2) * .35
yy, xx = np.mgrid[0:M, 0:M]; r = np.hypot(xx - M / 2 + .5, yy - M / 2 + .5) / (M / 2); an = np.arctan2(yy - M / 2, xx - M / 2)
H += np.clip(1 - np.abs(r - .955) / .035, 0, 1) ** .5 * 1.1
nb = 72; k = (an / (2 * np.pi) * nb) % 1 - .5; d = np.hypot(k * 2 * np.pi * .865 / nb, r - .865) / .026; H += np.sqrt(np.clip(1 - d * d, 0, 1)) * .6
H = cv2.GaussianBlur(H, (0, 0), 2.2); gx, gy = cv2.Sobel(H, cv2.CV_32F, 1, 0, ksize=3) / 8, cv2.Sobel(H, cv2.CV_32F, 0, 1, ksize=3) / 8
n = np.dstack([-gx * 24, gy * 24, np.ones_like(gx)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
cv2.imwrite(str(OUT / 'sikke_norm.png'), cv2.resize(((n * .5 + .5)[..., ::-1] * 255).astype(np.uint8), (512, 512), interpolation=cv2.INTER_AREA))
cv2.imwrite(str(OUT / 'sikke_ao.png'), cv2.resize((np.clip(.62 + .45 * H, 0, 1) * 255).astype(np.uint8), (512, 512), interpolation=cv2.INTER_AREA))
