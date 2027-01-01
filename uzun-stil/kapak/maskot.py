"""Onaylı maskotu kapak referansından eliyle birlikte keser; yüz ve el hiç değişmez. opencv-python-headless ister."""
import os, cv2, numpy as np
from PIL import Image
B=os.path.dirname(os.path.abspath(__file__)); D=f'{B}/../../chess-shorts/branding/'
ref=cv2.imread(D+'kapak-referans.jpg'); H,W=ref.shape[:2]
m=np.array(Image.open(D+'kapak-maskot.png').convert('RGBA')); print(m.shape, ref.shape)
# hizalama: maskot kesiti referansın neresinde
t=cv2.cvtColor(m[300:600,200:500,:3],cv2.COLOR_RGB2BGR); r=cv2.matchTemplate(ref,t,cv2.TM_CCOEFF_NORMED); print('hiza',cv2.minMaxLoc(r)[1:4:2])
el=np.array([(170,930),(185,885),(215,872),(330,890),(440,914),(490,960),(530,1030),(560,1085),(597,1105),(640,1085),(690,1010),(770,930),(755,900),(740,830),(735,800),(700,760),(690,725),(600,670),(570,610),(568,560),(590,510),(640,488),(680,490),(760,535),(840,590),(920,680),(960,760),(1000,860),(1028,945),(1110,1000),(1150,1050),(1168,1115),(1210,1160),(1225,1220),(1228,1290),(1215,1370),(1180,1470),(1108,1600),(1125,1683),(0,1683),(0,1250),(200,1240),(300,1285),(345,1325),(389,1385),(380,1300),(350,1160),(290,1080),(200,1000)],float)/3+[560,380]
K=4; b=ref.copy(); p=np.zeros((H,W),np.uint8); cv2.fillPoly(p,[np.round(el).astype(np.int32)],255)
ic=cv2.erode(p,np.ones((9,9))); dis=cv2.dilate(p,np.ones((13,13)))
gc=np.full((H,W),cv2.GC_BGD,np.uint8); gc[dis>0]=cv2.GC_PR_BGD; gc[p>0]=cv2.GC_PR_FGD; gc[ic>0]=cv2.GC_FGD
# taşın kendisi kesin arka plan
tas=np.array([(205,840),(205,790),(235,700),(300,600),(370,430),(345,260),(510,155),(655,310),(602,450),(547,470),(540,590),(562,665),(590,690),(625,770),(625,880),(600,925),(440,908),(330,882),(215,864)],float)/3+[560,380]
q=np.zeros((H,W),np.uint8); cv2.fillPoly(q,[np.round(tas).astype(np.int32)],255); gc[q>0]=cv2.GC_BGD
y0,y1,x0,x1=520,941,560,1010
g=gc[y0:y1,x0:x1].copy(); cv2.grabCut(ref[y0:y1,x0:x1],g,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
a=np.zeros((H,W),np.float32); a[y0:y1,x0:x1]=((g==1)|(g==3)).astype(np.float32)
a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((3,3))); a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((5,5)))
a=np.clip((cv2.GaussianBlur(a,(0,0),1.6)-.5)*2.2+.42,0,1)      # kenar hafif içeri, yumuşak
A=np.zeros((H,W),np.float32); A[:,:m.shape[1]]=m[...,3]/255.; 
A=np.maximum(A,a)
rgb=cv2.cvtColor(ref,cv2.COLOR_BGR2RGB)
out=np.dstack([rgb,(A*255).astype(np.uint8)])[:, :1000]; out[:,:m.shape[1]][m[...,3]>a[:,:m.shape[1]]*255,:3]=m[...,:3][m[...,3]>a[:,:m.shape[1]]*255]
Image.fromarray(out).save(f'{B}/parca/maskot-el.png')
