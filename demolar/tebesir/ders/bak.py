import time, cv2, sys
import importlib, os
D = importlib.import_module(os.environ.get('DERS', 'ders2')); W, H, plan, zemin = D.W, D.H, D.plan, D.zemin
t=time.time(); T=zemin(); B=plan(); print('plan',round(time.time()-t,1), sum(map(len,B.values())))
for h in sum(B.values(),[]): T.sur(h)
T.yansit(0,0,W,H); print(round(time.time()-t,1)); cv2.imwrite('cikti/tam-'+D.__name__+'.jpg',cv2.resize(T.kare[950:950+W*16//9],(1080,1920),interpolation=cv2.INTER_AREA)); cv2.imwrite('cikti/tam-'+D.__name__+'.png',T.kare)
