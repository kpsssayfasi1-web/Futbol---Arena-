"""python ses.py <çıktı.wav>: üretilmiş sesler (koklama, pati, sallanma, irkilme, büyüme); müzik yok."""
import sys, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
import oyun as O
SR = 48000; N = int(SR*O.SURE); L = SR*3; rng = np.random.default_rng(3); mix = np.zeros(N+L); wet = np.zeros(N+L)
def f(x, lo=None, hi=None): return sosfilt(butter(2, [lo, hi] if lo and hi else (lo or hi), "band" if lo and hi else "high" if lo else "low", fs=SR, output="sos"), x)
def nm(x): return x/(np.abs(x).max()+1e-9)
def put(x, t, g, w=.25): i = int(t*SR); n = min(len(x), N+L-i); mix[i:i+n] += x[:n]*g; wet[i:i+n] += x[:n]*g*w
def T(d): return np.arange(int(SR*d))/SR
def ph(fr): return 2*np.pi*np.cumsum(fr)/SR
def sniff(d=.085): t = T(d); return nm(f(rng.normal(size=len(t)), 900, 4200)*np.sin(np.pi*t/d)**1.5)
def pat(fr, d): t = T(d*6); return nm(np.sin(ph(fr*(1+.6*np.exp(-t/.02))))*np.exp(-t/d)+.35*f(rng.normal(size=len(t)), 200, 2500)*np.exp(-t/.012))
def meow(p0, p1, p2, d, op):
    """Kaynak-süzgeç yavru sesi: testere dalgası + kayan formantlar."""
    t = T(d); u = t/d; fr = np.interp(u, [0, .35, 1], [p0, p1, p2])*(1+.012*np.sin(2*np.pi*7*t)); src = sum(np.sin(k*ph(fr))/k**1.15 for k in range(1, 14)); o = np.zeros_like(t); m = np.interp(u, [0, .4, 1], op)
    for c0, c1, bw, g in ((520, 1150, 220, 1), (1500, 2300, 420, .7), (3300, 3900, 700, .28)):
        blk = 1024; w = np.hanning(blk); y = np.zeros(len(t)+blk)
        for i in range(0, len(t), blk//2): s = np.pad(src[i:i+blk], (0, max(0, blk-len(src[i:i+blk]))))*w; F = np.fft.rfftfreq(blk, 1/SR); c = c0+(c1-c0)*m[min(i, len(m)-1)]; y[i:i+blk] += np.fft.irfft(np.fft.rfft(s)*np.exp(-((F-c)/bw)**2), blk)
        o += y[:len(t)]*g
    return nm((o+.03*f(rng.normal(size=len(t)), 2000, 7000))*np.minimum(1, t/.03)*np.minimum(1, (d-t)/(.35*d)))
for k in range(6): put(sniff(), 1.34+k*.088, .20 if k % 2 else .13)
put(pat(210, .035), O.BOOP, .55); t = T(.5); put(nm(np.sin(ph(300+60*np.sin(2*np.pi*7*t)))*np.exp(-t/.14)), O.BOOP+.02, .16)
for k in range(4): put(pat(150-10*k, .02), O.BOOP+.22+.45*k, .16*.62**k)
put(meow(620, 1050, 760, .26, [.2, 1, .3]), O.KORKU+.02, .50); t = T(.34); put(nm(np.sin(ph(240+900*(t/.34)**1.4))*np.sin(np.pi*t/.34)), O.KORKU+.08, .20); put(pat(120, .05), O.KORKU+.52, .60)
t = T(.42); w = nm(f(rng.normal(size=len(t)), 300, 3500)*(t/.42)**2.5); put(w, O.KAT-.40, .22); t = T(.9); put(nm(np.sin(ph(110+420*np.exp(-t/.05)))*np.exp(-t/.16)+.4*np.sin(ph(60+0*t))*np.exp(-t/.28)), O.KAT, .85, .35)
for k, h in enumerate((1, 1.26, 1.5, 2)): t = T(.8); put(np.sin(ph(880*h+0*t))*np.exp(-t/.17), O.KAT+.03+.055*k, .10, .6)
put(meow(520, 780, 560, .52, [.1, 1, .15]), O.KAT+.92, .42)
ir = rng.normal(size=int(SR*.9))*np.exp(-np.arange(int(SR*.9))/SR/.16); ir = f(ir, 200, 6000); ir /= np.sqrt((ir**2).sum()); mix += fftconvolve(wet, ir)[:N+L]*.8; mix += nm(f(rng.normal(size=N+L), 120, 900))*.012
o = np.tanh(mix[:N]*1.3); o *= .89/np.abs(o).max(); k = int(SR*.15); o[-k:] *= np.linspace(1, 0, k); wavfile.write(sys.argv[1], SR, (np.stack([o, o], 1)*32767).astype(np.int16)); print("tamam")
