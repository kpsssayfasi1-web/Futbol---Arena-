"""Yazı denetimi: her yazı çizilirken ve sonraki 0,6 sn'de tam ekranda mı; sonradan kenardan yarım kalan yazı var mı?"""
import numpy as np, ders as D
from video import kamera
sorun = 0
for ad, L in D.B.items():
    Y = [h for h in L if h.ad == 'yazi']
    if not Y: continue
    kum = {}
    for h in Y: kum.setdefault(h.kume, []).append(h)
    for i, g in enumerate(kum.values()):
        x0, y0, x1, y1 = min(h.x.min() for h in g) - 12, min(h.y.min() for h in g) - 12, max(h.x.max() for h in g) + 12, max(h.y.max() for h in g) + 12; a, b = D.ZAMAN[ad]; yarim = []; kotu = []; sag = 0
        for t in np.arange(max(a, 0), D.SURE - 1.6, .1):
            cx, cy, w = kamera(t); v = kamera(min(t + .1, D.SURE)); hiz = np.hypot(v[0] - cx, v[1] - cy) / w + abs(v[2] - w) / w
            X0, Y0, X1, Y1 = cx - w / 2, cy - w * 8 / 9, cx + w / 2, cy + w * 8 / 9; ic = x0 >= X0 and x1 <= X1 and y0 >= Y0 and y1 <= Y1; dis = x1 < X0 or x0 > X1 or y1 < Y0 or y0 > Y1
            if t <= b + .3 and not ic: kotu.append(t)
            elif not ic and not dis and hiz < .03: yarim.append(t)
        if kotu or len(yarim) > 3: sorun += 1; print(f'{ad}[{i}]', 'ÇİZİLİRKEN DIŞARIDA %.1f-%.1f' % (kotu[0], kotu[-1]) if kotu else '', 'yarım kalan: ' + ' '.join(sorted({f'{t:.0f}' for t in yarim}, key=float)) if len(yarim) > 3 else '')
print('sorunlu yazı:', sorun)
