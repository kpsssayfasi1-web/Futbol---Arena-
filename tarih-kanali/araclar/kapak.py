# YouTube thumbnail composer: graded image + huge bold text + tablet-style arrow / badge. Works at 1920x1080, saves 1280x720.
import sys, math, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, '.')
import canli, ikon, tablet
W, H = 1920, 1080
FONT = '/tmp/claude-0/s/744081443849/scratchpad/font/Nunito.ttf'
NAVY = (24, 32, 54); CREAM = (255, 246, 232); GOLD = (255, 196, 70); RED = (214, 64, 48)
def font(size):
    f = ImageFont.truetype(FONT, size); f.set_variation_by_name('Black'); return f

def grade(img, crop=None, sat=1.18, con=1.1, vig=0.45, warm=6):
    if crop:
        x0, y0, x1, y1 = crop; img = cv2.resize(img[y0:y1, x0:x1], (W, H), interpolation=cv2.INTER_LANCZOS4)
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(np.float32); hsv[:, :, 1] = np.clip(hsv[:, :, 1] * sat, 0, 255)
    f = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR).astype(np.float32)
    f = (f - 128) * con + 128; f[:, :, 2] += warm; f[:, :, 0] -= warm
    yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot((xx - W / 2) / (W / 2), (yy - H / 2) / (H / 2))
    f *= (1 - vig * np.clip(r - 0.45, 0, 1) ** 1.5)[:, :, None]
    sh = cv2.GaussianBlur(f, (0, 0), 2); f = f + (f - sh) * 0.6      # crisp for small sizes
    return np.clip(f, 0, 255).astype(np.uint8)

def big_text(lines, size, fill=CREAM, stroke=NAVY, sw=16, align='left', lh=0.98, accent=None):
    """lines: list of str; accent: {line_index: color}. Returns RGBA numpy (RGB order)."""
    f = font(size); boxes = [f.getbbox(t) for t in lines]
    w = max(b[2] - b[0] for b in boxes) + 2 * sw + 40; hh = int(size * lh)
    h = hh * len(lines) + 2 * sw + 60
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for i, t in enumerate(lines):
        b = boxes[i]; tw = b[2] - b[0]
        x = sw + 20 - b[0] if align == 'left' else (w - tw) / 2 - b[0]
        y = sw + 10 + i * hh - b[1] + (hh - (b[3] - b[1])) / 2 - size * 0.1
        c = (accent or {}).get(i, fill)
        d.text((x, y), t, font=f, fill=c + (255,), stroke_width=sw, stroke_fill=stroke + (255,))
    a = im.split()[3]
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); sh.putalpha(a.point(lambda v: v * 200 // 255)); sh = sh.filter(ImageFilter.GaussianBlur(14))
    out = Image.new('RGBA', (w + 30, h + 30), (0, 0, 0, 0)); out.alpha_composite(sh, (14, 22)); out.alpha_composite(im, (0, 0))
    return np.asarray(out)

def save(f, name):
    cv2.imwrite(f'../kapak/{name}_1920.png', f)
    cv2.imwrite(f'../kapak/{name}.jpg', cv2.resize(f, (1280, 720), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 95])

# ---------------- A: soldiers above, families hidden below (text sits on the rock ceiling)
f = grade(canli.image('s079'))
t = big_text(['KİMSE BULAMADI'], 168, accent={0: GOLD}, align='center')
ikon.blit(f, t, W / 2 - t.shape[1] / 2 + 8, 418 - t.shape[0] / 2)
save(f, 'kapak_A')
# ---------------- B: cutaway city, -85 m, arrow down the shaft
f = grade(canli.image('s013'), crop=(560, 300, 1920, 1065))
t = big_text(['−85', 'METRE'], 260, accent={0: GOLD})
ikon.blit(f, t, 30, 150)
ikon.ribbon(f, np.array([[262, 720], [268, 880], [262, 1050]], float), ikon.CRIMSON, 52, taper=False)
save(f, 'kapak_B')
# ---------------- C: 1963 discovery
f = grade(canli.image('s011'))
t = big_text(['1963', 'DUVARIN', 'ARKASINDA...'], 140, accent={0: GOLD}, align='left')
ikon.blit(f, t, 1890 - t.shape[1], 20)
save(f, 'kapak_C')
