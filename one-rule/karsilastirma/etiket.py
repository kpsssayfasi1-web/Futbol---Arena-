"""python etiket.py in.exr out.jpg G Y <büyük sayı> <birim> <pozlama>"""
import sys, json, numpy as np, cv2, OpenEXR
from PIL import Image, ImageDraw, ImageFont, ImageFilter
f, out, W, H, num, unit, ex = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), *sys.argv[5:7], float(sys.argv[7]); S = W/1080
a = np.maximum(next(iter(OpenEXR.File(f).channels().values())).pixels[..., :3].astype(np.float32), 0); a = np.maximum(cv2.resize(a, (W, H), interpolation=cv2.INTER_CUBIC), 0)*ex; hi = np.clip(a-.8, 0, 4); a = a+cv2.GaussianBlur(hi, (0, 0), 14*S)*.25
x = a*.72; a = np.clip(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14), 0, 1)**(1/2.2); l = a.mean(2, keepdims=True); a = l+(a-l)*1.12; img = Image.fromarray((np.clip(a, 0, 1)*255).astype(np.uint8))
B, M_ = ("/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf",)*2; F = lambda s: ImageFont.truetype(B, int(s*S)); items = []
def put(p, s, font, fill, anchor="ls"): items.append((p, s, font, fill, anchor))
X, Y = 84*S, 386*S; put((X, Y), num, F(190), (255,)*3); put((X+F(190).getlength(num)+14*S, Y), unit, F(84), (255,)*3)
for t, u, v in json.load(open(f+".json")):
    if t == "*": continue
    n, h = t.split("|"); cx, cy = u*W, (1-v)*H-30*S; put((cx, cy-46*S), n, F(40), (255,)*3, "ms"); put((cx, cy), h, F(44), (255, 214, 92), "ms")
sh = Image.new("L", img.size, 0); d = ImageDraw.Draw(sh); [d.text(p, s, font=q, fill=170, anchor=an) for p, s, q, _, an in items]; img.paste((0, 0, 0), mask=sh.filter(ImageFilter.GaussianBlur(12*S))); d = ImageDraw.Draw(img); [d.text(p, s, font=q, fill=c, anchor=an) for p, s, q, c, an in items]
t = F(64); w = t.getlength("×2"); d.rounded_rectangle((X+4*S, Y+40*S, X+48*S+w, Y+128*S), radius=22*S, fill=(245, 166, 20)); d.text((X+26*S, Y+84*S), "×2", font=t, fill=(35, 20, 4), anchor="lm"); img.save(out, quality=94)
