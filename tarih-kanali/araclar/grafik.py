# Documentary motion graphics: luminous routes, flowing light particles, pulsing location markers, spotlight rings.
import math, numpy as np, cv2
H, W = 1080, 1920
GOLD = (242, 178, 92); WHITE = (255, 248, 236); CRIMSON = (226, 74, 58); TEAL = (64, 196, 184)   # RGB
def bgr(c): return (c[2], c[1], c[0])
def ease(p): p = min(1.0, max(0.0, p)); return p * p * (3 - 2 * p)
def ease_out(p): p = min(1.0, max(0.0, p)); return 1 - (1 - p) ** 3
def ease_back(p):
    p = min(1.0, max(0.0, p)); c = 1.7; return 1 + (c + 1) * (p - 1) ** 3 + c * (p - 1) ** 2

def _roi(pts, pad):
    x0 = int(max(0, pts[:, 0].min() - pad)); x1 = int(min(W, pts[:, 0].max() + pad))
    y0 = int(max(0, pts[:, 1].min() - pad)); y1 = int(min(H, pts[:, 1].max() + pad))
    return x0, y0, x1, y1

def _q(pts, x0, y0): return np.round((np.asarray(pts, float) - [x0, y0]) * 16).astype(np.int32).reshape(-1, 1, 2)

