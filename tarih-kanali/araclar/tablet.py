# Stone-tablet info card (style A, clearer): navy outline, faceted terracotta, cream text with dark edge, strong shadow.
import numpy as np, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FONT = '/tmp/claude-0/s/744081443849/scratchpad/font/Nunito.ttf'
NAVY = (24, 32, 54); CREAM = (255, 245, 230); TERRA = (190, 92, 54); TURQ = (42, 157, 143); DARK = (92, 40, 22)
M = 44  # margin for shadow

def _font(size):
    f = ImageFont.truetype(FONT, size); f.set_variation_by_name('Black'); return f

def _shade(c, k): return tuple(max(0, min(255, int(v * k))) for v in c)

def tablet(text, icon=None, size=60, seed=0):
    f = _font(size); sp = 3
    bb = f.getbbox(text); tw = int(sum(f.getlength(ch) for ch in text) + sp * (len(text) - 1)); th = bb[3] - bb[1]
    ic = int(size * 0.95) if icon else 0
    W = tw + 104 + (ic + 22 if icon else 0); H = int(size * 1.78)
    im = Image.new('RGBA', (W + 2 * M, H + 2 * M), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    rnd = np.random.RandomState(seed + len(text))
    j = lambda a: a + rnd.uniform(-4, 4)
    x0, y0, x1, y1 = M, M, M + W, M + H
    pts = [(x0 + 16, j(y0 + 2)), (x0 + W * 0.45, j(y0 - 2)), (x1 - 22, j(y0 + 3)), (x1, y0 + H * 0.34), (x1 - 8, y1 - 6),
           (x0 + W * 0.55, j(y1 + 2)), (x0 + 20, y1), (x0, y0 + H * 0.62)]
    # navy outline (drawn as a fat polygon behind)
    d.polygon(pts, fill=NAVY + (255,), outline=NAVY + (255,), width=12)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    inner = [(cx + (x - cx) * (1 - 22 / W), cy + (y - cy) * 0.76) for x, y in pts]
    d.polygon(pts, fill=TERRA + (255,))
    shades = [1.22, 1.15, 1.05, 0.86, 0.74, 0.78, 0.84, 1.08]
    for i in range(len(pts)):
        a, b = pts[i], pts[(i + 1) % len(pts)]; ia, ib = inner[i], inner[(i + 1) % len(pts)]
        d.polygon([a, b, ib, ia], fill=_shade(TERRA, shades[i]) + (255,))
    d.polygon(inner, fill=_shade(TERRA, 0.93) + (255,))
    # two subtle facets across the face
    d.polygon([inner[1], inner[2], (cx + W * 0.1, cy)], fill=_shade(TERRA, 0.97) + (255,))
    d.polygon([inner[5], inner[6], (cx - W * 0.15, cy + 4)], fill=_shade(TERRA, 0.89) + (255,))
    # text
    tx = x0 + 52; ty = cy - th / 2 - bb[1] - 2
    x = tx
    for ch in text:
        d.text((x + 2, ty + 4), ch, font=f, fill=DARK + (200,), stroke_width=3, stroke_fill=DARK + (200,))
        x += f.getlength(ch) + sp
    x = tx
    for ch in text:
        d.text((x, ty), ch, font=f, fill=CREAM + (255,), stroke_width=2, stroke_fill=_shade(TERRA, 0.55) + (255,))
        x += f.getlength(ch) + sp
    if icon:
        icx = x + 18 + ic / 2; icy = cy; r = ic / 2
        d.ellipse((icx - r, icy - r, icx + r, icy + r), fill=NAVY + (255,))
        d.ellipse((icx - r + 5, icy - r + 5, icx + r - 5, icy + r - 5), fill=(TURQ if icon == 'check' else (214, 72, 52)) + (255,))
        if icon == 'check':
            d.line([(icx - r * 0.45, icy + 0.02 * r), (icx - r * 0.1, icy + r * 0.38), (icx + r * 0.5, icy - r * 0.36)], fill=CREAM + (255,), width=max(5, int(r * 0.24)), joint='curve')
        else:
            fq = _font(int(ic * 0.8)); q = '?'; qb = fq.getbbox(q)
            d.text((icx - (qb[2] + qb[0]) / 2, icy - (qb[3] + qb[1]) / 2), q, font=fq, fill=CREAM + (255,))
    # shadow
    al = im.split()[3]
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); sh.putalpha(al.point(lambda v: v * 165 // 255))
    sh = sh.filter(ImageFilter.GaussianBlur(13))
    out = Image.new('RGBA', im.size, (0, 0, 0, 0)); out.alpha_composite(sh, (0, 10)); out.alpha_composite(im)
    return np.asarray(out)

def layout(parts, gap=-26, maxw=1760, big=False):
    """parts: list of (text, icon). Returns list of (rgba, x, y) in screen coords, centred, top y=44."""
    imgs = [tablet(t, ic, size=78 if big else 60, seed=k) for k, (t, ic) in enumerate(parts)]
    tot = sum(i.shape[1] for i in imgs) + gap * (len(imgs) - 1)
    if tot > maxw:
        s = maxw / tot
        imgs = [np.asarray(Image.fromarray(i).resize((int(i.shape[1] * s), int(i.shape[0] * s)), Image.LANCZOS)) for i in imgs]
        tot = sum(i.shape[1] for i in imgs) + gap * (len(imgs) - 1)
    x = 960 - tot // 2; out = []
    for i in imgs:
        out.append((i, x, 44 - M + 8)); x += i.shape[1] + gap
    return out
