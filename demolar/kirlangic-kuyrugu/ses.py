# Ses: kayıtlı seslendirme + özgün müzik (MIDI, FluidR3 GM) + sentezlenmiş efektler. python ses.py <cikti.wav>
import json, os, subprocess, sys, struct, numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve, resample_poly
H=os.path.dirname(os.path.abspath(__file__)); OUT=sys.argv[1]; SR=48000
S=json.loads(subprocess.run(['node','-e',"import('"+H+"/story.mjs').then(s=>console.log(JSON.stringify({T:s.T,VO:s.VO,DUR:s.DUR})))"],capture_output=True,text=True,check=True).stdout); T=S['T']; VO=S['VO']; DUR=S['DUR']; N=int(DUR*SR); rs=np.random.default_rng(3)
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
# açılış
put(fx,boom(2.4,36),.02,.55); put(fx,whoosh(1.6,120,900,.5),.0,.12); put(fx,riser(1.35),2.13,.30); put(fx,boom(2.6,32),3.48,.95); put(fx,thud(47,1.2,4),3.50,.5)
# kuş: kanat ve süzülme
put(fx,whoosh(1.7,240,2100,.55),4.85,.42,.55); put(fx,whoosh(1.3,260,1700,.45),6.2,.24,-.7)
for t0,t1,p0,p1,g in ((4.7,5.45,.8,.3,.30),(6.55,7.4,-.2,-.9,.16),(12.4,13.15,-.8,-.1,.30),(T['lift']+.1,T['end'],0,.1,.40)):
    h=t0
    while h<t1: u=(h-t0)/(t1-t0); put(fx,flap(),h,g*(1 if t0<40 else .6+.9*u),p0+(p1-p0)*u); h+=2*np.pi/12.6
put(fx,shim([1174.7,1760,2349.3,3520],2.4),5.68,.085); put(fx,whoosh(1.7,90,600,.5),7.15,.34); put(fx,whoosh(1.6,110,800,.55),10.95,.36)
put(fx,whoosh(1.2,300,1800,.6),12.5,.26,-.3); put(fx,slide(.9,500,1800),12.45,.05); put(fx,shim([880,1318.5,1760,2637],2.6),14.45,.10)
# hedef karesi, ışık çizgileri
def ping(f,g=.07): return lambda at,pan=0: (put(fx,shim([f,f*1.5,f*2.0],1.3,4),at,g,pan))
ping(880)(17.47); ping(987.8)(18.62,-.2); ping(1174.7)(19.88,.3); put(fx,whoosh(.6,500,2600,.7),19.8,.10,.3)
def movefx(a,b,g=1,pan=0,p=1.,heavy=0):
    put(fx,slide(b-a),a,.075*g,pan); put(dry,knock(p,1.1),b-.035,.42*g,pan); put(fx,thud(70 if not heavy else 48,.6,9 if not heavy else 5),b-.03,.30*g+(.5 if heavy else 0),pan)
movefx(T['q1a'],T['q1b'],1,.1,1.0); put(fx,shim([466.2,587.3,622.3],1.6,3),T['q1b']+.02,.10); movefx(T['r1a'],T['r1b'],1,-.2,.88); ping(1318.5,.06)(27.45,-.4); put(fx,whoosh(.7,500,3000,.75),27.4,.13,-.4)
# feda
put(fx,riser(1.25),T['hit']-1.27,.42); put(fx,slide(T['hit']-T['rk0'],300,2600),T['rk0'],.20); put(fx,whoosh(.62,200,3200,.94),T['rk0']-.02,.45)
put(dry,knock(.72,1.6),T['hit']-.01,.95); put(dry,knock(1.25,.8),T['hit']+.012,.55,.15); put(fx,boom(2.8,33),T['hit']-.005,1.0); put(fx,thud(44,1.4,3.5),T['hit'],.55)
put(fx,whoosh(1.3,700,160,.2),T['hit']+.10,.35,.3); put(fx,shim([587.3,880,1174.7],2.2,2),T['check'],.09)
def slowknock(at,g,p,pan): put(dry,knock(p,1.1),at,g,pan)
# fil çarpma anları: görüntüdeki fizikle aynı hesap
def bounces():
    x,z=.5,-2.5; y=0.; vx,vy,vz=4.7,3.9,-1.35; spin=0; w=5.2; dt=1/240; r=[]; tau=0
    def real(tau): a,s,h=.10,.40,1.35; return T['hit']+(tau if tau<a else a+(tau-a)/s if tau<a+h*s else a+h+(tau-a-h*s)/.95)
    while tau<2.4:
        vy-=9.4*dt; x+=vx*dt; y+=vy*dt; z+=vz*dt; spin+=w*dt; tau+=dt; fl=0 if abs(x)<4.6 and abs(z)<4.6 else (-.35 if np.hypot(x,z)<7.2 else -16); L=.16 if spin>1.2 else 0
        if y<fl+L and vy<0:
            if vy<-.7: r.append((real(tau),min(1,-vy/4)))
            y=fl+L; vy*=-.34; vx*=.8; vz*=.8; w=min(w,3.2)*.9
    return r
