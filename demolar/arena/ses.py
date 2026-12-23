"""Sinema sesi: tribün uğultusu, kalp atışı, ağır çarpma, taş kırıkları, altın. Müzik yok; seslendirme mevcut kayıt. Maskotun ağız hareketi de buradan üretilir."""
import json, subprocess, numpy as np, pyloudnorm as pyln
from pathlib import Path
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve
from scipy.io import wavfile
D = Path(__file__).parent; E = json.loads((D / 'uretim/olaylar.json').read_text()); SR = 48000; N = int(E['DUR'] * SR); rng = np.random.default_rng(5)
flt = lambda x, a, b, o=2: sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x, axis=0)
low = lambda x, f: sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x, axis=0)
def put(b, x, t, g=1., pan=0.):
    i = max(0, int(t * SR)); x = x[:max(0, N - i)]; b[i:i + len(x), 0] += x * g * np.sqrt(1 - pan); b[i:i + len(x), 1] += x * g * np.sqrt(1 + pan)
nz = lambda n: rng.standard_normal(n)
def boom(f=46., d=.55):
    t = np.arange(int(2.2 * SR)) / SR; x = np.sin(2 * np.pi * (f * t + 34 * .06 * (1 - np.exp(-t / .06)))) * np.exp(-t / d) + low(nz(len(t)), 220) * np.exp(-t / .20) * 2.2 + flt(nz(len(t)), 500, 3500) * np.exp(-t / .018) * .9; x[:30] *= np.linspace(0, 1, 30); return x / np.abs(x).max()
def crack():
    t = np.arange(int(.9 * SR)) / SR; x = flt(nz(len(t)), 900, 7000) * np.exp(-t / .05)
    for _ in range(26): k = int(rng.exponential(.10) * SR) + 200; m = min(2400, len(t) - k); x[k:k + m] += flt(nz(m), rng.uniform(600, 1500), rng.uniform(2600, 6500)) * np.exp(-np.arange(m) / SR / .011) * rng.uniform(.2, .9) if m > 100 else 0
    return x / np.abs(x).max()
def stone():
    t = np.arange(int(.22 * SR)) / SR; f = rng.uniform(320, 900); x = sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t / (.022 / r)) * a for r, a in ((1, 1), (1.83, .6), (2.9, .4))) + flt(nz(len(t)), 700, 4200) * np.exp(-t / .012); return x / np.abs(x).max()
def whoosh(d, a=160, b=1100): n = int(d * SR); return flt(nz(n), a, b) * np.sin(np.pi * np.linspace(0, 1, n) ** 1.7) ** 2
def heart():
    t = np.arange(int(.5 * SR)) / SR; h = lambda s, g: np.where(t > s, np.sin(2 * np.pi * (52 * (t - s) + 1.1 * (1 - np.exp(-(t - s) / .02)))) * np.exp(-(t - s) / .075), 0) * g; x = h(0, 1) + h(.19, .7); return x + low(nz(len(t)), 120) * np.exp(-t / .05) * .3
def coin(f, d):
    t = np.arange(int(d * 5 * SR)) / SR; x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (d * k)) for r, a, k in ((1, 1, 1), (1.5, .5, .8), (2.76, .35, .5), (5.4, .12, .3))); x[:40] *= np.linspace(0, 1, 40); return x
# tribün: binlerce kişinin sürekli uğultusu + coşunca yükselen insan sesine benzer taneler
fx, cn, vo, cr = (np.zeros((N, 2)) for _ in range(4)); T = np.arange(N) / SR; ch = np.interp(T, np.arange(len(E['cheer'])) / E['FPS'], E['cheer']); ch = sosfiltfilt(butter(1, 5, fs=SR, output='sos'), ch).clip(0, 1)
for c in (0, 1):
    n = nz(N); mur = flt(n, 180, 900) * (1 + .35 * low(nz(N), 3) / .01 * .02); roar = flt(n, 350, 2600) * .8 + flt(nz(N), 900, 3400) * .35; cr[:, c] = mur * (.10 + .10 * ch) + roar * .42 * ch ** 1.3
def voice(up):
    d = rng.uniform(.5, 1.5); n = int(d * SR); k = np.linspace(0, 1, n); f = rng.uniform(140, 420) * (1 + up * .25 * np.sin(np.pi * k) + .02 * np.sin(2 * np.pi * 6 * k * d + rng.uniform(0, 6))); p = np.cumsum(f) / SR; s = 2 * (p % 1) - 1; F = rng.uniform(560, 860); return (flt(s, F * .8, F * 1.25) + .6 * flt(s, F * 1.45, F * 1.9)) * np.sin(np.pi * k) ** .7
for _ in range(620):
    t = rng.uniform(0, E['DUR'] - .4); g = E['cheer'][min(len(E['cheer']) - 1, int((t + .25) * E['FPS']))]
    if rng.random() < .05 + .95 * g: put(cr, voice(1), t, .09 * (.25 + .75 * g), rng.uniform(-.8, .8))
