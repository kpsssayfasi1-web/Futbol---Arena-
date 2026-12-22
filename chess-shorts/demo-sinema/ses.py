# Ses: kayıtlı seslendirmeden kesitler + tamamen sentezlenmiş efekt ve atmosfer. Çıktı: mix.wav
import numpy as np, subprocess, sys
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; DUR=20.8; N=int(SR*DUR); rs=np.random.default_rng(7)
VO=sys.argv[1]; OUT=sys.argv[2]
T=dict(kf=.35,kt=2.55,vis=4.75,j1=6.72,l1=7.4,r0=7.66,r1=8.3,j2=9.0,l2=9.7,f0=10.2,f1=11.76,boom=11.88,rw0=13.6,rw1=14.42,p0=16.9,p1=17.6,v0=18.2,v1=19.0,logo=19.6)
def bp(x,lo,hi,o=2):
    return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def tt(d): return np.arange(int(d*SR))/SR
def noise(d): return rs.standard_normal(int(d*SR))
def bus(): return np.zeros((N,2))
def put(b,x,t,g=1.,pan=0.):
    i=int(t*SR); x=x[max(0,-i):]; i=max(0,i); n=min(len(x),N-i)
    if n<=0: return
    a=(pan+1)*np.pi/4; b[i:i+n,0]+=x[:n]*g*np.cos(a)*1.414; b[i:i+n,1]+=x[:n]*g*np.sin(a)*1.414
def rev(b,sec=1.8,wet=.25,bright=6000):
    t=tt(sec); out=b.copy()
    for c in (0,1):
        ir=lp(rs.standard_normal(len(t)),bright)*np.exp(-t*5.5/sec); ir/=np.sqrt((ir**2).sum())
        out[:,c]+=wet*fftconvolve(b[:,c],ir)[:N]
    return out
def sweep(d,f0,f1): t=tt(d); f=f0*(f1/f0)**(t/d); return np.sin(2*np.pi*np.cumsum(f)/SR)
def whoosh(d,lo,hi,peak=.6):
    t=tt(d)/d; x=noise(d); env=np.where(t<peak,(t/peak)**2.2,((1-t)/(1-peak))**1.6)
    a=bp(x,lo,lo*2.5); b=bp(x,hi*.5,hi); return (a*(1-t)+b*t)*env
def thump(f=70,d=.5,k=9): t=tt(d); return np.sin(2*np.pi*(f*t+f*.9*(1-np.exp(-t*28))/28*3))*np.exp(-t*k)
def tap(p=1.):  # taşın cama değmesi
    t=tt(.35); return sum(a*np.sin(2*np.pi*f*p*t+q)*np.exp(-t*k) for f,a,k,q in [(1830,.5,38,0),(2960,.32,52,1),(4710,.2,70,2),(620,.55,30,.5)])+.35*hp(noise(.35),2500)*np.exp(-t*160)
def shatter(n=70,sp=.55,seed=1,base=1.):  # porselen kırılması
    r=np.random.default_rng(seed); x=np.zeros(int(1.6*SR)); t0=tt(1.6); x+=.9*hp(noise(1.6),1800)*np.exp(-t0*22)
    for _ in range(n):
        s=min(1.35,r.exponential(sp*.35)); f=base*r.uniform(1500,8800); d=r.uniform(.03,.22); t=tt(d); g=np.sin(2*np.pi*f*t+r.uniform(0,6))*np.exp(-t*r.uniform(18,70))+.4*np.sin(2*np.pi*f*1.53*t)*np.exp(-t*60)
        i=int(s*SR); m=min(len(g),len(x)-i); x[i:i+m]+=g[:m]*r.uniform(.1,.5)*np.exp(-s*1.6)
    return x*.5
