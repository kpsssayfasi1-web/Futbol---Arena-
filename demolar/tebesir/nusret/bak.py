"""python3 bak.py [göz ...]  bütün tahtayı çizer -> cikti/tam.jpg ve cikti/goz-SR.jpg"""
import sys, time, cv2; t = time.time(); import ders as D
T = D.zemin(); L = sorted(D.ZAMAN, key=lambda a: D.ZAMAN[a]); [T.sur(h) for a in L for h in D.B[a]]; T.yansit(0, 0, D.W, D.H)
cv2.imwrite('cikti/tam.jpg', cv2.resize(T.kare, (1080, 1920), interpolation=cv2.INTER_AREA))
for r in range(3): cv2.imwrite(f'cikti/sira-{r}.jpg', cv2.resize(T.kare[r * D.BOY + 230:r * D.BOY + 2260], None, fx=.46, fy=.46, interpolation=cv2.INTER_AREA))
print(sum(map(len, D.B.values())), 'hamle', round(time.time() - t, 1), 'sn')
