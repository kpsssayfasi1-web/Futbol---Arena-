"""Saydam PNG -> kesim konturları (kare birimi). arka: beyaz kâğıt payı, on: taşın kendisi"""
import cv2,numpy as np,json,glob,os
def polys(mask,eps):
    cs,h=cv2.findContours(mask,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE); out=[]
    for i,c in enumerate(cs):
        if h[0][i][3]>=0 or cv2.contourArea(c)<60: continue
        holes=[cv2.approxPolyDP(cs[j],eps,True)[:,0].tolist() for j in range(len(cs)) if h[0][j][3]==i and cv2.contourArea(cs[j])>150]
        out.append([cv2.approxPolyDP(c,eps,True)[:,0].tolist()]+holes)
    return out
R={}
for f in glob.glob('B/tex/*.png'):
    n=os.path.basename(f)[:-4]
    if n=='kapak' or n.endswith('_dolu'): continue
    im=cv2.imread(f,-1); a=(im[...,3]>128).astype(np.uint8)*255
    k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(29,29)); d=cv2.dilate(a,k)
    d=cv2.morphologyEx(d,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41))) if n!='sahmat' else d
    # dokunun saydam kenarını yakın renge doldur
    rgb=im[...,:3].copy(); m=(im[...,3]<250).astype(np.uint8)*255
    fill=cv2.inpaint(rgb,cv2.bitwise_and(m,cv2.dilate(a,k)),3,cv2.INPAINT_TELEA) if n!='sahmat' else rgb
    cv2.imwrite(f'B/tex/{n}_dolu.png',fill)
    R[n]=dict(size=[im.shape[1],im.shape[0]],arka=polys(d,1.1),on=polys(a,.9))
    print(n,len(R[n]['arka']),len(R[n]['on']))
json.dump(R,open('B/tex/kontur.json','w'))
