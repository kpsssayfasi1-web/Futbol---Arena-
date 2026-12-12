# Procedural sound effects (mono, 44.1k). Each saved to audio/sfx_<name>.wav
import numpy as np, wave
SR = 44100; rng = np.random.default_rng(11)
def lp(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1/SR); X *= 1/np.sqrt(1+(f/fc)**4); return np.fft.irfft(X, len(x))
def hp(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1/SR); X *= (f/fc)**2/np.sqrt(1+(f/fc)**4); return np.fft.irfft(X, len(x))
def bp(x, lo, hi): return hp(lp(x, hi), lo)
def env_ad(n, a, d):
    t = np.arange(n)/SR; return np.minimum(1, t/max(a,1e-4)) * np.exp(-np.maximum(0, t-a)/d)
def room(x, dec=0.6, wet=0.35, fc=2500):
    ln = int(dec*4*SR); ir = rng.standard_normal(ln)*np.exp(-np.arange(ln)/SR/dec); ir = lp(ir, fc); ir /= np.sqrt((ir**2).sum())
    M = len(x)+ln; y = np.fft.irfft(np.fft.rfft(x, M)*np.fft.rfft(ir, M), M)
    out = np.zeros(M); out[:len(x)] += x*(1-wet); out += y*wet; return out
def save(name, x):
    x = x/np.abs(x).max()*0.89
    with wave.open(f'audio/sfx_{name}.wav','wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype(np.int16).tobytes())

def thump(f0=70, dur=0.25, click=0.3):
    n = int(dur*SR); t = np.arange(n)/SR
    body = np.sin(2*np.pi*(f0*(1+0.6*np.exp(-t/0.03)))*t)*np.exp(-t/0.07)
    nz = lp(rng.standard_normal(n), 900)*np.exp(-t/0.02)*click
    return body+nz

# 1 pickaxe: 3 hits on stone (metal ring + crack)
def pick_hit():
    n = int(0.9*SR); t = np.arange(n)/SR
    ring = sum(a*np.sin(2*np.pi*f*t)*np.exp(-t/d) for f,a,d in [(1870,1,0.12),(3120,0.6,0.08),(4630,0.4,0.05),(2410,0.5,0.1)])
    crack = bp(rng.standard_normal(n), 800, 6000)*np.exp(-t/0.015)*2.5
    debris = bp(rng.standard_normal(n), 1500, 7000)*np.exp(-t/0.12)*0.25*(rng.random(n)>0.97)
    return ring*0.5+crack+debris*4+thump(120,0.9,0.5)*0.6
x = np.zeros(int(3.2*SR))
for k, s in enumerate([0.0, 1.05, 2.05]):
    h = pick_hit()*(1-0.12*k); i = int(s*SR); x[i:i+len(h)] += h[:len(x)-i]
save('kazma', room(x, 0.5, 0.3))

# 2 footsteps above (muffled), n steps, optional fade-out
def steps(n, gap, fade=False):
    x = np.zeros(int((n*gap+1.0)*SR))
    for k in range(n):
        g = 1.0 if not fade else max(0.05, 1-k/(n-1))**1.6
        s = thump(55+rng.uniform(-8,8), 0.35, 0.8)*g*(0.85+0.3*rng.random())
        i = max(0, int((k*gap+rng.uniform(-0.03,0.03))*SR)); x[i:i+len(s)] += s[:len(x)-i]
    return lp(room(x, 0.7, 0.4, 900), 700)
save('adimlar', steps(8, 0.55))
save('adimlar_uzaklasan', steps(9, 0.6, fade=True))

# 3 wall breaking: hammer hits + crumble
n = int(3.0*SR); t = np.arange(n)/SR
x = np.zeros(n)
for s in (0.0, 0.7):
    h = thump(90, 0.5, 1.2); i = int(s*SR); x[i:i+len(h)] += h
crum = bp(rng.standard_normal(n), 300, 5000)*np.clip((t-1.2)/0.1,0,1)*np.exp(-np.maximum(0,t-1.2)/0.6)
grains = bp(rng.standard_normal(n)*(rng.random(n)>0.985), 1000, 8000)*np.exp(-np.maximum(0,t-1.3)/0.8)*(t>1.2)*3
x += crum*0.9+grains
big = thump(50, 1.2, 2.0); i = int(1.2*SR); x[i:i+len(big)] += big[:n-i]*1.2
save('duvar', room(x, 0.8, 0.35))

# 4 volcanic rumble
n = int(5.0*SR); t = np.arange(n)/SR
r = lp(rng.standard_normal(n), 120)*np.minimum(1,t/1.2)*np.minimum(1,(5-t)/2)
r += 0.3*lp(rng.standard_normal(n), 400)*np.minimum(1,t/1.5)*np.minimum(1,(5-t)/2)
save('volkan', r)

# 5 distant gallop (riders coming)
n = int(4.5*SR); x = np.zeros(n); tt = 0.0
while tt < 4.0:
    for off in (0, 0.09, 0.19):
        s = thump(65, 0.2, 0.6)*(0.3+0.7*min(1, tt/3.5)); i = int((tt+off)*SR); x[i:i+len(s)] += s[:n-i]
    tt += 0.42
x = lp(room(x, 0.9, 0.5, 1200), 600)
dust = lp(rng.standard_normal(n), 300)*np.linspace(0.1,0.5,n)
x = x[:n]; save('akinci', x+dust*0.6)

# 6 rolling millstone door + final thud
n = int(4.0*SR); t = np.arange(n)/SR
roll = lp(rng.standard_normal(n), 200)*(1+0.5*np.sin(2*np.pi*3.1*t))*np.clip(t/0.3,0,1)*np.clip((3.0-t)/0.2,0,1)
grit = bp(rng.standard_normal(n), 400, 3000)*0.15*(1+np.sin(2*np.pi*7*t))*np.clip(t/0.3,0,1)*np.clip((3.0-t)/0.2,0,1)
x = roll+grit
th = thump(45, 1.0, 2.0); i = int(3.0*SR); x[i:i+len(th)] += th[:n-i]*2.2
save('tas_kapi', room(x, 1.0, 0.4, 1500))

# 7 wind through shaft
n = int(5.0*SR); t = np.arange(n)/SR
w = np.zeros(n)
for fc, a in ((350, 1.0), (700, 0.5), (1200, 0.25)):
    w += bp(rng.standard_normal(n), fc*0.8, fc*1.25)*a
w *= (0.5+0.5*np.sin(2*np.pi*t/2.3-1))*np.minimum(1,t/1.2)*np.minimum(1,(5-t)/1.5)
save('ruzgar', w)

# 8 low boom for the final line
n = int(4.0*SR); t = np.arange(n)/SR
b = np.sin(2*np.pi*(42+20*np.exp(-t/0.2))*t)*np.exp(-t/1.1) + lp(rng.standard_normal(n),200)*np.exp(-t/0.3)*0.4
save('boom', room(b, 1.5, 0.4, 800))

# 9 lamp flame flicker (soft)
n = int(3.0*SR); t = np.arange(n)/SR
f = bp(rng.standard_normal(n), 150, 1200)*(0.4+0.6*np.abs(lp(rng.standard_normal(n), 6)))*np.minimum(1,t/0.5)*np.minimum(1,(3-t)/1)
save('alev', f)
print('ok')
