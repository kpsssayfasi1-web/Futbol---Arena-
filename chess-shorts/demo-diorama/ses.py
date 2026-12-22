# Ses: aynı seslendirme kesitleri + sentez. Gündüz parmak ucunda bir marimba ezgisi, gün batımında sıcak yaylı ve nabız.
# Kullanım: python3 ses.py ../vo/carlsen-anand-gaf mix.wav [kazanç dB]
import os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'demo-sinema'))
from sesler import SR, N, rs, bp, lp, hp, tt, noise, bus, put, rev, sweep, whoosh, thump, tap, shatter, beep
VO, OUT = sys.argv[1], sys.argv[2]; GAIN = float(sys.argv[3]) if len(sys.argv) > 3 else 3
# story.mjs içindeki T ile aynı zamanlar
T = dict(kf=1.75, kt=2.55, c0=2.95, c1=3.5, o0=3.45, o1=4.25, vis=4.75, j1=6.72, l1=7.4, r0=7.66, r1=8.3, j2=9.0, l2=9.7, f0=10.05, f1=11.76, boom=11.88, rw0=13.6, rw1=14.42, p0=16.95, p1=17.6, v0=18.3, v1=18.95, fr0=18.55, fr1=19.2, logo=19.6)
fx, mus = bus(), bus(); t = np.arange(N) / SR
ramp = lambda pts: np.interp(t, [p[0] for p in pts], [p[1] for p in pts])
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)
def marimba(m, d=.7): x = tt(d); f = m2f(m); return (np.sin(2*np.pi*f*x)*np.exp(-x*7.5) + .30*np.sin(2*np.pi*f*3.93*x)*np.exp(-x*24) + .10*np.sin(2*np.pi*f*9.2*x)*np.exp(-x*60)) * np.minimum(1, x*900)
def pizz(m, d=.5): x = tt(d); f = m2f(m); return sum(np.sin(2*np.pi*f*k*x)*np.exp(-x*(7+4*k))/k**1.25 for k in range(1, 9)) * np.minimum(1, x*700)
def bell(f): x = tt(.9); return sum(np.sin(2*np.pi*f*m*x)*np.exp(-x*k)*a for m, k, a in [(1, 5, .5), (2.01, 8, .25), (3.02, 13, .14)]) * np.minimum(1, x*300)
def slide(d, lo=140, hi=900): # toprak sütunu kayıyor
    q = tt(d)/d; g = bp(noise(d), lo, hi)*(.65+.35*np.sin(2*np.pi*27*q*d)); return g*np.sin(np.pi*np.clip(q, 0, 1))**.7
def plop(p=1.): return tap(p)*.5 + thump(92*p, .35, 13)*.9 + lp(noise(.35), 900)*np.exp(-tt(.35)*26)*.7  # taş çimene konuyor
def boing(up=True): d = .32; x = tt(d); f = 300*np.exp((1.1 if up else -1.1)*x/d); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*x/d)**1.3
def sting(): x = tt(.5); return sum(np.where(x >= o, np.tanh(2.2*np.sin(2*np.pi*f*(x-o)))*np.exp(-np.maximum(x-o, 0)*13), 0) for f, o in [(233.1, 0), (174.6, .11)])
# --- gündüz: rüzgâr ve kuşlar
day = ramp([(0, .8), (4.6, .8), (5.2, .12), (11.8, .12), (11.86, 0), (14.3, 0), (14.6, .8), (19.8, .8), (20.8, 0)])
for c in (0, 1): mus[:, c] += lp(bp(rs.standard_normal(N), 220, 900), 800)*(.7+.3*np.sin(2*np.pi*.23*t+c*1.4))*day*.075
r = np.random.default_rng(21)
for h in (.55, 1.25, 3.2, 3.75, 14.95, 15.9, 16.6, 19.3, 20.0):
    for k in range(int(r.integers(2, 5))): x = tt(.09); f = r.uniform(2900, 4300); put(mus, np.sin(2*np.pi*np.cumsum(f*(1+.18*np.sin(np.pi*x/.09)))/SR)*np.sin(np.pi*x/.09)**2, h+k*.115, .028, r.uniform(-.8, .8))
# parmak ucunda ezgi: re minör; şah mayına basınca kesilir, son karede majöre döner
STEP = .2125; tune = [62, None, 65, None, 69, 68, 69, None, 62, None, 65, None, 70, 69, 65, None]; bass = [38, None, None, None, 45, None, None, None]
def play(a, b, g, tr=0):
    for i in range(int((b-a)/STEP)):
        n, w, h = tune[i % 16], bass[i % 8], a+i*STEP
        if n: put(mus, marimba(n+tr), h, g*(1 if i % 4 == 0 else .72), .22*(-1)**i)
        if w: put(mus, pizz(w+tr+12), h, g*1.15, -.15)
