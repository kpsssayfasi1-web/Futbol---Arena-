"""Grieg, "Dağ Kralının Salonunda" (1875, kamu malı): Chesslab düzenlemesi.
Gerçek çalgı kayıtlarıyla (VSCO-2-CE, CC0) nota nota kurulur; tempo eğrisi filme göre hesaplanır."""
import glob, os, re
import numpy as np, soundfile as sf
from scipy.signal import fftconvolve, butter, sosfilt
SR = 48000
PC = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
BAS, SON = 6.60, 59.88            # ana bölümün başı ve sonu (sn)
FINAL = 60.56                     # "Şah mat." sessizlikte duyulur, orkestra hemen ardından vurur
VURUS = 128                       # 4 tur x 8 ölçü x 4 vuruş; tempo iki katına çıkar
def an(b): return BAS + (SON - BAS) * np.log2(1 + b / VURUS)


def oku(p):
    x, r = sf.read(p, always_2d=True); x = x[:, :2] if x.shape[1] > 1 else np.repeat(x, 2, 1)
    m = np.abs(x).max(1); o = max(0, int(np.argmax(m > .06 * m.max())) - int(.004 * r)); return x[o:o + int(5 * r)].astype(np.float32), r


class Calgi:
    def __init__(self, desen, perde, atak=0.0):
        self.d, self.atak, self.c = {}, atak, {}
        for p in sorted(glob.glob(desen)):
            k = perde(os.path.basename(p))
            if k: self.d.setdefault(k[0], {}).setdefault(k[1], []).append(p)
        assert self.d, desen
        self.n = 0

    def nota(self, midi, sure, guc, birak=.12):
        k = min(self.d, key=lambda m: (abs(m - midi), m)); kat = sorted(self.d[k]); v = kat[min(len(kat) - 1, int(guc * len(kat)))]
        p = self.d[k][v][self.n % len(self.d[k][v])]; self.n += 1
        if p not in self.c: self.c[p] = oku(p)
        x, r = self.c[p]; x = x[int(self.atak * r):]; h = 2 ** ((midi - k) / 12) * r / SR; n = min(int((sure + birak * 3) * SR), int((len(x) - 2) / h)); i = np.arange(n) * h
        y = np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1); z = np.arange(n) / SR
        y *= (np.where(z < sure, 1, np.exp(-(z - sure) / birak * 2.2)) * np.minimum(1, z / .004))[:, None]
        t = np.sqrt((y[:int(.35 * SR)] ** 2).mean()) + 1e-6; return y * (.12 / t) * guc


def adli(b):
    m = re.search(r'_([A-G]#?)(\d)_v(\d)', b); return (12 * (int(m[2]) + 2) + PC[m[1]], int(m[3])) if m else None


def calgilar(kok):
    v = kok + '/ms*/package/VSCO-2-CE/'
    return dict(spic=Calgi(v + 'Strings/Cello Section/spic/*.wav', adli), cel=Calgi(v + 'Strings/Cello Section/susvib/*.wav', adli, .02), vln=Calgi(v + 'Strings/Violin Section/susVib/*.wav', adli, .05),
        korno=Calgi(v + 'Brass/F Horn/sus/*.wav', adli, .02), trb=Calgi(v + 'Brass/Tenor Trombone/sus/*.wav', adli, .02), tuba=Calgi(v + 'Brass/Tuba/sus/*.wav', adli, .02),
        pia=Calgi(v + 'Keys/Upright Piano/*.wav', lambda b: (21 + 2 * int(b[-7:-4]), 1)), timp=Calgi(v + 'Percussion/Timpani/*.wav', lambda b: ({'1': 29.8, '3': 37.3, '5': 42.3}[b[7]], 3)),
        davul=Calgi(v + 'VSCO 1 Percussion/drums/bass/*.wav', lambda b: (60, {'mp': 1, 'ff': 2, 'fff': 3}[b.split('_')[1]])))


