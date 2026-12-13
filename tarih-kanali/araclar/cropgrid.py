# cropgrid.py img x0 y0 x1 y1 out [step] : crop of a 1920x1080 image, upscaled, with coordinate grid
import sys, cv2, numpy as np
sys.path.insert(0, '.')
from canli import image
name, x0, y0, x1, y1, out = sys.argv[1], *map(int, sys.argv[2:6]), sys.argv[6]
step = int(sys.argv[7]) if len(sys.argv) > 7 else 20
im = image(name)[y0:y1, x0:x1].copy(); s = max(1, int(900 / max(im.shape[:2])))
im = cv2.resize(im, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC)
for x in range((x0 // step + 1) * step, x1, step):
    X = (x - x0) * s; big = x % (step * 5) == 0
    cv2.line(im, (X, 0), (X, im.shape[0]), (0, 255, 255) if big else (200, 200, 200), 1)
    if big: cv2.putText(im, str(x), (X + 2, 14), 0, 0.45, (0, 0, 0), 3); cv2.putText(im, str(x), (X + 2, 14), 0, 0.45, (0, 255, 255), 1)
for y in range((y0 // step + 1) * step, y1, step):
    Y = (y - y0) * s; big = y % (step * 5) == 0
    cv2.line(im, (0, Y), (im.shape[1], Y), (0, 255, 255) if big else (200, 200, 200), 1)
    if big: cv2.putText(im, str(y), (2, Y - 2), 0, 0.45, (0, 0, 0), 3); cv2.putText(im, str(y), (2, Y - 2), 0, 0.45, (0, 255, 255), 1)
cv2.imwrite(out, im)