play(.1, 2.5, .15); play(3.0, 4.65, .11); play(14.62, 17.5, .13)
# mayın: görüntüdeki yanıp sönmeyle aynı an
for h in [k/1.55-.18 for k in range(1, 5)] + [k/2.2-.18 for k in range(7, 42)]:
    if (h < T['kt'] and h > T['kt']-.12) or T['vis']-.1 < h < T['rw1'] or h > T['v1']-.15: continue
    put(fx, beep(), h, .15 if h < 3.2 else .05, .15)
# şah zıplıyor, mayının üstüne konuyor
put(fx, boing(), T['kf']-.04, .20, -.2); put(fx, whoosh(.78, 260, 1700, .55), T['kf'], .16); put(fx, plop(.8), T['kt']-.02, .85); put(fx, thump(56, .8, 6), T['kt']-.02, .6); put(fx, beep(990, .3), T['kt']+.03, .3); put(fx, lp(sting(), 1600), T['kt']+.07, .26)
put(fx, slide(T['c1']-T['c0']), T['c0'], .55, -.1); put(fx, plop(.62), T['c1']-.04, .5)
put(fx, whoosh(1.5, 220, 2400, .45), 2.8, .26, .2)
for i in range(3): put(fx, slide(.5), T['o0']+i*.16, .34, .1*i); put(fx, plop(.7-.08*i), T['o0']+.5+i*.14, .34)
# kaçan yol: kareler dalga dalga kalkıyor, ışık gün batımına dönüyor
put(fx, whoosh(.8, 700, 5200, .9), T['vis']-.72, .24)
for i in range(16): put(fx, plop(.75+.045*i), T['vis']+i*.058, .24*(1-.025*i), -.7+.09*i)
for i, n in enumerate([62, 66, 69, 74, 78, 81, 86]): put(fx, bell(m2f(n)), T['vis']+.05+i*.085, .10, -.5+i*.16)
y = tt(6.5); pad = sum(np.sin(2*np.pi*f*y*(1+.0008*np.sin(2*np.pi*4.6*y+i))+i)*a for i, (f, a) in enumerate([(146.8, .4), (220, .34), (293.7, .22), (349.2, .2), (440, .13), (587.3, .06)]))*np.minimum(1, y/.9)*np.minimum(1, (6.5-y)/.12); put(mus, pad, 5.25, .095)
for k in range(10): put(fx, bell(m2f(74+[0, 3, 7, 10, 12, 15, 19, 22, 24, 27][k])), 5.5+k*.1, .045, -.5+k*.11)
h, i = 5.5, 0
while h < T['f1']-.08: # fitile doğru büyüyen nabız
    u = (h-5.5)/6.26; n = [50, 50, 57, 50, 53, 50, 57, 60][i % 8]; put(mus, pizz(n), h, .15+.17*u, .25*(-1)**i)
    if u > .35: put(mus, marimba(n+24), h+.1063, .05+.08*u, -.3*(-1)**i)
    h += STEP; i += 1
for j, l, p in ((T['j1'], T['l1'], 1.), (T['j2'], T['l2'], 1.08)): put(fx, boing(), j-.03, .20); put(fx, whoosh(.68, 280, 2600, .6), j, .30, .2); put(fx, plop(.95*p), l-.02, .9); put(fx, thump(64, .6, 8), l-.02, .7); put(fx, shatter(70, .55, 3, p), l-.04, .55, .1)
for h, ns in ((T['l1']+.03, (81,)), (T['l2']+.03, (81, 86))):
    for i, n in enumerate(ns): put(fx, bell(m2f(n)), h+i*.09, .22, .1)
