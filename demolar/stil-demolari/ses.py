"""Stile özel ses: python3 ses.py <stil> <tam|kisa>. Efektlerin hepsi burada üretilir; seslendirme kanalın mevcut kaydıdır, müzik yoktur."""
import json, subprocess, sys
from pathlib import Path
import numpy as np, pyloudnorm as pyln
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, sosfiltfilt
STIL, SURUM = sys.argv[1], sys.argv[2]
D = Path(__file__).parent; E = json.loads((D / f'uretim/olay-{SURUM}.json').read_text()); SR = 48000; N = int(E['DUR'] * SR); R = np.random.default_rng(5)
def suz(x, a, b): return sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def zaman(d): return np.arange(int(d * SR)) / SR
def koy(b, x, t, g=1., pan=0.):
    i = int(t * SR)
    if i < 0: x, i = x[-i:], 0
    x = x[:max(0, N - i)]; b[i:i + len(x), 0] += x * g * np.sqrt(1 - pan); b[i:i + len(x), 1] += x * g * np.sqrt(1 + pan)
def yumusak(x, n=40): x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); return x
def ton(f, d, parca=((1, 1, 1), (3.93, .30, .35), (9.2, .10, .15))): t = zaman(d * 5); return yumusak(sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (d * k)) for r, a, k in parca))
def tok(k=1.): t = zaman(.22); x = np.sin(2 * np.pi * (150 * k * t + .5)) * np.exp(-t / .045) + suz(R.standard_normal(len(t)), 700, 3800) * np.exp(-t / .007) * .8; return yumusak(x / np.abs(x).max(), 20)
def gum(f=52, d=.5): t = zaman(d * 2); return yumusak(np.sin(2 * np.pi * (f * t + 34 * .03 * (1 - np.exp(-t / .03)))) * np.exp(-t / (d * .35)) + suz(R.standard_normal(len(t)), 60, 900) * np.exp(-t / .035) * .7)
def fis(d, a=500, b=3200, tepe=.5): k = np.linspace(0, 1, int(d * SR)); return suz(R.standard_normal(len(k)), a, b) * np.where(k < tepe, k / tepe, (1 - k) / (1 - tepe)) ** 2
def pop(f0=280, f1=1180): t = zaman(.16); f = f0 + (f1 - f0) * np.minimum(1, t / .035); return yumusak(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .028), 20)
def kay(f0, f1, d, titre=0): t = zaman(d); f = f0 * (f1 / f0) ** (t / d) * (1 + titre * np.sin(2 * np.pi * 11 * t)); p = 2 * np.pi * np.cumsum(f) / SR; return yumusak((np.sin(p) + .35 * np.sin(2 * p) + .12 * np.sin(3 * p)) * np.sin(np.pi * np.minimum(1, t / d * 1.02)) ** .6, 200)
def ezik(): t = zaman(.20); return yumusak(suz(R.standard_normal(len(t)), 180, 1300) * np.exp(-t / .05) * (1 + .6 * np.sin(2 * np.pi * (38 - 60 * t) * t)))
def cam(f, d=.10): return ton(f, d, ((1, 1, 1), (2.32, .55, .6), (4.25, .30, .35), (6.6, .16, .2)))
def kare(f, d): t = zaman(d); return yumusak(np.sign(np.sin(2 * np.pi * f * t)) * np.exp(-t / (d * .4)) * .5, 60)
def lazer(f0, f1, d): t = zaman(d); f = f0 * (f1 / f0) ** (t / d); p = 2 * np.pi * np.cumsum(f) / SR; return yumusak(np.tanh(2.2 * np.sin(p + 1.4 * np.sin(p * .5))) * np.exp(-t / (d * .45)), 60)
def kirik(n, f0, f1, s): # kırılma: art arda küçük tınılar
    x = np.zeros(int((s + .5) * SR))
    for _ in range(n): c = cam(R.uniform(f0, f1), R.uniform(.02, .07)); i = int(R.uniform(0, s) ** 1.0 * SR); c = c[:len(x) - i]; x[i:i + len(c)] += c * R.uniform(.3, 1)
    h = suz(R.standard_normal(len(x)), 2500, 9000) * np.exp(-np.arange(len(x)) / SR / .04); return x / np.abs(x).max() * .8 + h * .7
