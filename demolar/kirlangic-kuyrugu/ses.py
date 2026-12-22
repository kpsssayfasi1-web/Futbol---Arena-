# Ses: kayıtlı seslendirme + özgün müzik (MIDI, FluidR3 GM) + sentezlenmiş efektler. python ses.py <cikti.wav>
import json, os, subprocess, sys, struct, numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve, resample_poly
H=os.path.dirname(os.path.abspath(__file__)); OUT=sys.argv[1]; SR=48000
S=json.loads(subprocess.run(['node','-e',"import('"+H+"/story.mjs').then(s=>console.log(JSON.stringify({T:s.T,F:s.FLASH,M:s.MAIN,BF:s.bounces(s.FLASH),BM:s.bounces(s.MAIN),VO:s.VO,DUR:s.DUR})))"],capture_output=True,text=True,check=True).stdout); T=S['T']; F=S['F']; M=S['M']; VO=S['VO']; DUR=S['DUR']; N=int(DUR*SR); rs=np.random.default_rng(3)
def flt(x,f,k): return sosfilt(butter(2,f,k,fs=SR,output='sos'),x)
lp=lambda x,f:flt(x,f,'low'); hp=lambda x,f:flt(x,f,'high'); bp=lambda x,a,b:flt(x,[a,b],'band')
tt=lambda d:np.arange(int(d*SR))/SR; noise=lambda d:rs.standard_normal(int(d*SR)); bus=lambda:np.zeros((N,2))
def put(b,x,at,g=1,pan=0):
    i=int(at*SR)
    if i<0: x=x[-i:]; i=0
    m=min(len(x),N-i)
    if m>0: b[i:i+m,0]+=x[:m]*g*np.cos((pan+1)*np.pi/4)*1.414; b[i:i+m,1]+=x[:m]*g*np.sin((pan+1)*np.pi/4)*1.414
def hall(t60,pre=.018,br=5200):   # salon yankısı: seyrek erken yansımalar + üstel kuyruk
    n=int(t60*1.2*SR); t=np.arange(n)/SR; ir=np.zeros((n,2))
    for c in (0,1):
        x=rs.standard_normal(n); x=lp(x,br)*np.exp(-6.9*t/t60)*.5+lp(rs.standard_normal(n),1400)*np.exp(-6.9*t/(t60*1.25))*.7; x[:int(pre*SR)]=0
        for _ in range(9): x[int(rs.uniform(.008,.075)*SR)]+=rs.uniform(4,9)*rs.choice([-1,1])
        ir[:,c]=x/np.sqrt((x**2).sum())
    return ir
IR=hall(1.9); IR2=hall(.8,.006,6500)
def rev(b,w,ir=None): ir=IR if ir is None else ir; return b+np.stack([fftconvolve(b[:,c],ir[:,c])[:N] for c in (0,1)],1)*w
# ---------------- efektler
fx=bus(); dry=bus()
def modal(fs,ds,gs,d=.35,click=.5):   # tahta/taş vuruşu: sönümlü kipler
    t=tt(d); x=sum(g*np.sin(2*np.pi*f*t+rs.uniform(0,6))*np.exp(-t/k) for f,k,g in zip(fs,ds,gs)); c=bp(noise(d),1800,7000)*np.exp(-t/.0035)*click; return (x+c)*np.minimum(1,t*3000)