def beep(f=1480,d=.09): t=tt(d); return np.sin(2*np.pi*f*t)*np.minimum(1,t*400)*np.exp(-t*30)+.3*np.sin(4*np.pi*f*t)*np.exp(-t*45)
fx=bus(); amb=bus()
# --- atmosfer: alçak ve gergin uğultu
t=np.arange(N)/SR
dr=np.zeros(N)
for f,a in [(36.7,.6),(55,.34),(73.4,.4),(110.2,.13),(146.6,.07)]: dr+=a*np.sin(2*np.pi*f*t+1.3*np.sin(2*np.pi*.07*t+f))*(.8+.2*np.sin(2*np.pi*(.11+f/900)*t))
air=bp(rs.standard_normal(N),180,900)*.05
def ramp(pts): return np.interp(t,[p[0] for p in pts],[p[1] for p in pts])
e=ramp([(0,.35),(.5,.8),(4.7,.8),(5,.5),(10.2,.7),(11.7,1.25),(11.8,0),(13.5,0),(14.5,.55),(17.8,.8),(18.3,.4),(20,.15),(20.8,0)])
amb[:,0]+=(dr+air)*e*.16; amb[:,1]+=(np.roll(dr,int(.011*SR))+np.roll(air,900))*e*.16
# kalp atışı: gerilim
for h in list(np.arange(.2,4.6,.92))+list(np.arange(14.7,18.0,.92)):
    put(amb,thump(52,.35,13),h,.34); put(amb,thump(46,.35,14),h+.21,.22)
# mayın bip sesi: görüntüdeki yanıp sönme ile aynı an
b=[(k/1.55)-.18 for k in range(0,5)]; b=[x for x in b if x<T['kt']-.05]
b+=[k/2.4 for k in range(7,46)]
for x in b:
    if x<-.01: continue
    if x>T['vis']-.1 and x<T['rw1']: continue
    if x>T['v1']-.2: continue
    near=1. if x<3.1 else .32
    put(fx,beep(),max(0,x),.17*near,.15)