def route(img, pts, color=GOLD, width=5, glow=14, a=1.0, shadow=True):
    """luminous line: soft shadow, coloured glow, solid core, bright centre."""
    pts = np.asarray(pts, float)
    if len(pts) < 2 or a <= 0: return
    x0, y0, x1, y1 = _roi(pts, glow * 3 + width + 8)
    if x1 <= x0 or y1 <= y0: return
    roi = img[y0:y1, x0:x1].astype(np.float32); q = _q(pts, x0, y0)
    if shadow:
        m = np.zeros(roi.shape[:2], np.float32); cv2.polylines(m, [q + 16 * 4], False, 1.0, width + 6, cv2.LINE_AA, 4)
        roi *= 1 - 0.35 * a * cv2.GaussianBlur(m, (0, 0), 5)[:, :, None]
    m = np.zeros(roi.shape[:2], np.float32); cv2.polylines(m, [q], False, 1.0, width + 4, cv2.LINE_AA, 4)
    g = cv2.GaussianBlur(m, (0, 0), glow)[:, :, None]
    roi += g * np.array(bgr(color), np.float32) * 0.9 * a
    core = np.zeros(roi.shape[:2], np.float32); cv2.polylines(core, [q], False, 1.0, width, cv2.LINE_AA, 4)
    core = core[:, :, None] * a
    roi = roi * (1 - core) + core * np.array(bgr(color), np.float32)
    c2 = np.zeros(roi.shape[:2], np.float32); cv2.polylines(c2, [q], False, 1.0, max(1, width // 3), cv2.LINE_AA, 4)
    c2 = c2[:, :, None] * 0.8 * a
    roi = roi * (1 - c2) + c2 * np.array(bgr(WHITE), np.float32)
    img[y0:y1, x0:x1] = np.clip(roi, 0, 255).astype(np.uint8)

def dashed(img, pts, color, width=4, dash=22, gap=14, phase=0.0, a=1.0):
    pts = np.asarray(pts, float); seg = np.linalg.norm(np.diff(pts, axis=0), axis=1); L = seg.sum(); cum = np.r_[0, np.cumsum(seg)]
    at = lambda s: np.array([np.interp(s, cum, pts[:, 0]), np.interp(s, cum, pts[:, 1])])
    s = -(phase % (dash + gap))
    while s < L:
        a0, a1 = max(0, s), min(L, s + dash)
        if a1 > a0 + 1: route(img, np.array([at(v) for v in np.linspace(a0, a1, 6)]), color, width, 10, a, shadow=True)
        s += dash + gap

def glow_dot(roi_f, x, y, r, color, a):
    """additive soft dot on a float image roi."""
    R = int(r * 3) + 2; x0, y0 = int(x) - R, int(y) - R
    xs, ys = max(0, x0), max(0, y0); xe, ye = min(roi_f.shape[1], x0 + 2 * R + 1), min(roi_f.shape[0], y0 + 2 * R + 1)
    if xe <= xs or ye <= ys: return
    yy, xx = np.mgrid[ys:ye, xs:xe]
    g = np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / (2 * r * r)).astype(np.float32)[:, :, None]
    roi_f[ys:ye, xs:xe] += g * np.array(bgr(color), np.float32) * a

def flow(img, pts, t, n=4, speed=0.22, color=WHITE, r=5, trail=14, reverse=False):
    """comet-like light particles travelling along a path."""
    pts = np.asarray(pts, float); seg = np.linalg.norm(np.diff(pts, axis=0), axis=1); L = seg.sum(); cum = np.r_[0, np.cumsum(seg)]
    f = img.astype(np.float32)
    for k in range(n):
        u = (t * speed + k / n) % 1
        fade = min(1, u / 0.12, (1 - u) / 0.12)
        for j in range(trail):
            s = (u - j * 0.006) * L
            if s < 0: break
            s = L - s if reverse else s
            x, y = np.interp(s, cum, pts[:, 0]), np.interp(s, cum, pts[:, 1])
            glow_dot(f, x, y, r * (1 - j / trail * 0.6), color, 0.9 * fade * (1 - j / trail))
    img[:] = np.clip(f, 0, 255).astype(np.uint8)

def chevron(img, tip, direction, color=GOLD, size=26, a=1.0):
    d = np.asarray(direction, float); d /= np.linalg.norm(d) + 1e-6; n = np.array([-d[1], d[0]]); tip = np.asarray(tip, float)
    route(img, np.array([tip - d * size + n * size * 0.62, tip, tip - d * size - n * size * 0.62]), color, 6, 10, a)

def marker(img, c, color=GOLD, q=1.0, t=0.0, size=13, pulse=True):
    """location marker: scale-in dot, white rim, coloured core, pulsing ring."""
    if q <= 0: return
    cx, cy = c; s = ease_back(q); a = min(1, q * 2.5)
    pad = int(size * 6); x0, y0 = int(max(0, cx - pad)), int(max(0, cy - pad)); x1, y1 = int(min(W, cx + pad)), int(min(H, cy + pad))
    roi = img[y0:y1, x0:x1].astype(np.float32); lx, ly = cx - x0, cy - y0
    glow_dot(roi, lx, ly, size * 1.6 * s, color, 0.55 * a)
    if pulse:
        for k in range(2):
            u = (t * 0.6 + k * 0.5) % 1; rr = size * (1.2 + 3.2 * ease_out(u))
            ov = roi.copy(); cv2.circle(ov, (int(lx * 16), int(ly * 16)), int(rr * 16), bgr(color), 2, cv2.LINE_AA, 4)
            w = 0.8 * a * (1 - u); roi = roi * (1 - w) + ov * w
    ov = roi.copy()
    cv2.circle(ov, (int(lx * 16), int(ly * 16 + 48)), int(size * s * 16), (20, 20, 30), -1, cv2.LINE_AA, 4)
    roi = roi * (1 - 0.35 * a) + ov * 0.35 * a
    ov = roi.copy()
    cv2.circle(ov, (int(lx * 16), int(ly * 16)), int(size * s * 16), bgr(WHITE), -1, cv2.LINE_AA, 4)
    cv2.circle(ov, (int(lx * 16), int(ly * 16)), int(size * 0.66 * s * 16), bgr(color), -1, cv2.LINE_AA, 4)
    roi = roi * (1 - a) + ov * a
    img[y0:y1, x0:x1] = np.clip(roi, 0, 255).astype(np.uint8)

def spotlight(img, c, r, q, t=0.0, color=GOLD):
    """highlight a spot: brighten inside, thin ring drawing on clockwise, then a soft settle."""
    if q <= 0: return
    cx, cy = c; pad = int(r * 1.8)
    x0, y0, x1, y1 = int(max(0, cx - pad)), int(max(0, cy - pad)), int(min(W, cx + pad)), int(min(H, cy + pad))
    roi = img[y0:y1, x0:x1].astype(np.float32); lx, ly = cx - x0, cy - y0
    yy, xx = np.mgrid[0:roi.shape[0], 0:roi.shape[1]]
    inside = np.clip(1 - (np.hypot(xx - lx, yy - ly) - r * 0.85) / (r * 0.3), 0, 1).astype(np.float32)[:, :, None]
    roi = roi * (1 + 0.28 * ease(q) * inside)
    m = np.zeros(roi.shape[:2], np.float32)
    cv2.ellipse(m, (int(lx * 16), int(ly * 16)), (int(r * 16), int(r * 16)), -90, 0, 360 * ease_out(q * 1.3), 1.0, 3, cv2.LINE_AA, 4)
    roi += cv2.GaussianBlur(m, (0, 0), 6)[:, :, None] * np.array(bgr(color), np.float32) * 0.9
    roi = roi * (1 - m[:, :, None]) + m[:, :, None] * np.array(bgr(WHITE), np.float32)
    img[y0:y1, x0:x1] = np.clip(roi, 0, 255).astype(np.uint8)

def wedge(img, c, r, a0, a1, color=GOLD, a=0.5):
    """clock sector: translucent fill plus luminous edge arc."""
    ov = img.copy(); cv2.ellipse(ov, c, (r, r), 0, a0, a1, bgr(color), -1, cv2.LINE_AA)
    cv2.addWeighted(ov, a, img, 1 - a, 0, img)
    ang = np.radians(np.linspace(a0, a1, 40)); pts = np.stack([c[0] + r * np.cos(ang), c[1] + r * np.sin(ang)], 1)
    route(img, pts, color, 5, 12, 1.0, shadow=False)
    for aa in (a0, a1):
        route(img, np.array([c, (c[0] + r * math.cos(math.radians(aa)), c[1] + r * math.sin(math.radians(aa)))]), WHITE, 3, 8, 0.9, shadow=False)