# ezgi: (vuruş, uzunluk, si'den yarım ses uzaklığı); her ölçü 4 vuruş
def _olcu(b, d): return [(b * 4 + i * .5, .5, n) for i, n in enumerate(d) if n is not None]
_A = [[0, 2, 3, 5, 7, 3, 7, None], [6, 2, 6, None, 5, 1, 5, None], [0, 2, 3, 5, 7, 3, 7, 12], [10, 7, 3, 7, 10, None, None, None]]
_B = [[7, 9, 11, 12, 14, 11, 14, None], [15, 11, 15, None, 14, 11, 14, None], [7, 9, 11, 12, 14, 11, 14, None], [15, 11, 15, None, 14, None, None, None]]
EZGI = [x for b, d in enumerate(_A + _B) for x in _olcu(b, d)]
# her yarım ölçünün bası ve akoru (si'den uzaklık)
AKOR = [(0, (0, 3, 7)), (0, (0, 3, 7)), (2, (2, 6, 9)), (1, (1, 5, 8)), (0, (0, 3, 7)), (0, (0, 3, 7)), (3, (3, 7, 10)), (3, (3, 7, 10)),
        (7, (2, 7, 11)), (7, (2, 7, 11)), (3, (3, 7, 11)), (7, (2, 7, 11)), (7, (2, 7, 11)), (7, (2, 7, 11)), (3, (3, 7, 11)), (7, (2, 7, 11))]
SI = 47


def yanki(x, sure=1.7, oran=.20):
    rng = np.random.default_rng(5); n = int(sure * SR); z = np.arange(n) / SR; ir = rng.standard_normal((n, 2)) * np.exp(-z * 6.9 / sure)[:, None] * np.minimum(1, z / .018)[:, None]
    ir = sosfilt(butter(2, [180, 5200], 'band', fs=SR, output='sos'), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0)); w = np.stack([fftconvolve(x[:, c], ir[:, c]) for c in (0, 1)], 1)[:len(x)]; return x + w * oran * 2.2


