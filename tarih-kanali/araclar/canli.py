# canli.py - code-only "cinemagraph" engine: turns a still image into moving video.
# Cut-out layers (SAM masks) move with simple rigs; procedural FX (flame, smoke, rain, ...) are drawn on top.
import os, math, json, hashlib, functools
import numpy as np, cv2

W, H = 1920, 1080
R = '/tmp/claude-0/s/744081443849/scratchpad'
CACHE = R + '/cache'; os.makedirs(CACHE, exist_ok=True)

def ease(p): p = min(1.0, max(0.0, p)); return p * p * (3 - 2 * p)

@functools.lru_cache(maxsize=None)
def _flk(seed, speed):
    r = np.random.default_rng(seed)
    return r.uniform(0, 2 * np.pi, 4), np.array([0.9, 2.3, 5.1, 9.7]) * speed * r.uniform(0.8, 1.25, 4)
FLW = np.array([0.45, 0.3, 0.17, 0.08])
def fl(t, seed, speed=1.0):
    """smooth pseudo-random flicker, roughly in [-1, 1]"""
    ph, fr = _flk(seed, speed); return float((FLW * np.sin(2 * np.pi * fr * t + ph)).sum() / 0.8)

@functools.lru_cache(maxsize=None)
def gauss(r):
    r = max(0.6, r); n = int(math.ceil(3 * r)); x = np.arange(-n, n + 1, dtype=np.float32)
    g = np.exp(-(x[:, None] ** 2 + x[None, :] ** 2) / (2 * r * r)); return g
@functools.lru_cache(maxsize=None)
def disc(r):
    """soft-edged disc (smoke puff)"""
    n = int(r * 1.6) + 2; x = np.arange(-n, n + 1, dtype=np.float32)
    d = np.sqrt(x[:, None] ** 2 + x[None, :] ** 2) / r
    return np.clip(1.25 - d, 0, 1) ** 1.6 * 0.8 + np.exp(-d * d * 1.5) * 0.2

def _roi(x, y, h, w):
    x0, y0 = int(round(x)) - w // 2, int(round(y)) - h // 2
    a0, b0 = max(0, x0), max(0, y0); a1, b1 = min(W, x0 + w), min(H, y0 + h)
    if a1 <= a0 or b1 <= b0: return None
    return (slice(b0, b1), slice(a0, a1)), (slice(b0 - y0, b1 - y0), slice(a0 - x0, a1 - x0))
def add(out, x, y, spr, color, a):
    r = _roi(x, y, *spr.shape)
    if r is None or a <= 0: return
    (dy, dx), (sy, sx) = r
    out[dy, dx] += spr[sy, sx, None] * (np.asarray(color, np.float32) * a)
def over(out, x, y, spr, color, a):
    r = _roi(x, y, *spr.shape)
    if r is None or a <= 0: return
    (dy, dx), (sy, sx) = r
    k = spr[sy, sx, None] * a
    out[dy, dx] = out[dy, dx] * (1 - k) + np.asarray(color, np.float32) * k

def image(name):
    return cv2.resize(cv2.imread(f'{R}/gorseller/{name}.png'), (W, H), interpolation=cv2.INTER_AREA)

# ---------------------------------------------------------------- masks / layers
def _key(*a): return hashlib.md5(json.dumps(a, sort_keys=True, default=str).encode()).hexdigest()[:12]

def layer_mask(name, L):
    k = _key(name, L.get('pos'), L.get('neg'), L.get('poly'), L.get('box'), L.get('clip'), L.get('pick'), L.get('keep'), L.get('sub'), L.get('dark'))
    p = f'{CACHE}/{name}_{L["name"]}_{k}.png'
    if os.path.exists(p): return cv2.imread(p, 0)
    m = np.zeros((H, W), np.uint8)
    if L.get('pos'):
        import sam
        m, _ = sam.mask(name, L['pos'], L.get('neg', ()), L.get('pick'))
        n, lab, st, _ = cv2.connectedComponentsWithStats((m > 0).astype(np.uint8))
        if n > 1:
            keep = L.get('keep', 0.03); big = st[1:, cv2.CC_STAT_AREA].max()
            m = np.isin(lab, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] >= keep * big]).astype(np.uint8) * 255
        m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    if L.get('dark'):
        (x0, y0, x1, y1), thr = L['dark']
        g = cv2.cvtColor(image(name), cv2.COLOR_BGR2GRAY)[y0:y1, x0:x1]
        m[y0:y1, x0:x1] = np.maximum(m[y0:y1, x0:x1], ((g < thr) * 255).astype(np.uint8))
        m = cv2.dilate(m, np.ones((3, 3), np.uint8))
    for poly in L.get('poly', []):
        cv2.fillPoly(m, [np.array(poly, np.int32)], 255)
    if L.get('box'):
        x0, y0, x1, y1 = L['box']; m[y0:y1, x0:x1] = 255
    for poly in L.get('sub', []):
        cv2.fillPoly(m, [np.array(poly, np.int32)], 0)
    c = L.get('clip')
    if c:
        for axis, op, v in c:
            if axis == 'y': (m.__setitem__((slice(v, None), slice(None)), 0) if op == '<' else m.__setitem__((slice(None, v), slice(None)), 0))
            else: (m.__setitem__((slice(None), slice(v, None)), 0) if op == '<' else m.__setitem__((slice(None), slice(None, v)), 0))
    cv2.imwrite(p, m); return m

