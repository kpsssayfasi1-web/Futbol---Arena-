import time, cv2, sys
from ders2 import *
t=time.time(); T=zemin(); B=plan(); print('plan',round(time.time()-t,1), sum(map(len,B.values())))
for h in sum(B.values(),[]): T.sur(h)
T.yansit(0,0,W,H); print(round(time.time()-t,1)); cv2.imwrite('cikti/tam.jpg',cv2.resize(T.kare[900:6767],(1080,1920),interpolation=cv2.INTER_AREA)); cv2.imwrite('cikti/tam.png',T.kare)
