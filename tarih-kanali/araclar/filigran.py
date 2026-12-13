# Transparent watermark: cut the ? out of the logo, add a navy rim and soft shadow so it reads on any video.
import sys, numpy as np, cv2
from PIL import Image, ImageFilter
logo, out = sys.argv[1], sys.argv[2]
im = cv2.imread(logo); hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
v, s, h = (hsv[:, :, k].astype(int) for k in (2, 1, 0))
m = ((v > 175) | ((h >= 80) & (h <= 100) & (v > 110) & (s > 70))).astype(np.uint8) * 255
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(m); keep = np.zeros_like(m)
for i in range(1, n):
    if st[i, 4] > 5000: keep[lab == i] = 255
cnts, _ = cv2.findContours(keep, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); full = np.zeros_like(keep); cv2.drawContours(full, cnts, -1, 255, -1)
full = cv2.erode(full, np.ones((3, 3), np.uint8))
x, y, w, hh = cv2.boundingRect(full)
rgb = Image.open(logo).convert('RGB'); obj = rgb.copy(); obj.putalpha(Image.fromarray(full).filter(ImageFilter.GaussianBlur(1.2)))
obj = obj.crop((x - 4, y - 4, x + w + 4, y + hh + 4))
ol = cv2.dilate(np.asarray(obj.getchannel('A')), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41)))
N = 1200; ox, oy = (N - obj.width) // 2, (N - obj.height) // 2
pad = Image.new('L', (N, N)); pad.paste(Image.fromarray(ol), (ox, oy))
c = Image.new('RGBA', (N, N)); sh = Image.new('RGBA', (N, N)); sh.putalpha(pad.filter(ImageFilter.GaussianBlur(16)).point(lambda q: int(q * 0.5)))
c.alpha_composite(sh, (10, 14)); navy = Image.new('RGBA', (N, N), (22, 28, 64, 255)); navy.putalpha(pad); c.alpha_composite(navy); c.alpha_composite(obj, (ox, oy))
bb = c.getbbox(); side = int(max(bb[2] - bb[0], bb[3] - bb[1]) * 1.06); cx, cy = (bb[0] + bb[2]) // 2, (bb[1] + bb[3]) // 2
c.crop((cx - side // 2, cy - side // 2, cx + side // 2, cy + side // 2)).resize((150, 150), Image.LANCZOS).save(out)
