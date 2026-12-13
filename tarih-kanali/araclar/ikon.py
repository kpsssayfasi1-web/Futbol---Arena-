# Low-poly icon set that matches the stone-tablet cards: faceted shading, navy outline, real drop shadow, supersampled.
import math, numpy as np, cv2
from PIL import Image, ImageDraw
H, W = 1080, 1920
SS = 3
NAVY = (24, 32, 54); CREAM = (255, 245, 230); TERRA = (190, 92, 54); CRIMSON = (178, 46, 40); TEAL = (38, 150, 138); GOLD = (226, 160, 60)
def shade(c, k): return tuple(int(max(0, min(255, v * k))) for v in c)
def ease(p): p = min(1.0, max(0.0, p)); return p * p * (3 - 2 * p)
def ease_back(p):
    p = min(1.0, max(0.0, p)); c = 1.9; return 1 + (c + 1) * (p - 1) ** 3 + c * (p - 1) ** 2
def bounce(q):
    q = min(1, max(0, q))
    if q < 0.55: return (q / 0.55) ** 2
    if q < 0.82: u = (q - 0.685) / 0.135; return 1 - 0.14 * (1 - u * u)
    u = (q - 0.91) / 0.09; return 1 - 0.035 * (1 - u * u)

def _finish(im, shadow=(5, 9), blur=7, a=0.45):
    """PIL RGBA at SS scale -> downsampled RGBA numpy (RGB order) with soft drop shadow."""
    arr = np.asarray(im).astype(np.float32)
    al = arr[:, :, 3] / 255
    h, w = al.shape
    sh = np.zeros_like(al); dx, dy = shadow[0] * SS, shadow[1] * SS
    sh[max(0, dy):, max(0, dx):] = al[:h - max(0, dy), :w - max(0, dx)]
    sh = cv2.GaussianBlur(sh, (0, 0), blur * SS) * a
    out_a = al + sh * (1 - al)
    rgb = arr[:, :, :3] * (al / np.maximum(out_a, 1e-4))[:, :, None]
    res = np.dstack([rgb, out_a * 255])
    res = cv2.resize(res, (w // SS, h // SS), interpolation=cv2.INTER_AREA)
    return np.clip(res, 0, 255).astype(np.uint8)

def blit(frame, rgba, x, y, alpha=1.0):
    h, w = rgba.shape[:2]; x, y = int(round(x)), int(round(y))
    x0, y0 = max(0, x), max(0, y); x1, y1 = min(W, x + w), min(H, y + h)
    if x1 <= x0 or y1 <= y0 or alpha <= 0: return
    s = rgba[y0 - y:y1 - y, x0 - x:x1 - x].astype(np.float32); a = s[:, :, 3:4] / 255 * alpha
    d = frame[y0:y1, x0:x1].astype(np.float32)
    frame[y0:y1, x0:x1] = (d * (1 - a) + s[:, :, 2::-1] * a).astype(np.uint8)

# ---------------------------------------------------------------- sprites
_cache = {}
def hex_badge(r=22, color=TERRA, ring=False):
    """faceted hexagon gem (matches the hex-tile maps)."""
    key = ('hex', r, color, ring)
    if key in _cache: return _cache[key]
    R = r * SS; pad = 16 * SS; S = 2 * R + 2 * pad
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = S / 2
    P = [(c + R * math.cos(math.radians(60 * k - 90)), c + R * math.sin(math.radians(60 * k - 90))) for k in range(6)]
    d.polygon(P, fill=NAVY + (255,))
    Ri = R - 5 * SS
    Q = [(c + Ri * math.cos(math.radians(60 * k - 90)), c + Ri * math.sin(math.radians(60 * k - 90))) for k in range(6)]
    ks = [1.28, 1.12, 0.86, 0.72, 0.84, 1.05]
    for k in range(6):
        d.polygon([(c, c), Q[k], Q[(k + 1) % 6]], fill=shade(color, ks[k]) + (255,))
    ri = Ri * 0.42
    I = [(c + ri * math.cos(math.radians(60 * k - 90)), c + ri * math.sin(math.radians(60 * k - 90))) for k in range(6)]
    d.polygon(I, fill=CREAM + (255,))
    if ring: d.polygon([(c + (x - c) * 0.55, c + (y - c) * 0.55) for x, y in I], fill=shade(color, 0.9) + (255,))
    out = _finish(im, (3, 6), 4, 0.5); _cache[key] = out; return out

def pin(r=24, color=TERRA):
    """faceted map pin: hex gem head on a two-tone spike, point at the bottom centre."""
    key = ('pin', r, color)
    if key in _cache: return _cache[key]
    R = r * SS; pad = 18 * SS; Wd = 2 * R + 2 * pad; Hd = int(R * 3.6) + 2 * pad
    im = Image.new('RGBA', (Wd, Hd), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    cx, cy = Wd / 2, pad + R; tip = (cx, cy + R * 2.5)
    o = 5 * SS
    d.polygon([(cx - R * 0.62 - o, cy + R * 0.3), (cx + R * 0.62 + o, cy + R * 0.3), (tip[0], tip[1] + o * 1.4)], fill=NAVY + (255,))
    d.polygon([(cx - R * 0.6, cy + R * 0.3), (cx, cy + R * 0.3), tip], fill=shade(color, 1.1) + (255,))
    d.polygon([(cx, cy + R * 0.3), (cx + R * 0.6, cy + R * 0.3), tip], fill=shade(color, 0.72) + (255,))
    hb = Image.fromarray(hex_badge(r, color))  # already downsampled: redraw at SS instead
    P = [(cx + R * math.cos(math.radians(60 * k - 90)), cy + R * math.sin(math.radians(60 * k - 90))) for k in range(6)]
    d.polygon(P, fill=NAVY + (255,)); Ri = R - o
    Q = [(cx + Ri * math.cos(math.radians(60 * k - 90)), cy + Ri * math.sin(math.radians(60 * k - 90))) for k in range(6)]
    ks = [1.28, 1.12, 0.86, 0.72, 0.84, 1.05]
    for k in range(6): d.polygon([(cx, cy), Q[k], Q[(k + 1) % 6]], fill=shade(color, ks[k]) + (255,))
    ri = Ri * 0.42
    d.polygon([(cx + ri * math.cos(math.radians(60 * k - 90)), cy + ri * math.sin(math.radians(60 * k - 90))) for k in range(6)], fill=CREAM + (255,))
    out = _finish(im, (6, 4), 5, 0.45); _cache[key] = (out, (Wd / 2 / SS, (tip[1]) / SS)); return _cache[key]

def stone_disc(r=40, ang=0.0):
    """low-poly rolling stone door (octagon with facets + hole); ang in radians."""
    key = ('disc', r, round(ang, 2))
    if key in _cache: return _cache[key]
    R = r * SS; pad = 16 * SS; S = 2 * R + 2 * pad
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = S / 2; n = 9
    P = [(c + R * math.cos(ang + 2 * math.pi * k / n), c + R * math.sin(ang + 2 * math.pi * k / n)) for k in range(n)]
    d.polygon(P, fill=NAVY + (255,))
    Ri = R - 5 * SS; base = (206, 150, 108)
    Q = [(c + Ri * math.cos(ang + 2 * math.pi * k / n), c + Ri * math.sin(ang + 2 * math.pi * k / n)) for k in range(n)]
    for k in range(n):
        mid = ang + 2 * math.pi * (k + 0.5) / n; light = 0.88 + 0.28 * math.cos(mid + 2.3)   # light from the upper left
        d.polygon([(c, c), Q[k], Q[(k + 1) % n]], fill=shade(base, light) + (255,))
    rh = R * 0.2; d.ellipse((c - rh, c - rh, c + rh, c + rh), fill=NAVY + (255,))
    out = _finish(im, (5, 8), 6, 0.5)
    if len(_cache) > 400: _cache.clear()
    _cache[key] = out; return out

def chevron(size=26, color=TERRA):
    key = ('chev', size, color)
    if key in _cache: return _cache[key]
    s = size * SS; pad = 14 * SS; S = 2 * s + 2 * pad
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = S / 2
    th = s * 0.42
    outer = [(c - s * 0.55, c - s * 0.8), (c + s * 0.6, c), (c - s * 0.55, c + s * 0.8), (c - s * 0.55 + th * 0.9, c), ]
    o = 4 * SS
    d.polygon([(x + (x - c) * o / s * 1.2, y + (y - c) * o / s * 1.2) for x, y in outer], fill=NAVY + (255,))
    d.polygon([outer[0], outer[1], outer[3]], fill=shade(color, 1.18) + (255,))
    d.polygon([outer[3], outer[1], outer[2]], fill=shade(color, 0.78) + (255,))
    out = _finish(im, (3, 6), 4, 0.45); _cache[key] = out; return out

def rotated(rgba, deg):
    h, w = rgba.shape[:2]; M = cv2.getRotationMatrix2D((w / 2, h / 2), -deg, 1.0)
    return cv2.warpAffine(rgba, M, (w, h), flags=cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))

# ---------------------------------------------------------------- path ribbons (drawn per frame, supersampled ROI)
def _offset(P, w):
    t = np.gradient(P, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9
    n = np.stack([-t[:, 1], t[:, 0]], 1); return n * np.asarray(w)[:, None]

def ribbon(frame, pts, color=TERRA, width=12, head=True, taper=True, dashed=False, dash=34, gap=18, alpha=1.0):
    """raised two-tone ribbon with navy outline + drop shadow; optional faceted arrow head."""
    P = np.asarray(pts, float)
    if len(P) < 2: return
    hl = width * 2.4 if head else 0
    seglen = np.linalg.norm(np.diff(P, axis=0), axis=1); L = seglen.sum()
    if L < 4: return
    cum = np.r_[0, np.cumsum(seglen)]
    s = np.linspace(0, max(1, L - hl * 0.85), max(8, int(L / 6)))
    B = np.stack([np.interp(s, cum, P[:, 0]), np.interp(s, cum, P[:, 1])], 1)
    pad = int(width * 3 + 30)
    x0, y0 = int(max(0, min(P[:, 0].min(), B[:, 0].min()) - pad - hl)), int(max(0, min(P[:, 1].min(), B[:, 1].min()) - pad - hl))
    x1, y1 = int(min(W, max(P[:, 0].max(), B[:, 0].max()) + pad + hl)), int(min(H, max(P[:, 1].max(), B[:, 1].max()) + pad + hl))
    if x1 - x0 < 4 or y1 - y0 < 4: return
    im = Image.new('RGBA', ((x1 - x0) * SS, (y1 - y0) * SS), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    T = lambda p: [((x - x0) * SS, (y - y0) * SS) for x, y in p]
    wv = np.full(len(B), width / 2.0)
    if taper: wv *= 0.45 + 0.55 * np.clip(s / max(1, s[-1]), 0, 1) ** 0.6
    off = _offset(B, wv); offo = _offset(B, wv + 3.2)
    pieces = [(0, len(B))]
    if dashed:
        pieces = []; k = 0; per = dash + gap; pos = 0.0
        while pos < s[-1]:
            a = np.searchsorted(s, pos); b = np.searchsorted(s, min(s[-1], pos + dash))
            if b - a >= 2: pieces.append((a, b + 1))
            pos += per
    for a, b in pieces:
        d.polygon(T(np.r_[B[a:b] + offo[a:b], (B[a:b] - offo[a:b])[::-1]]), fill=NAVY + (255,))
    for a, b in pieces:
        d.polygon(T(np.r_[B[a:b] + off[a:b], B[a:b][::-1]]), fill=shade(color, 0.74) + (255,))
        d.polygon(T(np.r_[B[a:b], (B[a:b] - off[a:b])[::-1]]), fill=shade(color, 1.16) + (255,))
        hl_off = _offset(B[a:b], wv[a:b] * 0.55)
        d.line(T(B[a:b] - hl_off * 0.6), fill=shade(color, 1.42) + (255,), width=max(1, int(SS * width / 7)))
    if head:
        tip = P[-1]; dv = tip - B[-1]; dv = dv / (np.linalg.norm(dv) + 1e-9) if np.linalg.norm(dv) > 1e-3 else (B[-1] - B[-2]) / (np.linalg.norm(B[-1] - B[-2]) + 1e-9)
        nv = np.array([-dv[1], dv[0]]); hw = width * 1.25; base = tip - dv * hl
        o = 3.6
        d.polygon(T([tip + dv * o * 1.5, base + nv * (hw + o) - dv * o, base - nv * (hw + o) - dv * o]), fill=NAVY + (255,))
        d.polygon(T([tip, base + nv * hw, base + dv * hl * 0.18]), fill=shade(color, 0.74) + (255,))
        d.polygon(T([tip, base + dv * hl * 0.18, base - nv * hw]), fill=shade(color, 1.18) + (255,))
    rgba = _finish(im, (5, 9), 6, 0.42)
    blit(frame, rgba, x0, y0, alpha)

# ---------------------------------------------------------------- animated helpers
def poly_partial(P, q):
    P = np.asarray(P, float); q = min(1.0, max(0.0, q))
    seg = np.linalg.norm(np.diff(P, axis=0), axis=1); cum = np.r_[0, np.cumsum(seg)]; L = cum[-1] * q
    k = np.searchsorted(cum, L)
    if k <= 0: return P[:1]
    if k >= len(P): return P
    f = (L - cum[k - 1]) / max(1e-9, seg[k - 1])
    return np.vstack([P[:k], P[k - 1] + (P[k] - P[k - 1]) * f])

def point_at(P, s):
    """position + tangent angle (deg) at fraction s along polyline"""
    P = np.asarray(P, float); seg = np.linalg.norm(np.diff(P, axis=0), axis=1); cum = np.r_[0, np.cumsum(seg)]
    L = cum[-1] * min(1, max(0, s)); k = min(len(seg) - 1, max(0, np.searchsorted(cum, L) - 1))
    f = (L - cum[k]) / max(1e-9, seg[k]); p = P[k] + (P[k + 1] - P[k]) * f; dv = P[k + 1] - P[k]
    return p, math.degrees(math.atan2(dv[1], dv[0]))

def scaled(rgba, s):
    if abs(s - 1) < 1e-3: return rgba
    s = max(0.02, s); return cv2.resize(rgba, None, fx=s, fy=s, interpolation=cv2.INTER_LINEAR if s > 1 else cv2.INTER_AREA)

def blit_c(frame, rgba, cx, cy, alpha=1.0, s=1.0):
    r = scaled(rgba, s); blit(frame, r, cx - r.shape[1] / 2, cy - r.shape[0] / 2, alpha)

def ripple(frame, c, q, r0=14, r1=70, color=CREAM, flat=0.45):
    """flat ground ring that spreads when something lands"""
    if not 0 < q < 1: return
    r = r0 + (r1 - r0) * ease(q); a = (1 - q) ** 1.5 * 0.85
    ov = frame.copy()
    cv2.ellipse(ov, (int(c[0] * 4), int(c[1] * 4)), (int(r * 4), int(r * flat * 4)), 0, 0, 360, NAVY[::-1], 7 * 4 // 2, cv2.LINE_AA, 2)
    cv2.ellipse(ov, (int(c[0] * 4), int(c[1] * 4)), (int(r * 4), int(r * flat * 4)), 0, 0, 360, color[::-1], 3 * 4 // 2, cv2.LINE_AA, 2)
    frame[:] = cv2.addWeighted(ov, a, frame, 1 - a, 0)

def drop_pin(frame, tip, q, r=24, color=CRIMSON):
    """pin falls in and settles with a bounce; tip = ground point"""
    if q <= 0: return
    sp, (ax, ay) = pin(int(round(r)), color); b = bounce(q)
    y = tip[1] - (1 - b) * 150
    sq = 1.0
    if 0.5 < q < 0.7: sq = 1 - 0.12 * math.sin((q - 0.5) / 0.2 * math.pi)   # squash on impact
    s2 = cv2.resize(sp, (sp.shape[1], max(2, int(sp.shape[0] * sq))), interpolation=cv2.INTER_AREA)
    blit(frame, s2, tip[0] - ax, y - ay * sq, min(1, q * 4))
    ripple(frame, tip, (q - 0.52) / 0.5)

def pop(frame, rgba, c, q, alpha=1.0):
    if q <= 0: return
    blit_c(frame, rgba, c[0], c[1], min(1, q * 3) * alpha, max(0.05, ease_back(q)))

def wedge(frame, c, r, a0, a1, color=GOLD, alpha=0.55):
    """faceted translucent clock sector with navy edge; angles in degrees, 0 = 3 o'clock, clockwise"""
    if abs(a1 - a0) < 0.3: return
    r = int(round(r)); R = r * SS; pad = 12 * SS; S = 2 * R + 2 * pad
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c0 = S / 2
    n = max(2, int(abs(a1 - a0) / 6))
    angs = np.linspace(a0, a1, n + 1)
    for k in range(n):
        A = [(c0 + R * math.cos(math.radians(a)), c0 + R * math.sin(math.radians(a))) for a in (angs[k], angs[k + 1])]
        d.polygon([(c0, c0)] + A, fill=shade(color, 1.12 if k % 2 else 0.95) + (int(255 * alpha),))
    arc = [(c0 + R * math.cos(math.radians(a)), c0 + R * math.sin(math.radians(a))) for a in np.linspace(a0, a1, 4 * n + 2)]
    d.line(arc, fill=NAVY + (255,), width=7 * SS, joint='curve')
    d.line(arc, fill=shade(color, 1.25) + (255,), width=3 * SS, joint='curve')
    for a in (a0, a1):
        d.line([(c0, c0), (c0 + R * math.cos(math.radians(a)), c0 + R * math.sin(math.radians(a)))], fill=NAVY + (230,), width=4 * SS)
    out = _finish(im, (4, 7), 5, 0.3)
    blit(frame, out, c[0] - out.shape[1] / 2, c[1] - out.shape[0] / 2)

def trim(P, a=0.0, b=0.0):
    """cut a px from the start and b px from the end of a polyline"""
    P = np.asarray(P, float); seg = np.linalg.norm(np.diff(P, axis=0), axis=1); L = seg.sum()
    if L <= a + b + 2: return P
    def at(s):
        cum = np.r_[0, np.cumsum(seg)]; k = min(len(seg) - 1, max(0, np.searchsorted(cum, s) - 1))
        return P[k] + (P[k + 1] - P[k]) * ((s - np.r_[0, np.cumsum(seg)][k]) / max(1e-9, seg[k])), k
    pa, ka = at(a); pb, kb = at(L - b)
    return np.vstack([pa, P[ka + 1:kb + 1], pb])