for i,(b,g) in enumerate(bounces()): 
    if b<35.6: slowknock(b,.55*g,1.35+.12*i,.35)
# şah alıyor, kale köze dönüyor
put(fx,whoosh(.9,220,1500,.55),T['k0'],.24); put(dry,knock(.70,1.5),T['k1']-.03,.62); put(fx,thud(50,.9,5),T['k1']-.02,.75)
t=tt(1.9); cr=np.zeros(len(t))
for _ in range(260): i=int(min(1.85,rs.gamma(2,.28))*SR); n=int(.003*SR); cr[i:i+n]+=(rs.standard_normal(n)*np.hanning(n)*rs.uniform(.2,1))[:len(cr)-i]
put(fx,hp(cr,2200)+bp(noise(1.9),2500,8000)*np.exp(-t*3)*.10,T['kc']-.35,.42); ping(880,.06)(38.68,-.35); ping(1174.7,.06)(38.90,.35)
# son hamle: sessizlik, sonra iniş
put(fx,riser(1.0),T['q1']-1.02,.30); movefx(T['q0'],T['q1'],1.25,.15,.92,1); put(fx,boom(3.4,31),T['q1']-.005,1.1); put(dry,knock(.8,1.4),T['q1']-.02,.5); ping(784,.07)(44.03,-.3); put(dry,knock(.62,1.4),44.61,.34,-.4); put(dry,knock(.62,1.4),44.95,.34,.4); put(fx,thud(46,.9,5),44.61,.45,-.2); put(fx,thud(46,.9,5),44.95,.5,.2)
put(fx,shim([587.3,880,1174.7,1760,2349.3],3.2,1.6),T['pay1']-.15,.12); put(fx,whoosh(1.75,140,2600,.9),T['lift'],.62); put(fx,boom(2.4,36),T['end']-.03,.60); put(fx,shim([1174.7,1480,1760,2349.3],2.0,2.2),T['end']+.12,.10)
fx=rev(fx,.36); dry=rev(dry,.30,IR2); dry=rev(dry,.10); sfx=fx*.60+dry*.75
# geri sarma: yanlış yolun kendi sesi ters ve hızlı
a,b=T['rw0'],T['rw1']; seg=sfx[int(22.4*SR):int(26.9*SR)][::-1]; n=int((b-a)*SR); idx=np.linspace(0,len(seg)-2,n); r=np.stack([np.interp(idx,np.arange(len(seg)),seg[:,c]) for c in (0,1)],1); e=np.minimum(1,np.minimum(np.arange(n)/SR/.05,(n-np.arange(n))/SR/.05)); i=int(a*SR); sfx[i:i+n]+=r*e[:,None]*1.5
w=whoosh(b-a+.1,2600,240,.5); put(sfx,w,a,.20); put(sfx,knock(.8,1),b-.02,.30); put(sfx,thud(52,.7,7),b,.35)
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
# açılış: gergin pedal, piyano damlaları, kalp gibi kontrbas
swell(STR,0,3.4,45,110); chord(STR,.0,[50,57,62],3.45,58); m.n(STR,1.6,65,1.85,54); m.n(CB,0,D2-12+12,3.4,70)
for t,p in ((.05,74),(.62,77),(1.02,81),(1.42,76),(1.92,74),(2.32,69),(2.76,70)): m.n(PNO,t,p,1.2,50)
m.n(TMP,3.50,38,2,108); chord(PNO,3.50,[26,38,45,50,53],3.2,84); swell(STR,3.5,4.6,100,60); chord(STR,3.5,[38,50,53,57],1.6,70)
# kırlangıç teması: 3/4 vals nabzı (salon), harp arpejleri, çello ezgisi
beat=.42; t=4.68; prog=[(38,[62,65,69]),(34,[62,65,70]),(41,[60,65,69]),(36,[60,64,67]),(38,[62,65,69])]; k=0
while t<11.3:
    b,ch=prog[k%5]; v=1 if t<10.6 else .7; m.n(PIZ,t,b,.5,78*v); m.n(CB,t,b-0,.9,50*v)
    for j in (1,2): chord(PIZ,t+j*beat,ch,.3,48*v)
    for j in range(6): m.n(HRP,t+j*beat/2,[ch[0],ch[1],ch[2],ch[0]+12,ch[2],ch[1]][j]+12,.6,44*v)
    t+=beat*3; k+=1
