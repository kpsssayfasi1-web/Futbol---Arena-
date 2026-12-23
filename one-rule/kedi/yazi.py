"""python yazi.py <png klasörü> <jpg klasörü> G Y: boy yazısı ve ×2 patlaması."""
import sys, os, glob, json; from math import exp
from multiprocessing import Pool; from PIL import Image, ImageDraw, ImageFont, ImageFilter
B = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"; B = B if os.path.exists(B) else B.replace("Black", "Bold")
import oyun as O
def F(s): return ImageFont.truetype(B, max(6, int(s)))
def one(a):
    f, d, W, H = a; j = json.load(open(f+".json")); S = W/1080; t, k = j["t"], j["kat"]; im = Image.open(f).convert("RGB").resize((W, H), Image.LANCZOS); num = "4" if k < 0 else "8"; pop = 1+.35*exp(-k*9) if k >= 0 else 1; it = []; X, Y = 90*S, 400*S; b = F(210*S*pop); it.append(((X, Y), num, b, (255, 255, 255), "ls")); it.append(((X+b.getlength(num)+16*S, Y), "cm", F(92*S), (255, 255, 255), "ls"))
    if 0 <= k < 1.0: q = min(1, k/.10); it.append(((W/2+150*S, 640*S), "×2", F(330*S*q*(1+.25*exp(-k*12))), (255, 196, 46), "ms", 1-max(0, (k-.72)/.28)))
    for p, s, f_, c, an, *al in it:
        al = al[0] if al else 1; sh = Image.new("L", im.size, 0); ImageDraw.Draw(sh).text((p[0], p[1]+6*S), s, font=f_, fill=int(150*al), anchor=an); im.paste((60, 25, 5), mask=sh.filter(ImageFilter.GaussianBlur(12*S))); m = Image.new("L", im.size, 0); ImageDraw.Draw(m).text(p, s, font=f_, fill=int(255*al), anchor=an); im.paste(c, mask=m)
    im.save(f"{d}/{os.path.basename(f)[:4]}.jpg", quality=95)
if __name__ == "__main__":
    s, d, W, H = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); os.makedirs(d, exist_ok=True); fs = sorted(x for x in glob.glob(s+"/*.png") if "part" not in x)
    with Pool(4) as p: p.map(one, [(f, d, W, H) for f in fs])
    print(len(fs), "kare")
