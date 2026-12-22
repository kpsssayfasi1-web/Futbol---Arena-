"""Ses: mevcut seslendirme + sentezlenen ahşap ve altın sesleri. Sikke sesleri fizik benzetimindeki gerçek çarpma anlarına oturur. Müzik yok."""
import json, subprocess, numpy as np, pyloudnorm as pyln
from pathlib import Path
from scipy.signal import butter, sosfilt, sosfiltfilt
from scipy.io import wavfile
D = Path(__file__).parent; E = json.loads((D / 'uretim/olaylar.json').read_text()); SR = 48000; N = int(E['DUR'] * SR); rng = np.random.default_rng(3)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def put(buf, x, t, g=1., pan=0.):
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[:max(0, N - i)]; buf[i:i + len(x), 0] += x * g * np.sqrt((1 - pan) / 2) * 1.414; buf[i:i + len(x), 1] += x * g * np.sqrt((1 + pan) / 2) * 1.414
def modal(fs, ds, amps, dur):
    t = np.arange(int(dur * SR)) / SR; return sum(a * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * np.exp(-t / d) for f, d, a in zip(fs, ds, amps))
def thock(k=1.):
    x = modal(np.array([172, 318, 545, 910, 1480]) * k, [.075, .055, .036, .022, .012], [1, .75, .5, .32, .2], .35); n = rng.standard_normal(len(x)); t = np.arange(len(x)) / SR
    x += bp(n, 900, 5200) * np.exp(-t / .006) * .7; x[:24] *= np.linspace(0, 1, 24); return x / np.abs(x).max()
def slide(d):
    n = int(d * SR); t = np.linspace(0, 1, n); return bp(rng.standard_normal(n), 500, 2600) * np.sin(np.pi * t) ** 1.5 * (1 + .3 * np.sin(np.cumsum(rng.uniform(.002, .02, n))))
def ping(f, v, hit):
    d = .10 + .30 * min(1, v / 9); x = modal(f * np.array([1, 1.51, 2.27, 2.94, 4.1]), d * np.array([1, .8, .55, .4, .2]), [1, .62, .5, .3, .16], d * 4); x[:16] *= np.linspace(0, 1, 16)
    if not hit: th = thock(rng.uniform(1.5, 2.2)); m = min(len(x), len(th)); x[:m] += th[:m] * .55
    return x
fx, coin, vo = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2))
for m in E['moves']:
    if m['t'] > 0.05: put(fx, thock(rng.uniform(.92, 1.06)), m['t'] - .004, .62 if m['style'] in ('take', 'rush') else .5)
    if m['style'] in ('slide', 'rush'): put(fx, slide(m['d']), m['t'] - m['d'], .30)
    if m['cap']: put(fx, thock(1.35), m['t'] - m['d'] * .6, .22)
for a in E['nudge']: put(fx, thock(1.5), a + .27, .20)
for t0, d in E['rew']:
    n = int((d + .1) * SR); k = np.linspace(0, 1, n); x = bp(rng.standard_normal(n), 300, 5000) * k ** 2.2 * (1 - ss) if (ss := np.clip((k - .9) / .1, 0, 1)) is not None else 0
    put(fx, x, t0 - .02, .32)
f0 = rng.uniform(2300, 4700, 200); last = {}
for t, v, both, i, x in E['coins']:
    if t - last.get(i, -1) < .045: continue
    last[i] = t; put(coin, ping(f0[i] * rng.uniform(.985, 1.015), v, both), t, .019 * min(1.3, (v / 6) ** 1.2), float(np.clip(x / 6, -.7, .7)))
for k, (f, t, _) in E['VO'].items():
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(D / f'assets/vo/{f}.mp3'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; x = np.frombuffer(r, np.float32).astype(float); x = x[:int(E['VO'][k][2] * SR)]; x[:240] *= np.linspace(0, 1, 240); x[-960:] *= np.linspace(1, 0, 960); put(vo, x, t)
met = pyln.Meter(SR); vo *= 10 ** ((-15.5 - met.integrated_loudness(vo)) / 20)
env = np.abs(vo).max(1); env = sosfiltfilt(butter(2, 9, fs=SR, output='sos'), env); du = 1 - .50 * np.clip(env / .10, 0, 1)
# küçük oda yankısı
n = int(.55 * SR); ir = np.stack([bp(rng.standard_normal(n), 250, 6500) * np.exp(-np.arange(n) / SR / .13) for _ in range(2)], 1); ir /= np.sqrt((ir ** 2).sum(0)); dry = fx + coin; F = np.fft.rfft; L = N + n; wet = np.fft.irfft(F(dry, L, axis=0) * F(ir, L, axis=0), L, axis=0)[:N]
room = np.stack([sosfilt(butter(1, 180, fs=SR, output='sos'), rng.standard_normal(N)) for _ in range(2)], 1) * .012
sfx = (dry + wet * .22) * du[:, None]; mix = vo + sfx + room; mix *= 10 ** ((-14.5 - met.integrated_loudness(mix)) / 20)
pk = np.abs(mix).max(); mix = np.where(np.abs(mix) > .6, np.sign(mix) * (.6 + .22 * np.tanh((np.abs(mix) - .6) / .22)), mix)
wavfile.write(D / 'uretim/mix.wav', SR, (mix * 32767).astype(np.int16)); fps = 60; h = SR // fps; v = np.array([np.sqrt((vo[i:i + h] ** 2).mean()) for i in range(0, N - h, h)]); v = np.clip(v / np.percentile(v[v > .01], 90), 0, 1); (D / 'uretim/zarf.json').write_text(json.dumps({'fps': fps, 'v': [round(float(a), 3) for a in v]}))
print('LUFS', round(met.integrated_loudness(mix), 1), 'tepe', round(float(np.abs(mix).max()), 2), 'ham tepe', round(float(pk), 2), 'altin/konusma RMS', round(float(np.sqrt((coin[int(20.6*SR):int(23*SR)]**2).mean()) / np.sqrt((vo[int(19.2*SR):int(22*SR)]**2).mean())), 2))