put(fx, whoosh(.66, 180, 1900, .9), T['r0'], .36, -.2); put(fx, thump(55, .7, 7), T['r1']-.05, .85); put(fx, shatter(70, .6, 5, .8), T['r1']-.06, .5, -.15)
# fitil
d = T['f1']-T['f0']; x = tt(d); cr = np.zeros(len(x)); r = np.random.default_rng(5); w = int(.004*SR)
for _ in range(230): i = int(r.uniform(0, d)*SR); m = min(w, len(cr)-i); cr[i:i+m] += (r.standard_normal(w)*np.hanning(w))[:m]*r.uniform(.3, 1)
put(fx, (hp(noise(d), 3200)*.17+hp(cr, 1500)*.8)*(.4+.8*x/d), T['f0'], .42); put(fx, (sweep(d, 98, 440)*.4+sweep(d, 99.4, 447)*.4)*(x/d)**2.4, T['f0'], .28)
for k in range(9): put(fx, beep(1480+40*k), T['f1']-.02-1.45*(1-k/9)**1.6, .2)
# patlama: yumuşak ama iri; toprak yağmuru
B = T['boom']; x = tt(1.9); put(fx, np.tanh(3*lp(noise(1.9), 5200)*np.exp(-x*8))*.75, B-.01, .75); put(fx, np.tanh(2.6*np.sin(2*np.pi*(36*x+62*(1-np.exp(-x*9))/9))*np.exp(-x*2.3)), B-.01, 1.25); put(fx, lp(noise(1.9), 420)*np.exp(-x*2.4)*2.4, B, .85)
r = np.random.default_rng(9)
for _ in range(60): put(fx, lp(noise(.12), r.uniform(700, 2600))*np.exp(-tt(.12)*45), B+.1+r.exponential(.42), r.uniform(.15, .5), r.uniform(-.8, .8))
for i, n in enumerate((50, 57, 62, 66, 69)): x = tt(1.6); put(mus, np.sin(2*np.pi*m2f(n+12)*x+i)*np.minimum(1, x*6)*np.exp(-x*.9)*np.minimum(1, (1.6-x)*8), B+.14, .075, -.4+.2*i)
put(fx, bell(m2f(86)), B+.32, .16, .2); put(fx, bell(m2f(81)), B+.24, .14, -.2)
fx, mus = rev(fx, 1.5, .2), rev(mus, 1.8, .2)
# geri sarma: patlamadan önceki gerçek ses ters ve hızlı
seg = fx[int(6.6*SR):int(12.9*SR)][::-1]; d = T['rw1']-T['rw0']; idx = np.linspace(0, 1, int(d*SR))**1.25*(len(seg)-2); back = np.stack([hp(np.interp(idx, np.arange(len(seg)), seg[:, c]), 160) for c in (0, 1)], 1)
fx *= ramp([(0, 1), (T['rw0'], 1), (T['rw0']+.06, 0), (T['rw1']-.02, 0), (T['rw1'], 1)])[:, None]; mus *= ramp([(0, 1), (T['rw0']-.05, 1), (T['rw0']+.05, 0), (T['rw1'], 0), (T['rw1']+.1, 1)])[:, None]
i = int(T['rw0']*SR); fx[i:i+len(back)] += back*.6*np.linspace(.35, 1, len(back))[:, None]; put(fx, plop(.7), T['rw1'], .8)
# oyunda: piyon, sonra şahın yana adımı; sütun iner, mayın söner
put(fx, boing(), T['p0']-.03, .12, .3); put(fx, plop(1.15), T['p1']-.03, .7, .3); put(fx, lp(sting(), 1600), T['p1']+.02, .28)
put(fx, whoosh(1.3, 200, 2200, .45), 17.95, .26); put(fx, boing(), T['v0']-.03, .18); put(fx, plop(.8), T['v1']-.03, .85); put(fx, slide(T['fr1']-T['fr0']), T['fr0'], .42, -.1); put(fx, plop(.62), T['fr1']-.04, .4)
x = tt(.5); put(fx, np.sin(2*np.pi*np.cumsum(1480*np.exp(-x*3.2))/SR)*np.exp(-x*6), T['v1']-.1, .15)
for i, n in enumerate((62, 66, 69, 74, 78)): put(mus, marimba(n, 1.1), 19.1+i*.1063, .20, -.3+.15*i); put(mus, pizz(n-12, .9), 19.63, .10)
put(mus, pizz(38, 1.1), 19.63, .32); put(fx, bell(m2f(86)), T['logo'], .16); put(fx, bell(m2f(93)), T['logo']+.09, .10)
# --- seslendirme (demo-sinema ile aynı kesitler)
def load(n): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{VO}/{n}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
vo = np.zeros(N); f = int(.018*SR)
for n, a, z, at in [('01', 0, 4.52, .15), ('05', 0, 2.97, 4.8), ('06', 1.78, 4.44, 8.42), ('07', 4.93, 5.825, 11.1), ('08', 0, 3.6, 14.45), ('11', 3.08, 5.015, 18.18)]:
    x = load(n)[int(a*SR):int(z*SR)].copy(); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); i = int(at*SR); m = min(len(x), N-i); vo[i:i+m] += x[:m]
vo = hp(vo, 75); vo /= np.sqrt((vo[np.abs(vo) > .01]**2).mean()); vo *= .17
duck = 1/(1+np.clip(lp(np.abs(vo), 7)/.09, 0, 1.4)*.95); k = ramp([(0, 1), (11.8, 1), (11.86, 0), (14, 0), (14.1, 1), (20.8, 1)]); duck = 1-(1-duck)*k
bg = (fx*.40+mus*.62)*duck[:, None]; mix = bg+vo[:, None]
db = lambda a: 20*np.log10(np.sqrt((a**2).mean())+1e-9)
for a, z in [(.2, 3.3), (3.6, 4.6), (4.85, 7.6), (8.5, 11.0), (11.2, 11.8), (14.5, 18), (18.25, 20)]: A, Z = int(a*SR), int(z*SR); print(f'{a}-{z}: konusma, arka plandan {db(vo[A:Z])-db(bg[A:Z]):.1f} dB yuksek')
f = int(.25*SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', f'volume={GAIN}dB,alimiter=limit=0.78:attack=3:release=80:level=0', '-ar', str(SR), OUT], input=mix.astype(np.float32).tobytes(), check=True)
