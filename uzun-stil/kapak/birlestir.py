"""Kapağı birleştirir: birlestir.py a|b -> chess-shorts/output/beyaz-hile-kapak-<a|b>.jpg. Parçalar: uret.sh"""
import numpy as np, sys, os, io
from PIL import Image, ImageDraw, ImageFont, ImageFilter
B=os.path.dirname(os.path.abspath(__file__)); C=B+'/../cikti/kapak/'; K=B+'/../../chess-shorts/'; W,H=1920,1080; hal=sys.argv[1]
SC,KX,KY=1.055,92,92       # maskotun ölçeği ve kayması (referans pikseli)
def golge(im,dx,dy,bul,guc,renk=(0,0,0)):
    a=im.getchannel('A'); g=Image.new('RGBA',im.size,renk+(0,)); b=Image.new('L',im.size,0); b.paste(a,(int(dx),int(dy))); g.putalpha(b.filter(ImageFilter.GaussianBlur(bul)).point(lambda v:int(v*guc))); return g
def maskot():
    m=np.array(Image.open(B+'/parca/maskot-el.png').convert('RGBA')).astype(np.float32); h,w=m.shape[:2]; yy,xx=np.mgrid[:h,:w].astype(np.float32)
    m[...,3]*=np.clip((yy-(128-(xx-290)*0.27))/6+.5,0,1)                                       # şapkanın altında kalan saç
    for cy,ry,g in((282,40,9),(345,32,8)): m[...,3]*=np.where(abs(yy-cy)<=ry,np.clip(xx-g*(1-np.sqrt(np.clip(1-((yy-cy)/ry)**2,0,1)))-.5,0,1),1)       # soldaki düz saç kenarı bukle gibi yuvarlanır
    T=KX+20; o=np.zeros((h+KY+20,w+T,4),np.float32); o[KY:KY+h,T:]=m                              # solda boşluk
    for y in range(690,h):                                                                       # omuz sola uzatılır
        s=m[y]; n=170
        x=np.linspace(0,n,n+T); a=np.floor(x).astype(int); f=(x-a)[:,None]; o[KY+y,:n+T]=s[a]*(1-f)+s[np.minimum(a+1,w-1)]*f
    i=Image.fromarray(o.clip(0,255).astype(np.uint8)); return i,T
def derin(i): # kadifenin kırmızısı doyar ve derinleşir; kürke dokunmaz
    a=np.array(i).astype(np.float32); r,g,b=a[...,0]/255,a[...,1]/255,a[...,2]/255; k=np.clip((r-np.maximum(g,b)-.16)/.22,0,1)[...,None]; h=np.stack([np.clip(r,0,1)**1.28*1.02,g**1.75*.82,b**1.7*.86],-1); a[...,:3]=(np.minimum(a[...,:3]/255*np.array([1.17,1.15,1.10]),1)*(1-k)+h*k)*255; return Image.fromarray(a.clip(0,255).astype(np.uint8))
def yamala(i,x,y,dx,dy,r): # kürkün seyrek kaldığı nokta yanındaki kürkle örtülür; kadifeye dokunmaz
    a=np.array(i).astype(np.float32); yy,xx=np.mgrid[y-r:y+r,x-r:x+r]; h=a[y-r:y+r,x-r:x+r]; k=a[y-r+dy:y+r+dy,x-r+dx:x+r+dx]; kir=np.clip((h[...,0]-np.maximum(h[...,1],h[...,2])-28)/22,0,1)
    w=(np.clip((r-np.hypot(xx-x,yy-y))/(r*.45),0,1)*(1-kir))[...,None]; a[y-r:y+r,x-r:x+r]=h*(1-w)+k*w; return Image.fromarray(a.clip(0,255).astype(np.uint8))
def sahne_kur():
    b=Image.open(f'{C}{hal}.png').convert('RGBA').resize((W,H),Image.LANCZOS)
    if hal=='a': return b
    yy,xx=np.mgrid[:H,:W].astype(np.float32); cx,cy=1450,400; d=np.hypot(xx-cx,yy-cy); t=np.arctan2(yy-cy,xx-cx); r=np.random.default_rng(5); q=np.zeros_like(d)
    for _ in range(46): a=r.uniform(-np.pi,np.pi); g=r.uniform(.012,.06); q+=r.uniform(.25,1)*np.exp(-(np.angle(np.exp(1j*(t-a)))/g)**2)*np.exp(-d/r.uniform(330,900))
    q*=1-np.exp(-(d/260)**2); p=(np.exp(-(d/330)**2)*1.5+np.exp(-(d/620)**2)*.55+q*.62)[...,None]; z0=np.array([5,18,92])*(1-.5*np.clip(np.hypot((xx-W/2)/W,(yy-H/2)/H)*1.5,0,1))[...,None]; z=z0*np.exp(-p*1.3)+p*np.array([330,150,14])
    f=Image.fromarray(np.dstack([255*(1-np.exp(-z/205)),np.full((H,W),255)]).clip(0,255).astype(np.uint8)); f.alpha_composite(b); return f
