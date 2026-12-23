"""python boya.py <exr klasörü> <jpg klasörü> <G> <Y>: renk, ışıma, sayı, ×2 rozeti ve nesne etiketleri."""
import os, sys, glob, json, numpy as np, cv2, OpenEXR
from math import exp
from multiprocessing import Pool
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import zaman as Z
GROUND = .285                                          # zeminin kadrajdaki yüksekliği
F_ = "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"; cv2.setNumThreads(1)
def font(s): return ImageFont.truetype(F_, max(6, int(s)))
def glow(x, s):
    q = max(1, int(s/4)); h, w = x.shape[:2]
    if q == 1: return cv2.GaussianBlur(x, (0, 0), s)
    return cv2.resize(cv2.GaussianBlur(cv2.resize(x, (max(1, w//q), max(1, h//q)), interpolation=cv2.INTER_AREA), (0, 0), s/q), (w, h), interpolation=cv2.INTER_LINEAR)
def text(img, items):
    """items: (konum, yazı, font, renk, hiza, alfa); yumuşak koyu gölgeyle."""
    S = img.width/1080; sh = Image.new("L", img.size, 0); d = ImageDraw.Draw(sh); [d.text(p, s, font=f, fill=int(165*a), anchor=an) for p, s, f, c, an, a in items]
    img.paste((30, 20, 10), mask=sh.filter(ImageFilter.GaussianBlur(max(1, 13*S)))); lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for p, s, f, c, an, a in items: d.text(p, s, font=f, fill=(*c, int(255*a)), anchor=an)
    img.paste(lay, mask=lay.getchannel("A"))
def one(a):
    f, dst, W, H = a; i = int(os.path.basename(f)[:4]); j = json.load(open(f+".json")); S = W/1080
    x = np.nan_to_num(np.maximum(next(iter(OpenEXR.File(f).channels().values())).pixels[..., :3].astype(np.float32), 0)); x = np.maximum(cv2.resize(x, (W, H), interpolation=cv2.INTER_CUBIC), 0) if x.shape[1] != W else x
    hi = np.clip(x-.85, 0, 5); hi = hi*.45+hi.mean(2, keepdims=True)*np.array((.62, .55, .45), np.float32); k = .16+.34*j["S"]; x = x+sum(glow(hi, s*S)*w for s, w in ((6, .45), (24, .35), (90, .30)))*k
    x = x*.95; y = np.clip(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14), 0, 1)**(1/2.2); l = y.mean(2, keepdims=True); y = l+(y-l)*1.12; img = Image.fromarray((np.clip(y, 0, 1)*255).astype(np.uint8))
    num, unit = Z.number(j["n"]); pop = 1+.12*exp(-j["dt"]*13) if 0 < j["n"] <= 37 else 1; X, Y = 84*S, 330*S; WH = (255,)*3
    long_ = len(unit) > 3; big = font((150 if long_ else 180)*S*pop)
    it = [((X, Y), num, big, WH, "ls", 1)]; it.append(((X+4*S, Y+82*S), unit, font(66*S), WH, "ls", 1) if long_ else ((X+big.getlength(num)+14*S, Y), unit, font(84*S), WH, "ls", 1))
    for t, u, v, al in j["labels"]:
        al *= Z.clamp((v-GROUND-.075)/.03)                # nesne küçülünce etiketi çekilir, dominoya binmez
        if al <= 0: continue
        n, h = t.split("|"); f1, f2 = font(48*S), font(58*S); hw = max(f1.getlength(n), f2.getlength(h))/2; cx = min(max(u*W, hw+48*S), W-hw-48*S); cy = max((1-v)*H-26*S, Y+300*S); it += [((cx, cy-62*S), n, f1, WH, "ms", al), ((cx, cy), h, f2, (255, 214, 92), "ms", al)]
    text(img, it); d = ImageDraw.Draw(img); t = font(56*S); w = t.getlength("×2"); y0 = Y+(112 if long_ else 36)*S; d.rounded_rectangle((X+4*S, y0, X+44*S+w, y0+78*S), radius=20*S, fill=(245, 166, 20)); d.text((X+24*S, y0+39*S), "×2", font=t, fill=(35, 20, 4), anchor="lm")
    img.save(f"{dst}/{i:04d}.jpg", quality=95)
if __name__ == "__main__":
    src, dst, W, H = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); os.makedirs(dst, exist_ok=True); fs = sorted(q for q in glob.glob(src+"/*.exr") if "part" not in q)
    with Pool(int(os.environ.get("P", 4))) as p: p.map(one, [(f, dst, W, H) for f in fs])
    print(len(fs), "kare")
