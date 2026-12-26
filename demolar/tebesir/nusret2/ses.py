"""ses.py <anlatim.mp3> <muzik klasörü> <efekt klasörü> -> cikti/ses.wav
Anlatım önde ve kesintisiz; altında sahneye göre değişen beş müzik ve yalnız olayla ilgili gerçek kayıt efektleri. Kalem sesi yok, eklenmiş sessizlik yok."""
import glob, subprocess, sys, wave, numpy as np
from scipy.signal import fftconvolve
SR = 48000; SURE = 82.6; N = int(SURE * SR); T = np.arange(N) / SR; PATLAMA = 58.93; SES, MUZ, FX = sys.argv[1:4]; r = np.random.default_rng(6)
db = lambda g: 10 ** (g / 20)
bul = lambda k, ad: sorted(glob.glob(f'{k}/{ad}.*'))[0]


def oku(f, af='anull', k=2): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-af', af, '-ac', str(k), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, '<f4').astype(np.float64).reshape(-1, k)
v = oku(SES, 'highpass=f=75,equalizer=f=250:t=q:w=1.1:g=-1.5,equalizer=f=3600:t=q:w=1.2:g=1.5,acompressor=threshold=-22dB:ratio=2.2:attack=8:release=140,loudnorm=I=-15.5:TP=-2:LRA=7', 1)[:, 0]; v = np.r_[v, np.zeros(N)][:N]
yum = lambda z, n: fftconvolve(z, np.hanning(n) / np.hanning(n).sum(), 'same'); zarf = np.clip(yum(np.abs(v), int(.22 * SR)) / .05, 0, 1)
def sal(x, sure, kuru=1.0, islak=.35, lp=2600):  # kısa açık hava yankısı
    n = int(sure * SR); F = np.fft.rfftfreq(n, 1 / SR); h = np.stack([np.fft.irfft(np.fft.rfft(r.standard_normal(n)) / (1 + (F / lp) ** 2), n) * np.exp(-np.arange(n) / SR / sure * 5.5) for _ in (0, 1)], 1); h /= np.sqrt((h ** 2).sum(0)); y = np.stack([fftconvolve(x[:, i], h[:, i]) for i in (0, 1)], 1) * islak; y[:len(x)] += x * kuru; return y


KAT = dict(muzik=np.zeros((N, 2)), ortam=np.zeros((N, 2)), olay=np.zeros((N, 2)))
def ekle(kat, x, t, g, yon=0.0):
    i = int(round(t * SR)); j = max(0, -i); i = max(i, 0); n = min(len(x) - j, N - i)
    if n > 0: KAT[kat][i:i + n] += x[j:j + n] * db(g) * np.array([np.cos((yon + 1) * np.pi / 4), np.sin((yon + 1) * np.pi / 4)]) * 2 ** .5
