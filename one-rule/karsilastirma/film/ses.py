"""python ses.py <çıktı.wav>: tamamen üretilmiş ses. Her ×2'de tık (büyüdükçe kalın), nesneler inerken gümleme, uzayda uğultu; müzik ve anlatım yok."""
import sys, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
import zaman as Z
SR = 48000; N = int(SR*Z.DUR); L = SR*5; rng = np.random.default_rng(5); mix, wet = np.zeros((N+L, 2)), np.zeros((N+L, 2)); T = np.arange(L)/SR
def filt(x, lo=None, hi=None): s = butter(2, [lo, hi] if lo and hi else (lo or hi), "band" if lo and hi else "high" if lo else "low", fs=SR, output="sos"); return sosfilt(s, x, axis=0)
def put(b, x, t, g=1.0, pan=0.0):
    i = max(0, int(t*SR)); n = min(len(x), len(b)-i)
    if n > 0: b[i:i+n, 0] += x[:n]*g*(1-max(0, pan)); b[i:i+n, 1] += x[:n]*g*(1+min(0, pan))
def norm(x): return x/(np.abs(x).max()+1e-9)
def thump(u, seed):                                      # u: 0 küçük .. 1 dev
    r = np.random.default_rng(seed); f = 900*np.exp(-3.1*u); d = .03*np.exp(3.0*u); x = sum(a*np.sin(2*np.pi*f*q*T*(1+.25*np.exp(-T/d*3)/q)+r.uniform(0, 6))*np.exp(-T/(d/q**.6)) for q, a in ((1, 1), (1.7, .5), (2.6, .3)))
    c = filt(r.normal(size=L), max(120, f*1.6), min(18000, f*9+2500))*np.exp(-T/(.006+.05*u)); sub = np.sin(2*np.pi*(36+34*np.exp(-T*9))*T)*np.exp(-T/(.18+.5*u)); return norm(norm(x)+norm(c)*.6+sub*1.1*u)
def whoosh(d, lo, hi): m = int(SR*d); e = np.sin(np.pi*np.linspace(0, 1, m))**2; return norm(filt(rng.normal(size=m), lo, hi)*e)
for n in range(1, 97):                                   # her katlanma: tahta/taş tık
    if n <= 37:
        u = n/37; f = 1500*np.exp(-2.6*u); m = int(SR*.35); t = T[:m]; x = np.sin(2*np.pi*f*t*(1+.35*np.minimum(1, t/.09)))*np.exp(-t/(.035+.05*u))+.5*np.sin(2*np.pi*2.4*f*t)*np.exp(-t/.02); put(mix, norm(x), Z.T[n], .50-.10*u); put(wet, norm(x), Z.T[n], .08+.12*u)
    else:                                                # hızlı bölüm: yükselen seri
        k = (n-38)/38 if n <= 76 else (n-77)/19; f = 260*2**(1.8*k); m = int(SR*.14); t = T[:m]; x = np.sin(2*np.pi*f*t)*np.exp(-t/.035)+.3*np.sin(2*np.pi*2*f*t)*np.exp(-t/.02); put(mix, x, Z.T[n], .10+.09*k, .25*(-1)**n); put(wet, x, Z.T[n], .08)
size = {i[1]: i[0] for i in Z.ITEMS}
for n, name, _, _, _, _, kind in Z.ITEMS:
    if kind == "-": continue
    a = Z.ARR[name]
    if kind == "d":
        u = min(1, n/20); s = thump(u, n); put(mix, whoosh(.26, 300, 3200-1800*u), a-.22, .24+.04*u); put(mix, s, a, .66+.14*u); put(wet, s, a, .10+.35*u); put(mix, thump(u*.8, n+50), a+.17, .10+.14*u)
    else:
        w = whoosh(.85, 60, 420); put(mix, w, a-.42, .36, -.2); put(wet, w, a-.42, .3); s = np.sin(2*np.pi*(33+22*np.exp(-T*4))*T)*np.exp(-T/1.0)*np.minimum(1, T/.02); put(mix, s, a, .40)
drop = whoosh(Z.T[27]-Z.T[22]+.5, 70, 900); put(mix, drop, Z.T[22], .32); put(wet, drop, Z.T[22], .3)
rise = whoosh(2*(Z.T[76]-Z.T[38]), 200, 3000)[:int(SR*(Z.T[76]-Z.T[38]))]; put(mix, rise, Z.T[38], .22)
back = whoosh(1.1, 150, 5000)[::-1]; put(mix, back, Z.T_LOOP-.15, .38)
for q in (0, .11, .19): put(mix, thump(.02, 9), Z.T_LOOP+.62+q, .22*np.exp(-q*9))    # evren yeniden bilye: cam tıkırtısı
ir = rng.normal(size=(int(SR*2.4), 2))*np.exp(-np.arange(int(SR*2.4))/SR/.55)[:, None]; ir = filt(ir, 90, 5200); ir /= np.sqrt((ir**2).sum(0)); mix += np.stack([fftconvolve(wet[:, c], ir[:, c])[:N+L] for c in (0, 1)], 1)*.8
t = np.arange(N+L)/SR; q = np.arange(0, Z.DUR+5, .02); S = np.interp(t, q, [Z.space(min(v, Z.DUR)) for v in q])
air = filt(rng.normal(size=(N+L, 2)), 150, 900); mix += norm(air)*(.035*(1-S)+.01)[:, None]; hum = np.sin(2*np.pi*41*t)+.6*np.sin(2*np.pi*61.6*t+np.sin(t))+.35*np.sin(2*np.pi*82.3*t); mix += (hum*.05*S)[:, None]
o = mix[:N]; o = np.tanh(o/np.abs(o).max()*2.2); o *= .89/np.abs(o).max(); k = int(SR*.02); o[:k] *= np.linspace(0, 1, k)[:, None]; o[-k:] *= np.linspace(1, 0, k)[:, None]
wavfile.write(sys.argv[1], SR, (o*32767).astype(np.int16)); print("sn başına dB", [round(float(20*np.log10(np.sqrt((o[SR*a:SR*(a+1)]**2).mean())+1e-9)), 1) for a in range(int(Z.DUR))])
