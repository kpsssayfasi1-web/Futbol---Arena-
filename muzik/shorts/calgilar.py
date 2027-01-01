# -*- coding: utf-8 -*-
"""Shorts müziğinin çalgıları: her ses matematikle, sıfırdan üretilir (yalnız numpy). Kayıt ya da örnek ses yoktur.

Çalgılar tek kanallı float32 döndürür, en yüksek değeri `guc` kadardır. Aynı nota iki kez çalınınca `cesit` başka bir
vuruş verir; gerçek bir çalgıcıda da iki vuruş birbirinin aynısı değildir."""
from functools import lru_cache
import zlib
import numpy as np

SR = 48000
PI2 = 2 * np.pi


def zar(*anahtar):
    return np.random.default_rng(zlib.crc32("|".join(map(str, anahtar)).encode()))


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def sure(sn):
    return np.arange(int(sn * SR), dtype=np.float32) / SR


def suz(x, noktalar):
    """Frekansa göre kazanç: noktalar = [(Hz, dB)]. Çalgı gövdesi ve eşitleme için."""
    n = 1 << int(np.ceil(np.log2(len(x) + 2048)))
    f = np.maximum(np.fft.rfftfreq(n, 1 / SR), 1.0)
    fr, db = zip(*noktalar)
    g = (10 ** (np.interp(np.log(f), np.log(fr), db) / 20)).astype(np.float32)
    g = g if x.ndim == 1 else g[:, None]
    return np.fft.irfft(np.fft.rfft(x, n, axis=0) * g, n, axis=0)[:len(x)].astype(np.float32)


def bant(x, alt, ust, egim=24):
    """Yumuşak kenarlı bant: dışarıda oktav başına `egim` dB düşer."""
    return suz(x, [(alt / 16, -4 * egim), (alt, -3), (min(alt * 1.5, ust), 0), (max(ust / 1.5, alt * 1.5), 0), (ust, -3), (ust * 16, -4 * egim)])


def bitir(y, guc, atak=0.001, birak=0.02):
    a, b = max(1, int(atak * SR)), max(1, int(birak * SR))
    y = y - y.mean()
    y[:a] *= np.linspace(0, 1, a, dtype=np.float32)
    y[-b:] *= np.linspace(1, 0, b, dtype=np.float32) ** 1.5
    return (y * guc / (np.abs(y).max() + 1e-9)).astype(np.float32)


