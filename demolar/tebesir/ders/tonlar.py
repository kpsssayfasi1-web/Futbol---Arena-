"""Bütün tahtayı her tonda çizip yan yana koyar -> cikti/tonlar.jpg"""
import cv2, numpy as np
from ders8 import W, plan, zemin
from krem import TONLAR
T = zemin(); B = sum(plan().values(), []); L = []
for ad in TONLAR:
    T.tonla(ad); T.Y[:] = T.S[:] = T.K[:] = 0
    for h in B: T.sur(h)
    T.yansit(0, 0, T.W, T.H); K = T.kare[950:950 + 6000]; L.append(cv2.resize(K, (1000, int(1000 * K.shape[0] / W)), interpolation=cv2.INTER_AREA)); cv2.imwrite(f'cikti/yakin-{ad}.jpg', cv2.resize(T.kare[2500:3900, 1900:3800], None, fx=.6, fy=.6, interpolation=3))
s = np.full((L[0].shape[0], 24, 3), 40, np.uint8); I = np.vstack([np.hstack([L[0], s, L[1]]), np.full((24, 2024, 3), 40, np.uint8), np.hstack([L[2], s, L[3]])]); cv2.imwrite('cikti/tonlar.jpg', I, [1, 91])
