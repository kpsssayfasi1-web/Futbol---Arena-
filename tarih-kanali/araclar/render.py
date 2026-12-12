# Frame renderer: reads plan.json, writes raw RGB frames to ffmpeg.
import json, sys, math, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import canli, tablet, grafik, ikon
from hareket import S as _MOTION_ALL
import parallax, zlib

KEEP_MOTION = {'breath', 'pendulum', 'wave', 'rotate', 'still'}   # no sliding / puppet figures
def _clean(spec):
    sp = dict(spec)
    lays = [L for L in spec.get('layers', []) if not L.get('rig') and L.get('motion', ('still',))[0] in KEEP_MOTION]
    names = {L['name'] for L in lays}
    sp['layers'] = lays
    if 'flame_attach' in sp: sp['flame_attach'] = [f for f in sp['flame_attach'] if f[2] in names]
    return sp
MOTION = {k: _clean(v) for k, v in _MOTION_ALL.items()}

NO_PARALLAX_ANIM = {'dots', 'dots_two', 'roads', 'arrows_flow', 'frontier', 'frontier_zoom', 'greece', 'map_reveal', 'floors_light',
                    'doors_close', 'visitable', 'clock', 'soldiers_exit', 'look_up', 'descend'}
_shots = {}
def shot_for(sc):
    """a depth-parallax shot for an important scene (one per scene group)."""
    key = (sc['img'], sc.get('mt0', sc['start']))
    if key in _shots: return _shots[key]
    if len(_shots) > 6: _shots.pop(next(iter(_shots)))
    name = sc['img']; im = canli.image(name)
    import derinlik
    q = derinlik.depth(name, im)
    thr, _ = cv2.threshold((q * 255).astype(np.uint8), 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    split = float(np.clip(thr / 255 + 0.04, 0.35, 0.85))
    fgq = q[q > split]; near = float(np.percentile(fgq, 60)) if fgq.size else 0.8
    mid = float(np.median(q))
    v = zlib.crc32(f"{sc['no']}".encode()) % 6
    if v == 0: cam = dict(tz=(0.0, 0.07), tx=(0, 0), ty=(0, 0), focus=(near, near))
    elif v == 1: cam = dict(tz=(0.02, 0.04), tx=(-46, 46), ty=(0, 0), focus=(near, near))
    elif v == 2: cam = dict(tz=(0.02, 0.04), tx=(46, -46), ty=(6, -6), focus=(near, near))
    elif v == 3: cam = dict(tz=(0.0, 0.06), tx=(20, -20), ty=(18, -12), focus=(near, mid))
    elif v == 4: cam = dict(tz=(0.07, 0.0), tx=(-24, 24), ty=(0, 0), focus=(mid, near))
    else: cam = dict(tz=(0.0, 0.05), tx=(0, 0), ty=(-22, 16), focus=(near, near))
    cam.update(split=split, pivot=mid, dof=5.0, bloom=0.55, grain=2.4, handheld=1.3, zoom=1.035)
    if sc.get('anim') in CAM_ANIMS - {'punch'}: cam.update(tz=(0.0, 0.03), tx=(0, 0), ty=(0, 0))   # the pan/zoom move leads, depth adds life
    if sc.get('anim') in ICON_ANIMS: cam.update(dof=2.5, focus=(mid, mid))              # map graphics stay readable
    sh = parallax.Shot(name, {}, cam); _shots[key] = sh   # no flames / dust / snow: only the miniature camera
    return sh

def use_parallax(sc):
    return True

CAM_ANIMS = {'pan_x', 'pan_x_rev', 'pan_down', 'map_reveal', 'frontier_zoom', 'door_zoom', 'soldiers_exit', 'look_up', 'descend', 'punch'}
ICON_ANIMS = {'dots', 'dots_two', 'roads', 'arrows_flow', 'frontier', 'frontier_zoom', 'greece', 'map_reveal', 'doors_close', 'clock'}

class Cam:
    """maps image points to where the miniature camera (+ optional 2D pan/zoom M) shows them"""
    def __init__(self, sh, t, d, M=None):
        self.sh, self.M = sh, M; self.tx, self.ty, self.tz, _, self.rot = sh.camera(t, d)
        c = sh.cam; self.cx, self.cy = c.get('center', (W / 2, H / 2)); self.z0 = c.get('zoom', 1.0); self.q0 = c.get('pivot', 0.5)
        self.k = self.z0 * (1 + self.tz * self.q0) * (math.hypot(M[0, 0], M[0, 1]) if M is not None else 1.0)   # icon scale
    def __call__(self, P):
        P = np.atleast_2d(np.asarray(P, float))
        xi = np.clip(P[:, 0].astype(int), 0, W - 1); yi = np.clip(P[:, 1].astype(int), 0, H - 1)
        q = self.sh.q[yi, xi]; s = (1 + self.tz * q) * self.z0
        Xr, Yr = (P[:, 0] - self.cx) * s, (P[:, 1] - self.cy) * s
        cr, sr = math.cos(math.radians(self.rot)), math.sin(math.radians(self.rot))
        out = np.stack([cr * Xr - sr * Yr + self.cx + self.tx * (q - self.q0), sr * Xr + cr * Yr + self.cy + self.ty * (q - self.q0)], 1)
        if self.M is not None: out = out @ self.M[:, :2].T + self.M[:, 2]
        return out
    def pt(self, p): return tuple(self(p)[0])

W, H, FPS = 1920, 1080, 30
ROOT = '/tmp/claude-0/s/744081443849/scratchpad'
FONT = ROOT + '/font/Nunito.ttf'
NAVY = (31, 42, 68); CREAM = (255, 243, 228); TURQ = (42, 157, 143); TERRA = (192, 96, 58); LAMP = (242, 155, 75)

def font(size, weight='Black'):
    f = ImageFont.truetype(FONT, size); f.set_variation_by_name(weight); return f

def ease(p): p = min(1, max(0, p)); return p * p * (3 - 2 * p)

# ---------- cached assets ----------
_img = {}
def base_image(name):
    if name not in _img:
        im = Image.open(f'{ROOT}/gorseller/{name}.png').convert('RGB').resize((W, H), Image.LANCZOS)
        _img[name] = np.asarray(im)[:, :, ::-1].copy()  # BGR
    return _img[name]

def text_rgba(text, size, weight='Black', fill=NAVY, stroke=CREAM, sw=8, shadow=True):
    f = font(size, weight)
    bb = f.getbbox(text, stroke_width=sw)
    w, h = bb[2] - bb[0] + 40, bb[3] - bb[1] + 40
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    if shadow:
        sh = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        ImageDraw.Draw(sh).text((20 - bb[0] + 3, 20 - bb[1] + 5), text, font=f, fill=(0, 0, 0, 120), stroke_width=sw, stroke_fill=(0, 0, 0, 120))
        im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(6)))
    ImageDraw.Draw(im).text((20 - bb[0], 20 - bb[1]), text, font=f, fill=fill + (255,), stroke_width=sw, stroke_fill=stroke + (255,))
    return np.asarray(im)