# şah kayıyor ve basıyor
d=T['kt']-T['kf']; q=tt(d)/d; put(fx,bp(noise(d),500,2300)*np.sin(np.pi*q)**1.5,T['kf'],.10,-.2)
put(fx,tap(.8),T['kt']-.03,.55); put(fx,thump(58,.8,6),T['kt']-.02,.7); put(fx,beep(990,.3),T['kt']+.03,.3)
put(fx,whoosh(1.55,220,2600,.45),2.72,.34,.2); put(fx,thump(48,.7,7),4.3,.35)
# kaçan yol açılıyor
put(fx,whoosh(.8,900,7000,.9),T['vis']-.72,.3)
x=tt(2.6); sh=sum(np.sin(2*np.pi*f*x*(1+.0015*np.sin(2*np.pi*4*x)))*a for f,a in [(587.3,.5),(880,.4),(1174.7,.3),(1760,.16),(2349,.1)])*np.exp(-x*1.7)*np.minimum(1,x*30); put(fx,sh,T['vis'],.15); put(fx,thump(44,1.2,4),T['vis'],.7)
y=tt(6.4); pad=sum(np.sin(2*np.pi*f*y+i)*a for i,(f,a) in enumerate([(146.8,.4),(220,.34),(293.7,.2),(349.2,.18),(440,.1)]))*np.minimum(1,y/1.2)*np.minimum(1,(6.4-y)/.15); put(amb,pad,5.35,.055)
for k in range(8): put(fx,beep(2200+k*140,.05),5.55+k*.12,.05,-.5+k*.13)
# at 1, kale, at 2
put(fx,whoosh(.72,250,3200,.75),T['j1']-.03,.42,.2); put(fx,tap(.9),T['l1']-.02,.5); put(fx,thump(66,.6,8),T['l1']-.02,.85); put(fx,shatter(80,.6,3),T['l1']-.04,.75,.1)
put(fx,whoosh(.66,180,2400,.9),T['r0'],.42,-.2); put(fx,thump(55,.7,7),T['r1']-.05,.9); put(fx,shatter(70,.6,5,.8),T['r1']-.06,.6,-.15)
put(fx,whoosh(.72,250,3400,.75),T['j2']-.03,.42,0); put(fx,tap(.95),T['l2']-.02,.5); put(fx,thump(66,.6,8),T['l2']-.02,.9); put(fx,shatter(80,.6,8,1.05),T['l2']-.04,.75,-.1)
# fitil
d=T['f1']-T['f0']; x=tt(d); cr=np.zeros(len(x)); r=np.random.default_rng(5)
for _ in range(210): i=int(r.uniform(0,d)*SR); g=r.standard_normal(int(.004*SR))*np.hanning(int(.004*SR)); m=min(len(g),len(cr)-i); cr[i:i+m]+=g[:m]*r.uniform(.3,1)
put(fx,(hp(noise(d),3200)*.17+hp(cr,1500)*.8)*(.4+.8*x/d),T['f0'],.42)
put(fx,(sweep(d,90,420)*.4+sweep(d,91.5,428)*.4)*(x/d)**2.4,T['f0'],.34)
for k in range(9): put(fx,beep(1480+40*k),T['f1']-.02-1.45*(1-k/9)**1.6,.2)
# patlama
B=T['boom']; x=tt(1.9)
put(fx,np.tanh(3*noise(1.9)*np.exp(-x*9))*.75,B-.01,.75); bm=np.tanh(2.6*np.sin(2*np.pi*(34*x+58*(1-np.exp(-x*9))/9))*np.exp(-x*2.3)); put(fx,bm,B-.01,1.25)
put(fx,lp(noise(1.9),420)*np.exp(-x*2.6)*2.4,B,.8); put(fx,shatter(190,1.0,11),B+.02,1.0,-.2); put(fx,shatter(150,1.1,12,.75),B+.05,.8,.25)
# donan zaman: boğuk derinlik, ince çınlama, ağır kalp
x=tt(1.75); put(fx,(np.sin(2*np.pi*3150*x)*.05+np.sin(2*np.pi*4720*x)*.022)*np.minimum(1,x*4)*np.exp(-x*1.0),B+.18,.7)
put(fx,lp(noise(1.75),170)*3*np.sin(np.pi*x/1.75),B+.1,.6)
for h in (12.35,13.0): put(fx,thump(48,.5,8),h,.85); put(fx,thump(43,.5,9),h+.22,.55)
# hata işareti (??): iki kısa pes nota · alınan piyon: yükselen iki çan
def sting(): x=tt(.5); return sum(np.where(x>=o,np.tanh(2.2*np.sin(2*np.pi*f*(x-o)))*np.exp(-np.maximum(x-o,0)*13),0) for f,o in [(233.1,0),(174.6,.11)])
for h in (T['kt']+.05,T['p1']): put(fx,lp(sting(),1600),h,.26)
def bell(f): x=tt(.9); return sum(np.sin(2*np.pi*f*m*x)*np.exp(-x*k)*a for m,k,a in [(1,5,.5),(2.01,8,.25),(3.02,13,.14)])*np.minimum(1,x*300)
for h,n in ((T['l1']+.03,(880,)),(T['l2']+.03,(880,1174.7))):
    for i,f in enumerate(n): put(fx,bell(f),h+i*.09,.20,.1)
# kaçan yolda büyüyen nabız: fitile kadar sıklaşan alçak bas
notes=[73.4,73.4,110,73.4,87.3,73.4,110,130.8]; h=5.52; i=0
while h<T['f1']-.1:
    x=tt(.24); u=(h-5.52)/6.2; q=np.sin(2*np.pi*notes[i%8]*x)+.5*np.sin(4*np.pi*notes[i%8]*x)+.3*u*np.sin(6*np.pi*notes[i%8]*x)
    put(amb,np.tanh(1.6*q)*np.minimum(1,x*250)*np.exp(-x*(17-7*u)),h,.10+.13*u,.25*(-1)**i); h+=.23; i+=1
