# Channel art for "Cevapsız Sorular": profile picture, banner, watermark. Same look as the video's stone tablets.
import sys, math, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, '.')
import canli, tablet
from kapak import big_text, grade, GOLD, CREAM, NAVY
FONT = '/tmp/claude-0/s/744081443849/scratchpad/font/Nunito.ttf'
TERRA = (192, 96, 58); LAMP = (242, 155, 75); NIGHT = (31, 42, 68)
OUT = '../kanal/'
def font(size, w='Black'):
    f = ImageFont.truetype(FONT, size); f.set_variation_by_name(w); return f
def shade(c, k): return tuple(max(0, min(255, int(v * k))) for v in c)

def stone(d, cx, cy, R, n=9, rot=-0.35, base=TERRA, out=26):
    """faceted low-poly stone with navy rim, light from upper left"""
    P = [(cx + R * math.cos(rot + 2 * math.pi * k / n) * (1 + 0.05 * math.sin(k * 2.7)), cy + R * math.sin(rot + 2 * math.pi * k / n) * (1 + 0.05 * math.cos(k * 1.9))) for k in range(n)]
    d.polygon([(cx + (x - cx) * (1 + out / R), cy + (y - cy) * (1 + out / R)) for x, y in P], fill=NAVY + (255,))
    Q = [(cx + (x - cx) * 0.7, cy + (y - cy) * 0.7) for x, y in P]
    for k in range(n):
        a, b = P[k], P[(k + 1) % n]; mid = rot + 2 * math.pi * (k + 0.5) / n
        light = 0.9 + 0.3 * math.cos(mid + 2.3)
        d.polygon([a, b, Q[(k + 1) % n], Q[k]], fill=shade(base, light) + (255,))
    for k in range(n):
        mid = rot + 2 * math.pi * (k + 0.5) / n
        d.polygon([(cx, cy), Q[k], Q[(k + 1) % n]], fill=shade(base, 0.97 + 0.08 * math.cos(mid + 2.3)) + (255,))

def logo(S=800):
    SS = 3; N = S * SS
    yy, xx = np.mgrid[0:N, 0:N]; r = np.hypot(xx - N / 2, yy - N * 0.46) / (N / 2)
    bg = np.zeros((N, N, 3), np.float32)
    for i, (c0, c1) in enumerate(zip(LAMP, NIGHT)): bg[:, :, i] = c0 * np.clip(1 - r, 0, 1) ** 1.4 + c1 * (1 - np.clip(1 - r, 0, 1) ** 1.4)
    im = Image.fromarray(bg.astype(np.uint8)).convert('RGBA'); d = ImageDraw.Draw(im)
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); stone(ImageDraw.Draw(sh), N / 2 + 18 * SS, N / 2 + 26 * SS, N * 0.34, out=26 * SS, base=(0, 0, 0))
    sh = Image.fromarray((np.asarray(sh) * np.array([1, 1, 1, 0.55])).astype(np.uint8)).filter(ImageFilter.GaussianBlur(22 * SS))
    im.alpha_composite(sh); d = ImageDraw.Draw(im)
    stone(d, N / 2, N / 2, N * 0.34, out=22 * SS)
    f = font(int(N * 0.5)); q = '?'; b = f.getbbox(q)
    x = N / 2 - (b[0] + b[2]) / 2; y = N / 2 - (b[1] + b[3]) / 2
    d.text((x + 10 * SS, y + 14 * SS), q, font=f, fill=(40, 20, 10, 150))
    d.text((x, y), q, font=f, fill=CREAM + (255,), stroke_width=12 * SS, stroke_fill=NAVY + (255,))
    return im.resize((S, S), Image.LANCZOS).convert('RGB')

lg = logo(); lg.save(OUT + 'profil_800.png')
lg.resize((150, 150), Image.LANCZOS).save(OUT + 'filigran_150.png')
# circle preview
m = Image.new('L', (800, 800), 0); ImageDraw.Draw(m).ellipse((0, 0, 800, 800), fill=255)
pv = Image.new('RGBA', (800, 800), (255, 255, 255, 0)); pv.paste(lg, (0, 0), m); pv.save(OUT + 'profil_daire_onizleme.png')

# ---------------- banner 2560x1440, safe area 1546x423 centred
W, H = 2560, 1440
src = canli.image('s027')
ban = cv2.resize(src, (W, H), interpolation=cv2.INTER_LANCZOS4)
ban = grade(cv2.resize(ban, (1920, 1080)), sat=1.12, con=1.06, vig=0.0, warm=4); ban = cv2.resize(ban, (W, H), interpolation=cv2.INTER_CUBIC)
# darken the centre band so the title reads
yy = np.arange(H)[:, None]; band = np.exp(-((yy - H / 2) / 260.0) ** 2)
ban = (ban.astype(np.float32) * (1 - 0.45 * band[:, :, None])).astype(np.uint8)
im = Image.fromarray(cv2.cvtColor(ban, cv2.COLOR_BGR2RGB)).convert('RGBA')
t = Image.fromarray(big_text(['CEVAPSIZ SORULAR'], 150, accent={0: CREAM}, align='center', sw=14))
im.alpha_composite(t, (int(W / 2 - t.width / 2 + 8), int(H / 2 - 150 - t.height / 2 + 40)))
sub = Image.fromarray(tablet.tablet("ANADOLU'NUN VE İNSANLIĞIN SIRLARI", None, 54, seed=3))
im.alpha_composite(sub, (int(W / 2 - sub.width / 2), int(H / 2 + 40)))
im.convert('RGB').save(OUT + 'banner_2560x1440.jpg', quality=93)
# safe-area preview (what a phone shows)
pv = im.convert('RGB'); d = ImageDraw.Draw(pv)
d.rectangle(((W - 1546) // 2, (H - 423) // 2, (W + 1546) // 2, (H + 423) // 2), outline=(0, 255, 255), width=6)
pv.resize((1280, 720)).save(OUT + 'banner_guvenli_alan.jpg', quality=88)
