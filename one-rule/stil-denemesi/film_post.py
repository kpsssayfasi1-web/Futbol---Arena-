"""python film_post.py <exr klasörü> <jpg klasörü> <W> <H>: renk, ışıma, gren ve değişen ölçü yazısı."""
import os, sys, glob
import OpenEXR, cv2, numpy as np
from math import exp
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import story
SRC, DST, W, H = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); F = "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"

cv2.setNumThreads(1)                                    # paralellik süreçlerden gelir

def glow(x, sigma):
    """Geniş bulanıklığı küçültülmüş görüntüde hesaplar (gözle aynı, çok daha hızlı)."""
    q = max(1, int(sigma/4)); h, w = x.shape[:2]
    if q == 1: return cv2.GaussianBlur(x, (0, 0), sigma)
    small = cv2.resize(x, (max(1, w//q), max(1, h//q)), interpolation=cv2.INTER_AREA)
    return cv2.resize(cv2.GaussianBlur(small, (0, 0), sigma/q), (w, h), interpolation=cv2.INTER_LINEAR)

def hud(img, t):
    S = W/1080; n = max(1, min(story.LAST+1, story.leader(t))); num, unit = story.label(n); age = t-story.TS[n] if t >= story.TS[n] else 9
    pop = 1+.13*exp(-age*11); X, Y = 84*S, 386*S; big, sm = ImageFont.truetype(F, max(8, int(190*S*pop))), ImageFont.truetype(F, max(6, int(84*S)))
    w = big.getlength(num); hot = max(0, 1-age*4); c = tuple(int(255-(255-q)*hot*.55) for q in (255, 150, 70))
    items = [((X, Y), num, big, c), ((X+w+14*S, Y), unit, sm, (255,)*3), ((X+4*S, Y+112*S), "×1.5", sm, (255, 90, 42))]
    sh = Image.new("L", img.size, 0); d = ImageDraw.Draw(sh)
    for p, s, f, _ in items: d.text(p, s, font=f, fill=160, anchor="ls")
    img.paste((0, 0, 0), mask=sh.filter(ImageFilter.GaussianBlur(16*S))); d = ImageDraw.Draw(img)
    for p, s, f, q in items: d.text(p, s, font=f, fill=q, anchor="ls")

def one(f):
    i = int(os.path.basename(f)[:4]); t = i/story.FPS; a = next(iter(OpenEXR.File(f).channels().values())).pixels[..., :3].astype(np.float32); a = np.nan_to_num(np.maximum(a, 0))
    if a.shape[1] != W: a = np.maximum(cv2.resize(a, (W, H), interpolation=cv2.INTER_CUBIC), 0)
    S = W/1080; a = a*1.3; hi = np.minimum(np.maximum(a-.62, 0), 6); a = a+sum(glow(hi, s*S)*k for s, k in ((6, .5), (22, .3), (75, .2), (210, .22)))*.72
    x = a*.72; a = np.clip(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14), 0, 1)**(1/2.2); l = a.mean(2, keepdims=True); a = a+(1-l)*np.array((-.010, .002, .022))+l*np.array((.012, .002, -.010))
    yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot((xx/W-.5)*.8, yy/H-.5); a = a*(1-.42*np.clip(r-.28, 0, 1)**1.4)[..., None]+np.random.default_rng(i).normal(0, .008, (H, W, 1))
    img = Image.fromarray((np.clip(a, 0, 1)*255).astype(np.uint8)); hud(img, t); img.save(os.path.join(DST, f"{i:04d}.jpg"), quality=94)

if __name__ == "__main__":
    os.makedirs(DST, exist_ok=True); fs = sorted(q for q in glob.glob(os.path.join(SRC, "*.exr")) if "part" not in q)
    with Pool(4) as p: p.map(one, fs)
    print(len(fs), "kare")