def sub_rgba(text):
    f = font(46, 'ExtraBold')
    bb = f.getbbox(text)
    tw, th = bb[2] - bb[0], 46
    pw, ph = 26, 14
    w, h = tw + 2 * pw, th + 2 * ph + 8
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, h - 1), radius=16, fill=(14, 18, 30, 150))
    d.text((pw - bb[0], ph + 2), text, font=f, fill=(255, 255, 255, 255))
    return np.asarray(im)

def chapter_rgba(num, title):
    f1 = font(30, 'Black'); f2 = font(44, 'Black')
    t1 = num; t2 = title
    w1 = f1.getbbox(t1)[2]; w2 = f2.getbbox(t2)[2]
    w = max(w1, w2) + 70; h = 120
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, h - 1), radius=20, fill=NAVY + (205,))
    d.rounded_rectangle((0, 0, 10, h - 1), radius=5, fill=TURQ + (255,))
    d.text((34, 14), t1, font=f1, fill=TURQ + (255,))
    d.text((34, 50), t2, font=f2, fill=CREAM + (255,))
    return np.asarray(im)

def blit(frame, rgba, x, y, alpha=1.0):
    """alpha-composite RGBA (RGB order) onto BGR frame at top-left x,y."""
    h, w = rgba.shape[:2]
    x0, y0 = max(0, x), max(0, y); x1, y1 = min(W, x + w), min(H, y + h)
    if x1 <= x0 or y1 <= y0 or alpha <= 0: return
    src = rgba[y0 - y:y1 - y, x0 - x:x1 - x]
    a = (src[:, :, 3:4].astype(np.float32) / 255.0) * alpha
    dst = frame[y0:y1, x0:x1].astype(np.float32)
    rgb = src[:, :, 2::-1].astype(np.float32)
    frame[y0:y1, x0:x1] = (dst * (1 - a) + rgb * a).astype(np.uint8)

def bgr(c): return (c[2], c[1], c[0])

# ---------- drawing helpers in image space ----------
def poly_partial(pts, p):
    """points of polyline up to fraction p of its length"""
    pts = np.array(pts, float); seg = np.linalg.norm(np.diff(pts, axis=0), axis=1)
    L = seg.sum() * min(1, max(0, p)); out = [pts[0]]
    for i, s in enumerate(seg):
        if L >= s: out.append(pts[i + 1]); L -= s
        else: out.append(pts[i] + (pts[i + 1] - pts[i]) * (L / s if s else 0)); break
    return np.array(out)

def point_at(pts, p):
    return poly_partial(pts, p)[-1]

def smooth(pts, n=60):
    """Catmull-Rom smoothing"""
    P = np.array(pts, float); P = np.vstack([P[0], P, P[-1]]); out = []
    for i in range(1, len(P) - 2):
        for t in np.linspace(0, 1, n, endpoint=False):
            p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(P[-2]); return np.array(out)

