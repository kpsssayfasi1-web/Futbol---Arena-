# 2.5D "miniature filmed with a real camera": depth parallax (2 layers + LaMa fill), rack focus, handheld, bloom, grain.
import os, math, numpy as np, cv2
import canli, derinlik, lama
H, W = 1080, 1920
CACHE = '/tmp/claude-0/s/744081443849/scratchpad/cache'

def smooth_noise(t, seed, f=0.35):
    r = np.random.RandomState(seed); ph = r.uniform(0, 2 * math.pi, 3); fr = f * np.array([1.0, 1.73, 2.61])
    return float(sum(math.sin(2 * math.pi * fr[i] * t + ph[i]) / (i + 1) for i in range(3)) / 1.83)

def ease(p): p = min(1.0, max(0.0, p)); return p * p * (3 - 2 * p)

class Shot:
    def __init__(self, name, spec, cam):
        self.name, self.cam = name, cam
        self.sc = canli.Scene(name, spec)
        img = self.sc.img
        self.q = derinlik.depth(name, img)
        thr = cam.get('split', 0.5)
        self.a_fg = np.clip((self.q - thr) / 0.035, 0, 1).astype(np.float32)
        self.a_fg = cv2.GaussianBlur(self.a_fg, (0, 0), 1.2)
        hole = cv2.dilate((self.a_fg > 0.02).astype(np.uint8) * 255, np.ones((17, 17), np.uint8))
        p = f'{CACHE}/{name}_pbg_{thr:.3f}.png'
        if os.path.exists(p): self.fill = cv2.imread(p)
        else: self.fill = lama.inpaint(img, hole, ctx=1.3); cv2.imwrite(p, self.fill)
        self.hole = cv2.GaussianBlur(hole.astype(np.float32) / 255, (0, 0), 3)[:, :, None]
        qb = self.q.copy(); qb[hole > 0] = 0
        small = cv2.resize(qb, (W // 4, H // 4)); hs = cv2.resize(hole, (W // 4, H // 4))
        qb_s = cv2.inpaint((small * 255).astype(np.uint8), hs, 7, cv2.INPAINT_TELEA).astype(np.float32) / 255
        self.q_bg = np.where(hole > 0, cv2.resize(qb_s, (W, H), interpolation=cv2.INTER_CUBIC), self.q).astype(np.float32)
        self.q_bg = np.minimum(self.q_bg, thr)
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); self.xx, self.yy = xx, yy

    def camera(self, t, d):
        c = self.cam; u = ease(t / d) if c.get('ease', True) else t / d
        lerp = lambda k, dv=0.0: c.get(k, (dv, dv))[0] + (c.get(k, (dv, dv))[1] - c.get(k, (dv, dv))[0]) * u
        hh = c.get('handheld', 1.5)
        tx = lerp('tx') + hh * smooth_noise(t, 1); ty = lerp('ty') + hh * smooth_noise(t, 2)
        tz = lerp('tz'); focus = lerp('focus', 0.5); rot = lerp('rot') + 0.06 * hh * smooth_noise(t, 3)
        return tx, ty, tz, focus, rot

    def warp_maps(self, q, tx, ty, tz, rot, q0):
        cx, cy = self.cam.get('center', (W / 2, H / 2))
        cr, sr = math.cos(math.radians(rot)), math.sin(math.radians(rot))
        z0 = self.cam.get('zoom', 1.0)
        def src(qq):
            s = (1 + tz * qq) * z0
            dx, dy = tx * (qq - q0), ty * (qq - q0)
            X = (self.xx - cx - dx); Y = (self.yy - cy - dy)
            Xr, Yr = cr * X + sr * Y, -sr * X + cr * Y
            return Xr / s + cx, Yr / s + cy
        mx, my = src(q)                                   # first guess with destination depth
        q2 = cv2.remap(q, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        return src(q2)

    def render(self, t, d):
        tx, ty, tz, focus, rot = self.camera(t, d)
        q0 = self.cam.get('pivot', 0.5)
        frame = self.sc.render(t, d).astype(np.float32)          # flames, light flicker, dust, breathing…
        if getattr(self, 'pre', None): frame = self.pre(frame)    # image-space overlays that must sit inside the scene
        bgsrc = frame * (1 - self.hole) + self.fill.astype(np.float32) * self.hole
        mx, my = self.warp_maps(self.q_bg, tx, ty, tz, rot, q0)
        bg = cv2.remap(bgsrc, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        qbg = cv2.remap(self.q_bg, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        mx, my = self.warp_maps(self.q, tx, ty, tz, rot, q0)
        fg = cv2.remap(frame, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        a = cv2.remap(self.a_fg, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)[:, :, None]
        qfg = cv2.remap(self.q, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        img = bg * (1 - a) + fg * a
        qq = qbg * (1 - a[:, :, 0]) + qfg * a[:, :, 0]
        img = self.lens(img, qq, focus, t)
        return np.clip(img, 0, 255).astype(np.uint8)

    def lens(self, img, q, focus, t):
        c = self.cam
        # depth of field (off when dof == 0: v3 keeps the whole miniature sharp)
        if c.get('dof', 0) > 0:
            coc = np.clip(np.abs(q - focus) * c['dof'], 0, 2.0)[:, :, None]
            hs = cv2.resize(img, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
            b1 = cv2.resize(cv2.GaussianBlur(hs, (0, 0), 1.1), (W, H)); b2 = cv2.resize(cv2.GaussianBlur(hs, (0, 0), 2.8), (W, H))
            w1 = np.clip(coc, 0, 1); w2 = np.clip(coc - 1, 0, 1)
            img = img * (1 - w1) + b1 * (w1 - w2) + b2 * w2
        # bloom from bright warm highlights (lamps)
        hi = np.clip(img - 205, 0, 255)
        bl = cv2.GaussianBlur(cv2.resize(hi, (W // 4, H // 4)), (0, 0), 9)
        img = img + cv2.resize(bl, (W, H)) * c.get('bloom', 0.9)
        # vignette + grain
        if not hasattr(self, 'vig'):
            yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot((xx - W / 2) / (W / 2), (yy - H / 2) / (H / 2))
            self.vig = (1 - c.get('vignette', 0.22) * np.clip(r - 0.35, 0, 1.2) ** 1.6)[:, :, None].astype(np.float32)
        img = img * self.vig
        g = np.random.default_rng(int(t * 1000)).normal(0, 1, (H // 2, W // 2)).astype(np.float32)
        img = img + cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR)[:, :, None] * c.get('grain', 3.0)
        return img
