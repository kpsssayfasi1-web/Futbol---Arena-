"""Kare + altyazı + logo + renk + ses -> mp4.  python post.py C [--still t1,t2]"""
import sys,os,subprocess,math,cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from fontTools.ttLib import TTFont
import timeline as T
D=sys.argv[1]; W,H=1080,1920
FD=os.environ['CHESSLAB'].rstrip('/')+'/chess-shorts/assets/'
PB=FD+'fonts/Poppins-Bold.ttf'; PK=FD+'fonts/Poppins-Black.ttf'; PX=FD+'fonts/Poppins-ExtraBold.ttf'
SRC,OUT=dict(A=(24,24),B=(12,24),C=(60,60))[D]; EXT='jpg' if D=='C' else 'png'
MAXC=dict(A=21,B=20,C=21)[D]; Y=dict(A=1480,B=1500,C=1490)[D]
def groups():
    out=[]
    for line in T.words():
        if line[0][0]=='Şah' and len(line)==2: continue          # mat yazısı ekranda büyük çıkar
        g=[]
        for w in line:
            if g and (len(' '.join(x[0] for x in g+[w]))>MAXC or g[-1][0][-1] in '.:,'): out.append(g); g=[]
            g.append(w)
        if len(g)==1 and out and len(out[-1])>2 and out[-1][-1] in line and out[-1][-1][0][-1] not in '.:,': g=[out[-1].pop()]+g
        out.append(g)
    return out
G=groups(); F=ImageFont.truetype(PX if D!='A' else PB,dict(A=66,B=68,C=64)[D])
SP=F.getlength(' ')
def text(img,xy,s,fill,f,**k): ImageDraw.Draw(img).text(xy,s,font=f,fill=fill,anchor='ls',**k)
cache={}
def caption(gi,wi):
    """(gi grubu, wi'nci kelime vurgulu) -> premultiplied RGBA float parçası, y0"""
    if (gi,wi) in cache: return cache[gi,wi]
    ws=[w[0] for w in G[gi]]; ls=[F.getlength(w) for w in ws]; tot=sum(ls)+SP*(len(ws)-1); x=(W-tot)/2; h=260; b=165
    im=Image.new('RGBA',(W,h),(0,0,0,0))
    if D=='A':
        sh=Image.new('RGBA',(W,h),(0,0,0,0)); xx=x
        for w,l in zip(ws,ls): text(sh,(xx,b+3),w,(0,0,0,255),F,stroke_width=5,stroke_fill=(0,0,0,255)); xx+=l+SP
        im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(11))); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(4)))
        for i,(w,l) in enumerate(zip(ws,ls)): text(im,(x,b),w,(255,190,84,255) if i==wi else (250,244,234,255 if i<wi else 150),F); x+=l+SP
    elif D=='B':
        r=np.random.default_rng(gi); pad=44; pts=[]; X0,X1=x-pad,x+tot+pad; yt,yb=b-86,b+44
        pts=[(X0+(X1-X0)*i/14,yt+r.uniform(-3,3)) for i in range(15)]+[(X1+(16 if k%2 else -4),yt+(yb-yt)*k/6) for k in range(1,6)]+[(X1-(X1-X0)*i/14,yb+r.uniform(-3,3)) for i in range(15)]+[(X0-(16 if k%2 else -4),yb-(yb-yt)*k/6) for k in range(1,6)]
        sh=Image.new('RGBA',(W,h),(0,0,0,0)); ImageDraw.Draw(sh).polygon([(a+7,c+13) for a,c in pts],fill=(10,4,0,165)); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(9)))
        pp=Image.new('RGBA',(W,h),(0,0,0,0)); ImageDraw.Draw(pp).polygon(pts,fill=(255,245,220,255)); a=np.array(pp).astype(np.float32); n=cv2.GaussianBlur(r.standard_normal((h,W)).astype(np.float32),(0,0),1.1)*16; a[...,:3]=np.clip(a[...,:3]+n[...,None],0,255); im.alpha_composite(Image.fromarray(a.astype(np.uint8)))
        for i,(w,l) in enumerate(zip(ws,ls)):
            text(im,(x,b),w,(205,38,38,255) if i==wi else ((38,42,85,255) if i<wi else (172,163,150,255)),F); x+=l+SP
        im=im.rotate((-1.1,.9,-.5)[gi%3],resample=Image.BICUBIC,center=(W/2,b-20))
    else:
        g=Image.new('RGBA',(W,h),(0,0,0,0)); X0,X1=x-46,x+tot+46; yt,yb=b-88,b+42; dr=ImageDraw.Draw(im); dr.rounded_rectangle((X0,yt,X1,yb),14,fill=(4,10,26,168))
        for (a,c,sx,sy) in ((X0,yt,1,1),(X1,yt,-1,1),(X0,yb,1,-1),(X1,yb,-1,-1)): dr.line([(a+34*sx,c),(a,c),(a,c+34*sy)],fill=(96,225,255,255),width=5)
        for i,(w,l) in enumerate(zip(ws,ls)):
            c=(120,240,255,255) if i==wi else (240,248,255,255 if i<wi else 120)
            if i==wi: text(g,(x,b),w,(40,190,255,255),F,stroke_width=5,stroke_fill=(40,190,255,255))
            text(im,(x,b),w,c,F); x+=l+SP
        gl=np.array(g.filter(ImageFilter.GaussianBlur(12))).astype(np.float32); gl[...,3]*=.6; base=Image.fromarray(gl.astype(np.uint8)); base2=im.copy(); 
        o=Image.new('RGBA',(W,h),(0,0,0,0)); dd=Image.new('RGBA',(W,h),(0,0,0,0)); ImageDraw.Draw(dd).rounded_rectangle((X0,yt,X1,yb),14,fill=(4,10,26,168)); o.alpha_composite(dd); o.alpha_composite(base); ImageDraw.Draw(base2)
        a=np.array(im); 
        x=(W-tot)/2; t2=Image.new('RGBA',(W,h),(0,0,0,0)); dr=ImageDraw.Draw(t2)
        for (p,c,sx,sy) in ((X0,yt,1,1),(X1,yt,-1,1),(X0,yb,1,-1),(X1,yb,-1,-1)): dr.line([(p+34*sx,c),(p,c),(p,c+34*sy)],fill=(96,225,255,255),width=5)
        for i,(w,l) in enumerate(zip(ws,ls)): text(t2,(x,b),w,(120,240,255,255) if i==wi else (240,248,255,255 if i<wi else 120),F); x+=l+SP
        o.alpha_composite(t2); im=o
    a=np.array(im).astype(np.float32); a[...,:3]*=a[...,3:]/255; cache[gi,wi]=a; return a