for t,p,d,v in ((4.72,69,.80,74),(5.55,74,.62,80),(6.20,77,1.05,84),(7.28,76,.40,72),(7.70,74,.80,76),(8.55,72,.40,68),(8.95,69,.82,72),(9.80,70,.42,68),(10.22,69,1.1,66)): m.n(CEL,t,p-12,d+.08,v); m.n(PNO,t+.01,p+12,d,36)
swell(STR,4.7,6.4,50,96); chord(STR,4.7,[50,57,62,65],2.5,50); chord(STR,7.2,[53,60,65,69],2.5,46); chord(STR,9.75,[48,55,60,64],1.7,44)
# desenin şekli: askıda
swell(STR,11.5,14.4,40,104); swell(STR,14.5,16.2,104,50); chord(STR,11.5,[46,53,58,62],2.0,56); chord(STR,13.4,[50,57,62,65,69],2.6,62); m.n(CB,11.5,34,1.9,58); m.n(CB,13.4,38,2.5,58)
for i,p in enumerate([62,65,69,74,77,81,86,89]): m.n(HRP,13.45+i*.085,p,1.6,56)
for t,p in ((11.6,74),(12.4,77),(13.4,81),(14.46,86)): m.n(PNO,t,p,1.6,46)
# çözümleme: tıkır tıkır pizzikato
def ost(a,b,seqs,st=.21,v=52,acc=14,c=PIZ):
    t=a;i=0
    while t<b-.02:
        s=seqs[min(len(seqs)-1,int((t-a)/((b-a)/len(seqs))))]; m.n(c,t,s[i%len(s)],.2,v+(acc if i%4==0 else 0)+rs.integers(-3,4)); t+=st; i+=1