def solma(x, a, b): n = len(x); t = np.arange(n) / SR; return x * (np.clip(t / max(a, .002), 0, 1) * np.clip((n / SR - t) / max(b, .002), 0, 1))[:, None]
def fx(ad, a=0.0, b=None, af='anull', gir=.004, cik=.05): x = oku(bul(FX, ad), af); x = x[int(a * SR):None if b is None else int(b * SR)]; return solma(x / max(np.abs(x).max(), 1e-6), gir, cik)
def dongu(ad, sure, af='anull', a=0.0, b=None, gir=.6, cik=.6):  # dikişsiz ortam sesi, RMS -20 dB
    x = oku(bul(FX, ad), af)[int(a * SR):None if b is None else int(b * SR)]; k = min(int(1.0 * SR), len(x) // 3); u = np.linspace(0, 1, k)[:, None]; y = x.copy(); m = int(sure * SR)
    while len(y) < m: y = np.vstack([y[:-k], y[-k:] * np.sqrt(1 - u) + x[:k] * np.sqrt(u), x[k:]])
    y = y[:m]; return solma(y / np.sqrt((y ** 2).mean()) * .1, gir, cik)


def dengele(x, hedef=.1, oran=.65):
    """Müziğin çok kısık yerlerini yavaşça açar, çok gür yerlerini kısar; ezginin yükselişi yine duyulur."""
    n = int(3.0 * SR); e = np.sqrt(np.maximum(yum(np.pad((x ** 2).mean(1), n, 'reflect'), n)[n:-n], 1e-9)); return x * (np.clip((hedef / e) ** oran, db(-6), db(13)))[:, None]


# ── Müzik: (parça, dosyada başlangıç, videoda başlangıç, bitiş, giriş, çıkış, dB) ──
from muzik_plan import PLAN
for ad, bas, a, b, g, c, d in PLAN:
    x = oku(bul(MUZ, ad))[int(bas * SR):int((bas + b - a) * SR)]; assert len(x) >= (b - a) * SR * .995, ad; k = np.abs(x).max(1); x = x / np.sqrt(np.mean(x[k > k.max() * .03] ** 2)) * .1; ekle('muzik', solma(dengele(x), g, c), a, d)
# ── Ortam ──
DENIZ = 'highpass=f=120,lowpass=f=6000'
for a, b, g in ((0, 2.7, -15), (4.9, 7.6, -17), (9.2, 15.9, -17), (17.8, 23.7, -15), (25.7, 29.6, -17), (34.3, 40, -16), (50.7, 59.6, -15), (59.6, 63.2, -13), (65.0, 70.9, -14), (75.2, SURE, -15)): ekle('ortam', dongu('425074', b - a, DENIZ, gir=.5, cik=.6), a, g)
for a, b, g, y in ((.2, 6, -14, .5), (9.6, 15.5, -15, -.5), (68.9, 71, -14, .4), (77, SURE, -17, .5)): ekle('ortam', dongu('174884', b - a, 'highpass=f=700,lowpass=f=7000'), a, g, y)
ekle('ortam', dongu('425044', 5.4, 'highpass=f=90,lowpass=f=1500', b=4.4, gir=1.0, cik=1.0), 29.2, -12)           # gece rüzgârı
ekle('ortam', dongu('328615', 9.4, 'lowpass=f=420', gir=1.6, cik=1.4), 30.6, -13, -.1)                                 # Nusret'in makinesi, boğuk
ekle('ortam', dongu('328615', 3.9, 'lowpass=f=520', gir=.5, cik=.6), 17.9, -13, -.2)                                   # tarama gemisi
ekle('ortam', dongu('253606', 8.2, 'lowpass=f=300,highpass=f=35', gir=1.0, cik=.3), 50.8, -12, .1)                      # zırhlıların makineleri
for a, b in ((5.0, 7.5), (39.9, 42.3), (45.4, 47.2)): ekle('ortam', dongu('423959', b - a, 'lowpass=f=700', gir=.35, cik=.4), a, -13)  # su altı
# ── Olaylar ──
boru = fx('420716', 0, 5.6, 'lowpass=f=1500', cik=1.2); ekle('olay', sal(boru, 2.6, .5, .8, 1500), .05, -25, .4); ekle('olay', sal(boru, 3.0, .4, .8, 1200), 9.55, -29, -.5); ekle('olay', sal(fx('420716', 0, 2.4, 'lowpass=f=1300', cik=1.2), 3.0, .4, .8, 1200), 79.9, -27, .2)
for t in (2.40, 47.18): ekle('olay', fx('426256', .0, .75, 'highpass=f=300', .02, .35), t, -19, .15)                                 # rapor kâğıdı
ekle('olay', sal(fx('386213', cik=.3, af='lowpass=f=3500'), 1.2), 5.42, -21, -.3); ekle('olay', sal(fx('386213', cik=.3, af='lowpass=f=4500'), .9), 21.18, -17, -.2)  # mayın zinciri, kesilen halat
for i, t in enumerate((36.98, 37.24, 37.50, 37.76, 38.02, 38.28, 38.54, 38.80)): ekle('olay', fx(('391948', '391949')[i % 2], af='lowpass=f=5000', cik=.2)[:int(.9 * SR)], t, -21 - (i % 3), .15 + .05 * i)  # suya inen mayınlar
for t, ad, g, y in ((52.70, '186951', -15, .5), (53.00, '161342', -16, -.5), (53.32, '186925', -16, .55), (53.64, '186951', -15, -.45)): ekle('olay', sal(fx(ad, af='lowpass=f=1700', cik=.3), 2.0, .8, .7, 1200), t, g, y)   # uzaktan top atışı
P = PATLAMA; ekle('olay', sal(fx('182429', cik=.4), 2.8, 1, .45, 2200), P, -4.5); ekle('olay', fx('418970', af='lowpass=f=900', cik=1.5), P, -6); ekle('olay', fx('343451', af='lowpass=f=140', cik=.8), P, -6); ekle('olay', fx('265625', .75, 5.5, 'lowpass=f=1400', cik=2), P + .05, -13)
ekle('olay', fx('417752', .4, 4.5, 'highpass=f=200', .15, 1.6), P + .55, -19, -.2); ekle('olay', fx('417545', .2, 3.5, 'highpass=f=250', .1, 1.4), P + .95, -21, .3)   # havaya kalkan suyun düşüşü
GICIR = 'asetrate=48000*0.34,aresample=48000,lowpass=f=1300,highpass=f=60'; ekle('olay', sal(fx('433749', af=GICIR, gir=.1, cik=.6), 2.4, .6, .8, 1100), 60.15, -17, -.2); ekle('olay', sal(fx('399453', af='asetrate=48000*0.30,aresample=48000,lowpass=f=1100,highpass=f=60', gir=.1, cik=.6)[:int(2.6 * SR)], 2.4, .6, .8, 1000), 61.2, -19, .25)   # yatan gövde
ekle('olay', dongu('411761', 1.9, 'lowpass=f=1800', gir=.4, cik=.7), 61.3, -9, .1)                                    # kabarcıklar
ekle('olay', sal(fx('161342', af='lowpass=f=1100', cik=.3), 2.4, .5, .9, 900), 63.15, -20, .4)
for t, ad, y in ((67.58, '182429', -.3), (68.06, '265625', .3)): ekle('olay', sal(fx(ad, af='lowpass=f=2600', cik=.5)[:int(3 * SR)], 2.4, .9, .6, 1600), t - (.86 if ad == '265625' else 0), -11, y); ekle('olay', fx('343451', af='lowpass=f=140', cik=.8), t, -13)
import ders as D  # sayfa geçişleri: çok hafif hava sesi
hava = fx('425704', 0, .42, 'highpass=f=160,lowpass=f=1800', .03, .2)
for c in D.SEKME[1:]:
    if c['p'] != 'patla': ekle('olay', hava, c['a'] - .20, -27 + r.uniform(-1, 1), .15)
# ── Karışım: anlatım konuşurken müzik ve efekt geri çekilir ──
m = KAT['muzik'] * (1 - .42 * zarf)[:, None] * (1 - .55 * np.exp(-np.clip(T - P, 0, None) / 1.1) * (T >= P))[:, None]; o = KAT['ortam'] * (1 - .35 * zarf)[:, None]; soz = ((T > 59.10) & (T < 59.74)).astype(float); e = KAT['olay'] * (1 - .38 * zarf)[:, None] * (1 - .60 * yum(soz, int(.10 * SR)))[:, None]; x = v[:, None] + m + o + e
x *= (np.clip(T / .01, 0, 1) * np.clip((SURE - T) / .5, 0, 1))[:, None]; L = lambda q: 20 * np.log10(np.sqrt(np.mean(q ** 2)) + 1e-9); kon = zarf > .6
print('konuşurken dB: ses %.1f müzik %.1f ortam %.1f efekt %.1f | arada müzik %.1f' % (L(v[kon]), L(m[kon]), L(o[kon]), L(e[kon]), L(m[zarf < .15])))
np.save('cikti/katman.npy', np.stack([v, m.mean(1), o.mean(1), e.mean(1)]).astype(np.float32)[:, ::8]); w = wave.open('cikti/ham.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x * .5, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
subprocess.run('ffmpeg -v error -y -i cikti/ham.wav -af volume=6.5dB,alimiter=limit=0.80:attack=4:release=80:level=false,loudnorm=I=-14:TP=-1.2:LRA=11 -ar 48000 -ac 2 cikti/ses.wav'.split(), check=True)