def over(f,a,y0,k=1.,x0=0):
    y1=max(0,y0); ye=min(H,y0+a.shape[0]); p=a[y1-y0:ye-y0]*k; r=f[y1:ye,x0:x0+a.shape[1]]; r*=1-p[...,3:]/255; r+=p[...,:3][...,::-1]
wm=Image.open(FD+'brand/watermark.png').convert('RGBA'); bb=wm.getbbox(); wm=wm.crop(bb); s=92/wm.height; wm=wm.resize((int(wm.width*s),92),Image.LANCZOS)
WM=Image.new('RGBA',(260,190),(0,0,0,0)); sh=Image.new('RGBA',WM.size,(0,0,0,0)); 
for L,c in((sh,(0,0,0,150)),(WM,(255,255,255,255))):
    if L is WM: L.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5)))
    m=Image.new('RGBA',wm.size,c); q=wm.getchannel('A'); q=q.point(lambda v:min(255,int(v*255/max(1,q.getextrema()[1])))); m.putalpha(q if c[3]==255 else q.point(lambda v:v*c[3]//255)); L.alpha_composite(m,(130-wm.width//2,20)); f=ImageFont.truetype(PB,25); ImageDraw.Draw(L).text((130,140),'CHESSLAB',font=f,fill=c,anchor='mm')
WM=np.array(WM).astype(np.float32); WM[...,:3]*=WM[...,3:]/255
# A: altın mat yazısı
def gold():
    f=ImageFont.truetype(PK,190); im=Image.new('L',(W,330),0); ImageDraw.Draw(im).text((W/2,200),'ŞAH MAT',font=f,fill=255,anchor='mm'); m=np.array(im).astype(np.float32)/255; return m
GOLD=gold() if D=='A' else None
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); VG=1-dict(A=.42,B=.26,C=.30)[D]*np.clip(((xx/W-.5)**2*1.5+(yy/H-.5)**2*1.25)*2,0,1)**1.35; VG=VG[...,None]
rg=np.random.default_rng(1); GR=[cv2.GaussianBlur(rg.standard_normal((H,W)).astype(np.float32),(0,0),.8)[...,None]*3.4 for _ in range(6)]
def frame(n):
    t=n/OUT; i=min(int(round(T.DUR*SRC))-1,n*SRC//OUT); f=cv2.imread(f'{D}/f/{i:05d}.{EXT}')
    if f is None: raise SystemExit(f'kare yok {i}')
    if f.shape[1]!=W:
        f=cv2.resize(f,(W,H),interpolation=cv2.INTER_LANCZOS4); f=cv2.addWeighted(f,1.32,cv2.GaussianBlur(f,(0,0),1.7),-.32,0)
    f=f.astype(np.float32)
    if D!='B':
        s=cv2.resize(f,(W//4,H//4),interpolation=cv2.INTER_AREA); mx=s.max(2,keepdims=True); hot=(s[...,2:3]-s[...,:1])/255
        b=s*np.clip((mx-150)/105,0,1)*np.clip(.25+hot*1.5,0,1) if D=='A' else s*np.clip((mx-70)/150,0,1)
        bl=sum(k*cv2.GaussianBlur(b,(0,0),q) for q,k in(((3,.26),(10,.26),(32,.32)) if D=='A' else ((2.5,.40),(8,.32),(28,.34))))
        if D=='A': bl*=np.array([.55,.82,1.12],np.float32)
        bl=cv2.resize(bl,(W,H),interpolation=cv2.INTER_LINEAR); f=255-(255-f)*(255-np.clip(bl,0,255))/255
    f*=VG
    if D=='A':                                                    # sıcak tonları doyur, gölgeyi telefona göre aç
        lm=f@np.array([.11,.59,.30],np.float32); wr=np.clip((f[...,2]-f[...,0]-25)/110,0,1); f=lm[...,None]*(1-.10*wr[...,None])+(f-lm[...,None])*(1+.75*wr[...,None])
        f=255*(np.clip(f,0,255)/255)**.84; f+=GR[n%6]; f=(f-3)*1.03
    if D=='B': f+=GR[i%6]*.6
    # altyazı
    tc=(i/SRC if D=='B' else t)
    for gi,g in enumerate(G):
        a=g[0][1]-.06; e=G[gi+1][0][1]-.06 if gi+1<len(G) and G[gi+1][0][1]-g[-1][2]<.35 else g[-1][2]+.28
        if a<=tc<e:
            wi=max([k for k,w in enumerate(g) if w[1]-.03<=tc] or [0]); k=min(1,(tc-a)/.09+.25,(e-tc)/.08+.2); dy=int(16*(1-min(1,(tc-a)/.12))**2)
            over(f,caption(gi,wi),Y-165+dy+(int(np.random.default_rng(i).integers(-2,3)) if D=='B' else 0),k); break
    if D=='A' and t>20.62:
        x=min(1,(t-20.62)/.16); sc=1+.55*(1-x)**3+.012*(t-20.7); M=cv2.getRotationMatrix2D((W/2,200),0,sc); m=cv2.warpAffine(GOLD,M,(W,330))
        y0=1290; r=f[y0:y0+330]; sh=cv2.GaussianBlur(m,(0,0),16)[...,None]; r*=1-.80*np.clip(sh*1.5,0,1)*x
        gy=np.linspace(0,1,330)[:,None]; band=np.exp(-((np.arange(W)[None]/W-((t-20.9)/1.1)-(gy-.5)*.25)/.07)**2); e=cv2.Laplacian(cv2.GaussianBlur(m,(0,0),2),cv2.CV_32F); lite=np.clip(.80+.38*np.cos((gy-.33)*7)+band*.7,0,1.6)
        col=np.stack([70*lite+90*band,168*lite+60*band,250*lite],2); mm=(m*x)[...,None]; r*=1-mm; r+=col*mm; r+=cv2.GaussianBlur(m,(0,0),26)[...,None]*np.array([8,50,120],np.float32)*x
        f+=np.array([90,150,235],np.float32)*max(0,1-(t-20.62)/.22)*.35
    if D=='A' and 16.21<t<16.45: f+=np.array([60,130,235],np.float32)*(1-(t-16.21)/.24)*.40
    over(f,WM,34,.62 if D!='B' else .85,18)
    if t>T.DUR-.4: f*=max(0,(T.DUR-t)/.4)**.7
    return np.clip(f,0,255).astype(np.uint8)
if '--still' in sys.argv:
    os.makedirs(f'{D}/s',exist_ok=True)
    for x in sys.argv[-1].split(','): cv2.imwrite(f'{D}/s/{float(x):05.2f}.png',frame(int(float(x)*OUT)))
else:
    a,b=map(int,sys.argv[2].split('/')); N=int(round(T.DUR*OUT)); r=range(N*a//b,N*(a+1)//b); o=f'{D}/part{a}.mp4'
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',str(OUT),'-i','-','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-threads','2',o],stdin=subprocess.PIPE)
    for n in r: p.stdin.write(frame(n).tobytes())
    p.stdin.close(); p.wait()
