# Stil demolarının ortak ses kiti: her stil kendi müziğini bu parçalarla sentezler; seslendirme aynı kayıttan gelir.
import numpy as np, subprocess
from scipy.signal import butter, sosfilt, fftconvolve, lfilter
SR=48000; DUR=23.2; N=int(SR*DUR); rs=np.random.default_rng(7)
# hikaye.mjs ile aynı anlar
T=dict(hd0=.95,hd1=1.65,hx0=2.45,hx1=3.1,hmat=3.47,hr0=4.4,hr1=5.25,b0=5.35,b1=6.2,sah=6.6,p1=7.35,d0=9.75,d1=10.5,p2=11.88,yan=13.2,p3=14.95,e0=15.5,e1=16.3,ac=17.06,sah2=18.4,kac=18.95,mat=19.94,son=20.95,logo=21.5)
from altyazi_uret import PAR
VO_YER=[(f'{n:02d}',a,z,at) for n,a,z,at in PAR]
def _f(x,w,k,o): return sosfilt(butter(o,w,k,fs=SR,output='sos'),x)
def bp(x,lo,hi,o=2): return _f(x,[lo,hi],'band',o)
def lp(x,f,o=2): return _f(x,f,'low',o)
def hp(x,f,o=2): return _f(x,f,'high',o)
def tt(d): return np.arange(int(d*SR))/SR
def noise(d): return rs.standard_normal(int(d*SR))
def bus(): return np.zeros((N,2))
def hz(m): return 440*2**((m-69)/12)
def put(b,x,t,g=1.,pan=0.):
    i=int(t*SR); x=x[max(0,-i):]; i=max(0,i); n=min(len(x),N-i)
    if n<=0: return
    a=(pan+1)*np.pi/4; b[i:i+n,0]+=x[:n]*g*np.cos(a)*1.414; b[i:i+n,1]+=x[:n]*g*np.sin(a)*1.414
def rev(b,sec=1.8,wet=.25,bright=6000,low=0):
    t=tt(sec); o=b.copy()
    for c in (0,1):
        ir=lp(rs.standard_normal(len(t)),bright)*np.exp(-t*5.5/sec); ir=hp(ir,low) if low else ir; ir/=np.sqrt((ir**2).sum()); o[:,c]+=wet*fftconvolve(b[:,c],ir)[:N]
    return o
def ramp(p): return np.interp(np.arange(N)/SR,[a[0] for a in p],[a[1] for a in p])
def whoosh(d,lo,hi,peak=.6):
    t=tt(d)/d; x=noise(d); env=np.where(t<peak,(t/peak)**2.2,((1-t)/(1-peak))**1.6); return (bp(x,lo,lo*2.5)*(1-t)+bp(x,hi*.5,hi)*t)*env
def thump(f=70,d=.5,k=9): t=tt(d); return np.sin(2*np.pi*(f*t+f*2.7*(1-np.exp(-t*28))/28))*np.exp(-t*k)
def wood(p=1.): t=tt(.3); return sum(a*np.sin(2*np.pi*f*p*t+q)*np.exp(-t*k) for f,a,k,q in [(720,.6,45,0),(1510,.35,60,1),(2650,.18,85,2)])+.3*lp(noise(.3),3000)*np.exp(-t*170)
def debris(n,sp,seed,lo,hi,kl=18,kh=70):  # kısa çınlayan parçacıklar
    r=np.random.default_rng(seed); x=np.zeros(int(1.6*SR))
    for _ in range(n):
        s=min(1.35,r.exponential(sp*.35)); t=tt(r.uniform(.03,.2)); g=np.sin(2*np.pi*r.uniform(lo,hi)*t+r.uniform(0,6))*np.exp(-t*r.uniform(kl,kh)); i=int(s*SR); m=min(len(g),len(x)-i); x[i:i+m]+=g[:m]*r.uniform(.1,.5)*np.exp(-s*1.6)
    return x*.5
def pluck(f,d=1.,br=.5,dec=.996,seed=1):  # Karplus–Strong tel
    L=max(2,int(SR/f-.5)); n=int(d*SR); e=np.zeros(n); r=np.random.default_rng(seed); q=r.uniform(-1,1,L); q=lfilter([br],[1,-(1-br)],q); e[:L]=q/np.abs(q).max()
    a=np.zeros(L+2); a[0]=1; a[L]=-dec*.5; a[L+1]=-dec*.5; y=lfilter([1.],a,e); y[-600:]*=np.linspace(1,0,600); return y
