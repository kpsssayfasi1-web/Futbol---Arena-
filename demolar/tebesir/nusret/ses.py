"""ses.py <anlatim.mp3> -> cikti/ses.wav. Anlatım önde; altında kalem sesi, alçak bir fon, patlama. Hepsi burada üretilir."""
import json, subprocess, sys, wave, numpy as np
SR = 48000; d = json.load(open('cikti/olay.json')); S = d['sure']; N = int(S * SR); T = np.arange(N) / SR; r = np.random.default_rng(6); Z = d['zaman']
v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-af', 'highpass=f=70,acompressor=threshold=-24dB:ratio=2.2:attack=8:release=140,loudnorm=I=-15:TP=-2:LRA=7', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, '<f4').astype(float)
c = int(d['kesik'] * SR); k = int(.012 * SR); q = np.linspace(1, 0, k); v = v.copy(); v[c - k:c] *= q; v[c:c + k] *= q[::-1]; v = np.r_[v[:c], np.zeros(int(d['sus'] * SR)), v[c:]]; v = np.r_[v, np.zeros(N)][:N]


def bant(n, a, b):
    F = np.fft.rfft(r.standard_normal(n)); f = np.log2(np.maximum(np.fft.rfftfreq(n, 1 / SR), 1)); F *= 1 / (1 + np.exp(-(f - np.log2(a)) * 9)) / (1 + np.exp((f - np.log2(b)) * 6)); y = np.fft.irfft(F, n); return y / y.std()


def ekle(x, t, y, g=1.0): i = int(t * SR); n = min(len(y), N - i); x[i:i + n] += y[:n] * g


yum = lambda z, n: np.convolve(z, np.ones(n) / n, 'same')
# kalem
zi, zo, vur = np.zeros(N), np.zeros(N), np.zeros(N); son = -1
for a, b, w, L, ad, dolgu, gw in d['olay']:
    i, j = max(0, int(a * SR)), min(N, int(b * SR)); yakin = np.clip(1.35 - gw / 2600, .45, 1)
    if j - i < 200: continue
    e = np.sin(np.linspace(0, np.pi, j - i)) ** .4 * yakin * np.clip(L / (b - a) / 6000, .35, 1.1); zi[i:j] = np.maximum(zi[i:j], e * (.3 if dolgu else .62)); zo[i:j] = np.maximum(zo[i:j], e * (.55 if dolgu else .42))
    if a > 0 and a - son > (.10 if dolgu else .06):
        n = int(.05 * SR); t = np.arange(n) / SR; ekle(vur, a, (np.sin(2 * np.pi * r.uniform(330, 420) * t) * np.exp(-t / .011) * .9 + np.sin(2 * np.pi * r.uniform(1500, 2100) * t) * np.exp(-t / .004) * .6) * r.uniform(.5, 1) * yakin * (.4 if dolgu else 1)); son = a
kalem = bant(N, 2600, 7500) * yum(zi, 480) * .050 + bant(N, 700, 2200) * yum(zo, 480) * .13 + vur * .22
# fon: alçak, yavaş nefes alan akor (Re minör); bekleyişte nabız; "Tam o koya…" sonrasında susar
def pad(frekans, yavas):
    y = np.zeros(N)
    for i, f in enumerate(frekans):
        for det in (-.17, .13): y += np.sin(2 * np.pi * (f + det) * T + i * 1.7) * (.6 + .4 * np.sin(2 * np.pi * T / (yavas + i * 1.3) + i)) / (1 + i * .35)
        y += .22 * np.sin(2 * np.pi * 2 * f * T + i) / (1 + i * .5)
    return y / y.std()
egri = lambda *p: np.interp(T, [a for a, _ in p], [b for _, b in p]); pat = Z['patla'][0]; bek = Z['c1'][0]
minor = pad((73.42, 110.0, 146.83, 174.61), 7) * egri((0, .4), (3, .8), (15, .7), (29, .75), (39.8, .8), (47, 1.15), (49.5, .8), (57.3, 1.2), (58.6, 1.0), (59.0, 0), (pat, 0), (pat + 2.5, .55), (70, .6), (76.2, .5), (78.6, 0), (S, 0))
major = pad((73.42, 110.0, 146.83, 185.0), 8) * egri((0, 0), (76.4, 0), (79.5, .85), (S - .9, .8), (S - .05, 0)); fon = (minor + major) * .034
n = int(.5 * SR); t = np.arange(n) / SR; nabiz = np.sin(2 * np.pi * (46 * t + 5 * (1 - np.exp(-t * 18)))) * np.exp(-t / .12); im = np.zeros(N)
for a in np.arange(bek, 47.2, .96): ekle(im, a, nabiz, .16); ekle(im, a + .24, nabiz, .10)
for a in np.arange(54.4, 58.9, .72): ekle(im, a, nabiz, .10 + .02 * (a - 54.4))
# geçişler: kamera başka göze giderken kısa hava sesi
hava = np.zeros(N); L = d['durak']
for p, q2 in zip(L[:-1], L[1:]):
    u = np.hypot(q2[2] - p[2], q2[3] - p[3])
    if u < 900 or abs(q2[0] - pat) < .2: continue
    m = int((q2[0] - p[1] + .16) * SR); m = max(m, int(.35 * SR)); ekle(hava, p[1] - .08, bant(m, 350, 1500) * np.sin(np.linspace(0, np.pi, m)) ** 2, .030)
# patlama
def bum(sure, g, f0=88):
    m = int(sure * SR); t = np.arange(m) / SR; alt = np.sin(2 * np.pi * (30 * t + (f0 - 30) / 9 * (1 - np.exp(-t * 9)))) * np.exp(-t / (sure * .24)); gur = bant(m, 60, 620) * np.exp(-t / (sure * .13)) * .30 + bant(m, 900, 5000) * np.exp(-t / .05) * .16; return np.tanh((alt * .9 + gur) * 1.5) * g * np.minimum(1, t / .002) * np.minimum(1, (sure - t) / .1)
et = np.zeros(N); ekle(et, pat, bum(2.8, .72)); ekle(et, Z['irrp'][0], bum(1.3, .30, 80)); ekle(et, Z['ocep'][0], bum(1.4, .32, 76))
for i in range(3): ekle(et, Z['bomba'][0] + .18 + i * .42, bum(.8, .15, 95))
zarf = yum(np.abs(v), int(.12 * SR)); kis = 1 - .55 * np.clip(zarf / .06, 0, 1); x = v + kalem * (.42 * kis + .10) + fon * (.55 + .45 * kis) + im + hava + et * (1 - .35 * np.clip(zarf / .06, 0, 1))
x *= np.clip(T / .02, 0, 1) * np.clip((S - T) / .25, 0, 1)
np.save('cikti/katman.npy', np.stack([v, kalem * (.42 * kis + .10), fon, im, hava, et]).astype(np.float32)[:, ::8])
w = wave.open('cikti/ham.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x * .7, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
subprocess.run('ffmpeg -v error -y -i cikti/ham.wav -af volume=3.2dB,alimiter=limit=0.84:attack=3:release=60:level=false,loudnorm=I=-14:TP=-1.2:LRA=11 -ar 48000 -ac 2 cikti/ses.wav'.split(), check=True)
