# Demoların ortak ses araçları: süzgeç, yankı, vınlama, darbe, taş sesi, kırılma, bip. Hepsi sentez.
import os, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; DUR=float(os.environ.get('SURE','20.8')); N=int(SR*DUR); rs=np.random.default_rng(7)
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