def crackle(d,n,seed=5,hpf=1500):
    x=np.zeros(int(d*SR)); r=np.random.default_rng(seed)
    for _ in range(n): i=int(r.uniform(0,d)*SR); g=r.standard_normal(int(.004*SR))*np.hanning(int(.004*SR)); m=min(len(g),len(x)-i); x[i:i+m]+=g[:m]*r.uniform(.3,1)
    return hp(x,hpf)
def boom(B,fx,g=1.):
    x=tt(1.9); put(fx,np.tanh(3*noise(1.9)*np.exp(-x*9))*.75,B-.01,.7*g); put(fx,np.tanh(2.6*np.sin(2*np.pi*(34*x+58*(1-np.exp(-x*9))/9))*np.exp(-x*2.3)),B-.01,1.2*g); put(fx,lp(noise(1.9),420)*np.exp(-x*2.6)*2.4,B,.75*g)
def geri(fx,a=.3,z=4.35,g=.62):  # geri sarma: önceki gerçek ses ters ve hızlı
    s=fx[int(a*SR):int(z*SR)][::-1]; d=T['hr1']-T['hr0']; ix=np.linspace(0,1,int(d*SR))**1.25*(len(s)-2); r2=np.stack([np.interp(ix,np.arange(len(s)),s[:,c]) for c in (0,1)],1)
    fx*=ramp([(0,1),(T['hr0'],1),(T['hr0']+.06,0),(T['hr1']-.02,0),(T['hr1'],1)])[:,None]; i=int(T['hr0']*SR); fx[i:i+len(r2)]+=np.stack([hp(r2[:,c],160) for c in (0,1)],1)*g*np.linspace(.35,1,len(r2))[:,None]
def ses(VO):
    vo=np.zeros(N)
    for n,a,z,at in VO_YER:
        r=subprocess.run(['ffmpeg','-v','error','-i',f'{VO}/{n}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout; x=np.frombuffer(r,np.float32).astype(float)[int(a*SR):int(z*SR)].copy(); f=int(.018*SR); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f); i=int(at*SR); m=min(len(x),N-i); vo[i:i+m]+=x[:m]
    vo=hp(vo,75); vo/=np.sqrt((vo[np.abs(vo)>.01]**2).mean()); return vo*.17
def db(a): return 20*np.log10(np.sqrt((a**2).mean())+1e-9)
def bitir(VO,OUT,fx,mus,gfx=.4,gm=.7,gain=2.6,duck=1.1):
    vo=ses(VO); env=lp(np.abs(vo),7); dk=1/(1+np.clip(env/.09,0,1.4)*duck); dk=dk[:,None]
    cep=np.stack([bp(mus[:,c],700,4200,1) for c in (0,1)],1)*(1-dk**1.3)*.75; mus=mus-cep  # konuşurken müzikte ses için yer aç
    bg=fx*gfx*dk+mus*gm*dk; mix=bg+vo[:,None]
    for a,z in [(.15,3.3),(3.4,4.4),(5.25,7.2),(7.5,11.7),(12,14.8),(15.1,19.5),(19.9,20.6)]:
        A,Z=int(a*SR),int(z*SR); print(a,z,'ses-fon konusma bandi dB',round(db(bp(vo[A:Z],300,4000))-db(bp(bg[A:Z].mean(1),300,4000)),1))
    print('zemin seviyeleri:',[round(db(bg[int(a*SR):int(z*SR)]),1) for a,z in [(0,3.4),(3.47,4.3),(5.3,7.3),(7.5,11.7),(12,14.9),(15,18.3),(18.4,19.9),(19.94,20.9),(21.4,23.1)]])
    f=int(.25*SR); mix[-f:]*=np.linspace(1,0,f)[:,None]
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af',f'volume={gain}dB,alimiter=limit=0.78:attack=3:release=80:level=0','-ar',str(SR),OUT],input=mix.astype(np.float32).tobytes(),check=True)
    e=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',OUT,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr; print([l.strip() for l in e.splitlines()[-12:] if 'I:' in l or 'Peak:' in l])