def tas(k=1.):  # ağır tahta taşın taşa konması: gövde + kısa ahşap tınısı + keçe
    t = zaman(.5); x = sum(a * np.sin(2 * np.pi * f * k * t + p) * np.exp(-t / d) for f, a, d, p in ((92, .9, .060, .4), (211, .75, .038, 0), (487, .42, .022, 1), (913, .20, .012, 2))); x += suz(R.standard_normal(len(t)), 900, 4200) * np.exp(-t / .004) * .55 + suz(R.standard_normal(len(t)), 120, 700) * np.exp(-t / .05) * .16; return yumusak(x / np.abs(x).max(), 16)
def derin(f=36, d=2.2):  # sinema vuruşu
    t = zaman(d); p = 2 * np.pi * (f * t + 22 * .06 * (1 - np.exp(-t / .06))); return yumusak(np.tanh(1.6 * np.sin(p)) * np.exp(-t / (d * .26)) + suz(R.standard_normal(len(t)), 40, 260) * np.exp(-t / .16) * .5, 30)
def kul(d=.9):  # taşın ince toza dönüşmesi
    t = zaman(d); x = suz(R.standard_normal(len(t)), 1800, 7500) * (t / .05).clip(0, 1) * np.exp(-t / (d * .28)); cat = np.zeros(len(t)); cat[(R.uniform(0, 1, 70) ** 1.6 * (len(t) - 1)).astype(int)] = R.uniform(.3, 1, 70); return yumusak(x * .5 + suz(np.convolve(cat, np.exp(-np.arange(200) / 25), 'same'), 1200, 8000) * .9, 60)
def yanki(b, sn=1.5, g=.16):  # salon yankısı
    from scipy.signal import fftconvolve
    n = int(sn * SR); h = R.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR / (sn * .22))[:, None]; h[:int(.018 * SR)] = 0; h = np.stack([suz(h[:, i], 160, 3200) for i in (0, 1)], 1); h /= np.sqrt((h ** 2).sum(0)); return b + g * np.stack([fftconvolve(b[:, i], h[:, i])[:N] for i in (0, 1)], 1)
