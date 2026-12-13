# Maket camera (depth parallax) with NO environment effects + new icons that ride on the map.
import sys, math, subprocess, numpy as np, cv2
sys.path.insert(0, '.')
import parallax, ikon, tablet
from ikon import ease, trim
from render import ROAD_E, ROAD_W, GREECE, CAPPA, DERINKUYU, KAYMAKLI, smooth
W, H, FPS = 1920, 1080, 30
RE, RW = trim(ROAD_E, 0, 48), trim(ROAD_W, 0, 48)
DK_KM = trim(smooth([DERINKUYU, (1150, 560), (1110, 330), KAYMAKLI]), 40, 40)
DOORS2 = [(695, 378), (1090, 395), (980, 525), (1100, 628), (1030, 738), (728, 928)]
_lab = {}
def label(text):
    if text not in _lab: _lab[text] = tablet.tablet(text, None, 34, seed=len(text))
    return _lab[text]

class Cam:
    """maps image points to where the parallax camera shows them at time t"""
    def __init__(self, sh, t, d):
        self.sh = sh; self.tx, self.ty, self.tz, _, self.rot = sh.camera(t, d)
        c = sh.cam; self.cx, self.cy = c.get('center', (W / 2, H / 2)); self.z0 = c.get('zoom', 1.0); self.q0 = c.get('pivot', 0.5)
    def __call__(self, P):
        P = np.atleast_2d(np.asarray(P, float))
        xi = np.clip(P[:, 0].astype(int), 0, W - 1); yi = np.clip(P[:, 1].astype(int), 0, H - 1)
        q = self.sh.q[yi, xi]
        s = (1 + self.tz * q) * self.z0
        Xr, Yr = (P[:, 0] - self.cx) * s, (P[:, 1] - self.cy) * s
        cr, sr = math.cos(math.radians(self.rot)), math.sin(math.radians(self.rot))
        X, Y = cr * Xr - sr * Yr, sr * Xr + cr * Yr
        return np.stack([X + self.cx + self.tx * (q - self.q0), Y + self.cy + self.ty * (q - self.q0)], 1)
    def pt(self, p): return tuple(self(p)[0])

def roads(f, t, X):
    rE, rW = X(RE), X(RW)
    for k, road in enumerate((rE, rW)):
        q = ease((t - 0.3 - 0.25 * k) / 1.6)
        if q > 0.02: ikon.ribbon(f, ikon.poly_partial(road, q), ikon.TERRA, 15)
    if t > 2.2:
        for road in (rE, rW):
            for j in range(3):
                s = ((t - 2.2) * 0.22 + j / 3) % 1.0
                if s > 0.86: continue
                p, a = ikon.point_at(road, s); fade = min(1, (t - 2.2) / 0.4) * min(1, (0.86 - s) / 0.08, s / 0.08)
                ikon.blit_c(f, ikon.rotated(ikon.chevron(13, ikon.CREAM), a), p[0], p[1], fade)
    c = X.pt(CAPPA); ikon.drop_pin(f, c, (t - 1.7) / 0.7, 26)
    if t > 2.3: ikon.pop(f, label('KAPADOKYA'), X.pt((CAPPA[0], CAPPA[1] + 60)), (t - 2.3) / 0.45)

def dots_two(f, t, X):
    ikon.drop_pin(f, X.pt(DERINKUYU), (t - 0.2) / 0.7, 26)
    ikon.drop_pin(f, X.pt(KAYMAKLI), (t - 0.6) / 0.7, 26, ikon.TEAL)
    q = ease((t - 1.2) / 1.4)
    if q > 0.02: ikon.ribbon(f, ikon.poly_partial(X(DK_KM), q), ikon.CREAM, 9, head=q > 0.15, taper=False, dashed=True, dash=22, gap=14)
    ikon.pop(f, label('DERİNKUYU'), X.pt((DERINKUYU[0], DERINKUYU[1] + 62)), (t - 0.7) / 0.45)
    ikon.pop(f, label('KAYMAKLI'), X.pt((KAYMAKLI[0] + 185, KAYMAKLI[1] - 30)), (t - 1.1) / 0.45)

def doors(f, t, X):
    for k, dp in enumerate(DOORS2):
        q = (t - 0.4 - 0.4 * k) / 0.9
        if q <= 0: continue
        x, y = X.pt(dp); dist = 140 * (1 - ikon.ease_back(min(1, q)))
        ikon.blit_c(f, ikon.stone_disc(35, round(dist / 35 / 0.04) * 0.04), x + dist, y, min(1, q * 3))
        if q > 0.85: ikon.ripple(f, (x, y + 34), (q - 0.85) / 0.6, 10, 50)

LOOK = dict(dof=3.0, bloom=0.4, grain=2.0, handheld=1.1, zoom=1.035)
CLIPS = [  # name, seconds, camera, icons
    ('s004', 4.0, dict(split=0.44, tz=(0.0, 0.075), tx=(18, -22), ty=(4, -4), pivot=0.55, focus=(0.74, 0.6), dof=7, center=(980, 560), zoom=1.035, bloom=0.4, grain=2.0, handheld=1.1), None),
    ('s003', 4.0, None, None),
    ('s065', 4.6, dict(LOOK, tz=(0.0, 0.06), tx=(-30, 30), ty=(10, -6), focus=(0.5, 0.5)), roads),
    ('s032', 3.8, dict(LOOK, tz=(0.0, 0.07), tx=(30, -30), ty=(0, 0)), dots_two),
    ('s013', 4.2, dict(LOOK, tz=(0.0, 0.05), tx=(0, 0), ty=(-14, 10)), doors),
]
def auto_cam(name):
    import derinlik
    q = derinlik.depth(name, parallax.canli.image(name))
    thr, _ = cv2.threshold((q * 255).astype(np.uint8), 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    split = float(np.clip(thr / 255 + 0.04, 0.35, 0.85)); fgq = q[q > split]
    near = float(np.percentile(fgq, 60)) if fgq.size else 0.8; mid = float(np.median(q))
    return split, near, mid

i = int(sys.argv[1]); name, dur, cam, fn = CLIPS[i]
split, near, mid = auto_cam(name)
if cam is None: cam = dict(LOOK, tz=(0.0, 0.07), tx=(20, -20), ty=(10, -8), focus=(near, near), dof=5.0)
cam = dict(cam); cam.setdefault('split', split); cam.setdefault('pivot', mid); cam.setdefault('focus', (near, near))
sh = parallax.Shot(name, {}, cam)
out = f'../prev/d4_{i}.mp4'
p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                      '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
n = int(dur * FPS)
for k in range(n):
    t = k / FPS; f = sh.render(t, dur)
    if fn: fn(f, t, Cam(sh, t, dur))
    a = min(1, t / 0.25, (dur - t) / 0.25); f = (f * max(0, a)).astype(np.uint8)
    p.stdin.write(f.tobytes())
    if k == int(n * 0.75): cv2.imwrite(f'../grid/d4_{i}.jpg', f)
p.stdin.close(); p.wait(); print('done', i, name)