ost(16.1,21.4,[[50,57,62,57],[46,53,58,53],[48,55,60,55]]); swell(STR,16.1,21.3,46,84); chord(STR,16.1,[50,57,65],2.6,42); chord(STR,18.75,[46,53,62],1.7,44); chord(STR,20.4,[45,52,61],1.2,48)
for t,p in ((17.47,81),(18.6,82),(19.9,85)): m.n(PNO,t,p,1.4,48)
# yanlış yol: soğuk, eksik beşli
ost(21.7,26.4,[[50,56,62,56],[49,55,61,55]],.21,46); swell(STR,21.7,23.4,50,96); chord(STR,21.7,[50,56,62],1.75,48); chord(STR,23.38,[49,55,58,64],2.4,56); chord(PNO,23.38,[37,49,55],2.0,60); swell(STR,25.7,28.7,96,40); chord(STR,25.8,[46,52,61],2.9,46); m.n(CB,23.38,37,2.3,62); m.n(CB,25.8,34,2.9,58); chord(PNO,26.64,[34,46,52],2,52)
for t,p in ((27.45,88),(27.9,85),(28.3,82)): m.n(PNO,t,p,1.2,42)
# feda: marş gibi yükselen telli ostinato, sonra boşluk
ost(30.0,32.92,[[38,45,50,45],[41,48,53,48],[43,50,55,50],[45,52,57,61]],.146,60,20,CEL); ost(30.0,32.92,[[62,65,69,65],[65,69,72,69],[67,70,74,70],[69,73,76,79]],.146,50,16); swell(STR,30,32.9,50,122); chord(STR,30.0,[50,57,62],1.5,56); chord(STR,31.5,[53,60,65,69],.75,66); chord(STR,32.25,[45,57,61,64,69],.68,78); 
for i,t in enumerate((30.0,31.5,32.25,32.6,32.78)): m.n(TMP,t,[38,41,45,45,45][i],.6,66+8*i)
m.n(TMP,32.95,38,2.5,122); chord(PNO,32.95,[26,38,45,50,57,62],3.4,100); chord(CHO,33.0,[50,57,62,65],2.5,70); swell(STR,32.94,35.4,120,44); chord(STR,32.95,[38,50,57,62,65],2.6,78); m.n(CB,32.95,26+12,2.6,90)
# şah alıyor
ost(35.5,39.9,[[50,57,62,57],[46,53,58,53],[43,50,55,50]],.21,46); swell(STR,35.5,38.2,46,92); chord(STR,35.5,[50,57,62],1.8,48); chord(STR,37.4,[46,53,58,65],1.35,58); chord(STR,38.72,[43,55,62,70],1.35,56); m.n(TMP,37.38,34,1.6,92); m.n(CB,37.4,34,1.3,70); m.n(CB,38.72,43-12+12,1.3,60); chord(PNO,37.38,[34,46,53],1.8,68)
for t,p in ((38.7,82),(38.95,86)): m.n(PNO,t,p,1.4,46)
# sessizliğe yakın tek nota, inişe tırmanış
swell(STR,40.2,42.5,30,116); chord(STR,40.25,[69,81],2.28,44); chord(STR,41.5,[57,61,64],1.02,62)
for i,t in enumerate(np.arange(41.0,42.45,.182)): m.n(PNO,t,[57,61,64,69][i%4]+12*(i//4),.4,44+4*i)
# mat: tam akor, koro, timpani
m.n(TMP,42.53,38,3,127); chord(PNO,42.53,[26,38,45,50,53,57,62],4.0,108); swell(STR,42.52,45.8,122,72); chord(STR,42.52,[38,50,57,62,65,69],2.3,86); chord(CHO,42.55,[50,57,62,65],2.4,80); m.n(CB,42.53,38,2.3,96); chord(STR,44.62,[34+12,53,58,62,65],1.6,68); m.n(CB,44.62,34,1.5,74); chord(PNO,44.62,[34,46],1.5,58); chord(PNO,44.95,[53,58],1.4,54)
# desen kapanışı: tema re majör
swell(STR,46.1,49.4,70,124); chord(STR,46.15,[43,55,59,62,67],1.35,64); chord(STR,47.45,[45,57,61,64,69],1.0,70); chord(STR,48.4,[45,57,64,67,73],1.05,78); m.n(CB,46.15,43,1.3,70); m.n(CB,47.45,45,2.0,74)
for t,p,d,v in ((46.15,74,.62,80),(46.8,79,.62,84),(47.45,78,.42,82),(47.88,76,.48,84),(48.4,81,1.0,92)): m.n(CEL,t,p-12,d+.06,v); m.n(PNO,t,p+12,d,48)
for i in range(15): m.n(HRP,46.2+i*.087,[55,59,62,67,71,74,79,83,86,83,79,74,71,67,62][i],1.0,50)
m.n(TMP,49.45,38,2,110); chord(PNO,49.45,[26,38,50,57,62,66],2,92); swell(STR,49.45,50.95,116,40); chord(STR,49.45,[38,50,57,62,66,69,74],1.4,78); chord(CHO,49.45,[62,66,69],1.3,64); chord(HRP,49.5,[74,78,81,86],1.4,56)
mid=H+'/uretim/muzik.mid'; m.save(mid); raw=H+'/uretim/muzik.wav'
subprocess.run(['fluidsynth','-ni','-g','0.7','-r',str(SR),'-R','0','-C','0','-F',raw,'/usr/share/sounds/sf2/FluidR3_GM.sf2',mid],check=True,capture_output=True)
def readwav(f,ch=2): r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout; x=np.frombuffer(r,np.float32).astype(float); return x.reshape(-1,2) if ch==2 else x
mu=readwav(raw)[:N]; mu=np.pad(mu,((0,N-len(mu)),(0,0))); mu=np.stack([hp(lp(mu[:,c],8500),32) for c in (0,1)],1); mu=rev(mu,.55); mu/=np.sqrt((mu**2).mean())/.075
# salon havası: çok hafif şömine çıtırtısı
fire=np.zeros(N)
for _ in range(int(DUR*7)): i=int(rs.uniform(0,DUR-.02)*SR); n=int(rs.uniform(.001,.005)*SR); fire[i:i+n]+=rs.standard_normal(n)*np.hanning(n)*rs.pareto(2.5)*.3
amb=np.stack([bp(fire,900,6000)*.020+bp(rs.standard_normal(N),70,300)*.004]*2,1); 
# ---------------- seslendirme
vo=np.zeros(N)
for i,a in enumerate(VO):
    x=readwav(f'{H}/assets/vo/{i+1:02d}.mp3',1).copy(); f=int(.012*SR); x[:f]*=np.linspace(0,1,f); x[-f*2:]*=np.linspace(1,0,f*2); k=int(a*SR); vo[k:k+len(x)]+=x[:N-k]
vo=hp(vo,78); vo=vo+bp(vo,2600,6500)*.16; act=np.abs(vo)>.01; vo/=np.sqrt((vo[act]**2).mean()); vo*=.135; env=np.sqrt(np.maximum(lp(vo**2,9),0)); vo=vo*np.minimum(1,(.16/np.maximum(env,1e-6))**.38)
on=np.zeros(N)
for i,a in enumerate(VO): x=json.load(open(f'{H}/kelimeler.json'))[i]; on[int((a+x[0]-.12)*SR):int((a+x[1]+.10)*SR)]=1
extra=np.zeros(N)   # müziğin yoğun olduğu cümlelerde ek çekilme (dB)
for i,d in ((1,4.5),(6,3.0),(8,6.0)): x=json.load(open(f'{H}/kelimeler.json'))[i]; extra[int((VO[i]+x[0]-.12)*SR):int((VO[i]+x[1]+.10)*SR)]=d
extra=sosfiltfilt(butter(1,3.2,'low',fs=SR,output='sos'),extra)
duck=np.clip(sosfiltfilt(butter(1,3.2,'low',fs=SR,output='sos'),on),0,1); mg=(10**(-(1.5+7.0*duck+extra)/20))[:,None]; sg=(10**(-(1.0+4.0*duck+extra*.6)/20))[:,None]
# vurgu anlarından hemen önce müzik çekilir
def dip(x,c,w,d): t=np.arange(N)/SR; return x*(1-d*np.exp(-((t-c)/w)**2))[:,None]
mu=dip(mu,T['hit']-.06,.05,.9); mu=dip(mu,T['q1']-.06,.05,.9)
mix=mu*mg+sfx*sg*.62+amb; mix[:,0]+=vo; mix[:,1]+=vo; f=int(.30*SR); mix[-f:]*=np.linspace(1,0,f)[:,None]**1.5
import pyloudnorm as pl
L=pl.Meter(SR); g=10**((-14.0-L.integrated_loudness(mix))/20); pre=H+'/uretim/_on.wav'
def write(p,x): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','alimiter=limit=0.80:attack=4:release=90:level=0','-ar',str(SR),'-c:a','pcm_s24le',p],input=x.astype(np.float32).tobytes(),check=True)
write(OUT,mix*g); y=readwav(OUT); write(OUT,mix*g*10**((-14.0-L.integrated_loudness(y))/20)); y=readwav(OUT)
pk=np.abs(resample_poly(y,4,1,axis=0)).max(); print('ses yüksekliği %.1f LUFS, gerçek tepe %.1f dBTP'%(L.integrated_loudness(y),20*np.log10(pk)))
bg=mix-np.stack([vo,vo],1)
for i,a in enumerate(VO): A,B=int((a+.1)*SR),int((a+3.4)*SR if i!=4 else (a+2.5)*SR); q=lambda z:10*np.log10((bp(z,300,4000)[A:B]**2).mean()); print(f'{i+1:02d} konuşma/arka plan (300-4000 Hz): {q(vo)-q(bg[:,0]):.1f} dB')
h=SR//30; e=np.array([np.sqrt((vo[i:i+h]**2).mean()) for i in range(0,N-h,h)]); e=np.clip(e/np.percentile(e[e>.01],90),0,1); json.dump(dict(fps=30,v=[round(float(x),2) for x in e]),open(H+'/uretim/zarf.json','w'))