def yerles(i,x,y,o=SC): # referans pikseli -> kapak
    return i.resize((round(i.width*o),round(i.height*o)),Image.LANCZOS),(round(x),round(y))
def yaz(c,metin,x,y,gen,renk,font):
    f=ImageFont.truetype(font,400); b=f.getbbox(metin); p=400*gen/(b[2]-b[0]); f=ImageFont.truetype(font,int(p)); b=f.getbbox(metin); k=Image.new('RGBA',c.size); ImageDraw.Draw(k).text((x-b[0],y-b[1]),metin,font=f,fill=renk); c.alpha_composite(golge(k,0,12,16,.55)); c.alpha_composite(golge(k,0,4,3,.35)); c.alpha_composite(k); return b[3]-b[1]
c=sahne_kur(); m,T=maskot(); taban=H-(m.height*SC)+2                                             # maskot alt kenara oturur
m2,(mx,my)=yerles(m,(-20)*SC,taban)
sap=derin(yamala(Image.open(C+'sapka.png').convert('RGBA'),792,772,120,-36,62)); so=SC*1000/sap.width
s2=sap.resize((round(sap.width*so),round(sap.height*so)),Image.LANCZOS); sx,sy=round((KX-150)*SC),round(taban+(KY-200)*SC)
kat=Image.new('RGBA',(W,H)); kat.alpha_composite(m2.crop((max(0,-mx),0,m2.width,m2.height)),(max(0,mx),max(0,my)))
# şapkanın saça ve alna düşen gölgesi yalnız maskotun üstünde
sk=Image.new('RGBA',(W,H)); sk.alpha_composite(s2.crop((max(0,-sx),max(0,-sy),s2.width,s2.height)),(max(0,sx),max(0,sy)))
g=golge(sk,4,26,15,.62,(40,12,8)); g.putalpha(Image.fromarray((np.array(g.getchannel('A'))/255.*np.array(kat.getchannel('A'))).astype(np.uint8)))
# piyon: parmakların arasında
pi=Image.open(C+'piyon.png').convert('RGBA'); pi=pi.crop(pi.getbbox()); ph=round(256*SC); q=Image.new('RGBA',(pi.width+40,pi.height+40)); q.paste(pi,(20,20)); pi=q.convert('RGBa').rotate(-9,Image.BICUBIC,expand=True); o=ph/(q.height-40); pi=pi.resize((round(pi.width*o),round(pi.height*o)),Image.LANCZOS).convert('RGBA'); pi=pi.crop(pi.getbbox()); pk=Image.new('RGBA',(W,H)); px,py=(KX+692)*SC,taban+(KY+723)*SC
pk.alpha_composite(pi,(round(px-pi.width/2),round(py-pi.height)))
fig=Image.new('RGBA',(W,H)); fig.alpha_composite(pk); fig.alpha_composite(kat); fig.alpha_composite(g); fig.alpha_composite(sk); fig.alpha_composite(pk)
c.alpha_composite(golge(fig,14,18,34,.55)); c.alpha_composite(fig)
if hal=='a':
    y=52; h=yaz(c,'SUÇ',1135,y,385,'#fbf3e4',B+'/anton.ttf'); yaz(c,'KİMDE?',1135,y+h-34,700,'#ffd02e',B+'/anton.ttf')
if hal=='b':
    Y=Image.open(C+'baslik.png').convert('RGBA'); Y=Y.crop(Y.getbbox()); Y=Y.resize((860,round(Y.height*860/Y.width)),Image.LANCZOS); k=Image.new('RGBA',(W,H)); k.alpha_composite(Y,(1020,22)); c.alpha_composite(golge(k,0,16,18,.6)); c.alpha_composite(k)
L=Image.open(K+'branding/kapak-logo.png').convert('RGBA'); L=L.resize((400,round(L.height*400/L.width)),Image.LANCZOS); c.alpha_composite(L,(W-400-50,H-L.height-44))
os.makedirs(K+'output',exist_ok=True); cikis=f'{K}output/beyaz-hile-kapak-{hal}.jpg'
for q in range(97,80,-1):       # YouTube sınırı 2 MB: sığan en yüksek kalite
    t=io.BytesIO(); c.convert('RGB').save(t,'JPEG',quality=q,subsampling=0,optimize=True)
    if t.tell()<1.95e6: break
open(cikis,'wb').write(t.getvalue()); print(cikis,q,t.tell())
