# Dokular: tahta (mermer/taş, pirinç kakma, harfler), masa cilası, mekânın ışık haritası (önceden süzülmüş) ve bokeh'li arka plan.
# python doku.py <salon.npy>      çıktı: uretim/*.bin (float16) ve *.png
import numpy as np, sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
H=os.path.dirname(os.path.abspath(__file__)); O=H+'/uretim/'; rs=np.random.default_rng(7)
def noise(n,beta,lo=0,hi=1e9,ax=1.,ay=1.):
    f=np.fft.fftfreq(n)*n; kx,ky=np.meshgrid(f*ax,f*ay); k=np.hypot(kx,ky); k[0,0]=1; a=np.where((k>=lo)&(k<=hi),k**(-beta/2),0); a[0,0]=0
    x=np.fft.ifft2(np.fft.fft2(rs.standard_normal((n,n)))*a).real; return (x/x.std()).astype(np.float32)
def srgb(x): return (np.clip(np.where(x<=.0031308,x*12.92,1.055*np.maximum(x,1e-9)**(1/2.4)-.055),0,1)*255+.5).astype(np.uint8)
def board(N=4096,E=4.6):
    c=((np.arange(N)+.5)/N*2-1)*E; X,Z=np.meshgrid(c,c); px=2*E/N
    cl=noise(2048,2.6,2).repeat(2,0).repeat(2,1); gr=noise(N//2,.6,200).repeat(2,0).repeat(2,1); mid=noise(2048,1.6,14).repeat(2,0).repeat(2,1)
    fi=np.floor(X+4).astype(int); fz=np.floor(Z+4).astype(int); inb=(np.abs(X)<4)&(np.abs(Z)<4); lightsq=((fi+fz)%2==0)
    var=rs.normal(0,1,(8,8)); v=var[np.clip(fz,0,7),np.clip(fi,0,7)]
    # her kare ayrı bir taş: dokuyu kare başına kaydır
    sh=rs.integers(0,N,(8,8,2)); iy,ix=np.indices((N,N),dtype=np.int32); a=np.clip(fz,0,7); b=np.clip(fi,0,7); cl2=cl[(iy+sh[a,b,0])%N,(ix+sh[a,b,1])%N]; mid2=mid[(iy+sh[a,b,1])%N,(ix+sh[a,b,0])%N]
    L=np.array([.430,.335,.225]); D=np.array([.040,.092,.094]); al=np.empty((N,N,3),np.float32); ro=np.empty((N,N),np.float32); me=np.zeros((N,N),np.float32); hg=np.zeros((N,N),np.float32)
    mod=(1+.055*cl2+.030*mid2+.018*gr+.035*v)[...,None]; al[:]=np.where(lightsq[...,None],L,D)*mod; ro[:]=np.where(lightsq,.27,.20)+.018*mid2+.01*gr
    # çerçeve: ceviz
    w1=noise(2048,2.0,2,1e9,.10,1.6).repeat(2,0).repeat(2,1); w2=noise(2048,1.0,30,1e9,.05,1.5).repeat(2,0).repeat(2,1); wood=np.where(np.abs(Z)>np.abs(X),.55*w1+.45*w2,(.55*w1+.45*w2).T)
    W=np.array([.085,.036,.016])*(np.exp(.36*wood))[...,None]; al=np.where(inb[...,None],al,W); ro=np.where(inb,ro,.24+.02*wood)
    aa=lambda d,w:np.clip((w-d)/px+.5,0,1)
    m=np.maximum.reduce([aa(np.abs(np.maximum(np.abs(X),np.abs(Z))-4.035),.030),aa(np.abs(np.maximum(np.abs(X),np.abs(Z))-4.505),.018)])
    fx=np.abs(X-np.round(X)); fzz=np.abs(Z-np.round(Z)); g=np.where(inb,aa(np.minimum(fx,fzz),.0085),0); m=np.maximum(m,g)
    im=Image.new('L',(N,N),0); d=ImageDraw.Draw(im); ft=ImageFont.truetype(H+'/assets/Poppins-SemiBold.ttf',int(.26/px))
    P=lambda x:int((x/E+1)/2*N)
    for i in range(8):
        d.text((P(i-3.5),P(4.272)),'ABCDEFGH'[i],255,font=ft,anchor='mm'); d.text((P(-4.272),P(3.5-i)),str(i+1),255,font=ft,anchor='mm')
        for ch,x,y in (('ABCDEFGH'[i],i-3.5,-4.272),(str(i+1),4.272,3.5-i)):   # karşı kenar: siyah tarafına dönük
            s=int(.5/px); q=Image.new('L',(s,s),0); ImageDraw.Draw(q).text((s//2,s//2),ch,255,font=ft,anchor='mm'); im.paste(q,(P(x)-s//2,P(y)-s//2))
    m=np.maximum(m,np.asarray(im,np.float32)/255); G=np.array([.83,.56,.24]); al=al*(1-m[...,None])+G*m[...,None]; ro=ro*(1-m)+(.26+.03*mid)*m; me=m; hg=-m*.6
    from scipy.ndimage import uniform_filter; blur=uniform_filter(hg,3); gy,gx=np.gradient(blur+.010*mid2); k=.9
    Image.fromarray(srgb(al)).save(O+'tahta_renk.png',compress_level=1)
    Image.fromarray(np.stack([np.clip(ro,0,1)*255,me*255,np.zeros_like(ro)],-1).astype(np.uint8)).save(O+'tahta_mad.png',compress_level=1)
    Image.fromarray(np.stack([np.clip(.5-gx*k,0,1)*255,np.clip(.5-gy*k,0,1)*255,np.full_like(ro,128)],-1).astype(np.uint8)).save(O+'tahta_norm.png',compress_level=1)
def wood():
    N=1024; a=noise(N,2.2,2,1e9,.12,2.2); b=noise(N,1.0,24,1e9,.05,2.0); x=.6*a+.4*b; Image.fromarray(np.clip(128+x*40,0,255).astype(np.uint8)).save(O+'ahsap.png'); n=noise(N,1.4,6); Image.fromarray(np.clip(128+n*40,0,255).astype(np.uint8)).save(O+'gurultu.png')
def down(a,w):
    f=a.shape[1]//w; return a.reshape(a.shape[0]//f,f,w,f,3).mean((1,3))
def dirs(w):
    h=w//2; th=(np.arange(h)+.5)/h*np.pi; ph=((np.arange(w)+.5)/w-.5)*2*np.pi; T,P=np.meshgrid(th,ph,indexing='ij'); X=np.sin(T)*np.sin(P); Y=np.sin(T)*np.cos(P); Z=np.cos(T); return np.stack([X,Z,-Y],-1).reshape(-1,3).astype(np.float32),np.sin(T).reshape(-1).astype(np.float32)
def env(a):
    e=down(a,512).copy(); d,_=dirs(512); d=d.reshape(256,512,3)
    # yalnızca ışık haritasına: taşların cilasını okutan uzun stüdyo ışık kutuları
    def strip(az,el,wa,we,col):
        A=np.degrees(np.arctan2(d[...,0],-d[...,2])); El=np.degrees(np.arcsin(d[...,1])); clipx=lambda x:np.clip(x,-60,60); u=np.abs((A-az+180)%360-180)/wa; v=np.abs(El-el)/we; m=1/(1+np.exp(clipx((np.maximum(u,v)-1)*14))); return m[...,None]*np.array(col)
    e+=strip(-118,38,11,30,(5.2,3.7,2.3))+strip(128,34,7,34,(1.5,2.5,4.4))+strip(35,62,30,7,(2.6,1.9,1.25))+strip(-20,24,5,16,(1.2,.85,.5))
    lv=[]; w=512
    for i,p in enumerate([None,900,160,36,9,1.0]):
        if p is None: lv.append(np.minimum(e,30)); w//=2; continue
        src=np.minimum(down(e,{0:256,1:256,2:128,3:128,4:64,5:64}[i]),60); p=np.float32(p); sd,sw=dirs(src.shape[1]); s=src.reshape(-1,3); td,_=dirs(w); out=np.empty((len(td),3),np.float32)
        for k in range(0,len(td),2048): c=np.maximum(td[k:k+2048]@sd.T,0); q=(c**p)*sw; out[k:k+2048]=(q@s)/q.sum(1,keepdims=True)
        lv.append(out.reshape(w//2,w,3)); w//=2
    while w>=1: lv.append(np.broadcast_to(lv[-1].mean((0,1)),(max(1,w//2),w,3)).copy()); w//=2
    np.concatenate([np.concatenate([l.astype(np.float16),np.ones((*l.shape[:2],1),np.float16)],-1).ravel() for l in lv]).tofile(O+'isik.bin'); print('isik',[l.shape for l in lv])
def bokeh(a):
    from scipy.signal import fftconvolve
    a=np.minimum(a,55)
    def disc(r,x):
        n=int(np.ceil(r))+1; y,xx=np.mgrid[-n:n+1,-n:n+1]; D=np.hypot(y,xx); k=np.clip(r-D+.5,0,1)*(1+.35*np.clip(D/r,0,1)**4); k/=k.sum(); p=n+2; b=np.pad(x,((p,p),(p,p),(0,0)),mode='wrap'); b[:p]=b[p:p+1]; b[-p:]=b[-p-1:-p]; return np.stack([fftconvolve(b[...,c],k,'same') for c in range(3)],-1)[p:-p,p:-p]
    for n,r,w in (('arka_yumusak',a.shape[1]/3072*15,2048),('arka_net',a.shape[1]/3072*2.6,3072)):
        b=np.maximum(disc(r,a),0); 
        if b.shape[1]!=w: b=np.stack([np.asarray(Image.fromarray(b[...,c].astype(np.float32)).resize((w,w//2),Image.BICUBIC)) for c in range(3)],-1)
        np.concatenate([b.astype(np.float16),np.ones((*b.shape[:2],1),np.float16)],-1).tofile(O+n+'.bin'); print(n,b.shape,b.max())
if __name__=='__main__':
    w=sys.argv[2] if len(sys.argv)>2 else 'all'; a=np.load(sys.argv[1]) if sys.argv[1]!='-' else None
    if w in('all','tahta'): board(); wood()
    if w in('all','isik'): env(a)
    if w in('all','arka'): bokeh(a)
