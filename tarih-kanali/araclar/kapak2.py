# Second round: punchier thumbnails (stronger contrast, one focal point, curiosity text, red ring / arrow).
import sys, numpy as np, cv2
from PIL import Image, ImageDraw
sys.path.insert(0, '.')
import canli, ikon
from kapak import grade, big_text, save, W, H, GOLD, CREAM, NAVY
RED = (226, 58, 44)

def ring(f, c, r, w=22, color=RED):
    """bold hand-drawn style red ring with navy edge and shadow (supersampled)"""
    S = 3; R = int((r + w + 30) * S); im = Image.new('RGBA', (2 * R, 2 * R), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for rr, ww, col in ((r, w + 10, NAVY), (r, w, color)):
        d.ellipse((R - rr * S, R - rr * S * 0.92, R + rr * S, R + rr * S * 0.92), outline=col + (255,), width=int(ww * S))
    d.arc((R - r * S, R - r * S * 0.92, R + r * S, R + r * S * 0.92), 200, 290, fill=tuple(min(255, int(v * 1.35)) for v in color) + (255,), width=int(w * 0.35 * S))
    out = ikon._finish(im, (6, 10), 8, 0.5)
    ikon.blit(f, out, c[0] - out.shape[1] / 2, c[1] - out.shape[0] / 2)

def glow_darken(f, mask, k=0.4, thr=200):
    """darken an area but keep its lamps glowing (night under the ground)"""
    x = f.astype(np.float32); lum = x.max(2, keepdims=True)
    hi = np.clip((lum - thr) / 55, 0, 1)
    glow = cv2.GaussianBlur(x * hi, (0, 0), 22) * 1.6
    dark = x * k + glow + x * hi * (1 - k)
    m = mask[:, :, None]
    return np.clip(x * (1 - m) + dark * m, 0, 255).astype(np.uint8)

# D: city under the house (surface bright, underground at night)
f = grade(canli.image('s008'), sat=1.22, con=1.12, vig=0.35)
m = np.zeros((H, W), np.float32); m[790:] = 1; m = cv2.GaussianBlur(m, (0, 0), 12)
f = glow_darken(f, m, 0.26)
t = big_text(['EVİNİN ALTINDAN', 'ŞEHİR ÇIKTI!'], 138, accent={1: GOLD}, align='center')
ikon.blit(f, t, W / 2 - t.shape[1] / 2 + 10, 800)
ikon.ribbon(f, np.array([[1500, 600], [1640, 700], [1680, 860]], float), ikon.CRIMSON, 46, taper=False)
save(f, 'kapak_D')

# E: stone door locked from inside, light leaking
f = grade(canli.image('s017'), sat=1.2, con=1.15, vig=0.6)
t = big_text(['İÇERİDEN', 'KİLİTLİ'], 210, accent={1: GOLD})
ikon.blit(f, t, 20, 560)
ring(f, (1474, 534), 105, 22)
save(f, 'kapak_E')

# F: the shaft, 85 m down, ring on the tiny light at the bottom
f = grade(canli.image('s002'), sat=1.2, con=1.15, vig=0.55)
m = np.clip((np.arange(H)[:, None] - 420) / 600.0, 0, 1) * np.ones((1, W)); f = glow_darken(f, m.astype(np.float32), 0.32, 190)
t = big_text(['85 METRE', 'AŞAĞIDA'], 172, accent={0: GOLD})
ikon.blit(f, t, W - t.shape[1] + 10, 520)
ring(f, (918, 1000), 88, 20)
ikon.ribbon(f, np.array([[1180, 860], [1080, 930], [1012, 975]], float), ikon.CRIMSON, 34, taper=False)
save(f, 'kapak_F')

# G: frightened faces, the moment of silence
f = grade(canli.image('s079'), crop=(300, 380, 1580, 1100), sat=1.2, con=1.12, vig=0.5)
t = big_text(['SESİNİ ÇIKARMA!'], 175, accent={0: GOLD}, align='center')
ikon.blit(f, t, W / 2 - t.shape[1] / 2 + 8, -18)
save(f, 'kapak_G')