def yap(kok, T, kes, mat1):
    C = calgilar(kok); N = int((T + 1) * SR); y = np.zeros((N, 2)); rng = np.random.default_rng(3)
    def koy(c, t, m, s, g, pan=0., kaz=1., birak=.12):
        a = int((t + rng.normal(0, .003)) * SR); q = C[c].nota(m, s, min(.99, g), birak) * kaz * np.array([1 - max(0, pan), 1 + min(0, pan)])
        if a < 0: q, a = q[-a:], 0
        q = q[:max(0, N - a)]; y[a:a + len(q)] += q
    def tur(zaman, ezgi, akor0, k, g):   # k: tur (0..3), g: güç
        for b, u, n in ezgi:
            t, s = zaman(b), (zaman(b + u) - zaman(b)); son = 1.12 if (b % 1) == 0 else .92
            koy('spic', t, SI + n, s * .9, g * son, -.25, 1.0); koy('pia', t, SI + 12 + n, s * .8, .5 * g * son + .1, .15, .50 + .12 * k)
            if k >= 1: koy('spic', t, SI + 12 + n, s * .9, g * son, .2, .8)
            if k >= 2: koy('vln', t - .02, SI + 12 + n, s * .85, g * son, -.4, .55, .07); koy('pia', t, SI + 24 + n, s * .7, .5 * g, .3, .42)
            if k >= 3: koy('vln', t - .02, SI + 24 + n, s * .85, g * son, -.35, .60, .07); koy('trb', t - .01, SI + n, s * .8, g, .3, .50, .06)
        for v in sorted({int(b) for b, _, _ in ezgi} | {int(max(b for b, _, _ in ezgi)) + 1}):
            bas, ak = AKOR[(akor0 + v // 2) % 16]; t, s = zaman(v), zaman(v + 1) - zaman(v); alt = bas if v % 2 == 0 else (bas - 5 if bas >= 5 else bas + 7) ; bm = SI - 12 + alt; bm = bm - 12 if bm > 47 else bm
            koy('cel', t, bm, s * .32, .55 * g + .1, 0, .85, .10); koy('pia', t, bm, s * .4, .5 * g, 0, .5)
            if k >= 2: koy('tuba', t, bm, s * .5, g * .7, .1, .5, .08)
            if k >= 1:
                for j, n in enumerate(ak): koy('korno', zaman(v + .5) - .015, SI + 7 + (n + 5) % 12, s * .26, .5 * g, .35 - .2 * j, .30 + .05 * k, .07)
            if k == 1 and v % 4 == 0: koy('timp', t, SI - 12 if bas in (0, 3) else SI - 5, .5, .5 * g, 0, .55, .25)
            if k == 2 and v % 2 == 0: koy('timp', t, SI - 12 if bas in (0, 3) else SI - 5, .4, .7 * g, 0, .7, .2)
            if k == 3:
                koy('timp', t, SI - 12 if v % 2 == 0 else SI - 5, .3, g, 0, .75, .16)
                if v % 2 == 0: koy('davul', t, 60, .4, .8 * g, 0, .65, .25)
    def vur(t, g, uz):                   # tutti si minör
        for c, notalar, k in (('spic', (35, 47, 59, 71), .9), ('cel', (35, 47, 54), .8), ('vln', (62, 66, 71, 78, 83), .5), ('korno', (54, 59, 62), .6), ('trb', (47, 54, 59), .7), ('tuba', (35,), .9), ('pia', (23, 35, 47, 59, 62, 66, 71), .5), ('timp', (35, 42), 1.), ('davul', (60,), 1.3)):
            for m in notalar: koy(c, t, m, uz, g, 0, k, .5)
    # kanca: iki hızlı ölçü, mat inişinde tutti, sonra gergin koşu
    k1 = lambda b: .02 + (mat1 - .02) * b / 8
    tur(k1, [e for e in EZGI if e[0] < 8], 0, 2, .62); vur(mat1, .8, .55)
    k2 = lambda b: mat1 + .42 + (kes['sar'] - mat1 - .42) * b / 6
    tur(k2, [(b, u, n) for b, u, n in EZGI if b < 6], 0, 1, .45)
    # ana bölüm: dört tur, her turda yeni çalgılar
    for k in range(4):
        for h in range(2): tur(lambda b, k=k, h=h: an(k * 32 + h * 16 + b), [(b - 16 * h, u, n) for b, u, n in EZGI if 16 * h <= b < 16 * h + 16], 8 * h, k, [.34, .50, .66, .88][k] + .05 * h)
    vur(FINAL, .98, .75)
    for m, c, kz in ((35, 'timp', 1.), (35, 'tuba', .7), (47, 'trb', .5), (35, 'cel', .9), (47, 'spic', .9), (23, 'pia', .8)): koy(c, FINAL + .84, m, .6, .85, 0, kz, .5)
    y = yanki(y)
    # geri sarma: kancadaki müzik tersten ve hızlanarak
    a, b = int(kes['sar'] * SR), int(kes['sabah'] * SR); src = y[int((kes['sar'] - 2.6) * SR):a][::-1].copy(); u = np.linspace(0, 1, b - a); i = (u ** 1.35) * (len(src) - 2); g = np.stack([np.interp(i, np.arange(len(src)), src[:, c]) for c in (0, 1)], 1)
    y[a:b] = g * (.75 * np.minimum(1, (1 - u) * 6))[:, None]; e = int(.05 * SR); ge = np.minimum(1, np.arange(int(.18 * SR)) / (.18 * SR)); ku = y[b:b + len(ge)]; ku *= ge[:, None]
    y = np.tanh(y / (np.abs(y).max() * .8) * 1.1) / np.tanh(1.1 / .8); return y[:int(T * SR)]
