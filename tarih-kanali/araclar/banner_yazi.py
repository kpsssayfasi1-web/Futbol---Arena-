# Banner title style options on the user's banner; logo exports.
import math, random, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
S = '/tmp/claude-0/s/744081443849/scratchpad/'
NUN = S + 'font/Nunito.ttf'; INTER = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
NAVY = (22, 28, 64); CREAM = (255, 246, 228); GOLD = (255, 196, 64); ORANGE = (240, 140, 30); TURQ = (40, 214, 214)
W, H = 2560, 1440; SAFE = ((W - 1546) // 2, (H - 423) // 2, (W + 1546) // 2, (H + 423) // 2)

def nunito(size, w='Black'):
    f = ImageFont.truetype(NUN, size); f.set_variation_by_name(w); return f

def mask(text, f, sw=0, pad=60, tracking=0):
    """L-mode mask of text (with optional stroke), letter spacing in px"""
    widths = [f.getlength(c) for c in text]
    tw = int(sum(widths) + tracking * (len(text) - 1)); asc, desc = f.getmetrics()
    m = Image.new('L', (tw + 2 * pad, asc + desc + 2 * pad), 0); d = ImageDraw.Draw(m); x = pad
    for c, w in zip(text, widths):
        d.text((x, pad), c, font=f, fill=255, stroke_width=sw, stroke_fill=255); x += w + tracking
    return m

def solid(m, color): 
    im = Image.new('RGBA', m.size, color + (255,)); im.putalpha(m); return im

def faceted(m, light=(255, 222, 92), dark=(236, 128, 22), cell=40, seed=4):
    """low-poly gold fill: jittered triangle grid, shade by position + noise"""
    rnd = random.Random(seed); w, h = m.size; im = Image.new('RGBA', m.size); d = ImageDraw.Draw(im)
    pts = {}
    for j in range(-1, h // cell + 2):
        for i in range(-1, w // cell + 2):
            pts[i, j] = (i * cell + rnd.uniform(-.35, .35) * cell, j * cell + rnd.uniform(-.35, .35) * cell)
    for j in range(-1, h // cell + 1):
        for i in range(-1, w // cell + 1):
            a, b, c, e = pts[i, j], pts[i + 1, j], pts[i, j + 1], pts[i + 1, j + 1]
            for tri in ((a, b, e), (a, e, c)):
                cy = sum(p[1] for p in tri) / 3 / h; cx = sum(p[0] for p in tri) / 3 / w
                k = min(1, max(0, 0.1 + 0.7 * cy + 0.1 * cx + rnd.uniform(-.3, .3)))
                d.polygon(tri, fill=tuple(int(light[q] * (1 - k) + dark[q] * k) for q in range(3)) + (255,))
    im.putalpha(m); return im

def gradient(m, top, bot):
    w, h = m.size; a = np.linspace(0, 1, h)[:, None, None]
    arr = (np.array(top) * (1 - a) + np.array(bot) * a) * np.ones((1, w, 1))
    im = Image.fromarray(arr.astype(np.uint8)).convert('RGBA'); im.putalpha(m); return im

def glow(m, color, r, k=1.0):
    g = m.filter(ImageFilter.GaussianBlur(r)); g = g.point(lambda v: min(255, int(v * k)))
    return solid(g, color)

def title(text, f, fill, sw=14, depth=10, glow_c=None, glow_r=30, tracking=0, depth_c=(120, 52, 14)):
    m = mask(text, f, 0, tracking=tracking); ms = mask(text, f, sw, tracking=tracking)
    out = Image.new('RGBA', (m.width, m.height + depth + 20))
    if glow_c: out.alpha_composite(glow(ms, glow_c, glow_r, 1.3))
    sh = solid(ms.filter(ImageFilter.GaussianBlur(10)), (5, 8, 25)); sh.putalpha(sh.getchannel('A').point(lambda v: v * 0.7))
    out.alpha_composite(sh, (6, depth + 12))
    for k in range(depth, 0, -1): out.alpha_composite(solid(ms, NAVY), (0, k))
    for k in range(depth, 0, -1): out.alpha_composite(solid(m, depth_c), (0, k))  # extrusion
    out.alpha_composite(solid(ms, NAVY))
    out.alpha_composite(fill(m))
    return out

def plate_gem(w, h, color=TURQ):
    """turquoise faceted plate with pointed ends (like the logo's gem dot)"""
    SS = 3; im = Image.new('RGBA', (w * SS + 60, h * SS + 60)); d = ImageDraw.Draw(im); o = 30; W_, H_ = w * SS, h * SS; p = H_ * 0.5
    P = [(o + p, o), (o + W_ - p, o), (o + W_, o + H_ / 2), (o + W_ - p, o + H_), (o + p, o + H_), (o, o + H_ / 2)]
    d.polygon([(x + (x - o - W_ / 2) * 0.0, y) for x, y in P], fill=NAVY + (255,))
    Q = [(o + p + 14, o + 14), (o + W_ - p - 14, o + 14), (o + W_ - 18, o + H_ / 2), (o + W_ - p - 14, o + H_ - 14), (o + p + 14, o + H_ - 14), (o + 18, o + H_ / 2)]
    hi = tuple(min(255, int(c * 1.25 + 30)) for c in color); lo = tuple(int(c * 0.62) for c in color)
    mid_y = o + H_ / 2
    d.polygon([Q[5], Q[0], Q[1], Q[2]], fill=hi + (255,))  # top half light
    d.polygon([Q[5], Q[2], Q[3], Q[4]], fill=color + (255,))
    d.polygon([Q[5], Q[0], (Q[0][0] + 40, mid_y)], fill=tuple(min(255, c + 50) for c in hi) + (255,))
    d.polygon([Q[2], Q[3], (Q[3][0] - 40, mid_y)], fill=lo + (255,))
    d.polygon([Q[4], Q[3], (Q[3][0] - 40, mid_y), (Q[4][0] + 40, mid_y)], fill=tuple(int(c * 0.8) for c in color) + (255,))
    return im.resize((im.width // SS, im.height // SS), Image.LANCZOS)

def pill(w, h, fill=(18, 24, 58, 205), border=GOLD, bw=4):
    SS = 3; im = Image.new('RGBA', (w * SS, h * SS)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w * SS - 1, h * SS - 1), radius=h * SS // 2, fill=fill, outline=border + (255,), width=bw * SS)
    return im.resize((w, h), Image.LANCZOS)

def text_img(text, f, color, sw=0, stroke=NAVY, tracking=0):
    m = mask(text, f, 0, pad=20, tracking=tracking); out = Image.new('RGBA', m.size)
    if sw: out.alpha_composite(solid(mask(text, f, sw, pad=20, tracking=tracking), stroke))
    out.alpha_composite(solid(m, color)); return out

def fit(im, maxw):
    if im.width <= maxw: return im
    k = maxw / im.width; return im.resize((maxw, int(im.height * k)), Image.LANCZOS)

def put_c(base, im, cx, cy, maxw=None):
    if maxw: im = fit(im, maxw)
    base.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))

def base():
    b = Image.open(S + 'kanal/ham/banner.png').convert('RGB').resize((W, H), Image.LANCZOS)
    b = b.filter(ImageFilter.UnsharpMask(2, 60, 2))
    arr = np.asarray(b).astype(np.float32); yy = np.arange(H)[:, None]
    band = np.exp(-((yy - H / 2) / 300.0) ** 2) * np.exp(-((np.arange(W)[None, :] - W / 2) / 900.0) ** 2)
    arr *= (1 - 0.35 * band[:, :, None]); return Image.fromarray(arr.astype(np.uint8)).convert('RGBA')

def opt_A():  # faceted gold like the logo + turquoise gem plate
    im = base(); t = title('CEVAPSIZ SORULAR', nunito(190), lambda m: faceted(m), sw=16, depth=12, glow_c=(255, 150, 40), glow_r=40)
    put_c(im, t, W / 2, 655, 1480)
    sub = text_img('CEVABI HÂLÂ ARANAN SORULAR', nunito(50, 'ExtraBold'), CREAM, sw=5, tracking=4)
    pl = plate_gem(sub.width + 120, 92); put_c(im, pl, W / 2, 835); put_c(im, sub, W / 2, 832); return im

def opt_B():  # cream + gold classic, no frame, star separators and lines
    im = base(); f = nunito(185)
    a = title('CEVAPSIZ ', f, lambda m: solid(m, CREAM), sw=16, depth=10)
    b = title('SORULAR', f, lambda m: gradient(m, (255, 214, 90), (245, 150, 30)), sw=16, depth=10)
    t = Image.new('RGBA', (a.width + b.width - 120, max(a.height, b.height))); t.alpha_composite(a); t.alpha_composite(b, (a.width - 120, 0))
    put_c(im, t, W / 2, 655, 1480)
    words = ['TARİH', 'GİZEM', 'BİLİM', 'UZAY']; fs = nunito(54, 'ExtraBold')
    parts = [text_img(w, fs, CREAM, sw=6, tracking=6) for w in words]
    star = Image.new('RGBA', (70, 70)); ds = ImageDraw.Draw(star)
    ds.polygon([(35, 4), (44, 26), (66, 35), (44, 44), (35, 66), (26, 44), (4, 35), (26, 26)], fill=NAVY + (255,))
    ds.polygon([(35, 14), (41, 29), (56, 35), (41, 41), (35, 56), (29, 41), (14, 35), (29, 29)], fill=TURQ + (255,))
    total = sum(p.width for p in parts) + 70 * 3 + 30 * 6; x = W / 2 - total / 2; y = 838
    d = ImageDraw.Draw(im)
    for side in (-1, 1):
        x0 = W / 2 + side * (total / 2 + 30); x1 = x0 + side * 170
        d.line([(x0, y), (x1, y)], fill=NAVY + (255,), width=12); d.line([(x0, y), (x1, y)], fill=GOLD + (255,), width=5)
    for k, p in enumerate(parts):
        im.alpha_composite(p, (int(x), int(y - p.height / 2))); x += p.width + 30
        if k < 3: im.alpha_composite(star, (int(x - 5), int(y - 36))); x += 70 + 30
    return im

def opt_C():  # night glow: cream sharp letters with turquoise glow, navy glass pill with gold rim
    im = base(); f = ImageFont.truetype(INTER, 170)
    t = title('CEVAPSIZ SORULAR', f, lambda m: gradient(m, (255, 255, 250), (255, 228, 190)), sw=10, depth=6, glow_c=TURQ, glow_r=36, tracking=10, depth_c=(150, 120, 100))
    put_c(im, t, W / 2, 655, 1480)
    sub = text_img('Merak edenler için, her hafta yeni bir soru', nunito(52, 'Bold'), CREAM)
    pl = pill(sub.width + 110, 96); put_c(im, pl, W / 2, 838); put_c(im, sub, W / 2, 834); return im

def opt_D():  # gold gradient title + navy capsule with turquoise border, niche words
    im = base(); t = title('CEVAPSIZ SORULAR', nunito(190), lambda m: gradient(m, (255, 232, 120), (240, 128, 20)), sw=16, depth=14, glow_c=(255, 170, 60), glow_r=30)
    put_c(im, t, W / 2, 655, 1480)
    sub = text_img('KAYIP ŞEHİRLER  •  ANTİK SIRLAR  •  EVRENİN GİZEMLERİ', nunito(46, 'ExtraBold'), CREAM, tracking=3)
    sub = fit(sub, 1250); pl = pill(sub.width + 110, 92, fill=(18, 24, 58, 225), border=TURQ, bw=5); put_c(im, pl, W / 2, 838); put_c(im, sub, W / 2, 834); return im

if __name__ == '__main__':
    out = S + 'kanal/secenek/'; import os; os.makedirs(out, exist_ok=True)
    strips = []
    for name, fn in [('A', opt_A), ('B', opt_B), ('C', opt_C), ('D', opt_D)]:
        im = fn().convert('RGB'); im.save(out + f'banner_{name}.jpg', quality=92)
        strips.append((name, im.crop(SAFE)))
    # comparison sheet: phone strip for each
    sw, sh = 1546, 423; sheet = Image.new('RGB', (sw, (sh + 90) * 4), (245, 242, 236)); d = ImageDraw.Draw(sheet)
    for k, (n, s) in enumerate(strips):
        y = k * (sh + 90); d.text((20, y + 14), f'{n}', font=nunito(60), fill=NAVY); sheet.paste(s, (0, y + 90))
    sheet.resize((sw // 2, sheet.height // 2), Image.LANCZOS).save(out + 'karsilastirma.jpg', quality=90)
