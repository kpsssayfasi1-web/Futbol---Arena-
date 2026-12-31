"""Işık demosunun sesi: vo/shirov-fili kesitleri + sentezlenmiş efektler. Döngüsel: sondan taşan ses başa sarılır.
python3 demo-isik/ses.py  → build/isik/mix.wav, zarf.json (dudak senkronu)"""
import json, re, subprocess, wave, os
import numpy as np
SR, ROOT = 48000, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'build', 'isik'); os.makedirs(OUT, exist_ok=True)
story = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "const s=await import('./demo-isik/story.mjs');console.log(JSON.stringify({T:s.T,FLY:s.FLY,CUES:s.CUES,LINES:s.LINES}))"], cwd=ROOT))
T, N = story['T'], int(round(story['T'] * SR)); FLY, CUES = story['FLY'], story['CUES']
rng = np.random.default_rng(5)
def sec(d): return np.arange(int(d * SR)) / SR
def lp(x, fc):  # frekans alanında yumuşak alçak geçiren (fc sabit)
    f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(np.fft.rfft(x) / np.sqrt(1 + (f / fc) ** 6), len(x))
def bp(x, a, b): return lp(x, b) - lp(x, a)
def add(dst, x, at, g=1.0):
    i = (int(at * SR) + np.arange(len(x))) % N; np.add.at(dst, i, x * g)
def fade(x, a=0.005, b=0.02):
    n, m = int(a * SR), int(b * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def room(x, d=1.1, g=0.25):  # büyük, boş salon
    ir = lp(rng.standard_normal(int(d * SR)), 2600) * np.exp(-sec(d) * 5.2); ir /= np.sqrt((ir ** 2).sum())
    n = len(x) + len(ir); y = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n) * g; y[:len(x)] += x; return y
def thock(g=1.0):  # ağır taşın cilalı tahtaya tok inişi
    t = sec(0.5); body = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, a, d in [(92, 0.9, 16), (178, 0.6, 26), (412, 0.35, 48), (870, 0.16, 80)])
    return room(fade(body + lp(rng.standard_normal(len(t)), 3500) * np.exp(-t * 230) * 0.8, 0.0008) * g, 0.9, 0.3)
def clunk(p=1.0, g=1.0):  # sahne ışığının şalteri
    t = sec(0.35); x = np.sin(2 * np.pi * 66 * p * t) * np.exp(-t * 17) + 0.35 * bp(rng.standard_normal(len(t)), 700, 2600) * np.exp(-t * 95)
    return room(fade(x, 0.0008) * g, 1.2, 0.4)
def whoosh(d, up=True, lo=300, hi=2200):
    n = rng.standard_normal(int(d * SR)); k = np.linspace(0, 1, len(n)); k = k if up else 1 - k
    return fade((bp(n, lo * 0.4, lo) * (1 - k) + bp(n, lo, hi) * k) * np.sin(np.pi * np.linspace(0, 1, len(n)) ** (1.7 if up else 0.6)), 0.02, 0.05)
def tone(fs, d, dec, g): t = sec(d); return fade(sum(np.sin(2 * np.pi * f * t) * a for f, a in fs) * np.exp(-t * dec) * g, 0.004, 0.05)

vo, fx, bed = np.zeros(N), np.zeros(N), np.zeros(N)
for l in story['LINES']:
    f, a, b = l['src']
    x = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-ss', str(a), '-t', str(b - a), '-i', os.path.join(ROOT, 'vo/shirov-fili', f), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-']), np.float32).astype(float)
    add(vo, fade(x, 0.01, 0.04), l['at'])
# yatak: periyodu T'ye bölünen alçak sesler (döngüde sıçramaz)
t = np.arange(N) / SR
for f, a in [(55, 0.5), (82.4, 0.22), (110, 0.14), (164.8, 0.05)]:
    q = round(f * T) / T; bed += a * np.sin(2 * np.pi * q * t + 3 * f) * (0.75 + 0.25 * np.sin(2 * np.pi * t / T * 3 + f))
n = np.fft.rfft(rng.standard_normal(N)); f = np.fft.rfftfreq(N, 1 / SR); air = np.fft.irfft(n / (1 + (f / 380) ** 2), N); bed += air / np.abs(air).max() * 0.35
gain = np.interp(t, [0, 0.75, 1.2, 1.3, 2.6, 9.4, 11.7, 12.9, 13.05, T], [0.9, 0.5, 0.1, 0.9, 0.8, 1, 1.25, 1.3, 0.9, 0.9]); bed *= gain  # inişten önce sessizlik
add(fx, thock(1.5), FLY['land']); add(fx, thock(0.7), FLY['back'] + FLY['backDur'])
add(fx, whoosh(0.62)[::-1], FLY['back'] - 0.08, 0.5); add(fx, whoosh(0.7), FLY['up'] - 0.05, 0.28)
for k, p, g in [('king', 1.1, .5), ('e4', 0.9, 1.0), ('wking', 1.1, .5), ('f2', 1.25, .42), ('e3', 1.4, .42), ('back', 0.75, 1.1)]: add(fx, clunk(p, g), CUES[k])
add(fx, room(tone([(440, .5), (659.3, .3), (880, .2)], 1.6, 3.2, .22)), CUES['e4'] + 0.02)
add(fx, room(tone([(523.3, .4), (784, .35), (1046.5, .2), (1568, .08)], 1.8, 2.6, .22)), CUES['free'])
env_n = SR // 30; e = np.sqrt((vo[: N // env_n * env_n].reshape(-1, env_n) ** 2).mean(1)); e = e / np.percentile(e, 97)
json.dump({'fps': 30, 'values': [round(float(min(1, v)), 3) for v in np.concatenate([e, e, e])]}, open(os.path.join(OUT, 'zarf.json'), 'w'))
duck = np.convolve(np.abs(np.concatenate([vo[-SR // 4:], vo])), np.ones(SR // 4) / (SR // 4), 'same')[SR // 4:]; duck = 1 - 0.45 * np.clip(duck / 0.05, 0, 1)
rms = lambda x: np.sqrt((x[np.abs(x) > 0.01] ** 2).mean())
mix = vo / rms(vo) * 0.16 + fx * 0.30 * (0.6 + 0.4 * duck) + bed * 0.055 * duck
def wav(p, x):
    w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
raw = os.path.join(OUT, 'ham.wav'); wav(raw, mix * min(1, 0.95 / np.abs(mix).max()))
lufs = lambda p: float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
MIX, db = os.path.join(OUT, 'mix.wav'), -14 - lufs(raw)
for _ in range(3):  # sınırlayıcı sesi kıstığı için kazanç yeniden ölçülür
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', f'volume={db}dB,alimiter=limit=0.8:level=false:latency=true', '-ar', str(SR), '-ac', '2', MIX]); db += -14 - lufs(MIX)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', os.path.join(OUT, 'mix.wav'), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
print('gerilen dB', round(db, 1), re.findall(r'(?:I|Peak):\s+-?[\d.]+ \w+', r)[-2:], N / SR)
