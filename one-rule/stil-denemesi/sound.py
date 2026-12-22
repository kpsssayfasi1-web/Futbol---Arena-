"""python sound.py <çıktı.wav>: her çarpma taşın boyuna göre kalınlaşır; ateş, rüzgâr ve alçak uğultu eklenir."""
import sys, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
import story
SR = 48000; N = int(SR*story.DUR); L = SR*6; rng = np.random.default_rng(5); mix = np.zeros((N+L, 2)); wet = np.zeros((N+L, 2)); T = np.arange(L)/SR
def filt(x, lo=None, hi=None, o=2):
    if lo and hi: s = butter(o, [lo, hi], "band", fs=SR, output="sos")
    elif lo: s = butter(o, lo, "high", fs=SR, output="sos")
    else: s = butter(o, hi, "low", fs=SR, output="sos")
    return sosfilt(s, x, axis=0)
def put(buf, x, t, g=1.0, pan=0.0):
    i = int(t*SR); n = min(len(x), len(buf)-i)
    if n > 0: buf[i:i+n, 0] += x[:n]*g*(1-max(0, pan)); buf[i:i+n, 1] += x[:n]*g*(1+min(0, pan))
for n in range(1, 27):
    u = (n-1)/25; f = 2300*np.exp(-4.05*u); dec = .018*np.exp(4.3*u); x = np.zeros(L)
    for r, a in ((1, 1), (1.83, .55), (2.71, .32), (4.1, .18)): x += a*np.sin(2*np.pi*f*r*T*(1+.12*np.exp(-T/dec*3)/r)+rng.uniform(0, 6))*np.exp(-T/(dec/r**.6))
    click = filt(rng.normal(size=L), max(300, f*1.5), min(20000, f*9+3000))*np.exp(-T/(.004+.012*u)); x = x/np.abs(x).max()+click/np.abs(click).max()*(.75-.35*u)
    if n >= 14:                                         # sokaktan sonra beton, toz, gümbürtü
        w = (n-13)/13; deb = filt(rng.normal(size=L), 60, 900-420*w)*np.exp(-T/(.12+.75*w))*(1+.8*np.interp(T, np.arange(0, 6.1, .03), rng.random(204))); x += deb/np.abs(deb).max()*.75*w
        sub = np.sin(2*np.pi*(34+30*np.exp(-T*9))*T)*np.exp(-T/(.25+.9*w)); x += sub*1.0*w
    g = .20+.75*u**1.5; put(mix, x, story.TS[n], g, .12*(-1)**n); put(wet, x, story.TS[n], g*(.12+.5*u))
    wh = filt(rng.normal(size=L), 250, 2600-1500*u)*np.minimum(1, T/.05)*np.exp(-np.maximum(0, T-.05)/(.10+.4*u)); put(mix, wh/np.abs(wh).max(), story.TS[n]+.01, .10+.22*u)
ir = rng.normal(size=(int(SR*2.6), 2))*np.exp(-np.arange(int(SR*2.6))/SR/.62)[:, None]; ir = filt(ir, 90, 5200); ir /= np.sqrt((ir**2).sum(0)); rev = np.stack([fftconvolve(wet[:, c], ir[:, c])[:N+L] for c in (0, 1)], 1); mix += rev*.8
t = np.arange(N+L)/SR; pr = np.array([(story.progress(min(q, story.DUR))-1)/25 for q in np.arange(0, story.DUR+6, .02)]); pr = np.interp(t, np.arange(len(pr))*.02, pr)
wind = filt(rng.normal(size=(N+L, 2)), 120, 700); mix += wind/np.abs(wind).max()*(.03+.09*pr)[:, None]
fire = filt(rng.normal(size=(N+L, 2)), 180, 1500); mix += fire/np.abs(fire).max()*(.02+.14*pr*(t > story.T0))[:, None]
for _ in range(330):                                     # çıtırtı
    q = rng.uniform(story.T0, story.DUR); m = int(SR*.012); c = filt(rng.normal(size=m), 1800, 9000)*np.exp(-np.arange(m)/SR/.0022); put(mix, c, q, .035*rng.uniform(.3, 1.4), rng.uniform(-.7, .7))
rum = np.sin(2*np.pi*np.cumsum(30+16*pr)/SR)+.6*filt(rng.normal(size=N+L), None, 70)*6; mix += (rum*.13*np.clip((pr-.45)/.55, 0, 1)**2)[:, None]
ts = np.arange(int(SR*story.T0))/SR; fall = filt(rng.normal(size=len(ts)), 2500, 9000)*(ts/story.T0)**2; put(mix, fall, 0, .05)
o = mix[:N]; o = np.tanh(o/np.abs(o).max()*2.3); o *= .89/np.abs(o).max(); k = int(SR*.12); o[-k:] *= np.linspace(1, 0, k)[:, None]
wavfile.write(sys.argv[1], SR, (o*32767).astype(np.int16)); r = [round(float(20*np.log10(np.sqrt((o[int(SR*a):int(SR*(a+1))]**2).mean())+1e-9)), 1) for a in range(10)]; print("sn başına dB", r)