fx, altin, vo = (np.zeros((N, 2)) for _ in range(3)); P = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.7, 1318.5]
def hamleler():
    for i, m in enumerate(E['hamle']):
        d = m['t'] - m['a']; g = 1 if m['tur'] != 'zipla' else .55
        if STIL == 'usta':
            koy(fx, tas(R.uniform(.92, 1.08)), m['t'] - .015, .95 * g); g > .9 and koy(fx, gum(46, .4), m['t'], .38); koy(fx, fis(d, 160, 900, .6), m['a'], .07)
        elif STIL == 'renkli':
            koy(fx, tok(R.uniform(.9, 1.1)), m['t'], .60 * g); koy(fx, ton(P[[4, 4, 2, 5, 2, 3, 1, 5][i % 8]] / 2, .11), m['t'], .20); koy(fx, fis(d), m['a'], .12); g > .9 and koy(fx, gum(58, .3), m['t'], .45)
        elif STIL == 'canli':
            koy(fx, ezik(), m['t'], .85 * g); koy(fx, tok(.7), m['t'], .30 * g); koy(fx, kay(240, 520, min(.3, d * .5)), m['a'], .10); g > .9 and koy(fx, kay(900, 260, d * .32), m['t'] - d * .32, .10)
        elif STIL == 'cizgi':
            koy(fx, tok(.8), m['t'], .60 * g); koy(fx, fis(d, 900, 6000, .8), m['a'], .20 * g)
            if g > .9: koy(fx, gum(48, .45), m['t'], .80); koy(fx, suz(R.standard_normal(int(.12 * SR)), 1500, 7000) * np.exp(-zaman(.12) / .02), m['t'], .5)
        elif STIL == 'blok':
            koy(fx, tok(.75), m['t'], .75 * g); koy(fx, kare(P[i % 5] / 2, .10), m['t'], .10); koy(fx, kare(330, .05), m['a'], .06); g > .9 and koy(fx, gum(62, .28), m['t'], .55)
        elif STIL == 'neon':
            koy(fx, gum(48, .45), m['t'], .70 * g); koy(fx, lazer(1500, 180, .22), m['t'], .13 * g); koy(fx, kay(180, 620, d), m['a'], .05); koy(fx, tok(1.4), m['t'], .22)
        elif STIL == 'buz':
            koy(fx, cam([1480, 1660, 1976, 2217][i % 4], .10), m['t'], .20 * g); koy(fx, tok(1.7), m['t'], .42 * g); koy(fx, fis(d, 900, 5200, .7), m['a'], .10); g > .9 and (koy(fx, gum(52, .4), m['t'], .55) or koy(fx, kirik(6, 2600, 5200, .10), m['t'], .14))
        elif STIL == 'cini':
            koy(fx, cam([1046, 1175, 1318, 1568][i % 4], .055), m['t'], .22 * g); koy(fx, tok(1.25), m['t'], .55 * g); koy(fx, fis(d), m['a'], .10); g > .9 and koy(fx, gum(58, .28), m['t'], .42)
        else:
            koy(fx, gum(44 if g > .9 else 70, .7 if g > .9 else .25), m['t'], .85 * g); koy(fx, tok(.9), m['t'], .45 * g); koy(fx, fis(d, 200, 1200, .8), m['a'], .10)