class Layer:
    def __init__(self, img, m, L):
        self.L = L; ys, xs = np.nonzero(m)
        pad = L.get('pad', 40 if L.get('rig') else 4); x0, y0 = max(0, xs.min() - pad), max(0, ys.min() - pad); x1, y1 = min(W, xs.max() + pad + 1), min(H, ys.max() + pad + 1)
        self.x0, self.y0, self.x1, self.y1 = x0, y0, x1, y1
        a = cv2.GaussianBlur(m[y0:y1, x0:x1].astype(np.float32) / 255, (0, 0), L.get('feather', 1.3))
        if L.get('soft_edge'):  # fade one side (e.g. waist seam) so the cut is invisible
            side, v, w = L['soft_edge']
            yy = np.arange(y0, y1, dtype=np.float32)[:, None]; xx = np.arange(x0, x1, dtype=np.float32)[None, :]
            if side == 'bottom': a *= np.clip((v - yy) / w, 0, 1)
            elif side == 'top': a *= np.clip((yy - v) / w, 0, 1)
            elif side == 'left': a *= np.clip((xx - v) / w, 0, 1)
            elif side == 'right': a *= np.clip((v - xx) / w, 0, 1)
        self.a = a; self.rgb = img[y0:y1, x0:x1].astype(np.float32)
        self.pivot0 = ((x0 + x1) / 2, min(H, ys.max() + 1))
        self.center = (float(xs.mean()), float(ys.mean()))

def affine(angle_deg=0.0, pivot=(0, 0), dx=0.0, dy=0.0, sx=1.0, sy=1.0):
    a = math.radians(angle_deg); c, s = math.cos(a), math.sin(a)
    A = np.array([[c * sx, -s * sy], [s * sx, c * sy]], np.float64); p = np.array(pivot, np.float64)
    t = p + np.array([dx, dy]) - A @ p
    return np.hstack([A, t[:, None]])

def hammer(u):
    """lift back slowly, strike fast, settle: returns -1 (raised) .. +0.15 (hit)"""
    if u < 0.62: return -ease(u / 0.62)
    if u < 0.74: return -1 + 1.15 * ((u - 0.62) / 0.12) ** 2
    return 0.15 * (1 - ease((u - 0.74) / 0.26))

def motion(L, lay, t, d):
    m = L['motion']; k = m[0]; p = m[1] if len(m) > 1 else {}
    piv = p.get('pivot', lay.pivot0)
    if k == 'breath':
        s = math.sin(2 * math.pi * t / p.get('period', 3.4) + p.get('phase', 0)); a = p.get('amp', 0.012)
        return affine(p.get('rot', 0) * s, piv, 0, 0, 1 + a * 0.35 * s, 1 + a * s)
    if k == 'bob':  # walking / riding bounce + forward drift
        P = p.get('period', 0.8); ph = p.get('phase', 0)
        dy = -p.get('amp', 6) * abs(math.sin(math.pi * t / P + ph))
        dx = p.get('vx', 0) * t + p.get('x0', 0); dyl = p.get('vy', 0) * t + p.get('y0', 0)
        return affine(p.get('rot', 1.2) * math.sin(2 * math.pi * t / P + ph), piv, dx, dy + dyl, 1 + p.get('grow', 0) * t, 1 + p.get('grow', 0) * t)
    if k == 'swing':
        u = ((t + p.get('phase', 0)) / p.get('period', 1.0)) % 1
        return affine(p.get('amp', 6) * hammer(u), piv)
    if k == 'pendulum':
        return affine(p.get('amp', 3) * math.sin(2 * math.pi * t / p.get('period', 2.0) + p.get('phase', 0)), piv)
    if k == 'lean':
        s = 0.5 - 0.5 * math.cos(2 * math.pi * t / p.get('period', 1.6) + p.get('phase', 0))
        return affine(p.get('amp', 3) * s, piv, p.get('dx', 0) * s, p.get('dy', 0) * s)
    if k == 'roll':
        t0, t1 = p.get('t0', 0.0), p.get('t1', d)
        x = p['x0'] + (p['x1'] - p['x0']) * ease((t - t0) / max(0.1, t1 - t0))
        c = p.get('center', lay.center)
        return affine(math.degrees(x / p['R']), c, x, 0)
    if k == 'follow':  # moves with a roll layer without rotating
        t0, t1 = p.get('t0', 0.0), p.get('t1', d)
        x = p['x0'] + (p['x1'] - p['x0']) * ease((t - t0) / max(0.1, t1 - t0))
        bob = p.get('strain', 0) * math.sin(2 * math.pi * t / 0.5)
        return affine(p.get('rot', 0) * ease((t - t0) / max(0.1, t1 - t0)), piv, x, bob)
    if k == 'rotate':
        return affine(p.get('speed', 30) * t, p['pivot'])
    if k == 'peck':
        u = ((t + p.get('phase', 0)) / p.get('period', 1.3)) % 1
        s = ease(u / 0.12) if u < 0.12 else (1 if u < 0.3 else 1 - ease((u - 0.3) / 0.2))
        return affine(p.get('amp', 25) * s, piv)
    if k == 'move':
        q = ease(t / d) if p.get('ease', True) else t / d
        dx = p.get('dx', 0) * q; dy = p.get('dy', 0) * q
        P = p.get('period', 0.7); b = -p.get('amp', 0) * abs(math.sin(math.pi * t / P + p.get('phase', 0)))
        sc = 1 + p.get('grow', 0) * q
        return affine(p.get('rot', 0) * math.sin(2 * math.pi * t / P + p.get('phase', 0)), piv, dx, dy + b, sc, sc)
    if k == 'still':
        return affine()
    raise ValueError(k)

