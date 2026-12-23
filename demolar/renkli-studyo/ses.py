"""Oyuncak dünyasının sesleri: ahşap marimba tınısı, tok inişler, 'pop' patlamalar, sıfırlama dalgasında yükselen notalar. Müzik yok; seslendirme mevcut kayıt."""
import json, subprocess, numpy as np, pyloudnorm as pyln
from pathlib import Path
from scipy.signal import butter, sosfilt, sosfiltfilt
from scipy.io import wavfile
D = Path(__file__).parent; E = json.loads((D / 'uretim/olaylar.json').read_text()); SR = 48000; N = int(E['DUR'] * SR); rng = np.random.default_rng(5)
flt = lambda x, a, b: sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def put(b, x, t, g=1., pan=0.):
    i = max(0, int(t * SR)); x = x[:max(0, N - i)]; b[i:i + len(x), 0] += x * g * np.sqrt(1 - pan); b[i:i + len(x), 1] += x * g * np.sqrt(1 + pan)
def tone(f, d, parts=((1, 1, 1), (3.93, .30, .35), (9.2, .10, .15))):
    t = np.arange(int(d * 5 * SR)) / SR; x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (d * k)) for r, a, k in parts); x[:40] *= np.linspace(0, 1, 40); return x
def tok(k=1.):
    t = np.arange(int(.22 * SR)) / SR; x = np.sin(2 * np.pi * (150 * k * t + 26 * k * (1 - np.exp(-t / .02)) * .5)) * np.exp(-t / .045) + flt(rng.standard_normal(len(t)), 700, 3800) * np.exp(-t / .007) * .8; x[:20] *= np.linspace(0, 1, 20); return x / np.abs(x).max()
def pop():
    t = np.arange(int(.16 * SR)) / SR; f = 280 + 900 * np.minimum(1, t / .035); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .028); x[:20] *= np.linspace(0, 1, 20); return x
def whoosh(d, up=True):
    n = int(d * SR); k = np.linspace(0, 1, n); return flt(rng.standard_normal(n), 500, 3200) * np.sin(np.pi * k) ** 2
P = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.7, 1318.5]  # do majör beş ses
fx, coin, vo = (np.zeros((N, 2)) for _ in range(3))
for i, m in enumerate(E['moves']):
    if m['t'] > .05: put(fx, tok(rng.uniform(.95, 1.1)), m['t'], .55); put(fx, tone(P[[4, 4, 2, 5, 2, 3, 1, 5][i % 8]] / 2, .11), m['t'], .20)
    if m['style'] != 'rush': put(fx, whoosh(m['d']), m['t'] - m['d'], .10)
    else: put(fx, whoosh(m['d']), m['t'] - m['d'], .24)
for t in E['pops']: put(fx, pop(), t, .42); [put(fx, tok(rng.uniform(2.2, 3.4)), t + .16 + rng.uniform(0, .3), .07, rng.uniform(-.5, .5)) for _ in range(6)]
for i, t in enumerate(E['nudge']): put(fx, tone(P[[0, 2, 4][i % 3]], .13), t, .24); put(fx, tok(1.6), t, .16)
for t in E['mats']: [put(fx, tone(P[k] , .30), t + .05 + j * .055, .15) for j, k in enumerate((0, 2, 5))]
for t0, d in E['rew']: [put(fx, tone(P[k], .07), t0 + k / 8 * d * .62 + .06, .11, -.5 + k / 7) for k in range(8)]
for t, k in E['words']: put(fx, pop()[: int(.05 * SR)], t, .10)
for t in E['badge']: put(fx, tone(1568, .16), t, .16); put(fx, tone(2093, .2), t + .07, .14)
for t in E['arcs']: put(fx, whoosh(.26), t, .22); [put(fx, tok(rng.uniform(2.6, 4)), t + rng.uniform(0, .55), .035, rng.uniform(-.6, .6)) for _ in range(14)]
put(fx, tone(392, .16), E['flag'], .16); put(fx, tone(311.1, .22), E['flag'] + .16, .16)
f0 = rng.uniform(1900, 3600, 200); last = {}
for t, v, both, i, x in E['coins']:
    if t - last.get(i, -1) < .06: continue
    last[i] = t; g = min(1.2, (v / 7) ** 1.3); put(coin, tone(f0[i], .05 + .07 * min(1, v / 9), ((1, 1, 1), (1.5, .5, .8), (2.76, .35, .5), (5.4, .12, .3))), t, .017 * g, float(np.clip(x / 6, -.7, .7)))
    if not both: put(coin, tok(2.1), t, .022 * g)
for k, (f, t, dur) in E['VO'].items():
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(D / f'../gercek-cekim/assets/vo/{f}.mp3'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; x = np.frombuffer(r, np.float32).astype(float)[:int(dur * SR)].copy(); x[:240] *= np.linspace(0, 1, 240); x[-960:] *= np.linspace(1, 0, 960); put(vo, x, t)
met = pyln.Meter(SR); vo *= 10 ** ((-15.5 - met.integrated_loudness(vo)) / 20); env = sosfiltfilt(butter(2, 9, fs=SR, output='sos'), np.abs(vo).max(1)); du = 1 - .42 * np.clip(env / .10, 0, 1)
mix = vo + (fx * .8 + coin) * du[:, None]; mix *= 10 ** ((-14.5 - met.integrated_loudness(mix)) / 20); mix = np.where(np.abs(mix) > .6, np.sign(mix) * (.6 + .22 * np.tanh((np.abs(mix) - .6) / .22)), mix); wavfile.write(D / 'uretim/mix.wav', SR, (mix * 32767).astype(np.int16))
rms = lambda b, a, z: np.sqrt((b[int(a * SR):int(z * SR)] ** 2).mean()); print('LUFS', round(met.integrated_loudness(mix), 1), 'tepe', round(float(np.abs(mix).max()), 2), 'altın/ses', round(float(rms(coin, 20.6, 23) / rms(vo, 19.2, 22)), 2), 'efekt/ses', round(float(rms(fx, 4, 16) / rms(vo, 4, 16)), 2))