def boz(x, kazanc, egik=0.0):
    """Amfi bozulması. Dört kat sık örnekte yapılır, bu yüzden dijital cızırtı çıkarmaz."""
    n = 1 << int(np.ceil(np.log2(len(x) + 512)))
    F = np.fft.rfft(x, n)
    G = np.zeros(2 * n + 1, complex)
    G[:len(F)] = F
    y = np.tanh(kazanc * (np.fft.irfft(G, 4 * n) * 4 + egik))
    F = np.fft.rfft(y - y.mean())[:n // 2 + 1]
    return (np.fft.irfft(F, n) / 4)[:len(x)].astype(np.float32)


# ---------------- telli çalgılar ----------------
GOVDE = dict(
    piyano=[(40, -6), (110, 1), (250, 2), (500, 0), (1000, -1), (2200, -4), (4500, -12), (9000, -30)])


def _tel(f, sn, vurus, B, sonum, parlak, govde, ciftler, r):
    """Çekilen ya da vurulan tel: her titreşim kendi hızında söner, çift tel hafif vuruşum yapar."""
    N = int(min(48, 9500 / f))
    n = np.arange(1, N + 1)
    fn = n * f * np.sqrt(1 + B * n * n)
    fr, db = zip(*GOVDE[govde])
    gen = np.abs(np.sin(n * np.pi * vurus)) / n ** 0.9 * np.exp(-n / parlak) * 10 ** (np.interp(np.log(fn), np.log(fr), db) / 20)
    t, y = sure(sn), 0
    for k in range(N):
        d = sonum[0] + sonum[1] * (fn[k] / 1000) ** 1.1
        boy = min(len(t), int(9.5 / (0.4 * d) * SR))
        tt = t[:boy]
        s = np.zeros(len(t), np.float32)
        for oran, g, dd in ciftler:
            s[:boy] += g * np.sin(PI2 * fn[k] * oran * tt + r.uniform(0, 0.5)) * np.exp(-d * dd * tt)
        y = y + gen[k] * s
    return y


@lru_cache(4096)
def piyano(midi, sn, guc=1.0, cesit=0):
    """Keçeli piyano: tokmak yumuşak, üç tel birbirine çok yakın akortlu, mekanizmanın hafif tıkırtısı var."""
    r, f = zar("py", midi, cesit), hz(midi)
    boy = min(sn + 0.35, 4.5)
    oct_ = (midi - 48) / 12
    y = _tel(f, boy, 0.121, 1.2e-4 * 2 ** oct_, (0.55 * 1.5 ** oct_, 1.1), 3.2 + 8 * guc, "piyano", ((1, 0.5, 1.0), (1.00035, 0.4, 0.8), (0.9996, 0.3, 0.3)), r)
    t = sure(boy)
    y = y / np.abs(y).max()
    y = y + 0.05 * bant(r.standard_normal(len(t)).astype(np.float32), 180, 900) * np.exp(-t * 60)
    kes = int(sn * SR)
    if kes < len(y):
        y[kes:] *= np.exp(-np.arange(len(y) - kes) / SR * 14)
    return bitir(y, guc, 0.003, 0.05)


# ---------------- analog synth ----------------
def _suzgec(f, fc, rez):
    """Dört kutuplu analog süzgecin büyüklüğü."""
    w = f / fc
    return np.abs((1 + rez) / ((1 + 1j * w) ** 4 + rez))


@lru_cache(4096)
def analog(midi, sn, guc=1.0, cesit=0, dalga="testere", ac=1800, kapa=400, hiz=9.0, rez=1.2, kat=3, acik=9, atak=0.004, birak=0.09, tut=0.8, yan=0, kay=0, titre=0.0):
    """Analog synth: süzgeç zarfla açılıp kapanır. Bant dışı ses hiç üretilmez, bu yüzden dijital cızırtı olmaz."""
    r, f = zar("an", midi, cesit, yan, dalga), hz(midi)
    boy = sn + birak
    t = sure(boy)
    tk = np.arange(0, len(t) + 256, 256) / SR
    fc = kapa + (ac * (0.55 + 0.45 * guc) - kapa) * np.exp(-hiz * tk) * np.minimum(1, tk / max(atak, 1e-3) + 0.02)
    N = int(min(44, 9000 / f, 6 * max(ac, kapa) / f + 3))
    sapma = np.linspace(-acik, acik, kat) if kat > 1 else np.zeros(1)
    yol = kay * np.clip((t - 0.45 * sn) / (0.35 * sn), 0, 1) + titre * np.sin(PI2 * 5.4 * t) * np.clip((t - 0.18) / 0.25, 0, 1)
    ana = (PI2 * f * np.cumsum(2.0 ** (yol / 12)) / SR).astype(np.float64)
    faz = [(ana * 2 ** (c / 1200), r.uniform(0, PI2)) for c in sapma + r.uniform(-1, 1, len(sapma))]
    y, ti = np.zeros(len(t), np.float32), np.arange(len(t)) / 256
    for h in range(1, N + 1):
        if dalga == "kare" and h % 2 == 0:
            continue
        g = np.interp(ti, np.arange(len(tk)), _suzgec(h * f, fc, rez)).astype(np.float32) / h
        if g.max() < 2e-4:
            continue
        y += g * sum(np.sin(h * (p + q)) for p, q in faz)
    zarf = np.minimum(1, t / atak) * (tut + (1 - tut) * np.exp(-t * 7))
    kes = int(sn * SR)
    zarf[kes:] *= np.exp(-np.arange(len(t) - kes) / SR * 5 / birak)
    return bitir(np.tanh(1.1 * y / np.abs(y).max() * 1.2) * zarf, guc, 0.001, 0.01)


def _govde(midi, boy, sn, kay=0, birak=70):
    t = sure(boy)[:int(boy * SR)]
    yol = kay * np.clip((t - 0.45 * sn) / (0.35 * sn), 0, 1)
    return np.sin(PI2 * hz(midi) * np.cumsum(2.0 ** (yol / 12)) / SR) * np.minimum(1, t / 0.004) * np.exp(-np.maximum(0, t - sn) * birak)


@lru_cache(4096)
def kosan(midi, sn, guc=1.0, cesit=0):
    """Koşan bas: sert, kısa, at nalı gibi."""
    u = analog(midi, min(sn, 0.17), guc, cesit, "testere", 2300, 260, 22, 2.2, 2, 7, 0.002, 0.04, 0.9)
    return bitir(0.55 * boz(u / guc, 2.6, 0.1) + 0.55 * _govde(midi, len(u) / SR, min(sn, 0.17)), guc, 0.0015, 0.01)


@lru_cache(4096)
def fuzz(midi, sn, guc=1.0, cesit=0):
    """Bozulmuş bas: hırlayan orta sesler, altında temiz gövde. Telefonda da sert duyulur."""
    u = analog(midi, sn, guc, cesit, "testere", 3200, 300, 8, 3.2, 3, 14, 0.002, 0.05, 1.0)
    k = analog(midi + 12, sn, guc, cesit, "kare", 2200, 350, 11, 2.0, 2, 9, 0.002, 0.05, 0.9)
    y = boz(u / guc + 0.45 * k / guc, 7.0, 0.12)
    y = suz(y, [(60, -24), (110, -6), (200, 0), (700, 2), (1500, 1), (3200, -3), (5500, -14), (9000, -34)])
    return bitir(y / np.abs(y).max() * 0.75 + 0.6 * _govde(midi, len(u) / SR, sn), guc, 0.001, 0.01)


@lru_cache(4096)
def hiddet(midi, sn, guc=1.0, cesit=0):
    """Uzun, akortları birbirini döven karanlık bas: içeriden kaynayan öfke."""
    u = analog(midi, sn, guc, cesit, "testere", 1100, 700, 0.9, 0.8, 4, 24, 0.02, 0.10, 1.0)
    return bitir(suz(boz(u / guc, 3.0, 0.1), [(50, -20), (100, -3), (200, 0), (900, 0), (2500, -8), (6000, -30)]), guc, 0.01, 0.03)


@lru_cache(4096)
def sekiz(midi, sn, guc=1.0, cesit=0, kay=0):
    """808: uzun, kalın bas davul; notadan notaya kayar."""
    boy = sn + 0.05
    t = sure(boy)
    yol = kay * np.clip((t - 0.5 * sn) / (0.28 * sn), 0, 1) + 14 * np.exp(-t * 60)
    y = np.sin(PI2 * hz(midi) * np.cumsum(2.0 ** (yol / 12)) / SR) * np.exp(-t * 1.5) * np.exp(-np.maximum(0, t - sn) * 90)
    return bitir(np.tanh(2.6 * (y + 0.12)) - np.tanh(2.6 * 0.12) + 0.10 * np.sin(PI2 * hz(midi + 12) * t) * np.exp(-t * 4), guc, 0.001, 0.02)


@lru_cache(4096)
def rakip_a(midi, sn, guc=1.0, cesit=0, kay=0):
    """Düellonun birinci sesi: keskin kare dalga."""
    u = analog(midi, sn, guc, cesit, "kare", 4200, 1300, 5, 1.0, 2, 7, 0.004, 0.08, 0.85, 0, kay, 0.18)
    return bitir(boz(u / guc, 1.8, 0.15), guc, 0.002, 0.02)


@lru_cache(4096)
def rakip_b(midi, sn, guc=1.0, cesit=0, kay=0):
    """Düellonun ikinci sesi: geniş, yırtıcı testere."""
    u = analog(midi, sn, guc, cesit, "testere", 4600, 1500, 5, 0.7, 5, 17, 0.004, 0.08, 0.85, 0, kay, 0.15)
    return bitir(boz(u / guc, 1.6), guc, 0.002, 0.02)


@lru_cache(4096)
def sizi(midi, sn, guc=1.0, cesit=0, kay=0):
    """Uzun, yakıcı ezgi: bozulmuş testere, geç gelen titretme."""
    u = analog(midi, sn, guc, cesit, "testere", 3000, 1500, 2.5, 1.2, 3, 12, 0.02, 0.16, 0.95, 0, kay, 0.28)
    return bitir(suz(boz(u / guc, 4.0, 0.1), [(120, -12), (300, 0), (1500, 1), (3500, -2), (7000, -16), (12000, -34)]), guc, 0.01, 0.04)


def ates(midi, sn, guc=1.0, cesit=0):
    """Kısa, sinirli synth: durmadan dönen onaltılıklar."""
    return analog(midi, min(sn, 0.12), guc, cesit, "testere", 3400, 420, 26, 1.6, 2, 8, 0.002, 0.06, 0.6)


def vurgu(midi, sn, guc=1.0, cesit=0):
    """Sert akor vuruşu."""
    return analog(midi, sn, guc, cesit, "testere", 3800, 600, 8, 0.9, 4, 15, 0.003, 0.10, 0.85)


def ortu(midi, sn, guc=1.0, cesit=0, yan=0):
    """Geniş, koyu zemin."""
    return analog(midi, sn, guc, cesit, "testere", 1100, 650, 0.6, 0.3, 4, 14, min(0.2, sn * 0.2), min(0.5, sn * 0.4), 1.0, yan)


@lru_cache(4096)
def kampana(midi, sn, guc=1.0, cesit=0):
    """Davul makinesinin metal çanı: soğuk, inatçı."""
    t, f = sure(0.42), hz(midi)
    y = np.sin(PI2 * f * t) + 0.6 * np.sin(PI2 * 1.481 * f * t) + sum(np.sin(PI2 * k * q * f * t) * g / k for k in (3, 5) for q, g in ((1, 0.9), (1.481, 0.6)) if k * q * f < 9000)
    return bitir(boz((y * (0.6 * np.exp(-t * 30) + 0.4 * np.exp(-t * 9))).astype(np.float32), 1.2), guc, 0.001, 0.1)


# ---------------- davullar ----------------
def _gurultu(r, t):
    return r.standard_normal(len(t)).astype(np.float32)


def _tekme(r, sn, ust, alt, hizli, sonum, tik, guc):
    t = sure(sn)
    f = alt + (ust - alt) * np.exp(-t * hizli) + alt * 0.4 * np.exp(-t * hizli * 0.25)
    y = np.sin(PI2 * np.cumsum(f) / SR) * np.exp(-t * sonum)
    y = np.tanh(1.7 * y) + tik * bant(_gurultu(r, t), 1200, 5000) * np.exp(-t * 260)
    return bitir(y, guc, 0.0008, 0.05)


@lru_cache(512)
def davul(ad, guc=1.0, cesit=0):
    r = zar("dv", ad, cesit)
    u = r.uniform
    if ad == "tekme":                                             # sıkı, göğse vuran
        return bitir(boz(_tekme(r, 0.36, 290, 50, 40, 9 + u(-0.4, 0.4), 0.30, 1.0), 1.7), guc, 0.0008, 0.05)
    if ad == "derin":                                             # ağır vuruş, uzun kuyruk
        return bitir(boz(_tekme(r, 0.9, 170, 43, 24, 4.2, 0.22, 1.0), 1.6), guc, 0.0008, 0.1)
    if ad == "ayak":                                              # tribünde yere vuran ayaklar
        t, y = sure(0.45), 0
        for _ in range(7):
            d, f = u(0, 0.022), u(62, 96)
            y = y + np.where(t > d, np.sin(PI2 * f * (t - d) + 2.2 * (1 - np.exp(-np.maximum(0, t - d) * 50))) * np.exp(-np.maximum(0, t - d) * u(13, 19)), 0)
        g = bant(_gurultu(r, t), 120, 900) * np.exp(-t * 26) + 0.3 * bant(_gurultu(r, t), 900, 4000) * np.exp(-t * 70)
        return bitir(np.tanh(0.8 * y + 1.1 * g), guc, 0.001, 0.08)
    if ad == "tokat":                                             # trampet: tok gövde, çatlayan üst
        t = sure(0.30)
        f = 196 * (1 + 0.5 * np.exp(-t * 90))
        y = 0.9 * np.sin(PI2 * np.cumsum(f) / SR) * np.exp(-t * 24) + 0.4 * np.sin(PI2 * 331 * t) * np.exp(-t * 32)
        y = y + (0.9 * bant(_gurultu(r, t), 1500, 9000) * np.exp(-t * 19) + 0.5 * bant(_gurultu(r, t), 3000, 12000) * np.exp(-t * 160))
        return bitir(np.tanh(1.9 * y), guc, 0.0006, 0.06)
    if ad == "dev":                                               # kocaman trampet: yankısı birden kesilir
        t = sure(0.42)
        y = 1.0 * np.sin(PI2 * np.cumsum(165 * (1 + 0.6 * np.exp(-t * 60))) / SR) * np.exp(-t * 15) + 1.0 * bant(_gurultu(r, t), 700, 8000) * np.exp(-t * 11)
        kapi = np.where(t < 0.27, 1, np.exp(-(t - 0.27) * 60))
        return bitir(np.tanh(2.2 * y) * kapi, guc, 0.0008, 0.04)
    if ad == "alkis":                                             # kalabalık alkış
        t = sure(0.34)
        e = sum(np.where(t > d, np.exp(-np.maximum(0, t - d) * 170), 0) for d in (0, 0.009 + u(0, 0.003), 0.019, 0.027)) + np.where(t > 0.03, 0.8 * np.exp(-np.maximum(0, t - 0.03) * 19), 0)
        return bitir(np.tanh(1.6 * bant(_gurultu(r, t), 800, 5200) * e), guc, 0.0008, 0.05)
    if ad == "celik":                                             # demire vuran demir
        t = sure(0.6)
        y = sum(g * np.sin(PI2 * f * (1 + u(-0.004, 0.004)) * t + u(0, 6)) * np.exp(-t * d) for f, g, d in ((412, 1, 9), (655, 0.9, 11), (1093, 0.9, 13), (1607, 0.7, 17), (2390, 0.6, 22), (3710, 0.5, 30), (5230, 0.3, 40)))
        return bitir(np.tanh(1.5 * y) + 0.5 * bant(_gurultu(r, t), 1500, 8000) * np.exp(-t * 90), guc, 0.0005, 0.1)
    if ad in ("zil", "zilac", "carpma"):                          # kapalı zil, açık zil, çarpma zili
        t = sure(dict(zil=0.07, zilac=0.30, carpma=2.2)[ad])
        d = dict(zil=78 + u(-8, 8), zilac=12, carpma=2.1)[ad]
        m = sum(np.sign(np.sin(PI2 * f * (1 + u(-0.004, 0.004)) * t + u(0, 6))) for f in (2050, 3040, 3690, 5220, 5400, 8000))
        alt = 3500 if ad == "carpma" else 7000
        y = (suz(m.astype(np.float32), [(alt / 2.4, -60), (alt, -3), (9000, 0), (13000, -4), (20000, -24)]) * 0.35 + bant(_gurultu(r, t), alt, 13000)) * np.exp(-t * d)
        return bitir(y, guc, 0.0008, 0.015)
    if ad == "tik":                                               # kuru tik: geri sayan
        t = sure(0.06)
        return bitir(np.sin(PI2 * 2380 * t) * np.exp(-t * 150) + 0.4 * bant(_gurultu(r, t), 2500, 8000) * np.exp(-t * 350), guc, 0.0004, 0.02)
    if ad in ("tom", "altom"):
        y = _tekme(r, 0.55, 210 if ad == "tom" else 150, 104 if ad == "tom" else 72, 15, 8, 0.14, 1.0)
        return bitir(boz(y, 1.5), guc, 0.0008, 0.08)
    raise KeyError(ad)


@lru_cache(64)
def yukselis(sn):
    """Vuruştan önce kabaran hava: gittikçe tizleşir ve birden kesilir."""
    r, t = zar("yukselis"), sure(sn)
    k = t / sn
    g = _gurultu(r, t)
    y = sum(bant(g, 300 * 2 ** q, 600 * 2 ** q) * np.exp(-((k * 5 - q) ** 2) / 1.3) for q in range(5))
    ton = np.sin(PI2 * np.cumsum(180 * 2 ** (2.2 * k)) / SR) * 0.25
    return bitir((y / np.abs(y).max() + ton) * k ** 2.2, 1.0, 0.01, 0.012)


@lru_cache(8)
def carpis():
    """Dönüşün ve matın vuruşu: derin düşen gövde ve çarpma zili."""
    t = sure(2.2)
    y = np.sin(PI2 * np.cumsum(32 + 90 * np.exp(-t * 9)) / SR) * np.exp(-t * 2.6)
    return bitir(boz(y.astype(np.float32), 1.8) + 0.16 * davul("carpma")[:len(t)], 1.0, 0.001, 0.2)


CALGI = dict(piyano=piyano, kosan=kosan, fuzz=fuzz, hiddet=hiddet, sekiz=sekiz, rakip_a=rakip_a, rakip_b=rakip_b, sizi=sizi, ates=ates, vurgu=vurgu,
             ortu=ortu, kampana=kampana)
