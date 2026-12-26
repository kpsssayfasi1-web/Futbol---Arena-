"""Filmin bütün sesi: anlatım + müzik + tahta sesleri + deniz. ses/ses.py <malzeme klasörü>
Çıktı: cikti/ses.wav, cikti/zarf.json (maskot dudakları)."""
import json, subprocess, sys, os, re
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
sys.path.insert(0, os.path.dirname(__file__)); import muzik
SR, K = 48000, sys.argv[1]; NPM = K + '/npm'; KEN = NPM + '/x_game-sound-effects-0.2.6.tgz/package/public/sounds/'; FM = NPM + '/x_fastmotion-sfx-0.7.0.tgz/package/sounds/'
D = json.load(open('cikti/olaylar.json')); T = D['T']; N = int(T * SR)
def yukle(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
def suz(x, tip, f): return sosfilt(butter(2, f, tip, fs=SR, output='sos'), x, axis=0)
def db(a): return 20 * np.log10(np.sqrt((a ** 2).mean()) + 1e-9)
def tepe(x): return x / (np.abs(x).max() + 1e-9)
def hiz(x, r): i = np.arange(int(len(x) / r) - 1) * r; return np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
def bul(ad):
    for k, _, f in os.walk(KEN):
        if ad + '.mp3' in f: return os.path.join(k, ad + '.mp3')
    raise FileNotFoundError(ad)
ALT = {k: np.zeros((N, 2)) for k in ('ses', 'tahta', 'efekt', 'deniz')}
def koy(b, x, t, g=1., pan=0.):
    a = int(t * SR); x = x * g * np.array([1 - max(0, pan), 1 + min(0, pan)])
    if a < 0: x, a = x[-a:], 0
    x = x[:max(0, N - a)]; ALT[b][a:a + len(x)] += x
def vurus(x):  # sesi vuruş anından başlat
    m = np.abs(x).max(1); return x[max(0, int(np.argmax(m > .25 * m.max())) - int(.002 * SR)):]
# --- anlatım
for r in D['replik']:
    x = yukle(f"{K}/vo/{r['no']}.mp3"); x = suz(x, 'high', 75); koy('ses', x / (np.sqrt((x[np.abs(x).max(1) > .02] ** 2).mean()) + 1e-9) * .13, r['at'])
v = ALT['ses'].mean(1); kare = SR // 60; z = np.sqrt((v[:len(v) // kare * kare].reshape(-1, kare) ** 2).mean(1)); json.dump([round(float(q), 3) for q in np.clip(z / np.percentile(z[z > .01], 92), 0, 1)], open('cikti/zarf.json', 'w'))
# --- tahtanın "tok" sesi: gerçek ahşap vuruş + gövde
W = [vurus(yukle(bul(f'impactWood_medium_00{i}'))) for i in range(5)]; H = [vurus(yukle(bul(f'impactWood_heavy_00{i}'))) for i in range(5)]
oda = np.random.default_rng(2).standard_normal((int(.28 * SR), 2)) * np.exp(-np.arange(int(.28 * SR)) / SR * 22)[:, None]; oda = suz(oda, 'band', [250, 3500]); oda /= np.sqrt((oda ** 2).sum(0))
AGIR = {'p': .95, 'n': .9, 'b': .86, 'r': .8, 'q': .76, 'k': .74}; TAS = {'N': 'n', 'B': 'b', 'Q': 'q', 'K': 'k', 'R': 'r', 'O': 'k'}
def tok(t, tas, g, i):
    x = tepe(hiz(H[i % 5], AGIR[tas] * 1.02)); y = tepe(hiz(W[(i + 2) % 5], AGIR[tas])); n = max(len(x), len(y)); s = np.zeros((n + len(oda), 2)); s[:len(x)] += x * .75; s[:len(y)] += y * .55
    z = np.arange(int(.09 * SR)) / SR; s[:len(z)] += (np.sin(2 * np.pi * (150 * z - 260 * z * z)) * np.exp(-z * 48) * .55)[:, None]; w = np.stack([fftconvolve(s[:, c], oda[:, c]) for c in (0, 1)], 1)[:len(s)]; koy('tahta', s + w * .22, t - .002, g)
kopuk = suz(tepe(yukle(bul('splash-3'))), 'high', 900)[:int(.9 * SR)]; kopuk *= np.exp(-np.arange(len(kopuk)) / SR * 4)[:, None]
for i, h in enumerate(D['hamle']):
    tas = TAS.get(h['san'][0], 'p'); mat = h['san'].endswith('#'); tok(h['t'], tas, .62 if h['al'] or mat else .50, i)
    if h['san'] == 'O-O': tok(h['t'] + .20, 'r', .42, i + 3)
    if h['al']: koy('efekt', kopuk, h['t'] - .30, .16)
    if tas in 'bq': f = suz(tepe(yukle(FM + 'foley/foley-wood-slide.flac')), 'low', 3000); koy('efekt', f, h['t'] - min(.5, len(f) / SR), .10)
# --- misina: gergin tel
def tel(t, f, g, s=1.1):
    z = np.arange(int(s * SR)) / SR; y = sum(np.sin(2 * np.pi * f * n * z * (1 + .0004 * n * n)) / n ** 1.25 * np.exp(-z * (2.6 + 1.5 * n)) for n in range(1, 11)); koy('efekt', np.stack([y, np.roll(y, 220)], 1) * np.minimum(1, z / .002)[:, None], t, g)
for h in D['hamle']:
    if h['san'] in ('h5', 'Qh4', 'Qh5', 'Qxh5', 'Qh1#'): tel(h['t'] + .01, {'h5': 146.8, 'Qh4': 185., 'Qh5': 116.5, 'Qxh5': 220., 'Qh1#': 246.9}[h['san']], .13)
FX = lambda y: tepe(yukle(FM + y + '.flac'))
for t in D['misina']: koy('efekt', FX('risers-and-fallers/riser-1s-soft'), t - .02, .20)
for t in D['misinaAcik']: tel(t, 246.9, .20, 1.6); koy('efekt', FX('booms-and-bass/boom-hit-soft'), t, .22)
x = FX('reverse-whooshes/reverse-whoosh-medium-strong'); koy('efekt', x, D['KES']['sabah'] - len(x) / SR, .30)
mat = [h['t'] for h in D['hamle'] if h['san'] == 'Qh1#']; koy('efekt', FX('booms-and-bass/boom-hit-medium'), min(mat), .34); koy('efekt', FX('booms-and-bass/boom-hit-medium'), max(mat), .36); koy('efekt', FX('booms-and-bass/boom-hit-soft'), 59.88, .24); koy('efekt', FX('booms-and-bass/boom-hit-strong'), muzik.FINAL, .42)
r4 = FX('risers-and-fallers/riser-4s-soft'); koy('efekt', r4, 59.88 - len(r4) / SR, .15)
for q in D['rozet']:
    if q['ad'] in ('kilit', '!!', 'kanca'): koy('efekt', FX('digital/digital-blip-subtle') if q['ad'] != 'kilit' else tepe(W[1])[:int(.12 * SR)], q['t'], .07 if q['ad'] != 'kilit' else .16)
# --- deniz
dal = [suz(tepe(yukle(bul(f'ocean_wave-{i}'))), 'low', 5000) for i in (1, 2, 3, 4)]; t, i = -1., 0
while t < T:
    x = dal[i % 4]; n = len(x); e = min(n // 3, int(1.2 * SR)); z = np.ones(n); z[:e] = np.linspace(0, 1, e) ** .5; z[-e:] = np.linspace(1, 0, e) ** .5; koy('deniz', x * z[:, None], t, .035, (-.3, .3)[i % 2]); t += max(.8, (n - e) / SR); i += 1
# --- karışım: konuşurken müzik iner
m = muzik.yap(NPM, T, D['KES'], min(mat)); m = suz(m, 'high', 38); sf.write('cikti/muzik.wav', m * .8, SR)
c = np.abs(v); w = int(.05 * SR); c = np.convolve(c, np.ones(w) / w, 'same')[::480]; e = np.zeros(len(c)); q = 0.
for i, a in enumerate(np.clip(c / .045, 0, 1)): q = a if a > q else q + (a - q) * .022; q = 0. if i * .01 > muzik.FINAL - .03 else q; e[i] = q
duck = np.interp(np.arange(N), np.arange(len(e)) * 480, 10 ** (-e * 8.5 / 20)); orta = suz(m, 'band', [900, 3600]); m = m - orta * (1 - duck)[:, None] * .45
g_m = np.interp(np.arange(N) / SR, [0, 5.5, 6.6, 16, 25, 38, 50, 60.4, 60.5, T], [.46, .46, 1.0, .98, .80, .60, .44, .42, .62, .62])
# her cümlede konuşma bandında en az HEDEF dB fark
HEDEF = 10.5; bant = lambda q: suz(q, 'band', [300, 3400]); vb, ek = bant(ALT['ses']), np.zeros(N); mb = bant(m * (duck * g_m)[:, None])
for r in D['replik']:
    a, b = int(r['at'] * SR), int(min(muzik.SON, r['at'] + r['sure']) * SR); ek[a:b] = max(0., HEDEF - (db(vb[a:b]) - db(mb[a:b])))
w = int(.18 * SR); ek = np.convolve(ek, np.hanning(w) / np.hanning(w).sum(), 'same'); g_m = g_m * 10 ** (-ek / 20)
y = ALT['ses'] + m * (duck * g_m)[:, None] + ALT['tahta'] * 1. + ALT['efekt'] + ALT['deniz']
s = np.ones(N); s[-int(.6 * SR):] = np.linspace(1, 0, int(.6 * SR)) ** 1.4; y *= s[:, None]; sf.write('cikti/ham.wav', y * .5, SR, subtype='FLOAT')
o = subprocess.run(['ffmpeg', '-hide_banner', '-i', 'cikti/ham.wav', '-af', 'loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; I = float(re.search(r'"input_i" : "([-\d.]+)"', o)[1])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'cikti/ham.wav', '-af', f'volume={-14 - I}dB,alimiter=limit=0.84:attack=3:release=60:level=0', '-ar', '48000', '-c:a', 'pcm_s16le', 'cikti/ses.wav'], check=True)
kon = np.repeat(z_ := (c > .02), 480)[:N]; print('konuşurken: ses %.1f dB, müzik %.1f, tahta tepe %.2f' % (db(ALT['ses'][:len(kon)][kon]), db((m * (duck * g_m)[:, None])[:len(kon)][kon]), np.abs(ALT['tahta']).max()))
mb = bant(m * (duck * g_m)[:, None])
for r in D['replik']:
    a, b = int(r['at'] * SR), int((r['at'] + r['sure']) * SR); print(r['no'], 'anlatım-müzik farkı (300-3400 Hz): %.1f dB' % (db(vb[a:b]) - db(mb[a:b])))
if '--ayri' in sys.argv: sf.write('cikti/tahta.wav', ALT['tahta'] * .5, SR)
for a in range(0, int(T), 5): print(a, 'müzik %.1f' % db((m * (duck * g_m)[:, None])[a * SR:(a + 5) * SR]), 'ses %.1f' % db(ALT['ses'][a * SR:(a + 5) * SR]), end=' | ')
