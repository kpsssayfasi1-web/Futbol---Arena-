"""Hamlelerden tebeşir sesi: dokunuş tıkırtısı, sürtünme (hıza göre), tahtanın tok yankısı -> cikti/ses.wav"""
import json, wave, numpy as np
SR = 48000; d = json.load(open('cikti/olay.json')); S = d['sure']; N = int(S * SR); r = np.random.default_rng(6)


def bant(n, a, b):
    F = np.fft.rfft(r.standard_normal(n)); f = np.log2(np.maximum(np.fft.rfftfreq(n, 1 / SR), 1)); F *= 1 / (1 + np.exp(-(f - np.log2(a)) * 9)) / (1 + np.exp((f - np.log2(b)) * 6)); y = np.fft.irfft(F, n); return y / y.std()


ince, orta, tok = bant(N, 2600, 8500), bant(N, 900, 2600), bant(N, 160, 420); zi, zo, zt = np.zeros(N), np.zeros(N), np.zeros(N); vur = np.zeros(N); gic = np.zeros(N); son = -1
tane = np.interp(np.arange(N), np.arange(0, N + 400, 400), r.uniform(.45, 1.25, N // 400 + 2)[:len(np.arange(0, N + 400, 400))])
for a, b, w, L, p, ad, dolgu, gw in d['olay']:
    i, j = max(0, int(a * SR)), min(N, int(b * SR)); yakin = np.clip(1.25 - gw / 4500, .5, 1)
    if j - i < 200: continue
    hiz = np.clip(L / (b - a) / 9000, .25, 1.4); e = np.sin(np.linspace(0, np.pi, j - i)) ** .4 * p * yakin
    if ad == 'taslak': e = e * .5
    if d.get('kalem') and not dolgu and L / (b - a) > 2500 and r.random() < .16:  # keçenin ara sıra gıcırtısı
        t = np.linspace(0, 1, j - i); gic[i:j] += np.sin(2 * np.pi * np.cumsum(r.uniform(1500, 2300) * (1 + .12 * np.sin(np.pi * t))) / SR) * np.sin(np.pi * t) ** 2 * yakin
    zi[i:j] = np.maximum(zi[i:j], e * (.30 if dolgu else .62) * (.6 + .4 * hiz)); zo[i:j] = np.maximum(zo[i:j], e * (.62 if dolgu else .42)); zt[i:j] = np.maximum(zt[i:j], e * .5)
    if a > 0 and a - son > (.09 if dolgu else .05):  # ucun tahtaya değmesi
        n = int(.05 * SR); k = min(n, N - i); t = np.arange(n) / SR; q = (np.sin(2 * np.pi * r.uniform(330, 420) * t) * np.exp(-t / .011) * .9 + np.sin(2 * np.pi * r.uniform(1500, 2100) * t) * np.exp(-t / .004) * .7 + r.standard_normal(n) * np.exp(-t / .002) * .5); vur[i:i + k] += q[:k] * r.uniform(.5, 1) * yakin * (.45 if dolgu else 1); son = a
yum = lambda z: np.convolve(z, np.ones(320) / 320, 'same')
x = (ince * yum(zi) * .16 + orta * yum(zo) * .15) * tane + tok * yum(zt) * .07 + vur * .55
if d.get('kalem'): x = ince * yum(zi) * .055 + bant(N, 700, 2200) * yum(zo) * .15 + tok * yum(zt) * .05 + vur * .30 + gic * .035  # keçe daha yumuşak
n = int(.7 * SR); ir = r.standard_normal(n) * np.exp(-np.arange(n) / SR / .13); ir = np.convolve(ir, np.ones(5) / 5, 'same'); ir /= np.sqrt((ir ** 2).sum()); M = N + n
x = x + .20 * np.fft.irfft(np.fft.rfft(x, M) * np.fft.rfft(ir, M), M)[:N] + bant(N, 60, 300) * .0025
x *= np.clip(np.arange(N) / SR / .03, 0, 1) * np.clip((N - np.arange(N)) / SR / .4, 0, 1); x = np.tanh(x / np.percentile(np.abs(x), 99.8) * .9) * .75
import os
if os.path.exists('cikti/anlatim.wav') and d.get('anlatim'):  # anlatım önde, tebeşir arkada
    v = wave.open('cikti/anlatim.wav'); y = np.frombuffer(v.readframes(v.getnframes()), '<i2') / 32768; q = np.arange(N) / SR * v.getframerate(); y = np.interp(q, np.arange(len(y)), y, right=0); k = np.convolve(np.abs(y), np.ones(4800) / 4800, 'same'); x = x * (.34 - .16 * np.clip(k / .08, 0, 1)) + y * .80
w = wave.open('cikti/ses.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes()); w.close()
print(' '.join(f'{20 * np.log10(np.sqrt((x[k * SR:(k + 1) * SR] ** 2).mean()) + 1e-9):.0f}' for k in range(int(S))))
