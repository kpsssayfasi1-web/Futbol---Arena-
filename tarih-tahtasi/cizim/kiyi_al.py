"""Kıyı çizgisi (GSHHG, basemap-data-hires paketi `kiyi/ac/` içine açılmış olmalı) -> kiyi.json. Yeni bölge için K sözlüğüne kutu eklenir."""
import numpy as np, glob, json
from shapely.geometry import Polygon, box
from shapely import make_valid
d=glob.glob('kiyi/ac/**/data',recursive=True)[0] if glob.glob('kiyi/ac/**/data',recursive=True) else None
import os
d=os.path.dirname(glob.glob('kiyi/ac/**/gshhs_f.dat',recursive=True)[0])
def al(kutu):
    x0,y0,x1,y1=kutu; B=box(*kutu); L=[]
    f=open(d+'/gshhs_f.dat','rb')
    for s in open(d+'/gshhsmeta_f.dat'):
        q=s.split(); typ,area,n,la0,la1,off,by=int(q[0]),float(q[1]),int(q[2]),float(q[3]),float(q[4]),int(q[5]),int(q[6])
        if la1<y0 or la0>y1: continue
        f.seek(off); P=np.frombuffer(f.read(by),'<f4').reshape(-1,2).astype(float)
        if P[:,0].max()<x0 or P[:,0].min()>x1: continue
        g=make_valid(Polygon(P)).intersection(B)
        for h in getattr(g,'geoms',[g]):
            if h.geom_type=='Polygon' and h.area>1e-6: L.append((typ,h))
    return L
K={'bogaz':(25.9,39.85,26.85,40.55),'marmara':(24.8,39.4,30.0,41.7)}
o={}
for a,k in K.items():
    L=al(k); o[a]=[dict(tip=t,dis=np.round(np.array(h.exterior.coords),5).tolist(),ic=[np.round(np.array(i.coords),5).tolist() for i in h.interiors]) for t,h in L]; print(a,[(t,round(h.area,4),len(h.exterior.coords)) for t,h in L][:12],len(L))
json.dump(o,open('kiyi.json','w'))
import cv2
for a,k in K.items():
    c=np.cos(np.radians((k[1]+k[3])/2)); s=900/(k[3]-k[1]); w=int((k[2]-k[0])*c*s); I=np.full((900,w,3),255,np.uint8)
    for q in sorted(o[a],key=lambda q:q['tip']): 
        P=np.array(q['dis']); cv2.fillPoly(I,[np.int32(np.c_[(P[:,0]-k[0])*c*s,(k[3]-P[:,1])*s])],(180,215,235) if q['tip']%2 else (255,255,255)); cv2.polylines(I,[np.int32(np.c_[(P[:,0]-k[0])*c*s,(k[3]-P[:,1])*s])],True,(0,0,0),1)
    for ad,lo,la in (('Kumkale',26.20,40.0),('Seddulbahir',26.19,40.045),('Canakkale',26.405,40.148),('Kilitbahir',26.38,40.148),('Kepez',26.37,40.105),('Bouvet',26.275,40.021),('Nusret',26.33,40.05)): cv2.circle(I,(int((lo-k[0])*c*s),int((k[3]-la)*s)),4,(0,0,255),-1); cv2.putText(I,ad,(int((lo-k[0])*c*s)+6,int((k[3]-la)*s)),0,.45,(0,0,255),1)
    cv2.imwrite(f'kiyi-{a}.png',I)