fx=rev(fx,2.0,.26); amb=rev(amb,2.4,.2)
# geri sarma: patlamadan önceki gerçek ses ters çevrilip hızlandırılır
seg=fx[int(6.6*SR):int(12.9*SR)][::-1]; d=T['rw1']-T['rw0']; idx=np.linspace(0,1,int(d*SR))**1.25*(len(seg)-2); r2=np.stack([np.interp(idx,np.arange(len(seg)),seg[:,c]) for c in (0,1)],1)
tail=ramp([(0,1),(T['rw0'],1),(T['rw0']+.06,.0),(T['rw1']-.02,0),(T['rw1'],1)]); fx*=tail[:,None]
i=int(T['rw0']*SR); ew=np.linspace(.35,1,len(r2))[:,None]; fx[i:i+len(r2)]+=np.stack([hp(r2[:,c],160) for c in (0,1)],1)*.62*ew
put(fx,tap(.7),T['rw1'],.5); put(fx,thump(52,.7,7),T['rw1'],.8)
# oyunda: piyon, şah çekiliyor, mayın sönüyor
d=.7; q=tt(d)/d; put(fx,bp(noise(d),600,2600)*np.sin(np.pi*q)**1.5,T['p0'],.09,-.3); put(fx,tap(1.15),T['p1']-.05,.5,-.2); put(fx,thump(70,.4,11),T['p1']-.04,.4)
put(fx,whoosh(1.45,200,2200,.45),17.85,.30); d=.8; q=tt(d)/d; put(fx,bp(noise(d),500,2300)*np.sin(np.pi*q)**1.5,T['v0'],.1); put(fx,tap(.8),T['v1']-.04,.55); put(fx,thump(60,.6,8),T['v1']-.03,.6)
x=tt(.5); put(fx,np.sin(2*np.pi*np.cumsum(1480*np.exp(-x*3.2))/SR)*np.exp(-x*6),T['v1']-.2,.16)
# kapanış: sıcak akor
x=tt(2.0); ch=sum(np.sin(2*np.pi*f*x+i*.7)*a for i,(f,a) in enumerate([(73.4,.6),(146.8,.4),(220,.36),(293.7,.3),(370,.3),(440,.2),(587.3,.12)]))*np.minimum(1,x*5)*np.exp(-x*1.0); put(fx,ch,19.05,.26)
put(fx,thump(50,1.1,4),T['logo'],.8); x=tt(1.2); put(fx,sum(np.sin(2*np.pi*f*x)*np.exp(-x*k)*a for f,k,a in [(1174.7,3.5,.4),(1760,4.5,.25),(2349,6,.15)]),T['logo'],.13)
# --- seslendirme
def load(n):
    r=subprocess.run(['ffmpeg','-v','error','-i',f'{VO}/{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout; return np.frombuffer(r,np.float32).astype(float)
vo=np.zeros(N); 
for n,a,z,at in [('01',0,4.52,.15),('05',0,2.97,4.8),('06',1.78,4.44,8.42),('07',4.93,5.825,11.1),('08',0,3.6,14.45),('11',3.08,5.015,18.18)]:
    x=load(n)[int(a*SR):int(z*SR)].copy(); f=int(.018*SR); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f); i=int(at*SR); m=min(len(x),N-i); vo[i:i+m]+=x[:m]
vo=hp(vo,75); vo/=np.sqrt((vo[np.abs(vo)>.01]**2).mean()); vo*=.17
env=lp(np.abs(vo),7); duck=1/(1+np.clip(env/.09,0,1.4)*.95); k=ramp([(0,1),(11.8,1),(11.86,0),(14,0),(14.1,1),(20.8,1)]); duck=1-(1-duck)*k
mix=(fx*.40+amb*.7)*duck[:,None]; mix[:,0]+=vo; mix[:,1]+=vo

def db(a): return 20*np.log10(np.sqrt((a**2).mean())+1e-9)
bg=(fx*.40+amb*.7)*duck[:,None]
for a,z in [(.2,3.3),(3.6,4.6),(4.85,7.6),(8.5,11.0),(11.2,11.8),(11.9,12.4),(12.6,13.5),(13.65,14.4),(14.5,18),(18.25,20)]:
    A,Z=int(a*SR),int(z*SR); print(a,z,round(db(vo[A:Z])-db(bg[A:Z]),1),'konusma bandi:',round(db(bp(vo[A:Z],300,4000))-db(bp(bg[A:Z,0],300,4000)),1))
GAIN=float(sys.argv[3]) if len(sys.argv)>3 else 3
f=int(.25*SR); mix[-f:]*=np.linspace(1,0,f)[:,None]
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af',f'volume={GAIN}dB,alimiter=limit=0.78:attack=3:release=80:level=0','-ar',str(SR),OUT],input=mix.astype(np.float32).tobytes(),check=True)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-',OUT.replace('.wav','_vo.wav')],input=vo.astype(np.float32).tobytes(),check=True)