def olaylar():
    for t in E['alinan']:
        if STIL == 'usta': koy(fx, kul(), t, .34)
        if STIL in ('renkli', 'canli'): koy(fx, pop(), t, .40)
        if STIL == 'canli': koy(fx, kay(700, 1500, .42, .10), t + .03, .13)
        if STIL == 'cizgi': koy(fx, kay(500, 2400, .40), t + .02, .09); koy(fx, gum(60, .2), t, .5)
        if STIL == 'blok': koy(fx, kirik(10, 300, 900, .12), t, .30); koy(fx, kare(196, .12), t, .10)
        if STIL == 'neon': koy(fx, lazer(2600, 90, .34), t, .20)
        if STIL == 'buz': koy(fx, kirik(26, 2400, 6400, .28), t, .30)
        if STIL == 'cini': koy(fx, kirik(18, 1300, 3600, .20), t, .32)
        if STIL == 'film': koy(fx, ton(620, .05, ((1, 1, 1), (2.7, .6, .6), (5.1, .4, .4))), t, .22)
    for i, t in enumerate(E['tehdit']):
        n = i % 3
        if STIL == 'usta': koy(fx, gum([49, 55, 65][n], .45), t, .55)
        elif STIL == 'canli': koy(fx, kay([330, 392, 494][n], [500, 590, 740][n], .20), t, .16)
        elif STIL == 'cizgi': koy(fx, fis(.18, 800, 5000, .7), t - .1, .30); koy(fx, tok(.7 + .2 * n), t + .05, .55)
        elif STIL == 'film': koy(fx, gum([58, 65, 73][n], .4), t, .65)
        elif STIL == 'blok': koy(fx, kare(P[[0, 2, 4][n]] / 2, .12), t, .13); koy(fx, tok(1.1), t, .25)
        elif STIL == 'neon': koy(fx, lazer(P[[0, 2, 4][n]] * 1.6, P[[0, 2, 4][n]], .20), t, .13)
        elif STIL in ('buz', 'cini'): koy(fx, cam(P[[0, 2, 4][n]] * (2 if STIL == 'buz' else 1.5), .11), t, .20); koy(fx, tok(1.6), t, .16)
        else: koy(fx, ton(P[[0, 2, 4][n]], .13), t, .26); koy(fx, tok(1.6), t, .16)
    for t in E['mat']:
        if STIL == 'usta': koy(fx, derin(), t, .85); koy(fx, ton(98, 1.1, ((1, 1, 1), (1.5, .5, .8), (2.01, .35, .7), (3, .12, .4))), t + .02, .10)
        elif STIL == 'film': koy(fx, fis(.9, 900, 9000, .02), t, .50); koy(fx, gum(38, 1.1), t, .9); koy(fx, ton(130.8, .9, ((1, 1, 1), (1.19, .7, 1), (2, .4, .7))), t, .12)
        elif STIL == 'cizgi': koy(fx, gum(42, .8), t, .9); [koy(fx, ton(f, .16, ((1, 1, 1), (2, .5, .7), (3, .33, .5))), t + .02, .10) for f in (392, 494, 587)]
        elif STIL == 'blok': [koy(fx, kare(P[k] / 2, .16), t + .03 + j * .07, .12) for j, k in enumerate((0, 2, 3, 5, 7))]; koy(fx, gum(48, .5), t, .6)
        elif STIL == 'neon': koy(fx, gum(40, .9), t, .85); [koy(fx, lazer(f * 1.02, f, .9), t + .02, .055, p) for f, p in ((196, -.4), (246.9, .4), (293.7, 0), (392, 0))]
        elif STIL in ('buz', 'cini'): koy(fx, gum(46, .6), t, .55); [koy(fx, cam(P[k] * 2, .30), t + .04 + j * .06, .11, .3 * (-1) ** j) for j, k in enumerate((0, 2, 4, 5))]
        else: [koy(fx, ton(P[k], .30), t + .05 + j * .055, .15) for j, k in enumerate((0, 2, 5))]; [koy(fx, tok(R.uniform(2.6, 4)), t + R.uniform(0, .6), .035, R.uniform(-.6, .6)) for _ in range(14)]
        if STIL == 'canli': [koy(fx, kay(f, f * .62, .34, .06), t + .12 + j * .05, .055, p) for j, (f, p) in enumerate(((620, -.4), (740, .4), (880, 0)))]
    for t, r in [] if STIL == 'usta' else E['yazi']: koy(fx, tok(2.2) if STIL in ('film', 'cizgi') else pop()[:int(.05 * SR)], t, .16 if STIL == 'cizgi' else .10)
    for t in E['kesme']: koy(fx, fis(.26, 700, 5200, .6), t - .15, .16)
    for t in [] if STIL == 'usta' else E['bayrak']: koy(fx, ton(392, .16), t, .16); koy(fx, ton(311.1, .24), t + .16, .16)
    for t in E['selam']: koy(fx, tok(R.uniform(1.0, 1.5)), t, .28); koy(fx, ton(P[int(R.integers(0, 5))], .08), t, .07)
    if E['esi']: a, z = E['esi']; koy(fx, fis(z - a, 500, 5200, .8), a, .40); koy(fx, kay(240, 1100, z - a), a, .06); koy(fx, pop(500, 120), z + .02, .30)
    a, z = E['geri']; koy(fx, fis(z - a, 500, 4200, .85), a, .34); koy(fx, kay(260, 980, z - a), a, .05)