def _shadow_pass(img, draw, off=(5, 7), blur=7, a=0.38):
    """draw() paints onto a mask; darken img under the blurred, offset mask."""
    m = np.zeros(img.shape[:2], np.uint8); draw(m)
    ys, xs = np.nonzero(m)
    if not len(xs): return
    x0, x1 = max(0, xs.min() - 30), min(W, xs.max() + 40); y0, y1 = max(0, ys.min() - 30), min(H, ys.max() + 40)
    sm = cv2.GaussianBlur(m[y0:y1, x0:x1], (0, 0), blur).astype(np.float32) / 255 * a
    sm = np.roll(np.roll(sm, off[1], 0), off[0], 1)[:, :, None]
    img[y0:y1, x0:x1] = (img[y0:y1, x0:x1] * (1 - sm)).astype(np.uint8)

def draw_path(img, pts, color, width, outline=True):
    q = pts.astype(np.int32).reshape(-1, 1, 2)
    if len(q) < 2: return
    _shadow_pass(img, lambda m: cv2.polylines(m, [q], False, 255, width + 10, cv2.LINE_AA))
    cv2.polylines(img, [q], False, bgr(NAVY), width + 12, cv2.LINE_AA)
    cv2.polylines(img, [q], False, bgr(CREAM), width + 6, cv2.LINE_AA)
    cv2.polylines(img, [q], False, bgr(color), width, cv2.LINE_AA)
    hl = tuple(int(min(255, c * 1.25 + 30)) for c in bgr(color))
    cv2.polylines(img, [q + np.int32([0, -max(1, width // 4)])], False, hl, max(1, width // 3), cv2.LINE_AA)

def draw_dashed(img, pts, color, width, dash=26, gap=16, phase=0.0):
    pts = np.array(pts, float); seg = np.linalg.norm(np.diff(pts, axis=0), axis=1); total = seg.sum()
    segs = []; s = -phase % (dash + gap) - (dash + gap)
    while s < total:
        a = poly_partial(pts, max(0, s) / total)[-1]; b = poly_partial(pts, min(total, max(0, s + dash)) / total)[-1]
        if np.linalg.norm(b - a) > 1: segs.append((tuple(a.astype(int)), tuple(b.astype(int))))
        s += dash + gap
    _shadow_pass(img, lambda m: [cv2.line(m, a, b, 255, width + 8, cv2.LINE_AA) for a, b in segs], off=(3, 5), blur=5, a=0.32)
    for a, b in segs: cv2.line(img, a, b, bgr(NAVY), width + 10, cv2.LINE_AA)
    for a, b in segs: cv2.line(img, a, b, bgr(CREAM), width + 5, cv2.LINE_AA)
    for a, b in segs: cv2.line(img, a, b, bgr(color), width, cv2.LINE_AA)

def arrow_head(img, tip, direction, color, size=34):
    d = direction / (np.linalg.norm(direction) + 1e-6); n = np.array([-d[1], d[0]])
    tip = np.array(tip, float)
    shape = lambda s, k: np.array([tip + d * s * 0.45, tip - d * s * 0.75 + n * s * 0.72 * k, tip - d * s * 0.45,
                                   tip - d * s * 0.75 - n * s * 0.72 * k]).astype(np.int32)
    _shadow_pass(img, lambda m: cv2.fillPoly(m, [shape(size * 1.15, 1)], 255, cv2.LINE_AA), off=(4, 6), blur=5, a=0.4)
    cv2.fillPoly(img, [shape(size * 1.22, 1.0)], bgr(NAVY), cv2.LINE_AA)
    cv2.fillPoly(img, [shape(size * 1.05, 1.0)], bgr(CREAM), cv2.LINE_AA)
    cv2.fillPoly(img, [shape(size * 0.78, 1.0)], bgr(color), cv2.LINE_AA)

def bounce(q):
    q = min(1, max(0, q))
    if q < 0.55: return (q / 0.55) ** 2
    if q < 0.82: u = (q - 0.685) / 0.135; return 1 - 0.16 * (1 - u * u)
    u = (q - 0.91) / 0.09; return 1 - 0.04 * (1 - u * u)

def pin(img, c, color, q, size=34):
    """map pin that drops in and bounces; c = point it marks."""
    if q <= 0: return
    cx, cy = c; lift = (1 - bounce(q)) * 120
    a = min(1, q * 3)
    ov = img.copy()
    cv2.ellipse(ov, (int(cx), int(cy)), (int(size * 0.55), int(size * 0.2)), 0, 0, 360, (20, 20, 30), -1, cv2.LINE_AA)
    cv2.addWeighted(ov, 0.35 * a, img, 1 - 0.35 * a, 0, img)
    hx, hy = cx, cy - size * 1.45 - lift; r = size * 0.78
    tri = np.array([(cx, cy - lift), (hx - r * 0.82, hy + r * 0.45), (hx + r * 0.82, hy + r * 0.45)], np.int32)
    ov = img.copy()
    cv2.fillPoly(ov, [tri], bgr(NAVY), cv2.LINE_AA); cv2.circle(ov, (int(hx), int(hy)), int(r + 5), bgr(NAVY), -1, cv2.LINE_AA)
    tri2 = np.array([(cx, cy - lift - 7), (hx - r * 0.7, hy + r * 0.4), (hx + r * 0.7, hy + r * 0.4)], np.int32)
    cv2.fillPoly(ov, [tri2], bgr(color), cv2.LINE_AA); cv2.circle(ov, (int(hx), int(hy)), int(r), bgr(color), -1, cv2.LINE_AA)
    cv2.circle(ov, (int(hx), int(hy)), int(r * 0.42), bgr(CREAM), -1, cv2.LINE_AA)
    cv2.circle(ov, (int(hx - r * 0.35), int(hy - r * 0.4)), int(r * 0.16), (255, 255, 255), -1, cv2.LINE_AA)
    cv2.addWeighted(ov, a, img, 1 - a, 0, img)

def ring(img, c, r, color, th=6, fill_dot=True, alpha=1.0):
    if alpha < 1:
        ov = img.copy(); ring(ov, c, r, color, th, fill_dot); cv2.addWeighted(ov, alpha, img, 1 - alpha, 0, img); return
    c = tuple(int(v) for v in c)
    cv2.circle(img, c, int(r), bgr(NAVY), th + 10, cv2.LINE_AA)
    cv2.circle(img, c, int(r), bgr(CREAM), th + 5, cv2.LINE_AA)
    cv2.circle(img, c, int(r), bgr(color), th, cv2.LINE_AA)
    if fill_dot:
        cv2.circle(img, c, max(4, int(r * 0.34)), bgr(NAVY), -1, cv2.LINE_AA)
        cv2.circle(img, c, max(3, int(r * 0.26)), bgr(color), -1, cv2.LINE_AA)

def stone_door(img, c, r, ang, a=1.0):
    """little rolling-stone icon (tuff disc with a hole)."""
    ov = img.copy(); cx, cy = int(c[0]), int(c[1])
    cv2.circle(ov, (cx + 4, cy + 6), r + 6, (30, 30, 40), -1, cv2.LINE_AA)
    cv2.circle(ov, (cx, cy), r + 6, bgr(NAVY), -1, cv2.LINE_AA)
    cv2.circle(ov, (cx, cy), r, bgr((176, 104, 70)), -1, cv2.LINE_AA)
    for k in range(6):   # facets that show the rotation
        a0 = ang + k * math.pi / 3
        p1 = (cx + int(r * math.cos(a0)), cy + int(r * math.sin(a0))); p2 = (cx + int(r * math.cos(a0 + math.pi / 3)), cy + int(r * math.sin(a0 + math.pi / 3)))
        col = bgr((196, 122, 84)) if k % 2 else bgr((150, 86, 58))
        cv2.fillPoly(ov, [np.array([(cx, cy), p1, p2], np.int32)], col, cv2.LINE_AA)
    cv2.circle(ov, (cx, cy), int(r * 0.24), bgr(NAVY), -1, cv2.LINE_AA)
    cv2.addWeighted(ov, a, img, 1 - a, 0, img)

def blit_img(img, rgba, cx, cy, alpha=1.0):
    h, w = rgba.shape[:2]; blit(img, rgba, int(cx - w / 2), int(cy - h / 2), alpha)

# ---------- map geometry (1920x1080 image space) ----------
CAPPA = (965, 495)
ROAD_E = smooth([(1915, 410), (1700, 395), (1480, 440), (1250, 470), (1060, 490), CAPPA])
ROAD_W = smooth([(5, 525), (220, 505), (430, 520), (650, 505), (830, 500), CAPPA])
FRONTIER = smooth([(1030, 815), (1220, 770), (1420, 715), (1640, 650), (1915, 600)])
GREECE = smooth([CAPPA, (760, 440), (480, 395), (220, 400), (40, 430)])
S032_DOTS = [(1036, 150), (660, 200), (168, 256), (984, 288), (600, 326), (380, 350), (804, 366), (1300, 266), (1520, 312),
             (1712, 254), (58, 466), (430, 512), (1580, 438), (976, 548), (1440, 528), (1850, 506), (154, 622), (422, 672),
             (1460, 588), (1656, 590), (1090, 710), (1516, 716), (258, 770), (816, 852), (916, 852), (1130, 926), (536, 916), (1640, 830)]
DERINKUYU = (1090, 710); KAYMAKLI = (1036, 150)
FLOORS = [(205, 430), (430, 565), (565, 715), (715, 870), (870, 1080)]
DOORS = [(600, 320), (880, 480), (1180, 625), (1240, 790), (900, 960)]
CLOCK_C = (970, 455); CLOCK_R = 262

_cache = {}
def cached(key, fn):
    if key not in _cache: _cache[key] = fn()
    return _cache[key]

# ---------- per-scene camera + overlay ----------
def camera(sc, p):
    m = sc.get('anim', '')
    z0, z1 = 1.0, 1.035; c0 = c1 = (960 + sc.get('dx', 0), 540 + sc.get('dy', 0))
    if m == 'pan_x': z0 = z1 = 1.12; c0, c1 = (865, 540), (1055, 540)
    elif m == 'pan_x_rev': z0 = z1 = 1.12; c0, c1 = (1055, 540), (865, 540)
    elif m == 'pan_down': z0 = z1 = 1.15; c0, c1 = (960, 470), (960, 610)
    elif m == 'map_reveal': z0, z1 = 1.45, 1.0; c0 = c1 = CAPPA
    elif m in ('roads', 'arrows_flow', 'frontier', 'greece'): z0, z1 = 1.0, 1.04; c0 = c1 = CAPPA
    elif m == 'frontier_zoom': z0, z1 = 1.0, 1.5; c0, c1 = (960, 540), (1080, 600)
    elif m == 'door_zoom': z0, z1 = 1.0, 1.18; c0, c1 = (960, 540), (1290, 600)
    elif m == 'soldiers_exit': z0 = z1 = 1.45; c0, c1 = (960, 372), (960, 708)
    elif m == 'look_up': z0, z1 = 1.45, 1.52; c0 = c1 = (960, 708)
    elif m == 'descend': z0 = z1 = 1.7; c0, c1 = (900, 318), (1020, 762)
    elif m == 'fade_end': z0, z1 = 1.0, 1.06
    elif m == 'punch': z0, z1 = 1.17, 1.20; c0 = c1 = (960 + sc.get('dx', 0), 540 + sc.get('dy', 0))
    spec = {}   # v3: no spiral / shake camera tricks
    if spec.get('cam') and spec['cam'][0] == 'spiral' and not m:
        z0, z1 = 1.0, 1.32; c0, c1 = (960, 540), spec['cam'][1]['center']
    e = ease(p) if m in ('soldiers_exit', 'descend', 'map_reveal', 'frontier_zoom', 'door_zoom', 'pan_x', 'pan_x_rev', 'pan_down') else p
    z = z0 + (z1 - z0) * e
    cx = c0[0] + (c1[0] - c0[0]) * e; cy = c0[1] + (c1[1] - c0[1]) * e
    hw, hh = W / 2 / z, H / 2 / z
    cx = min(max(cx, hw), W - hw); cy = min(max(cy, hh), H - hh)
    return z, cx, cy

def cam_matrix(sc, p, t):
    z, cx, cy = camera(sc, p)
    spec = MOTION.get(sc['img'], {}); rot = 0.0
    if spec.get('cam') and spec['cam'][0] == 'spiral' and not sc.get('anim'):
        rot = 7.0 * ease(p); z *= 1 + 0.12 * math.sin(math.radians(abs(rot)))   # cover corners while turning
    if spec.get('shake'):
        sh = spec['shake']; ph = 2 * math.pi * t / sh['period']
        k = max(0.0, math.sin(ph)) ** 6        # a jolt on every footfall
        cx += sh['amp'] * 0.6 * math.sin(t * 13.0) / z; cy += sh['amp'] * k / z; z *= 1.012
    M = cv2.getRotationMatrix2D((cx, cy), rot, z)
    M[0, 2] += W / 2 - cx; M[1, 2] += H / 2 - cy
    return M

def overlay_image_space(img, sc, t, p):
    m = sc.get('anim', ''); d = sc['dur']
    if m == 'dots':
        n = len(S032_DOTS); order = sorted(range(n), key=lambda i: (S032_DOTS[i][0] * 0.3 + S032_DOTS[i][1]))
        for k, i in enumerate(order):
            t0 = 0.15 * d + 0.6 * d * k / n
            grafik.marker(img, S032_DOTS[i], grafik.CRIMSON if i == 20 else grafik.GOLD, (t - t0) / 0.45, t + k * 0.13, 10, pulse=(i == 20))
    elif m == 'dots_two':
        path = smooth([DERINKUYU, (1120, 520), (1060, 330), KAYMAKLI])
        q3 = ease((t - 0.9) / max(0.5, d - 1.4))
        if q3 > 0:
            seg = poly_partial(path, q3); grafik.dashed(img, seg, grafik.WHITE, 4, 18, 12, phase=-t * 30)
        grafik.marker(img, DERINKUYU, grafik.GOLD, (t - 0.2) / 0.5, t, 15)
        grafik.marker(img, KAYMAKLI, grafik.TEAL, (t - 0.6) / 0.5, t + 0.3, 15)
        lab1 = cached('lab_dk', lambda: tag_rgba('DERİNKUYU')); lab2 = cached('lab_km', lambda: tag_rgba('KAYMAKLI'))
        blit_img(img, lab1, DERINKUYU[0], DERINKUYU[1] + 52, ease((t - 0.4) / 0.4))
        blit_img(img, lab2, KAYMAKLI[0], KAYMAKLI[1] + 52, ease((t - 0.8) / 0.4))
    elif m in ('roads', 'arrows_flow', 'frontier', 'frontier_zoom', 'greece', 'map_reveal_dot'):
        pr = 1.0 if m != 'roads' else ease((t - 0.1) / max(0.6, d * 0.75))
        for road in (ROAD_E, ROAD_W):
            seg = poly_partial(road, pr)
            if len(seg) > 1: grafik.route(img, seg, grafik.GOLD, 6, 16)
            if m == 'roads' and 0.02 < pr < 1:
                f = img.astype(np.float32); grafik.glow_dot(f, seg[-1][0], seg[-1][1], 9, grafik.WHITE, 1.2); img[:] = np.clip(f, 0, 255).astype(np.uint8)
        if m == 'arrows_flow':
            grafik.flow(img, ROAD_E, t, 3, 0.25, grafik.WHITE, 6); grafik.flow(img, ROAD_W, t, 3, 0.25, grafik.WHITE, 6)
            grafik.flow(img, ROAD_E, t + 0.5, 2, 0.2, grafik.CRIMSON, 5, reverse=True); grafik.flow(img, ROAD_W, t + 0.5, 2, 0.2, grafik.CRIMSON, 5, reverse=True)
        grafik.marker(img, CAPPA, grafik.CRIMSON, 1.0 if m != 'roads' else (t - 0.3) / 0.5, t, 14)
        if m in ('frontier', 'frontier_zoom'):
            fp = ease((t - 0.2) / max(0.6, d * 0.6)) if m == 'frontier' else 1.0
            seg = poly_partial(FRONTIER, fp)
            if len(seg) > 1: grafik.dashed(img, seg, grafik.CRIMSON, 8, 28, 14, phase=-t * 25)
        if m == 'greece':
            gp = ease((t - 0.2) / max(0.6, d * 0.7))
            seg = poly_partial(GREECE, gp)
            if len(seg) > 3:
                grafik.route(img, seg, grafik.TEAL, 6, 16); grafik.chevron(img, seg[-1], seg[-1] - seg[-4], grafik.TEAL, 28)
            lab = cached('lab_gr', lambda: tag_rgba('YUNANİSTAN'))
            if gp > 0.85: blit_img(img, lab, 230, 340, ease((gp - 0.85) / 0.15))
    elif m == 'floors_light':
        src = img.copy(); dark = (src.astype(np.float32) * 0.38).astype(np.uint8)
        out = dark.copy()
        for k, (y0, y1) in enumerate(FLOORS):
            t0 = 0.1 * d + 0.8 * d * k / len(FLOORS)
            q = ease((t - t0) / 0.7)
            if q > 0:
                out[y0:y1] = (dark[y0:y1].astype(np.float32) * (1 - q) + src[y0:y1].astype(np.float32) * q).astype(np.uint8)
        out[:205] = src[:205]
        img[:] = out
    elif m == 'doors_close':
        for k, (x, y) in enumerate(DOORS):
            t0 = 0.1 * d + 0.75 * d * k / len(DOORS)
            grafik.spotlight(img, (x, y), 58, (t - t0) / 0.6, t)
    elif m == 'visitable':
        q = ease((t - 0.3) / 1.2)
        grad = cached('vgrad', lambda: np.clip((np.arange(H) - 760) / 160.0, 0, 1)[:, None, None].astype(np.float32))
        img[:] = (img.astype(np.float32) * (1 - 0.78 * q * grad)).astype(np.uint8)
    elif m == 'clock':
        q = ease((t - 0.3) / max(0.6, d * 0.55))
        if q > 0.01: grafik.wedge(img, CLOCK_C, CLOCK_R, -120, -120 + 30 * q, grafik.GOLD, 0.45)

# ---------- v3 icons: faceted tablet-style graphics, drawn after the camera so they stay crisp ----------
RE, RW = ikon.trim(ROAD_E, 0, 48), ikon.trim(ROAD_W, 0, 48); GR = ikon.trim(GREECE, 34, 0)
DK_KM = ikon.trim(smooth([DERINKUYU, (1150, 560), (1110, 330), KAYMAKLI]), 40, 40)
DOORS2 = [(695, 378), (1090, 395), (980, 525), (1100, 628), (1030, 738), (728, 928)]
def map_label(text): return cached(('ml', text), lambda: tablet.tablet(text, None, 34, seed=len(text)))

def _roads(f, X, q=1.0, alpha=1.0):
    for k, road in enumerate((RE, RW)):
        qq = q if k == 0 else max(0.0, q * 1.15 - 0.15)
        if qq > 0.02: ikon.ribbon(f, ikon.poly_partial(X(road), qq), ikon.TERRA, 15 * X.k, alpha=alpha)

def _chevrons(f, X, t, t0):
    if t <= t0: return
    for road in (X(RE), X(RW)):
        for j in range(3):
            s = ((t - t0) * 0.22 + j / 3) % 1.0
            if s > 0.86: continue
            pp, a = ikon.point_at(road, s); fade = min(1, (t - t0) / 0.4) * min(1, (0.86 - s) / 0.08, s / 0.08)
            ikon.blit_c(f, ikon.rotated(ikon.chevron(13, ikon.CREAM), a), pp[0], pp[1], fade, X.k)

def overlay_icons(f, sc, t, X):
    m = sc['anim']; d = sc['dur']; c = X.pt(CAPPA)
    if m == 'dots':
        n = len(S032_DOTS); order = sorted(range(n), key=lambda i: S032_DOTS[i][0] * 0.3 + S032_DOTS[i][1])
        for k, i in enumerate(order):
            if i == 20: continue
            q = (t - 0.15 * d - 0.55 * d * k / n) / 0.4
            if q > 0: ikon.pop(f, ikon.hex_badge(15, ikon.GOLD), X.pt(S032_DOTS[i]), q)
        ikon.drop_pin(f, X.pt(S032_DOTS[20]), (t - 0.7 * d) / 0.7, 24)
    elif m == 'dots_two':
        u = d / 3.6
        ikon.drop_pin(f, X.pt(DERINKUYU), (t - 0.15 * u) / 0.6, 26)
        ikon.drop_pin(f, X.pt(KAYMAKLI), (t - 0.45 * u) / 0.6, 26, ikon.TEAL)
        q = ease((t - 1.0 * u) / (1.3 * u))
        if q > 0.02: ikon.ribbon(f, ikon.poly_partial(X(DK_KM), q), ikon.CREAM, 9, head=q > 0.15, taper=False, dashed=True, dash=22, gap=14)
        ikon.pop(f, map_label('DERİNKUYU'), X.pt((DERINKUYU[0], DERINKUYU[1] + 62)), (t - 0.55 * u) / 0.4)
        ikon.pop(f, map_label('KAYMAKLI'), X.pt((KAYMAKLI[0] + 185, KAYMAKLI[1] - 30)), (t - 0.85 * u) / 0.4)
    elif m == 'map_reveal':
        ikon.drop_pin(f, c, (t - 0.45 * d) / 0.7, 26 * min(1.3, X.k))
    elif m == 'roads':
        _roads(f, X, ease((t - 0.1) / max(0.8, 0.55 * d)))
        ikon.drop_pin(f, c, (t - 0.5 * d) / 0.6, 26)
        ikon.pop(f, map_label('KAPADOKYA'), X.pt((CAPPA[0], CAPPA[1] + 60)), (t - 0.68 * d) / 0.45)
    elif m == 'arrows_flow':
        _roads(f, X); _chevrons(f, X, t, 0.2); ikon.drop_pin(f, c, 1.0, 26)
        ikon.blit_c(f, map_label('KAPADOKYA'), *X.pt((CAPPA[0], CAPPA[1] + 60)))
    elif m in ('frontier', 'frontier_zoom'):
        _roads(f, X, alpha=0.55); ikon.drop_pin(f, c, 1.0, 26 * min(1.3, X.k))
        q = ease((t - 0.2) / max(0.6, 0.6 * d)) if m == 'frontier' else 1.0
        if q > 0.02: ikon.ribbon(f, ikon.poly_partial(X(FRONTIER), q), ikon.CRIMSON, 11 * X.k, head=False, taper=False, dashed=True, dash=34 * X.k, gap=18 * X.k)
        if m == 'frontier': ikon.pop(f, map_label('SINIR BÖLGESİ'), X.pt((1560, 735)), (t - 0.75 * d) / 0.45)
    elif m == 'greece':
        _roads(f, X, alpha=0.55); ikon.drop_pin(f, c, 1.0, 26)
        g = ease((t - 0.15) / max(0.8, 0.6 * d))
        if g > 0.02: ikon.ribbon(f, ikon.poly_partial(X(GR), g), ikon.TEAL, 17)
        ikon.pop(f, map_label('YUNANİSTAN'), X.pt((250, 350)), (t - 0.15 - 0.6 * d) / 0.45)
    elif m == 'doors_close':
        for k, dp in enumerate(DOORS2):
            q = (t - 0.15 - (d - 1.2) * k / len(DOORS2)) / 0.8
            if q <= 0: continue
            x, y = X.pt(dp); dist = 140 * (1 - ikon.ease_back(min(1, q)))
            ikon.blit_c(f, ikon.stone_disc(35, round(dist / 35 / 0.04) * 0.04), x + dist, y, min(1, q * 3))
            if q > 0.85: ikon.ripple(f, (x, y + 34), (q - 0.85) / 0.6, 10, 50)
    elif m == 'clock':
        q = ease((t - 0.3) / max(0.8, 0.55 * d))
        ikon.wedge(f, X.pt(CLOCK_C), 295 * X.k, -120, -120 + 30 * q, ikon.GOLD, 0.5)

def overlay_pre(fr, sc, t, p):
    m = sc['anim']; d = sc['dur']
    if m == 'floors_light':
        dark = fr * 0.38; out = dark.copy()
        for k, (y0, y1) in enumerate(FLOORS):
            q = ease((t - 0.1 * d - 0.8 * d * k / len(FLOORS)) / 0.7)
            if q > 0: out[y0:y1] = dark[y0:y1] * (1 - q) + fr[y0:y1] * q
        out[:205] = fr[:205]; return out
    if m == 'visitable':
        q = ease((t - 0.3) / 1.2)
        grad = cached('vgrad', lambda: np.clip((np.arange(H) - 760) / 160.0, 0, 1)[:, None, None].astype(np.float32))
        return fr * (1 - 0.78 * q * grad)
    return fr

def tag_rgba(text):
    """small map label: cream caps with soft dark backing."""
    f = font(34, 'ExtraBold'); bb = f.getbbox(text); w, h = bb[2] - bb[0] + 44, bb[3] - bb[1] + 26
    im = Image.new('RGBA', (w + 30, h + 30), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((15, 15, 15 + w, 15 + h), radius=h // 2, fill=(20, 24, 38, 190))
    d.text((15 + 22 - bb[0], 15 + 13 - bb[1]), text, font=f, fill=(255, 245, 230, 255))
    im = Image.alpha_composite(im.filter(ImageFilter.GaussianBlur(0)), Image.new('RGBA', im.size, (0, 0, 0, 0)))
    return np.asarray(im)

def overlay_screen(frame, sc, t, p):
    m = sc.get('anim', '')
    if m == 'question_off':
        q = ease((t - 0.2) / 0.35)
        g = cached('qmark', lambda: text_rgba('?', 400, fill=TERRA, sw=16))
        if q > 0:
            s = (0.6 + 0.45 * q - 0.05 * ease((t - 0.55) / 0.2)) * (1 + 0.025 * math.sin(t * 3.1))
            gg = cv2.resize(g, None, fx=s, fy=s, interpolation=cv2.INTER_LINEAR)
            R = cv2.getRotationMatrix2D((gg.shape[1] / 2, gg.shape[0] / 2), 6 * math.sin(t * 1.7), 1.0)
            gg = cv2.warpAffine(gg, R, (gg.shape[1], gg.shape[0]))
            blit_img(frame, gg, 1540, 430 + 10 * math.sin(t * 2.2), q)
    if m == 'fade_end' or sc.get('end_hold'):
        pass

def ease_back(q):
    q = min(1, max(0, q)); c = 1.9; return 1 + (c + 1) * (q - 1) ** 3 + c * (q - 1) ** 2

def label_draw(frame, plan, T):
    for g in plan.get('labels', []):
        if not (g['start'] <= T < g['end']): continue
        key = ('lab', g['scene'])
        lay = cached(key, lambda: tablet.layout([(p['text'], p['icon']) for p in g['parts']], big=g.get('big', False)))
        out = ease((g['end'] - T) / 0.3)
        for (rg, x, y), p in zip(lay, g['parts']):
            q = (T - p['t']) / 0.32
            if q <= 0: continue
            s = 0.72 + 0.28 * ease_back(q); a = min(1, q * 2.2) * out
            h, w = rg.shape[:2]
            img = rg if abs(s - 1) < 0.004 else cv2.resize(rg, (max(1, int(w * s)), max(1, int(h * s))), interpolation=cv2.INTER_LINEAR)
            blit(frame, img, int(x + w / 2 - img.shape[1] / 2), int(y + h / 2 - img.shape[0] / 2 - 14 * (1 - min(1, q))), a)

def main():
    plan = json.load(open(sys.argv[1])); out = sys.argv[2]
    t_from = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
    t_to = float(sys.argv[4]) if len(sys.argv) > 4 else plan['total']
    audio = plan.get('audio') if not (len(sys.argv) > 5 and sys.argv[5] == 'noaudio') else None
    scenes = plan['scenes']; subs = plan['subs']; chapters = plan['chapters']
    for s in subs: s['rgba'] = None
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-']
    if audio:
        cmd += ['-ss', f'{t_from:.3f}', '-t', f'{t_to - t_from:.3f}', '-i', audio, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000']
    cmd += ['-c:v', 'libx264', '-preset', plan.get('preset', 'medium'), '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-shortest', out]
    ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    f0, f1 = int(round(t_from * FPS)), int(round(t_to * FPS))
    for fi in range(f0, f1):
        frame = make_frame(plan, fi / FPS)
        ff.stdin.write(frame.tobytes())
        if fi % 300 == 0: print(f'{fi / FPS:7.1f}s', flush=True)
    ff.stdin.close(); ff.wait()
    print('done', out)

def make_frame(plan, T):
        scenes = plan['scenes']; subs = plan['subs']; chapters = plan['chapters']
        si = 0
        while si + 1 < len(scenes) and T >= scenes[si + 1]['start']: si += 1
        sc = scenes[si]; t = T - sc['start']; p = t / sc['dur'] if sc['dur'] > 0 else 0
        mt = T - sc.get('mt0', sc['start']); md = sc.get('mdur', sc['dur'])
        sh = shot_for(sc)
        sh.pre = (lambda fr: overlay_pre(fr, sc, t, p)) if sc.get('anim') in ('floors_light', 'visitable') else None
        frame = sh.render(mt, md)
        M = cam_matrix(sc, p, t) if sc.get('anim') in CAM_ANIMS else None
        if M is not None:
            frame = cv2.warpAffine(frame, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        if sc.get('anim') in ICON_ANIMS: overlay_icons(frame, sc, t, Cam(sh, mt, md, M))
        overlay_screen(frame, sc, t, p)
        # end darkening
        if sc.get('fade_to'):
            fs = sc.get('fade_start', 0.0)
            q = ease((t - fs) / max(0.5, sc['dur'] - fs)) * sc['fade_to']
            frame = (frame.astype(np.float32) * (1 - q)).astype(np.uint8)
        label_draw(frame, plan, T)
        # chapter card
        for ch in chapters:
            if ch['start'] <= T < ch['start'] + 3.4:
                tt = T - ch['start']; a = ease(tt / 0.35) * ease((3.4 - tt) / 0.4)
                rg = cached(('ch', ch['title']), lambda: chapter_rgba(ch['num'], ch['title']))
                blit(frame, rg, 60 - int(30 * (1 - ease(tt / 0.35))), 56, a)
        # subtitles
        for s in subs:
            if s['start'] <= T < s['end']:
                if s.get('rgba') is None: s['rgba'] = sub_rgba(s['text'])
                rg = s['rgba']; blit(frame, rg, W // 2 - rg.shape[1] // 2, H - 64 - rg.shape[0])
                break
        return frame

if __name__ == '__main__':
    main()