def wave_crop(lay, p, t):
    """banner / cloth wave: vertical sine displacement that grows away from the pole"""
    h, w = lay.a.shape
    xx = np.arange(w, dtype=np.float32)[None, :].repeat(h, 0); yy = np.arange(h, dtype=np.float32)[:, None].repeat(w, 1)
    side = p.get('pole', 'left'); f = (xx / w) if side == 'left' else (1 - xx / w)
    ph = 2 * math.pi * (xx / p.get('lam', 220) * (1 if side == 'left' else -1) - t * p.get('speed', 1.4))
    my = yy + p.get('amp', 14) * f ** 1.2 * np.sin(ph)
    mx = xx + p.get('amp', 14) * 0.35 * f * np.cos(ph)
    rgb = cv2.remap(lay.rgb, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    a = cv2.remap(lay.a, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    return rgb, a

def composite(out, lay, M, rgb=None, a=None):
    rgb = lay.rgb if rgb is None else rgb; a = lay.a if a is None else a
    corners = np.array([[lay.x0, lay.y0, 1], [lay.x1, lay.y0, 1], [lay.x0, lay.y1, 1], [lay.x1, lay.y1, 1]], np.float64)
    pc = corners @ M.T
    X0, Y0 = max(0, int(pc[:, 0].min()) - 2), max(0, int(pc[:, 1].min()) - 2)
    X1, Y1 = min(W, int(pc[:, 0].max()) + 3), min(H, int(pc[:, 1].max()) + 3)
    if X1 <= X0 or Y1 <= Y0: return
    Mc = M.copy(); Mc[:, 2] += M[:, :2] @ np.array([lay.x0, lay.y0]) - np.array([X0, Y0])
    sz = (X1 - X0, Y1 - Y0)
    wr = cv2.warpAffine(rgb, Mc, sz, flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    wa = cv2.warpAffine(a, Mc, sz, flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)[:, :, None]
    o = out[Y0:Y1, X0:X1]; o *= (1 - wa); o += wr * wa

# ---------------------------------------------------------------- flames
def detect_flames(img, box=None, min_area=25, max_area=40000):
    b, g, r = [img[:, :, i].astype(np.int16) for i in range(3)]
    core = ((r > 238) & (g > 185) & (b < 215) & (r - b > 45)).astype(np.uint8)
    if box is not None:
        mm = np.zeros_like(core); x0, y0, x1, y1 = box; mm[y0:y1, x0:x1] = 1; core &= mm
    n, lab, st, cen = cv2.connectedComponentsWithStats(core)
    out = []
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if not (min_area <= a <= max_area and h >= 6 and w < 200 and h < 300 and h >= 0.85 * w): continue
        gray = img[:, :, 2].astype(np.float32) * 0.3 + img[:, :, 1] * 0.59 + img[:, :, 0] * 0.11
        core_l = gray[y:y + h, x:x + w][lab[y:y + h, x:x + w] == i].mean()
        e = int(max(w, h) * 1.6) + 4
        X0, Y0, X1, Y1 = max(0, x - e), max(0, y - e), min(W, x + w + e), min(H, y + h + e)
        ring = gray[Y0:Y1, X0:X1][lab[Y0:Y1, X0:X1] != i]
        if core_l - np.percentile(ring, 50) < 55: continue
        out.append((x, y, w, h))
    # merge blobs that belong to the same flame
    out.sort(key=lambda f: -f[2] * f[3]); merged = []
    for f in out:
        x, y, w, h = f; cx, cy = x + w / 2, y + h / 2
        if any(abs(cx - (m[0] + m[2] / 2)) < max(w, m[2]) and abs(cy - (m[1] + m[3] / 2)) < max(h, m[3]) * 1.2 for m in merged): continue
        merged.append(f)
    return merged

class Flame:
    def __init__(self, img, f, seed, strength=1.0):
        x, y, w, h = f
        fh = max(h * 1.9, w * 2.4); fw = max(w * 1.6, fh * 0.55)
        self.base = (x + w / 2, y + h + h * 0.25)   # flame root (below the white core)
        self.fh, self.fw = fh, fw; self.seed = seed; self.k = strength
        bx0, bx1 = int(self.base[0] - fw * 1.3), int(self.base[0] + fw * 1.3)
        by0, by1 = int(self.base[1] - fh * 1.9), int(self.base[1] + fh * 0.15)
        self.box = (max(0, bx0), max(0, by0), min(W, bx1), min(H, by1))
        X0, Y0, X1, Y1 = self.box
        self.src = img[Y0:Y1, X0:X1].astype(np.float32)
        yy, xx = np.mgrid[Y0:Y1, X0:X1].astype(np.float32)
        self.xx, self.yy = xx - X0, yy - Y0
        self.hgt = np.clip((self.base[1] - yy) / fh, 0, 1.8)          # height above root in flame units
        self.wx = np.exp(-((xx - self.base[0]) / (fw * 0.9)) ** 2)    # only near the flame axis
        self.glow = gauss(max(4.0, fh * 0.9))
        el = ((xx - self.base[0]) / (fw * 0.75)) ** 2 + ((yy - (self.base[1] - fh * 0.6)) / (fh * 0.85)) ** 2
        self.core = np.clip(1.6 - 1.6 * el, 0, 1)[:, :, None].astype(np.float32)
        c = img[max(0, y):y + h, max(0, x):x + w].reshape(-1, 3).astype(np.float32).mean(0)
        self.color = np.array([60, 150, 255], np.float32) * 0.6 + c * 0.0
    attach = None
    def draw(self, out, t, off=(0, 0)):
        X0, Y0, X1, Y1 = self.box; k = self.k
        ox, oy = int(round(off[0])), int(round(off[1]))
        X0, X1, Y0, Y1 = X0 + ox, X1 + ox, Y0 + oy, Y1 + oy
        if X0 < 0 or Y0 < 0 or X1 > W or Y1 > H: return
        n1 = fl(t, self.seed, 1.3); n2 = fl(t, self.seed + 7, 2.1)
        h = self.hgt; wgt = self.wx * h ** 1.4
        dx = self.fw * 0.16 * k * wgt * (np.sin(2 * np.pi * (1.6 * t) + h * 3.2 + self.seed) * 0.6 + n2 * 0.6)
        st = 1 + 0.16 * k * n1                                           # vertical stretch about the root
        sy = self.base[1] - Y0 - (self.base[1] - Y0 - self.yy) / st
        my = self.yy * (1 - self.wx) + sy * self.wx
        warped = cv2.remap(self.src, (self.xx - dx).astype(np.float32), my.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        core = self.core  # blend only the flame body, never the whole box
        out[Y0:Y1, X0:X1] = out[Y0:Y1, X0:X1] * (1 - core) + warped * core
        a = 0.2 * k * (1 + 0.45 * n1)
        add(out, self.base[0] + ox, self.base[1] - self.fh * 0.55 + oy, self.glow, (90, 170, 255), a)

def light_map(flames):
    L = np.zeros((H // 8, W // 8), np.float32)
    yy, xx = np.mgrid[0:H // 8, 0:W // 8].astype(np.float32) * 8
    for f in flames:
        s = max(140, f.fh * 7)
        L += np.exp(-((xx - f.base[0]) ** 2 + (yy - f.base[1]) ** 2) / (2 * s * s)) * f.k
    L = np.clip(L, 0, 1.2)
    return cv2.resize(L, (W, H), interpolation=cv2.INTER_LINEAR)[:, :, None]

# ---------------------------------------------------------------- prepared scene
class Scene:
    def __init__(self, name, spec):
        self.name, self.spec = name, spec
        self.img = image(name)
        self.layers = []
        for L in spec.get('layers', []):
            m = layer_mask(name, L)
            if m.max() == 0: raise ValueError(f'{name}:{L["name"]} empty mask')
            self.layers.append(Layer(self.img, m, L))
        hole = np.zeros((H, W), np.uint8)
        for lay in self.layers:
            if lay.L.get('inpaint'):
                m = np.zeros((H, W), np.uint8); m[lay.y0:lay.y1, lay.x0:lay.x1] = (lay.a > 0.02).astype(np.uint8) * 255
                hole |= cv2.dilate(m, np.ones((15, 15), np.uint8))
        if hole.any():
            k = _key(self.name, 'bgl', [l.L for l in self.layers if l.L.get('inpaint')])
            p = f'{CACHE}/{name}_bg_{k}.png'
            if os.path.exists(p): bg = cv2.imread(p)
            else:
                import lama
                bg = lama.inpaint(self.img, hole)
                # keep stone texture: add back high-frequency grain from the surroundings
                cv2.imwrite(p, bg)
            self.bg = bg.astype(np.float32)
        else:
            self.bg = self.img.astype(np.float32)
        fs = spec.get('flames')
        self.flames = []
        if fs:
            found = detect_flames(self.img, spec.get('flame_box'))
            if spec.get('flame_at'):
                found = [g for g in found if any(abs(g[0] + g[2] / 2 - x) < 70 and abs(g[1] + g[3] / 2 - y) < 70 for x, y in spec['flame_at'])]
            for f in spec.get('flame_add', []): found.append(f)
            for f in spec.get('flame_drop', []):
                found = [g for g in found if not (abs(g[0] + g[2] / 2 - f[0]) < 60 and abs(g[1] + g[3] / 2 - f[1]) < 60)]
            st = fs if isinstance(fs, (int, float)) else 1.0
            self.flames = [Flame(self.img, f, 11 + i * 17, st) for i, f in enumerate(found)]
            for f in self.flames:   # a flame held by a moving layer follows it
                for x, y, ln in spec.get('flame_attach', []):
                    if abs(f.base[0] - x) < 90 and abs(f.base[1] - y) < 110: f.attach = ln
        self.lmap = light_map(self.flames) if self.flames else None
        self.fx = [(k, p, FX_INIT.get(k, lambda s, p: None)(self, p)) for k, p in spec.get('fx', [])]

    def render(self, t, d):
        out = self.bg.copy()
        for lay in self.layers:
            if lay.L.get('under'): self._draw_layer(out, lay, t, d)
        for k, p, st in self.fx:
            if p.get('below'): FX[k](out, self, p, st, t, d)
        for lay in self.layers:
            if not lay.L.get('under') and not lay.L.get('top'): self._draw_layer(out, lay, t, d)
        for f in self.flames:
            off = (0, 0)
            if f.attach:
                lay = [l for l in self.layers if l.L['name'] == f.attach][0]; bx, by = f.base
                if lay.L.get('rig'):
                    import rig as _rig
                    M = motion(lay.L, lay, t, d) if 'motion' in lay.L else affine()
                    ox, oy = _rig.point_offset(lay.L['rig'], t, d, bx, by)
                    off = (M[0, 0] * bx + M[0, 1] * by + M[0, 2] - bx + ox, M[1, 0] * bx + M[1, 1] * by + M[1, 2] - by + oy)
                else:
                    M = motion(lay.L, lay, t, d)
                    off = (M[0, 0] * bx + M[0, 1] * by + M[0, 2] - bx, M[1, 0] * bx + M[1, 1] * by + M[1, 2] - by)
            f.draw(out, t, off)
        for lay in self.layers:
            if lay.L.get('top'): self._draw_layer(out, lay, t, d)
        if self.lmap is not None:
            n = fl(t, 5, 1.1)
            out *= 1 + self.spec.get('light', 0.055) * n * self.lmap
        for k, p, st in self.fx:
            if not p.get('below'): FX[k](out, self, p, st, t, d)
        return np.clip(out, 0, 255).astype(np.uint8)

    def _draw_layer(self, out, lay, t, d):
        L = lay.L; m = L.get('motion', ('still',))
        if L.get('rig'):
            import rig as _rig
            rgb, a = _rig.deform(lay, L['rig'], t)
            tx, ty = _rig.travel(L['rig'], t, d)
            M = motion(L, lay, t, d) if 'motion' in L else affine()
            M = M.copy(); M[0, 2] += tx; M[1, 2] += ty
            composite(out, lay, M, rgb, a)
        elif m[0] == 'wave':
            rgb, a = wave_crop(lay, m[1], t); composite(out, lay, affine(), rgb, a)
        elif m[0] == 'aim':  # rod held at a pivot whose tip follows a point on another layer
            p = m[1]; tgt = [l for l in self.layers if l.L['name'] == p['target']][0]
            M = motion(tgt.L, tgt, t, d); tx, ty = p['tip']
            nx, ny = M[0, 0] * tx + M[0, 1] * ty + M[0, 2], M[1, 0] * tx + M[1, 1] * ty + M[1, 2]
            px, py = p['pivot']
            a0 = math.atan2(ty - py, tx - px); a1 = math.atan2(ny - py, nx - px)
            sc_ = math.hypot(nx - px, ny - py) / math.hypot(tx - px, ty - py)
            composite(out, lay, affine(math.degrees(a1 - a0), (px, py), 0, 0, sc_, sc_))
        else:
            composite(out, lay, motion(L, lay, t, d))

# ---------------------------------------------------------------- FX
def _rng(p, salt=0): return np.random.default_rng(p.get('seed', 1) * 1000 + salt)

def init_fall(sc, p):
    r = _rng(p); n = p.get('n', 160); box = p.get('box', (0, 0, W, H))
    z = r.uniform(0, 1, n) ** 1.5                                       # depth: 0 far .. 1 near
    return dict(x=r.uniform(box[0] - 200, box[2] + 200, n), y=r.uniform(0, 1, n), z=z, ph=r.uniform(0, 6.28, n), f=r.uniform(0.3, 1.0, n), box=box)
def fx_fall(out, sc, p, s, t, d):
    """snow / ash / rain / leaves falling through a box"""
    kind = p.get('kind', 'snow'); box = s['box']; hh = box[3] - box[1] + 80
    v = p.get('speed', 90); wind = p.get('wind', 20)
    for i in range(len(s['x'])):
        z = s['z'][i]; sp = v * (0.45 + 0.9 * z)
        y = box[1] - 40 + ((s['y'][i] * hh + sp * t) % hh)
        x = s['x'][i] + wind * (0.5 + z) * t + p.get('sway', 14) * math.sin(t * s['f'][i] * 2 + s['ph'][i])
        if not (box[0] - 30 < x < box[2] + 30): continue
        if kind == 'snow':
            over(out, x, y, gauss(1.2 + 2.6 * z), p.get('color', (250, 248, 245)), 0.55 + 0.4 * z)
        elif kind == 'ash':
            over(out, x, y, gauss(1.0 + 2.2 * z), p.get('color', (95, 95, 105)), 0.45 + 0.35 * z)
        elif kind == 'rain':
            L = 26 + 40 * z; ang = math.atan2(sp, wind * (0.5 + z) * 2.2)
            x2, y2 = x - math.cos(ang) * L, y - math.sin(ang) * L
            if 'rain_mask' in p and not p['rain_mask'](x, y): continue
            ov = (220, 215, 210)
            _streak(out, x, y, x2, y2, ov, 0.22 + 0.3 * z, 1 + int(z > 0.6))
        elif kind == 'leaf':
            col = [(40, 110, 220), (30, 80, 200), (50, 140, 230), (40, 60, 170)][i % 4]
            ang = t * (1.5 + 2 * s['f'][i]) + s['ph'][i]; sz = 7 + 9 * z
            pts = np.array([[x + math.cos(ang) * sz, y + math.sin(ang) * sz * 0.5], [x + math.cos(ang + 1.7) * sz * 0.45, y + math.sin(ang + 1.7) * sz * 0.4],
                            [x - math.cos(ang) * sz, y - math.sin(ang) * sz * 0.5], [x + math.cos(ang - 1.7) * sz * 0.45, y + math.sin(ang - 1.7) * sz * 0.4]], np.int32)
            cv2.fillPoly(out, [pts], col, cv2.LINE_AA)
def _streak(out, x1, y1, x2, y2, col, a, th):
    x0, y0 = int(min(x1, x2)) - 3, int(min(y1, y2)) - 3; xa, ya = int(max(x1, x2)) + 4, int(max(y1, y2)) + 4
    x0, y0, xa, ya = max(0, x0), max(0, y0), min(W, xa), min(H, ya)
    if xa <= x0 or ya <= y0: return
    m = np.zeros((ya - y0, xa - x0), np.float32)
    cv2.line(m, (int(x1) - x0, int(y1) - y0), (int(x2) - x0, int(y2) - y0), 1.0, th, cv2.LINE_AA)
    k = m[:, :, None] * a; o = out[y0:ya, x0:xa]; o *= (1 - k); o += np.array(col, np.float32) * k

def init_motes(sc, p):
    r = _rng(p, 2); n = p.get('n', 50); x0, y0, x1, y1 = p.get('box', (0, 0, W, H))
    return dict(x=r.uniform(x0, x1, n), y=r.uniform(y0, y1, n), vx=r.normal(0, 7, n), vy=r.normal(-4, 6, n), ph=r.uniform(0, 6.28, n),
                s=r.uniform(0.8, 2.6, n), f=r.uniform(0.4, 1.3, n))
def fx_motes(out, sc, p, s, t, d):
    """glowing dust specks drifting in a light beam"""
    beam = p.get('beam')
    for i in range(len(s['x'])):
        x = s['x'][i] + s['vx'][i] * t + 6 * math.sin(t * s['f'][i] + s['ph'][i]); y = s['y'][i] + s['vy'][i] * t + 5 * math.cos(t * s['f'][i] * 0.8 + s['ph'][i])
        a = 0.55 + 0.45 * math.sin(t * 2.2 * s['f'][i] + s['ph'][i])
        if beam:
            (bx0, by0), (bx1, by1), bw = beam
            ux, uy = bx1 - bx0, by1 - by0; L2 = ux * ux + uy * uy
            q = max(0, min(1, ((x - bx0) * ux + (y - by0) * uy) / L2)); px, py = bx0 + q * ux, by0 + q * uy
            dd = math.hypot(x - px, y - py) / (bw * (0.5 + q))
            a *= max(0.0, 1 - dd) ** 1.2
        add(out, x, y, gauss(s['s'][i]), p.get('color', (170, 215, 255)), a * p.get('a', 0.9))

def init_puffs(sc, p):
    r = _rng(p, 3); rate = p.get('rate', 6); life = p.get('life', 3.0); n = int(rate * (life + 30))
    return dict(b=np.arange(n) / rate - life, dx=r.normal(0, 1, n), ph=r.uniform(0, 6.28, n), s=r.uniform(0.7, 1.3, n), life=life)
def fx_smoke(out, sc, p, s, t, d):
    """rising smoke / steam / dust cloud from an emitter"""
    ex, ey = p['at']; life = s['life']; col = np.array(p.get('color', (200, 200, 205)), np.float32)
    for i in range(len(s['b'])):
        age = t - s['b'][i]
        if age < 0 or age > life: continue
        q = age / life
        x = ex + p.get('spread', 10) * s['dx'][i] + p.get('drift', 15) * age + p.get('sway', 10) * math.sin(age * 1.6 + s['ph'][i])
        y = ey - p.get('rise', 60) * age
        rr = (p.get('r0', 12) + p.get('grow', 30) * age) * s['s'][i]
        a = p.get('a', 0.35) * min(1, age / 0.35) * (1 - q) ** 1.3
        if p.get('additive'): add(out, x, y, disc(round(rr / 2) * 2 + 2), col, a)
        else: over(out, x, y, disc(round(rr / 2) * 2 + 2), col, a)

def init_embers(sc, p):
    r = _rng(p, 4); n = p.get('n', 30)
    return dict(b=r.uniform(-3, 30, n * 12)[:n * 12], dx=r.normal(0, 1, n * 12), ph=r.uniform(0, 6.28, n * 12), v=r.uniform(0.7, 1.4, n * 12))
def fx_embers(out, sc, p, s, t, d):
    ex, ey = p['at']; life = p.get('life', 1.8); rate = p.get('rate', 10)
    for i in range(len(s['b'])):
        b = i / rate - life; age = t - b
        if age < 0 or age > life: continue
        x = ex + p.get('spread', 14) * s['dx'][i] + 18 * math.sin(age * 4 + s['ph'][i]) * age
        y = ey - p.get('rise', 120) * s['v'][i] * age
        a = (1 - age / life) * (0.6 + 0.4 * math.sin(age * 20 + s['ph'][i]))
        add(out, x, y, gauss(1.3), (120, 200, 255), a)

def init_debris(sc, p):
    r = _rng(p, 5); n = 60
    col = sc.img[int(p['at'][1]) - 10:int(p['at'][1]) + 10, int(p['at'][0]) - 10:int(p['at'][0]) + 10].reshape(-1, 3).mean(0)
    return dict(vx=r.normal(p.get('dir', 1) * 160, 90, n), vy=r.uniform(-260, -40, n), sz=r.uniform(3, 9, n), ang=r.uniform(0, 6.28, n), col=col)
def fx_debris(out, sc, p, s, t, d):
    """chips + dust puff at each tool impact"""
    P = p.get('period', 1.0); hit = p.get('hit', 0.74); ph = p.get('phase', 0)
    times = p.get('times') or [k * P + hit * P - ph for k in range(-1, int(d / P) + 3)]
    for ti in times:
        age = t - ti
        if age < 0 or age > 1.4: continue
        x0, y0 = p['at']
        for i in range(10):
            j = (int(ti * 13) * 7 + i) % len(s['vx'])
            x = x0 + s['vx'][j] * age; y = y0 + s['vy'][j] * age + 600 * age * age
            if y > p.get('floor', H): continue
            a = s['ang'][j] + age * 9; z = s['sz'][j]
            pts = np.array([[x + z * math.cos(a + k * 2.1), y + z * math.sin(a + k * 2.1)] for k in range(3)], np.int32)
            cv2.fillPoly(out, [pts], tuple(float(c) * (0.8 + 0.15 * (i % 3)) for c in s['col']), cv2.LINE_AA)
        if age < 1.2:
            for k in range(5):
                rr = 14 + 70 * age * (0.6 + 0.1 * k); a = 0.28 * (1 - age / 1.2) ** 1.5
                over(out, x0 + (k - 2) * 18 + p.get('dir', 1) * 40 * age, y0 - 10 * age + (k % 2) * 12, disc(int(rr)), p.get('dust', (190, 205, 225)), a)

def fx_drips(out, sc, p, s, t, d):
    """water drops falling from a point; ripples where they land"""
    (x0, y0), y1 = p['at'], p['water']; P = p.get('period', 0.9)
    g = 1400.0; T = math.sqrt(2 * (y1 - y0) / g)
    for k in range(-3, int(d / P) + 3):
        tb = k * P + 0.13 * (k % 3)
        age = t - tb
        if 0 <= age < T:
            y = y0 + 0.5 * g * age * age
            add(out, x0, y, gauss(2.2), (255, 235, 200), 0.6)
            add(out, x0, y - 6, gauss(1.6), (255, 235, 200), 0.3)
        ra = age - T
        if 0 <= ra < 1.6:
            for j in range(3):
                rr = (ra - j * 0.22) * p.get('rspeed', 90)
                if rr <= 2: continue
                a = 0.5 * (1 - ra / 1.6) * (1 - j * 0.25)
                ov = out.copy()
                cv2.ellipse(ov, (int(x0), int(y1)), (int(rr), int(rr * p.get('aspect', 0.32))), 0, 0, 360, (235, 225, 200), 2, cv2.LINE_AA)
                out[:] = out * (1 - a) + ov * a

def init_flow(sc, p):
    x0, y0, x1, y1 = p['box']; r = _rng(p, 6)
    nz = cv2.GaussianBlur(r.normal(0, 1, (y1 - y0 + 400, x1 - x0)).astype(np.float32), (0, 0), p.get('scale', 6))
    nz /= nz.std() + 1e-6
    m = np.ones((y1 - y0, x1 - x0), np.float32)
    if p.get('poly'):
        mm = np.zeros((H, W), np.uint8); cv2.fillPoly(mm, [np.array(p['poly'], np.int32)], 255)
        m = cv2.GaussianBlur(mm.astype(np.float32) / 255, (0, 0), 4)[y0:y1, x0:x1]
    yy, xx = np.mgrid[0:y1 - y0, 0:x1 - x0].astype(np.float32)
    return dict(nz=nz, m=m, xx=xx, yy=yy, src=sc.img[y0:y1, x0:x1].astype(np.float32))
def fx_flow(out, sc, p, s, t, d):
    """flowing water: scrolling noise displacement + glints"""
    x0, y0, x1, y1 = p['box']; h = y1 - y0
    off = int(p.get('speed', 220) * t) % 400
    nz = s['nz'][400 - off:400 - off + h] if p.get('down', True) else s['nz'][off:off + h]
    A = p.get('amp', 5)
    mx = s['xx'] + A * nz * s['m'] * 0.6; my = s['yy'] + A * np.roll(nz, 7, 1) * s['m']
    src = out[y0:y1, x0:x1].copy() if p.get('on_out') else s['src']
    w = cv2.remap(src, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    gl = np.clip(nz - 1.6, 0, 2)[:, :, None] * s['m'][:, :, None] * p.get('glint', 60)
    m = s['m'][:, :, None]
    out[y0:y1, x0:x1] = out[y0:y1, x0:x1] * (1 - m) + (w + gl) * m

def fx_glow(out, sc, p, s, t, d):
    n = fl(t, p.get('seed', 3), p.get('speed', 0.8))
    for (x, y) in p['at']:
        add(out, x, y, gauss(p.get('r', 60)), p.get('color', (60, 140, 255)), p.get('a', 60) / 100 * (1 + p.get('var', 0.5) * n))

def fx_radar(out, sc, p, s, t, d):
    x0, y0 = p['at']; P = p.get('period', 1.1)
    ov = out.copy(); col = p.get('color', (200, 215, 60))
    for k in range(-4, int(d / P) + 2):
        age = t - k * P
        if age < 0 or age > 2.4: continue
        rr = 20 + 190 * age; a = (1 - age / 2.4)
        cv2.ellipse(ov, (int(x0), int(y0)), (int(rr), int(rr * 0.42)), 0, p.get('a0', 0), p.get('a1', 180), col, max(2, int(7 * a)), cv2.LINE_AA)
    k = 0.75
    out[:] = out * (1 - k) + ov * k

def init_stars(sc, p):
    r = _rng(p, 7); n = p.get('n', 50); x0, y0, x1, y1 = p['box']
    xs, ys = r.uniform(x0, x1, n), r.uniform(y0, y1, n)
    if p.get('mask'):  # keep only points over dark sky
        g = cv2.cvtColor(sc.img, cv2.COLOR_BGR2GRAY)
        k = [i for i in range(n) if g[int(ys[i]), int(xs[i])] < p['mask']]; xs, ys = xs[k], ys[k]
    return dict(x=xs, y=ys, ph=r.uniform(0, 6.28, len(xs)), f=r.uniform(0.6, 2.2, len(xs)), s=r.uniform(0.7, 1.6, len(xs)))
def fx_stars(out, sc, p, s, t, d):
    for i in range(len(s['x'])):
        a = max(0, math.sin(t * s['f'][i] * 2 + s['ph'][i])) ** 3
        add(out, s['x'][i], s['y'][i], gauss(s['s'][i]), p.get('color', (255, 245, 230)), a * 0.9)

def init_birds(sc, p):
    r = _rng(p, 8); n = p.get('n', 5)
    return dict(y=r.uniform(p['y'][0], p['y'][1], n), x=r.uniform(-200, W, n), s=r.uniform(0.6, 1.2, n), ph=r.uniform(0, 6.28, n))
def fx_birds(out, sc, p, s, t, d):
    for i in range(len(s['x'])):
        sz = p.get('size', 16) * s['s'][i]
        x = s['x'][i] + p.get('vx', 90) * s['s'][i] * t; y = s['y'][i] + 8 * math.sin(t * 1.3 + s['ph'][i])
        fl_ = math.sin(t * 9 * (1.3 - 0.3 * s['s'][i]) + s['ph'][i])
        pts = np.array([[x - sz, y - sz * 0.5 * fl_], [x - sz * 0.35, y - sz * 0.05], [x, y + sz * 0.15], [x + sz * 0.35, y - sz * 0.05], [x + sz, y - sz * 0.5 * fl_]], np.int32)
        cv2.polylines(out, [pts], False, p.get('color', (60, 55, 60)), max(2, int(sz / 7)), cv2.LINE_AA)

def fx_lightning(out, sc, p, s, t, d):
    for t0 in p['times']:
        age = t - t0
        if age < 0 or age > 0.6: continue
        a = (math.exp(-age * 14) + 0.6 * math.exp(-max(0, age - 0.12) * 16) * (age > 0.12))
        out *= 1 + 0.45 * a
        out += np.array([40, 20, 10], np.float32) * a
        if p.get('bolt'):  # brighten the painted bolt
            x0, y0, x1, y1 = p['bolt']
            reg = out[y0:y1, x0:x1]; br = (sc.img[y0:y1, x0:x1].mean(2) > 200)[:, :, None]
            reg += br * 120 * a

def init_air(sc, p):
    r = _rng(p, 9); n = p.get('n', 40)
    return dict(path=[np.array(pp, np.float32) for pp in p['paths']], k=r.integers(0, len(p['paths']), n), u=r.uniform(0, 1, n), v=r.uniform(0.7, 1.3, n), o=r.normal(0, 1, n))
def fx_air(out, sc, p, s, t, d):
    """streaks flowing along polylines (air / wind)"""
    for i in range(len(s['u'])):
        P = s['path'][s['k'][i]]; seg = np.linalg.norm(np.diff(P, axis=0), axis=1); Lt = seg.sum()
        u = (s['u'][i] + t * p.get('speed', 0.25) * s['v'][i]) % 1
        pts = []
        for du in (0, 0.025, 0.05):
            uu = max(0, u - du) * Lt; acc = 0
            for j, sl in enumerate(seg):
                if acc + sl >= uu: q = (uu - acc) / sl; pts.append(P[j] + (P[j + 1] - P[j]) * q); break
                acc += sl
        if len(pts) < 2: continue
        a = math.sin(math.pi * u) * p.get('a', 0.85)
        off = s['o'][i] * p.get('width', 10)
        for a0, b0 in zip(pts[:-1], pts[1:]):
            _streak(out, a0[0] + off, a0[1], b0[0] + off, b0[1], (255, 245, 225), a, 4)

def init_grain(sc, p):
    r = _rng(p, 10); return dict(dx=r.normal(0, 1, 400), ph=r.uniform(0, 1, 400))
def fx_grain(out, sc, p, s, t, d):
    """a pouring stream of grain / flour"""
    (x0, y0), y1 = p['at'], p['to']; g = 1200.0; T = math.sqrt(2 * (y1 - y0) / g)
    for i in range(len(s['dx'])):
        age = (t + s['ph'][i] * T) % T
        x = x0 + s['dx'][i] * p.get('spread', 6) * (0.3 + age / T) + p.get('vx', 0) * age
        y = y0 + 0.5 * g * age * age
        over(out, x, y, gauss(1.3), p.get('color', (150, 205, 235)), 0.8)

def fx_bolt(out, sc, p, s, t, d):
    """procedural lightning bolt"""
    for t0 in p['times']:
        age = t - t0
        if age < 0 or age > 0.3: continue
        r = np.random.default_rng(int(t0 * 100)); x, y = p['at']; pts = [(x, y)]
        while y < p['to']:
            y += r.uniform(30, 70); x += r.normal(0, 28); pts.append((x, y))
        a = 1 - age / 0.3
        ov = np.zeros_like(out); cv2.polylines(ov, [np.array(pts, np.int32)], False, (255, 240, 220), 4, cv2.LINE_AA)
        out += cv2.GaussianBlur(ov, (0, 0), 6) * a * 1.5 + ov * a

FX = dict(fall=fx_fall, motes=fx_motes, smoke=fx_smoke, embers=fx_embers, debris=fx_debris, drips=fx_drips, flow=fx_flow,
          glow=fx_glow, radar=fx_radar, stars=fx_stars, birds=fx_birds, lightning=fx_lightning, air=fx_air, grain=fx_grain, bolt=fx_bolt)
FX_INIT = dict(fall=init_fall, motes=init_motes, smoke=init_puffs, embers=init_embers, debris=init_debris, flow=init_flow, stars=init_stars,
               birds=init_birds, air=init_air, grain=init_grain)

_scenes = {}
def get(name, spec):
    k = (name, id(spec))
    if k not in _scenes: _scenes[k] = Scene(name, spec)
    return _scenes[k]
