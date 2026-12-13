# Sharper version of the user's logo, keeping its look: clean smooth background, crisp silhouette, gently sharpened facets.
import sys, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFilter
SRC, OUT = sys.argv[1], sys.argv[2]
im = cv2.imread(SRC); H0 = im.shape[0]; K = 4; N = H0 * K
hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); v, s, h = (hsv[:, :, k].astype(int) for k in (2, 1, 0))
m = ((v > 175) | ((h >= 80) & (h <= 100) & (v > 110) & (s > 70))).astype(np.uint8) * 255
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
cnts, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); cnts = [c for c in cnts if cv2.contourArea(c) > 5000]
# 1) clean background: inpaint the object + glow, then smooth heavily
bg = cv2.inpaint(im, cv2.dilate(m, np.ones((41, 41), np.uint8)), 25, cv2.INPAINT_TELEA)
bg = cv2.GaussianBlur(bg, (0, 0), 30)
base = Image.fromarray(cv2.cvtColor(bg, cv2.COLOR_BGR2RGB)).resize((N, N), Image.BICUBIC).convert('RGBA')
# 2) soft warm glow + shadow re-added (smooth on purpose)
sil = Image.new('L', (N, N)); sd = ImageDraw.Draw(sil)
for c in cnts: sd.polygon([tuple(p * K) for p in cv2.approxPolyDP(c, 1.2, True)[:, 0, :]], fill=255)
sil = sil.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
glow = sil.filter(ImageFilter.GaussianBlur(28 * K)).point(lambda q: int(q * 0.75))
base.alpha_composite(Image.merge('RGBA', [Image.new('L', (N, N), 255), Image.new('L', (N, N), 135), Image.new('L', (N, N), 45), glow]))
sh = Image.new('L', (N, N)); ImageDraw.Draw(sh).ellipse((470 * K, 1005 * K, 790 * K, 1045 * K), fill=170)
base.alpha_composite(Image.merge('RGBA', [Image.new('L', (N, N), 10)] * 3 + [sh.filter(ImageFilter.GaussianBlur(14 * K))]))
# 3) object: gently sharpened facets, cut with a crisp anti-aliased silhouette
obj = Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB)).filter(ImageFilter.UnsharpMask(3, 110, 2)).filter(ImageFilter.UnsharpMask(1, 60, 1))
obj = obj.resize((N, N), Image.LANCZOS).convert('RGBA'); obj.putalpha(sil)
base.alpha_composite(obj)
base.convert('RGB').resize((H0, H0), Image.LANCZOS).save(OUT)