def ortam():
    if STIL == 'usta':  # salonun sessizliği
        s = np.arange(N) / SR; koy(fx, suz(R.standard_normal(N), 45, 240), 0, .022); koy(fx, suz(R.standard_normal(N), 250, 800) * (1 + .5 * np.sin(2 * np.pi * 4 * s / E['DUR'])), 0, .010)
        for a, z in E['terk']: koy(fx, derin(41, 2.6), a + .7, .40)
    if STIL == 'buz':  # hafif rüzgâr
        s = np.arange(N) / SR; koy(fx, suz(R.standard_normal(N), 220, 700) * (1 + .6 * np.sin(2 * np.pi * 3 * s / E['DUR'])), 0, .045)
    if STIL != 'film': return
    n = suz(R.standard_normal(N), 90, 3000); koy(fx, n, 0, .010)  # film gürültüsü
    for t in np.arange(0, E['DUR'], 1 / 12): koy(fx, suz(R.standard_normal(int(.012 * SR)), 1800, 5200), t, .030, -.1)  # makara tıkırtısı
    for a, z in E['terk']: [koy(fx, gum(50, .16), t, .55) or koy(fx, gum(46, .16), t + .20, .38) for t in np.arange(a + .1, z, .82)]  # kalp atışı
    ug = suz(R.standard_normal(N), 260, 900) * (1 + .5 * np.interp(np.arange(N) / SR, np.arange(0, E['DUR'] + 1, .25), R.uniform(0, 1, int(E['DUR'] * 4) + 5)[:len(np.arange(0, E['DUR'] + 1, .25))])); s = np.arange(N) / SR; g = np.zeros(N)
    for t in E['mat']: g += np.where(s > t, np.exp(-(s - t) / .5) * (1 - np.exp(-(s - t) / .08)), 0)
    t0 = E['geri'][0] - 6.4; g += np.clip((s - t0) / 1.2, 0, 1) * np.clip((E['geri'][0] - s) / 1.5, 0, 1) * .8; koy(fx, ug * g, 0, .16)  # salonun uğultusu
def sikkeler():
    f0 = R.uniform(1900, 3600, 430); son = {}
    for t, v, i, x in E['altin']:
        if t - son.get(i, -1) < .07: continue
        son[i] = t; g = min(1.2, (v / 7) ** 1.3); koy(altin, ton(f0[i], .05 + .07 * min(1, v / 9), ((1, 1, 1), (1.5, .5, .8), (2.76, .35, .5), (5.4, .12, .3))), t, .015 * g, float(np.clip(x / 6, -.7, .7)))
def seslendirme():
    for f, t, d in E['vo']:
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(D / f'assets/vo/{f}.mp3'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; koy(vo, yumusak(np.frombuffer(r, np.float32).astype(float)[:int(d * SR)], 480), t)
hamleler(); olaylar(); ortam(); sikkeler(); seslendirme()
if STIL == 'usta': fx, altin = yanki(fx), yanki(altin, 1.2, .12)
olc = pyln.Meter(SR); vo *= 10 ** ((-15.5 - olc.integrated_loudness(vo)) / 20); zarf = sosfiltfilt(butter(2, 9, fs=SR, output='sos'), np.abs(vo).max(1)); kis = 1 - .45 * np.clip(zarf / .10, 0, 1)
fps = 30; e = np.sqrt(np.add.reduceat((vo ** 2).max(1), np.arange(0, N, SR // fps)) / (SR // fps)); (D / f'uretim/zarf-{SURUM}.json').write_text(json.dumps({'fps': fps, 'v': [round(float(v), 3) for v in np.clip(e / np.percentile(e, 95), 0, 1)]}))
mix = vo + (fx * {'film': .50, 'cizgi': .58}.get(STIL, .8) + altin) * kis[:, None]; mix *= 10 ** ((-14.5 - olc.integrated_loudness(mix)) / 20); mix = np.where(np.abs(mix) > .6, np.sign(mix) * (.6 + .22 * np.tanh((np.abs(mix) - .6) / .22)), mix); wavfile.write(D / f'uretim/{STIL}.wav', SR, (mix * 32767).astype(np.int16))
rms = lambda b: float(np.sqrt((b ** 2).mean())); print(STIL, 'LUFS', round(olc.integrated_loudness(mix), 1), 'tepe', round(float(np.abs(mix).max()), 2), 'efekt/ses', round(rms(fx * .8 * kis[:, None]) / rms(vo), 2), 'altın/ses', round(rms(altin * kis[:, None]) / rms(vo), 2))
