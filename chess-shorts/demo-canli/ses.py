"""Canlı Tahta demosunun sesi: vo/shirov-fili kesitleri + sentezlenmiş efektler. Döngüsel: sondan taşan ses başa sarılır.
python3 demo-canli/ses.py  → build/canli/mix.wav, zarf.json (dudak senkronu)"""
import json, re, subprocess, wave, os
import numpy as np
SR, ROOT = 48000, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'build', 'canli'); os.makedirs(OUT, exist_ok=True)
story = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "const s=await import('./demo-canli/story.mjs');console.log(JSON.stringify({T:s.T,REWIND:s.REWIND,RESIGN:s.RESIGN,MOVES:s.MOVES,LINES:s.LINES}))"], cwd=ROOT))
T, N = story['T'], int(round(story['T'] * SR))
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

def ripple(m, g):  # dalga geçerken taş bloklar sırayla tıkırdar
    out = np.zeros(int(1.5 * SR)); bx, bz = 'abcdefgh'.index(m['to'][0]) - 3.5, 4.5 - int(m['to'][1])
    for x in range(8):
        for z in range(8):
            d = np.hypot(x - 3.5 - bx, z - 3.5 - bz)
            if d < 0.5: continue
            t = sec(0.07); f = 900 + 1500 * rng.random(); k = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.63 * t)) * np.exp(-t * (70 + 50 * rng.random()))
            i = int((d / 8.5 + 0.012 * rng.random()) * SR); out[i:i + len(k)] += fade(k, 0.0008) * np.exp(-d * 0.3) * (0.5 + rng.random())
    return room(out * g, 0.8, 0.35)
def boom(g, f0=74, f1=34, d=1.1):
    t = sec(d); f = f1 + (f0 - f1) * np.exp(-t * 14); return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.2) * g, 0.002, 0.1)
def embers(d, g):
    n = int(d * SR); x = bp(rng.standard_normal(n), 2500, 8000) * 0.25; i = rng.integers(0, n - 400, int(150 * d))
    for j in i: x[j:j + 300] += rng.standard_normal(300) * np.exp(-np.arange(300) / 45) * rng.random() * 0.9
    return fade(x * np.linspace(0, 1, n) ** 0.25 * np.exp(-np.linspace(0, 1, n) * 3.2) * g, 0.02, 0.2)

vo, fx, bed = np.zeros(N), np.zeros(N), np.zeros(N)
for l in story['LINES']:
    f, a, d = l['src']
    x = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-ss', str(a), '-t', str(d), '-i', os.path.join(ROOT, 'vo/shirov-fili', f), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-']), np.float32).astype(float)
    add(vo, fade(x, 0.015, 0.04), l['at'])
M, REW = story['MOVES'], story['REWIND']
for i, m in enumerate(M):
    if m.get('fast'):
        add(fx, thock(0.62 + 0.05 * i / 12), m['land']); add(fx, ripple(m, 0.05), m['land']); continue
    climax, hero = m.get('climax'), m.get('hero'); g = 1.6 if climax else 1.3 if hero else 1.0
    add(fx, whoosh(m['land'] - m['launch'], True, 260, 1700), m['launch'], 0.32); add(fx, thock(g), m['land']); add(fx, ripple(m, 0.17 * g), m['land']); add(fx, boom(0.75 * g), m['land'])
    if m.get('takes'): add(fx, embers(1.5, 0.5), m['land'] - 0.12)
ke4, t = M[4]['land'], np.arange(N) / SR
rise = sec(1.45); sw = sum(np.sin(2 * np.pi * np.cumsum(f * (1 + 0.5 * (rise / 1.45) ** 2)) / SR) for f in (110, 165, 220.7)) * (rise / 1.45) ** 2.2
add(fx, fade(sw * 0.13 + bp(rng.standard_normal(len(rise)), 500, 3200) * (rise / 1.45) ** 3 * 0.55, 0.02, 0.02), ke4 - 1.55)  # inişten hemen önce kesilir
for k, at in enumerate(np.arange(7.5, 9.0, 0.5)): add(fx, boom(0.42 + 0.1 * k, 62, 44, 0.35), at); add(fx, boom(0.28 + 0.07 * k, 58, 42, 0.3), at + 0.16)
add(fx, room(tone([(220, .5), (329.6, .4), (440, .35), (554.4, .25), (659.3, .22), (1318.5, .07)], 2.4, 1.7, .34)), ke4 + 0.01)
add(fx, room(tone([(987.8, .4), (1480, .25), (1975, .1)], 1.2, 5, .10)), 1.5)  # "!!" simgesi
for f0, at in ((659.3, 11.4), (880, 11.7)): add(fx, room(tone([(f0, .5), (f0 * 2, .2)], 1.0, 5, .12)), at)
add(fx, room(boom(0.9, 150, 36, 1.0)), story['RESIGN']); 
rew = whoosh(T - REW + 0.15, True, 350, 4200); add(fx, rew * (0.75 + 0.25 * np.sign(np.sin(2 * np.pi * np.cumsum(np.linspace(14, 34, len(rew))) / SR))), REW - 0.05, 0.62)
for f, a in [(55, 0.5), (82.4, 0.22), (110, 0.16), (164.8, 0.05)]:
    q = round(f * T) / T; bed += a * np.sin(2 * np.pi * q * t + 3 * f) * (0.75 + 0.25 * np.sin(2 * np.pi * t / T * 3 + f))
n = np.fft.rfft(rng.standard_normal(N)); f = np.fft.rfftfreq(N, 1 / SR); air = np.fft.irfft(n / (1 + (f / 420) ** 2), N); bed += air / np.abs(air).max() * 0.4
bed *= np.interp(t, [0, 0.9, 1.28, 1.36, 3.5, 3.74, 3.82, 7.5, 9.5, 9.6, 9.68, 10.5, 13.7, 13.9, T], [0.9, 0.5, 0.05, 1, 0.8, 0.2, 1, 1, 1.4, 0.05, 1.3, 1, 1.1, 0.5, 0.9])
env_n = SR // 60; e = np.sqrt((vo[: N // env_n * env_n].reshape(-1, env_n) ** 2).mean(1)); e = e / np.percentile(e, 97)
json.dump({'fps': 60, 'values': [round(float(min(1, v)), 3) for v in np.concatenate([e, e, e])]}, open(os.path.join(OUT, 'zarf.json'), 'w'))
duck = np.convolve(np.abs(np.concatenate([vo[-SR // 4:], vo])), np.ones(SR // 4) / (SR // 4), 'same')[SR // 4:]; duck = 1 - 0.45 * np.clip(duck / 0.05, 0, 1)
rms = lambda x: np.sqrt((x[np.abs(x) > 0.01] ** 2).mean())
mix = vo / rms(vo) * 0.16 + fx * 0.27 * (0.6 + 0.4 * duck) + bed * 0.055 * duck
def wav(p, x):
    w = wave.open(p, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
raw = os.path.join(OUT, 'ham.wav'); wav(raw, mix * min(1, 0.95 / np.abs(mix).max()))
lufs = lambda p: float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
MIX, db = os.path.join(OUT, 'mix.wav'), -14 - lufs(raw)
for _ in range(3):  # sınırlayıcı sesi kıstığı için kazanç yeniden ölçülür
    subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', f'volume={db}dB,alimiter=limit=0.8:level=false:latency=true', '-ar', str(SR), '-ac', '2', MIX]); db += -14 - lufs(MIX)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', os.path.join(OUT, 'mix.wav'), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
print('gerilen dB', round(db, 1), re.findall(r'(?:I|Peak):\s+-?[\d.]+ \w+', r)[-2:], N / SR)