ir = nz(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / SR / .42); ir = flt(ir, 200, 3200); ir /= np.sqrt((ir ** 2).sum()); verb = lambda b, g: b + g * np.stack([fftconvolve(b[:, 0], ir)[:N], fftconvolve(b[:, 1], np.roll(ir, 700))[:N]], 1); cr = verb(cr, .8)
for t, f, x in E['hits']: put(fx, boom(rng.uniform(42, 50)), t, .62 * f + .12); put(fx, low(nz(int(1.3 * SR)), 900) * np.exp(-np.arange(int(1.3 * SR)) / SR / .35), t + .02, .10 * f)
for t in E['breaks']: put(fx, crack(), t, .42)
for t, v, x in E['deb']: put(fx, stone(), t, .16 * v, float(np.clip(x / 5, -.6, .6)))
for a, b, s in E['moves']:
    if s == 'slide' : n = int((b - a) * SR); put(fx, flt(nz(n), 90, 520) * np.sin(np.pi * np.linspace(0, 1, n)) ** .8 * (1 + .5 * low(nz(n), 18) * 12), a, .34)
    elif s == 'rush': n = int((b - a) * SR); put(fx, flt(nz(n), 70, 700) * np.linspace(0, 1, n) ** 2, a, .9)
    else: put(fx, whoosh(b - a), a, .5)
beats = list(np.arange(7.04, 8.5, .44)) + [8.75, 9.12] + [12.55, 14.75, 15.12, 15.42] + list(np.arange(17.5, 20.3, .82))
for t in beats: put(fx, heart(), t, .55)
for t in E['nums']: put(fx, boom(62, .16)[:int(.5 * SR)], t, .30)
for t in E['mats']: put(fx, boom(36, .95), t, .55)
put(fx, whoosh(E['rew'][1] - E['rew'][0], 300, 3000), E['rew'][0], .55)
dr = sum(np.sin(2 * np.pi * f * T + 1.5 * np.sin(2 * np.pi * .13 * k * T)) / k for k, f in enumerate((41.2, 61.8, 82.6), 1)); ten = np.interp(T, [0, .2, 1.2, 1.3, 6.9, 9.5, 9.6, 12.45, 16.1, 16.3, 17.3, 20.2, 21, 29, 30], [.6, .7, 1, .1, .3, 1, .1, .3, 1, .1, .5, .7, .1, .1, 0]); fx += (dr * ten * .055)[:, None]
fx = verb(fx, .22); f0 = rng.uniform(2300, 4300, 400); last = {}
for t, v, both, i, x in E['coins']:
    if t - last.get(i, -1) < .06: continue
    last[i] = t; g = min(1.2, (v / 7) ** 1.3); put(cn, coin(f0[i], .04 + .06 * min(1, v / 9)), t, .013 * g, float(np.clip(x / 6, -.7, .7)))
for k, (f, t, dur) in E['VO'].items():
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(D / f'../gercek-cekim/assets/vo/{f}.mp3'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; x = np.frombuffer(r, np.float32).astype(float)[:int(dur * SR)].copy(); x[:240] *= np.linspace(0, 1, 240); x[-960:] *= np.linspace(1, 0, 960); put(vo, x, t)
met = pyln.Meter(SR); vo *= 10 ** ((-15.5 - met.integrated_loudness(vo)) / 20); env = sosfiltfilt(butter(2, 9, fs=SR, output='sos'), np.abs(vo).max(1)); fr = 60; e = env[::SR // fr]; e = np.clip(e / np.percentile(e, 97), 0, 1); (D / 'uretim/zarf.json').write_text(json.dumps({'fps': fr, 'v': [round(float(v), 2) for v in e]}))
sp = sosfiltfilt(butter(1, 2.5, fs=SR, output='sos'), np.clip(env / .08, 0, 1)).clip(0, 1); cg = .36 * (1 - .78 * sp); fg = .72 * (1 - .56 * sp); end = np.interp(T, [0, .03, E['DUR'] - .35, E['DUR']], [0, 1, 1, 0])
bed = (cr * cg[:, None] + fx * fg[:, None] + cn * .55 * (1 - .6 * sp)[:, None]) * end[:, None]; mix = vo + bed; mix *= 10 ** ((-14.5 - met.integrated_loudness(mix)) / 20); mix = np.where(np.abs(mix) > .6, np.sign(mix) * (.6 + .24 * np.tanh((np.abs(mix) - .6) / .24)), mix); wavfile.write(D / 'uretim/mix.wav', SR, (mix * 32767).astype(np.int16))
rms = lambda b, a, z: 20 * np.log10(np.sqrt((b[int(a * SR):int(z * SR)] ** 2).mean()) + 1e-9)
B1, B2 = flt(vo, 300, 4000), flt(bed, 300, 4000)
print('LUFS', round(met.integrated_loudness(mix), 1), 'tepe', round(float(np.abs(mix).max()), 2)); [print(k, 'ses-altlık farkı', round(rms(B1, t, t + d) - rms(B2, t, t + d), 1), 'dB (300-4000 Hz)') for k, (_, t, d) in E['VO'].items()]