def knock(p=1.,w=1.): return modal([182*p,297*p,521*p,842*p,1390*p,2310*p],[.052,.040,.028,.017,.010,.006],[1.0*w,.8*w,.5,.34,.22,.14])
def thud(f=52,d=.9,k=6): t=tt(d); return np.tanh(1.8*np.sin(2*np.pi*(f*t+f*.9*(1-np.exp(-t*22))/22))*np.exp(-t*k))
def slide(d,a=420,b=2100): t=tt(d)/d; x=bp(noise(d),a,b)+.5*bp(noise(d),120,360); return x*np.sin(np.pi*t)**1.2*(1+.25*lp(rs.standard_normal(len(t)),25)*8)
def whoosh(d,f0,f1,pk=.6):
    n=int(d*SR); t=np.arange(n)/n; x=rs.standard_normal(n); o=np.zeros(n); B=1024; w=np.hanning(B)
    for i in range(0,n-B,B//2): u=(i+B/2)/n; f=f0*(f1/f0)**(np.sin(np.pi*min(1,u/pk)/2) if u<pk else np.cos(np.pi*(u-pk)/(1-pk)/2)); X=np.fft.rfft(x[i:i+B]*w); fr=np.fft.rfftfreq(B,1/SR); o[i:i+B]+=np.fft.irfft(X*np.exp(-(np.log((fr+1)/f)/.55)**2))
    e=np.where(t<pk,(t/pk)**2.2,((1-t)/(1-pk))**1.6); return o*e/(np.abs(o).max()+1e-9)
def boom(d=2.6,f=34): t=tt(d); return np.tanh(2.2*np.sin(2*np.pi*(f*t+62*(1-np.exp(-t*8))/8))*np.exp(-t*1.9))*.9+lp(noise(d),240)*np.exp(-t*4)*.9
def riser(d): t=tt(d); u=t/d; return (bp(noise(d),600,5200)*.32+sum(np.sin(2*np.pi*np.cumsum(f*2**(u*1.0))/SR) for f in (146.8,147.9,220.2))*.16)*u**2.6
def flap(): t=tt(.16); return bp(noise(.16),160,1500)*np.sin(np.pi*np.minimum(1,t/.15))**2
def shim(fs,d=2.2,k=2.4): t=tt(d); return sum(np.sin(2*np.pi*f*t*(1+.0008*np.sin(2*np.pi*3.7*t+i)))*np.exp(-t*(k+i*.35))/(1+i*.45) for i,f in enumerate(fs))*np.minimum(1,t*60)
def ping(f,at,g=.07,pan=0): put(fx,shim([f,f*1.5,f*2.0],1.3,4),at,g,pan)
def rattle(at,g,pan=0,p=1.5):   # inişten sonra çevredeki taşların sırayla tıkırdaması
    for k in range(7): put(dry,knock(p*rs.uniform(.9,1.35),.7),at+.05+.032*k+rs.uniform(0,.014),g*.16*np.exp(-k*.32),pan+rs.uniform(-.5,.5))
def land(at,g=1.,p=1.,pan=0,heavy=0):   # iniş: vuruş, gövde, taş tıkırtısı
    put(dry,knock(p,1.2),at-.012,.50*g,pan); put(fx,thud(48 if heavy else 66,.9 if heavy else .6,5 if heavy else 8),at-.008,.34*g+(.35 if heavy else 0),pan); rattle(at,g*(1.5 if heavy else 1),pan)
def fly(a,b,g=1.,pan=0,f1=1900): put(fx,slide(.16,500,2400),a,.05*g,pan); put(fx,whoosh(b-a,170,f1,.80),a,.30*g,pan)   # kalkış ve yay
def smash(E,g,B):   # kale fili devirir
    put(fx,slide(E['hit']-E['rk0'],300,2600),E['rk0'],.20*g); put(fx,whoosh(E['hit']-E['rk0']+.05,200,3200,.94),E['rk0']-.02,.45*g)
    put(dry,knock(.72,1.6),E['hit']-.01,.95*g); put(dry,knock(1.25,.8),E['hit']+.012,.55*g,.15); put(fx,boom(2.4,34),E['hit']-.005,.95*g); put(fx,thud(44,1.2,4),E['hit'],.5*g); rattle(E['hit'],1.6*g,.1); put(fx,whoosh(1.1,700,160,.2),E['hit']+.08,.30*g,.3); put(fx,shim([587.3,880,1174.7],2.0,2.4),E['check'],.09*g)
    for i,(b,q) in enumerate(B): put(dry,knock(1.35+.12*i,1.1),b,.5*q*g,.4)
def burn(at,g=1.):   # köze dönen kale
    t=tt(1.9); cr=np.zeros(len(t))
    for _ in range(260): i=int(min(1.85,rs.gamma(2,.28))*SR); n=int(.003*SR); cr[i:i+n]+=(rs.standard_normal(n)*np.hanning(n)*rs.uniform(.2,1))[:len(cr)-i]
    put(fx,hp(cr,2200)+bp(noise(1.9),2500,8000)*np.exp(-t*3)*.10,at,.42*g)
# 1) açılış: iki hamle arka arkaya
smash(F,.9,S['BF'][:1]); fly(F['k0'],F['k1'],.9,-.1,1300); land(F['k1'],1.1,.72,0,1); burn(F['k1']-.42,.8)
fly(F['q0'],F['q1'],1.2,.25,2600); put(fx,riser(.9),F['q1']-.92,.26); land(F['q1'],1.35,.92,.05,1); put(fx,boom(2.6,32),F['q1']-.005,1.0); ping(587.3,F['q1']+.02,.08)
# 2) kuş süzülür, desen çizilir
put(fx,whoosh(1.5,260,1900,.6),3.85,.34,-.5); put(fx,shim([1174.7,1760,2349.3,3520],2.4),5.42,.10); put(dry,knock(.62,1.4),5.02,.26,-.4); put(dry,knock(.62,1.4),5.22,.26,.4)
for t0,t1,p0,p1,g in ((3.85,4.75,-.8,-.1,.30),(T['lift']+.05,T['liftEnd']-.1,0,.1,.42)):
    h=t0
    while h<t1: u=(h-t0)/(t1-t0); put(fx,flap(),h,g*(1 if t0<10 else .6+.9*u),p0+(p1-p0)*u); h+=.46
# 3) yanlış sıra
ping(880,7.36,.06,.3); fly(T['q1a'],T['q1b'],1,.2,1700); land(T['q1b'],1.0,1.0,.05); put(fx,shim([466.2,587.3,622.3],1.6,3),T['q1b']+.02,.10)
put(fx,slide(T['r1b']-T['r1a'],380,1700),T['r1a'],.08,-.2); land(T['r1b'],1.05,.80,-.2)
for a,b,f in ((T['esc0'],T['esc1'],1318.5),(T['esc1'],T['esc2'],1568.0)): put(fx,whoosh(b-a,600,3200,.8),a,.13,-.35); ping(f,b-.02,.075,-.35)
# 4) feda
ping(880,15.47,.05); put(fx,riser(1.3),M['hit']-1.32,.42); smash(M,1.05,S['BM'][:1])
# 5) şah alıyor
fly(M['k0'],M['k1'],1.0,-.05,1300); land(M['k1'],1.35,.70,0,1); burn(M['k1']-.50); ping(880,21.74,.06,-.35); ping(1174.7,21.92,.06,.35)
# 6) mat
ping(784,23.24,.05,.3); fly(M['q0'],M['q1'],1.4,.25,3000); put(fx,riser(1.05),M['q1']-1.07,.34); land(M['q1'],1.5,.90,.05,1); put(fx,boom(3.4,31),M['q1']-.005,1.1); put(dry,knock(.8,1.4),M['q1']-.02,.45)
for a,b,p in ((T['try1'],T['bump1'],-.4),(T['try2'],T['bump2'],.4)): put(fx,whoosh(b-a,240,1500,.9),a,.20,p); put(dry,knock(.66,1.6),b-.01,.62,p); put(fx,thud(50,.7,6),b,.55,p); put(fx,shim([233.1,277.2,349.2],.9,5),b,.10,p)
put(fx,shim([587.3,880,1174.7,1760,2349.3],3.0,1.8),27.05,.12); put(fx,whoosh(1.55,140,2600,.88),T['lift']-.05,.60)
fx=rev(fx,.36); dry=rev(dry,.30,IR2); dry=rev(dry,.10); sfx=fx*.60+dry*.75
# geri sarma: az önceki seslerin kendisi ters ve hızlı
raw=sfx.copy()
for a,b,x0,x1,g in ((T['rwA0'],T['rwA1'],.0,3.75,.9),(T['rw0'],T['rw1'],7.6,12.0,1.4),(T['rwB0'],T['rwB1'],17.0,25.4,.7)):
    seg=raw[int(x0*SR):int(x1*SR)][::-1]; n=int((b-a)*SR); idx=np.linspace(0,len(seg)-2,n); q=np.stack([np.interp(idx,np.arange(len(seg)),seg[:,c]) for c in (0,1)],1); e=np.minimum(1,np.minimum(np.arange(n)/SR/.05,(n-np.arange(n))/SR/.05)); i=int(a*SR); sfx[i:i+n]+=q*e[:,None]*g
    w=whoosh(b-a+.1,2600,240,.5); put(sfx,w,a,.20); put(sfx,knock(.8,1),b-.02,.26); put(sfx,thud(52,.7,7),b,.30)
# ---------------- müzik: re minör, piyano + yaylılar; sonda re majöre açılır
class Midi:
    def __init__(s): s.e=[]
    def prog(s,c,p,v=100,pan=64): s.e+=[(0,0,bytes([0xC0|c,p])),(0,0,bytes([0xB0|c,7,v])),(0,0,bytes([0xB0|c,10,pan])),(0,0,bytes([0xB0|c,91,70]))]
    def n(s,c,t,p,d,v): s.e+=[(t,2,bytes([0x90|c,p,int(max(1,min(127,v)))])),(t+d,1,bytes([0x80|c,p,0]))]
    def cc(s,c,t,k,v): s.e.append((t,1,bytes([0xB0|c,k,int(max(0,min(127,v)))])))
    def save(s,f):
        ev=sorted(s.e,key=lambda x:(x[0],x[1])); o=b'\x00\xff\x51\x03'+(1000000).to_bytes(3,'big'); last=0
        for t,_,m in ev:
            k=int(round(max(0,t)*960)); d=k-last; last=k; v=[d&127]; d>>=7
            while d: v.append((d&127)|128); d>>=7
            o+=bytes(reversed(v))+m
        o+=b'\x00\xff\x2f\x00'; open(f,'wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,960)+b'MTrk'+struct.pack('>I',len(o))+o)
m=Midi(); PNO,STR,CEL,PIZ,HRP,CB,CHO,TMP=0,1,2,3,4,5,6,7
for c,p,v,pan in ((PNO,0,96,58),(STR,48,92,64),(CEL,42,96,76),(PIZ,45,92,50),(HRP,46,84,84),(CB,43,94,70),(CHO,52,60,64),(TMP,47,100,60)): m.prog(c,p,v,pan)
def chord(c,t,ps,d,v): 
    for i,p in enumerate(ps): m.n(c,t+i*.012,p,d,v)
def swell(c,a,b,x,y,n=16):
    for i in range(n+1): m.cc(c,a+(b-a)*i/n,11,x+(y-x)*i/n)
D2,F2,G2,A2,Bb1,C2,A1,D3=38,41,43,45,34,36,33,50
def ost(a,b,seqs,st=.21,v=52,acc=14,c=PIZ):
    t=a;i=0
    while t<b-.02:
        q=seqs[min(len(seqs)-1,int((t-a)/((b-a)/len(seqs))))]; m.n(c,t,q[i%len(q)],.2,v+(acc if i%4==0 else 0)+rs.integers(-3,4)); t+=st; i+=1
def pno(l,v): [m.n(PNO,t,p,1.3,v) for t,p in l]
# 1) açılış: ilk saniyeden koşan ostinato, iki vuruş, mat
ost(0,3.28,[[38,45,50,45],[41,48,53,48],[43,50,55,50],[45,52,57,61]],.146,62,20,CEL); ost(0,3.28,[[62,65,69,65],[65,69,72,69],[67,70,74,70],[69,73,76,79]],.146,48,16); swell(STR,0,3.3,72,122); chord(STR,0,[50,57,62],1.75,58); chord(STR,1.82,[53,60,65,69],.72,66); chord(STR,2.56,[45,57,61,64,69],.78,76)
for t,p,v in ((.60,38,112),(1.82,41,100),(2.56,45,74),(2.92,45,82),(3.10,45,90),(3.41,38,124)): m.n(TMP,t,p,1.6,v)
chord(PNO,.60,[26,38,50,57],1.1,88); chord(PNO,1.82,[29,41,53,57],.9,78); chord(PNO,3.41,[26,38,45,50,53,57,62],3.0,104); swell(STR,3.40,4.8,118,52); chord(STR,3.41,[38,50,57,62,65],1.35,78); chord(CHO,3.43,[50,57,62,65],1.5,72); m.n(CB,3.41,38,1.5,88)
# 2) desenin adı: arp yükselir, çello ezgisi
swell(STR,4.75,5.6,46,106); swell(STR,5.7,6.6,106,60); chord(STR,4.75,[46,53,58,62],.78,58); chord(STR,5.5,[50,57,62,66,69],1.1,68); m.n(CB,4.75,34,.75,62); m.n(CB,5.5,38,1.1,66)
for i,p in enumerate([57,62,66,69,74,78,81,86,90]): m.n(HRP,5.02+i*.075,p,1.5,58)
for t,p,d,v in ((4.18,69,.50,72),(4.70,74,.42,78),(5.13,77,.52,84),(5.68,78,.85,90)): m.n(CEL,t,p-12,d+.06,v); m.n(PNO,t,p+12,d,38)
# 3) yanlış yol: soğuk, eksik beşli
ost(7.15,13.8,[[50,56,62,56],[49,55,61,55],[46,52,61,52],[46,52,58,52]],.21,48); swell(STR,7.15,8.74,50,98); chord(STR,7.15,[50,56,62],1.55,50); chord(STR,8.74,[49,55,58,64],2.0,58); chord(PNO,8.74,[37,49,55],2.0,64); m.n(CB,8.74,37,2.0,64); swell(STR,10.8,13.7,90,46); chord(STR,10.85,[46,52,61],2.9,48); chord(PNO,11.70,[34,46,52],2,58); m.n(CB,11.70,34,2.0,60); pno(((13.04,88),(13.30,85),(13.58,91)),46)
# 4) feda: marş gibi yükselen ostinato, vuruştan önce boşluk
ost(14.60,17.24,[[38,45,50,45],[41,48,53,48],[43,50,55,50],[45,52,57,61]],.146,58,20,CEL); ost(14.60,17.24,[[62,65,69,65],[65,69,72,69],[67,70,74,70],[69,73,76,79]],.146,48,16); swell(STR,14.6,17.24,48,122); chord(STR,14.6,[50,57,62],1.35,56); chord(STR,15.95,[53,60,65,69],.65,66); chord(STR,16.6,[45,57,61,64,69],.66,78)
for i,t in enumerate((14.6,15.95,16.6,16.9,17.08)): m.n(TMP,t,[38,41,45,45,45][i],.6,66+8*i)
m.n(TMP,17.33,38,2.2,124); chord(PNO,17.33,[26,38,45,50,57,62],3.0,102); chord(CHO,17.36,[50,57,62,65],2.0,72); swell(STR,17.32,19.3,120,46); chord(STR,17.33,[38,50,57,62,65],2.1,78); m.n(CB,17.33,38,2.1,90)
# 5) şah alıyor
ost(18.65,23.1,[[50,57,62,57],[46,53,58,53],[43,50,55,50]],.21,48); swell(STR,18.9,21.0,46,96); chord(STR,18.9,[50,57,62],1.6,48); chord(STR,20.52,[46,53,58,65],1.2,60); chord(STR,21.74,[43,55,62,70],1.35,58); m.n(TMP,20.52,34,1.6,104); m.n(CB,20.52,34,1.2,74); m.n(CB,21.74,43,1.3,62); chord(PNO,20.52,[34,46,53],1.8,76); pno(((21.74,82),(21.95,86)),50)
# 6) sessizliğe yakın tırmanış, mat, kapanan iki kare
swell(STR,23.1,24.7,34,118); chord(STR,23.12,[69,81],1.56,46); chord(STR,23.95,[57,61,64],.73,64)
for i,t in enumerate(np.arange(23.30,24.68,.155)): m.n(PNO,t,[57,61,64,69][i%4]+12*(i//4),.4,44+4*i)
m.n(TMP,24.76,38,3,127); chord(PNO,24.76,[26,38,45,50,53,57,62],3.0,110); swell(STR,24.75,27.0,122,74); chord(STR,24.76,[38,50,57,62,65,69],1.25,86); chord(CHO,24.78,[50,57,62,65],1.9,82); m.n(CB,24.76,38,1.3,96)
for t,ch,b in ((26.02,[46,53,58,62],34),(26.66,[43,55,58,62],43)): chord(STR,t,ch,.60,72); m.n(CB,t,b,.6,78); m.n(TMP,t,b,.8,92); chord(PNO,t,[b,b+12],.8,66)
# 7) kapanış: re majör; son akor başa bağlanan nabza açılır
swell(STR,27.0,28.9,78,124); chord(STR,27.02,[43,55,59,62,67],.98,68); chord(STR,28.0,[45,57,61,64,69],.95,74); m.n(CB,27.02,43,1,72); m.n(CB,28.0,45,.95,76)
for t,p,d,v in ((27.02,74,.46,82),(27.50,79,.46,86),(28.0,78,.42,86),(28.45,81,.5,92)): m.n(CEL,t,p-12,d+.06,v); m.n(PNO,t,p+12,d,48)
for i in range(13): m.n(HRP,27.1+i*.075,[55,59,62,67,71,74,79,83,86,83,79,74,71][i],1.0,52)
m.n(TMP,28.95,38,1.6,112); chord(PNO,28.95,[26,38,50,57,62,66],1.5,92); swell(STR,28.95,30.45,116,58); chord(STR,28.95,[38,50,57,62,66,69,74],1.4,78); chord(CHO,28.95,[62,66,69],1.2,66); chord(HRP,29.0,[74,78,81,86],1.3,56)
ost(29.92,30.48,[[38,45,50,45]],.146,46,16,CEL)
mid=H+'/uretim/muzik.mid'; m.save(mid); raw=H+'/uretim/muzik.wav'
subprocess.run(['fluidsynth','-ni','-g','0.7','-r',str(SR),'-R','0','-C','0','-F',raw,'/usr/share/sounds/sf2/FluidR3_GM.sf2',mid],check=True,capture_output=True)
def readwav(f,ch=2): r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout; x=np.frombuffer(r,np.float32).astype(float); return x.reshape(-1,2) if ch==2 else x
mu=readwav(raw)[:N]; mu=np.pad(mu,((0,N-len(mu)),(0,0))); mu=np.stack([hp(lp(mu[:,c],8500),32) for c in (0,1)],1); mu=rev(mu,.55); mu/=np.sqrt((mu**2).mean())/.075
# salon havası: çok hafif şömine çıtırtısı
fire=np.zeros(N)
for _ in range(int(DUR*7)): i=int(rs.uniform(0,DUR-.02)*SR); n=int(rs.uniform(.001,.005)*SR); fire[i:i+n]+=rs.standard_normal(n)*np.hanning(n)*rs.pareto(2.5)*.3
amb=np.stack([bp(fire,900,6000)*.020+bp(rs.standard_normal(N),70,300)*.004]*2,1); 
# ---------------- seslendirme
vo=np.zeros(N); KE=json.load(open(f'{H}/kelimeler.json')); SP=[(a+KE[int(n)-1][0],a+min(KE[int(n)-1][1],d-.05)) for n,a,d in VO]
for n,a,d in VO:
    x=readwav(f'{H}/assets/vo/{n}.mp3',1).copy()[:int(d*SR)]; f=int(.012*SR); x[:f]*=np.linspace(0,1,f); x[-f*3:]*=np.linspace(1,0,f*3); k=int(a*SR); vo[k:k+len(x)]+=x[:N-k]
vo=hp(vo,78); vo=vo+bp(vo,2600,6500)*.16; act=np.abs(vo)>.01; vo/=np.sqrt((vo[act]**2).mean()); vo*=.135; env=np.sqrt(np.maximum(lp(vo**2,9),0)); vo=vo*np.minimum(1,(.16/np.maximum(env,1e-6))**.38)
on=np.zeros(N)
for a,b in SP: on[int(max(0,a-.12)*SR):int((b+.10)*SR)]=1
extra=np.zeros(N)   # müziğin yoğun olduğu cümlelerde ek çekilme (dB)
for i,d in ((0,4.0),(1,2.0),(4,3.0),(6,5.0)): a,b=SP[i]; extra[int(max(0,a-.12)*SR):int((b+.10)*SR)]=d
extra=sosfiltfilt(butter(1,3.2,'low',fs=SR,output='sos'),extra)
duck=np.clip(sosfiltfilt(butter(1,3.2,'low',fs=SR,output='sos'),on),0,1); mg=(10**(-(1.5+7.0*duck+extra)/20))[:,None]; sg=(10**(-(1.0+4.0*duck+extra*.6)/20))[:,None]
# vurgu anlarından hemen önce müzik çekilir
def dip(x,c,w,d): t=np.arange(N)/SR; return x*(1-d*np.exp(-((t-c)/w)**2))[:,None]
mu=dip(mu,F['q1']-.06,.04,.8); mu=dip(mu,M['hit']-.06,.05,.9); mu=dip(mu,M['q1']-.06,.05,.9)
mix=mu*mg+sfx*sg*.62+amb; mix[:,0]+=vo; mix[:,1]+=vo; f=int(.05*SR); mix[-f:]*=np.linspace(1,0,f)[:,None]
import pyloudnorm as pl
L=pl.Meter(SR); g=10**((-14.0-L.integrated_loudness(mix))/20); pre=H+'/uretim/_on.wav'
def write(p,x): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','alimiter=limit=0.70:attack=4:release=90:level=0','-ar',str(SR),'-c:a','pcm_s24le',p],input=x.astype(np.float32).tobytes(),check=True)
write(OUT,mix*g); y=readwav(OUT); write(OUT,mix*g*10**((-14.0-L.integrated_loudness(y))/20)); y=readwav(OUT)
pk=np.abs(resample_poly(y,4,1,axis=0)).max(); print('ses yüksekliği %.1f LUFS, gerçek tepe %.1f dBTP'%(L.integrated_loudness(y),20*np.log10(pk)))
bg=mix-np.stack([vo,vo],1)
q=lambda z,A,B:10*np.log10((bp(z,300,4000)[A:B]**2).mean())
for i,(a,b) in enumerate(SP): A,B=int(a*SR),int(b*SR); print(f'{i+1:02d} konuşma/arka plan (300-4000 Hz): {q(vo,A,B)-q(bg[:,0],A,B):.1f} dB')
h=SR//30; e=np.array([np.sqrt((vo[i:i+h]**2).mean()) for i in range(0,N-h,h)]); e=np.clip(e/np.percentile(e[e>.01],90),0,1); json.dump(dict(fps=30,v=[round(float(x),2) for x in e]),open(H+'/uretim/zarf.json','w'))
