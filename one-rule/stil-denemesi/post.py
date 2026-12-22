"""python post.py <girdi.exr> <çıktı.png> <A|B|C> [yazısız]: film tonu, ışıma, vinyet, gren ve ekran yazısı."""
import sys, os
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
import bpy
src, out, style = sys.argv[1:4]
im = bpy.data.images.load(os.path.abspath(src)); w, h = im.size; a = np.empty(w*h*4, np.float32); im.pixels.foreach_get(a); a = np.maximum(a.reshape(h, w, 4)[::-1, :, :3], 0)
S = w/1080; EXPO = {"A": 1.12, "B": 1.0, "C": 1.25, "D": 1.3}[style]; GLOW = {"A": .10, "B": .05, "C": .30, "D": .24}[style]; a = a*EXPO
hi = np.maximum(a-{"A": .95, "B": 1.0, "C": .35, "D": .62}[style], 0); hi = np.minimum(hi, 6)
g = sum(cv2.GaussianBlur(hi, (0, 0), s*S)*k for s, k in ((6, .5), (22, .3), (75, .2), *([(210, .22)] if style == 'D' else []))); a = a+g*GLOW*3
aces = lambda x: np.clip(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14), 0, 1)
a = aces(a*.72)**(1/2.2)
lum = a.mean(2, keepdims=True); tint = {"A": ((-.012, .004, .022), (.018, .004, -.016)), "B": ((0, 0, .006), (.008, .003, -.004)), "C": ((-.004, 0, .010), (.006, 0, -.004)), "D": ((-.010, .002, .022), (.012, .002, -.010))}[style]
a = a+(1-lum)*np.array(tint[0])+lum*np.array(tint[1]); yy, xx = np.mgrid[0:h, 0:w]; r = np.hypot((xx/w-.5)*.8, yy/h-.5); a = a*(1-.42*np.clip(r-.28, 0, 1)**1.4)[..., None]
a = a+np.random.default_rng(1).normal(0, .009, (h, w, 1)); img = Image.fromarray((np.clip(a, 0, 1)*255).astype(np.uint8))
if len(sys.argv) < 5:
    F = "/usr/share/fonts/opentype/inter/InterDisplay-%s.otf"; sh = Image.new("L", img.size, 0); d1 = ImageDraw.Draw(sh); d2 = ImageDraw.Draw(img); X, Y = 84*S, 200*S
    big = ImageFont.truetype(F % "Bold", int(190*S)); sm = ImageFont.truetype(F % "Bold", int(84*S)); items = [((X-8*S, Y), "84", big), ((X+236*S, Y+94*S), "m", sm), ((X, Y+214*S), "×1.5", sm)]
    for p, t, f in items: d1.text(p, t, font=f, fill=150)
    sh = sh.filter(__import__("PIL.ImageFilter", fromlist=["x"]).GaussianBlur(16*S)); img.paste((0, 0, 0), mask=sh); d2 = ImageDraw.Draw(img)
    for (p, t, f), c in zip(items, ("#ffffff", "#ffffff", "#ff5a2a")): d2.text(p, t, font=f, fill=c)
img.save(out)
