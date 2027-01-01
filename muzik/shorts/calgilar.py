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


# ---------------- telli çalgılar ----------------
GOVDE = dict(
    kontrbas=[(30, -10), (60, 0), (100, 4), (180, 1), (300, 2), (600, -1), (900, 1), (1800, -7), (4000, -20), (9000, -40)],
    piyano=[(40, -6), (110, 1), (250, 2), (500, 0), (1000, -1), (2200, -4), (4500, -12), (9000, -30)],
    gitar=[(80, -8), (160, 0), (400, 3), (800, 1), (1600, 0), (3000, -5), (6000, -18), (10000, -36)])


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
def kontrbas(midi, sn, guc=1.0, cesit=0):
    """Parmakla çekilen kontrbas: tok başlangıç, odunsu gövde, perdeye hafifçe alttan oturur."""
    r, f = zar("kb", midi, cesit), hz(midi)
    boy = min(sn + 0.10, 1.9)
    y = _tel(f, boy, 0.17 + r.uniform(-0.02, 0.02), 6e-5, (1.5, 3.6), 7 + 9 * guc, "kontrbas", ((1, 0.75, 1.0), (1.0006, 0.35, 0.45)), r)
    t = sure(boy)
    y = y / np.abs(y).max()
    parmak = bant(r.standard_normal(len(t)).astype(np.float32), 500, 2600) * np.exp(-t * 170)
    tok = np.sin(PI2 * 118 * t) * np.exp(-t * 48)
    y = np.tanh(1.5 * (y + 0.10 * parmak + 0.16 * tok)) / 1.5
    kes = int(sn * SR)
    y[kes:] *= np.exp(-np.arange(len(y) - kes) / SR * 42)
    return bitir(y, guc, 0.0015, 0.03)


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


@lru_cache(4096)
def gitar(midi, sn, guc=1.0, cesit=0):
    """Avuçla susturulmuş elektro gitar: kısa, kuru, ritim için."""
    r, f = zar("gt", midi, cesit), hz(midi)
    boy = min(sn, 0.28) + 0.05
    y = _tel(f, boy, 0.09, 4e-5, (13, 9), 8 + 8 * guc, "gitar", ((1, 1, 1),), r)
    t = sure(boy)
    y = y / np.abs(y).max() + 0.12 * bant(r.standard_normal(len(t)).astype(np.float32), 900, 4200) * np.exp(-t * 220)
    return bitir(np.tanh(1.8 * y), guc, 0.0008, 0.05)


# ---------------- tuşlular ve çubuklar ----------------
@lru_cache(4096)
def elektro(midi, sn, guc=1.0, cesit=0):
    """Elektro piyano (çatal ve manyetik): yumuşak basınca yuvarlak, sert basınca hırıltılı."""
    r, f = zar("ep", midi, cesit), hz(midi)
    boy = min(sn + 0.14, 4.0)
    t = sure(boy)
    son = 0.75 + max(0, midi - 52) * 0.035
    x = np.sin(PI2 * f * t) * (0.25 * np.exp(-t * 9) + 0.75 * np.exp(-t * son))
    catal = 0.10 * np.sin(PI2 * f * 7.03 * t) * np.exp(-t * 16) + 0.05 * np.sin(PI2 * f * 2.005 * t) * np.exp(-t * 3)
    s = 0.55 + 1.0 * guc
    y = np.tanh(s * (x + 0.38)) + 0.28 * np.tanh(2.2 * s * x) ** 2 + catal * guc     # manyetiğin eğriliği
    y = y - np.tanh(s * 0.38)
    y = y + 0.02 * bant(r.standard_normal(len(t)).astype(np.float32), 300, 1500) * np.exp(-t * 90)
    kes = int(sn * SR)
    y[kes:] *= np.exp(-np.arange(len(y) - kes) / SR * 30)
    return bitir(bant(y, 90, 5200, 12), guc, 0.002, 0.04)


def _cubuk(f, sn, oranlar, tokmak, r):
    t, y = sure(sn), 0
    for oran, g, d in oranlar:
        if f * oran < 12000:
            y = y + g * np.sin(PI2 * f * oran * t + r.uniform(0, 0.3)) * np.exp(-d * t)
    return y + tokmak * bant(r.standard_normal(len(t)).astype(np.float32), 300, 2400) * np.exp(-t * 130)


@lru_cache(4096)
def vibrafon(midi, sn, guc=1.0, cesit=0):
    """Vibrafon: metal çubuk, yavaş dalgalanan uzun tını."""
    r, f = zar("vb", midi, cesit), hz(midi)
    boy = min(sn + 0.5, 3.6)
    y = _cubuk(f, boy, ((1, 1, 1.1), (1.0012, 0.25, 0.9), (3.98, 0.22 * guc, 4.5), (9.9, 0.06 * guc, 14)), 0.05, r)
    t = sure(boy)
    y *= 1 - 0.20 * (0.5 + 0.5 * np.sin(PI2 * 4.6 * t + r.uniform(0, 1)))
    kes = int(sn * SR)
    if kes < len(y):
        y[kes:] *= np.exp(-np.arange(len(y) - kes) / SR * 8)
    return bitir(y, guc, 0.0015, 0.08)


@lru_cache(4096)
def marimba(midi, sn, guc=1.0, cesit=0):
    """Marimba: ahşap çubuk, sıcak ve kısa."""
    r, f = zar("mr", midi, cesit), hz(midi)
    d = 4.2 * 2 ** ((midi - 60) / 20)
    return bitir(_cubuk(f, 1.1, ((1, 1, d), (3.93, 0.20 * guc + 0.05, d * 3.4), (9.3, 0.07 * guc, d * 8)), 0.14, r), guc, 0.001, 0.1)


@lru_cache(4096)
def cam(midi, sn, guc=1.0, cesit=0):
    """Cam gibi ince pırıltı: ezginin arkasında, nadiren."""
    r, f = zar("cm", midi, cesit), hz(midi)
    return bitir(_cubuk(f, 2.2, ((1, 1, 2.0), (2.0, 0.3, 2.6), (3.01, 0.16, 4), (5.4, 0.08, 7)), 0.02, r), guc, 0.003, 0.3)


# ---------------- analog synth ----------------
def _suzgec(f, fc, rez):
    """Dört kutuplu analog süzgecin büyüklüğü."""
    w = f / fc
    return np.abs((1 + rez) / ((1 + 1j * w) ** 4 + rez))


@lru_cache(4096)
def analog(midi, sn, guc=1.0, cesit=0, dalga="testere", ac=1800, kapa=400, hiz=9.0, rez=1.2, kat=3, acik=9, atak=0.004, birak=0.09, tut=0.8, yan=0):
    """Analog synth: süzgeç zarfla açılıp kapanır. Bant dışı ses hiç üretilmez, bu yüzden dijital cızırtı olmaz."""
    r, f = zar("an", midi, cesit, yan, dalga), hz(midi)
    boy = sn + birak
    t = sure(boy)
    tk = np.arange(0, len(t) + 256, 256) / SR
    fc = kapa + (ac * (0.55 + 0.45 * guc) - kapa) * np.exp(-hiz * tk) * np.minimum(1, tk / max(atak, 1e-3) + 0.02)
    N = int(min(44, 9000 / f, 6 * max(ac, kapa) / f + 3))
    sapma = np.linspace(-acik, acik, kat) if kat > 1 else np.zeros(1)
    faz = [(PI2 * f * 2 ** (c / 1200) * t, r.uniform(0, PI2)) for c in sapma + r.uniform(-1, 1, len(sapma))]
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


def sentbas(midi, sn, guc=1.0, cesit=0):
    """Tok synth bas: altta sinüs gövde, üstte süzgeçli testere (telefonda da duyulsun diye)."""
    ust = analog(midi, sn, guc, cesit, "testere", 1100, 220, 13, 1.6, 2, 5, 0.003, 0.05, 0.85)
    t = np.arange(len(ust), dtype=np.float32) / SR
    zarf = np.minimum(1, t / 0.004) * np.where(t < sn, 1, np.exp(-np.maximum(0, t - sn) * 70))
    return bitir(0.65 * np.sin(PI2 * hz(midi) * t) * zarf + 0.6 * ust / guc, guc, 0.002, 0.01)


def nabiz(midi, sn, guc=1.0, cesit=0):
    """Gerilim nabzı: kısa, kapalı, koyu kare dalga."""
    return analog(midi, min(sn, 0.16), guc, cesit, "kare", 900, 180, 20, 2.4, 2, 6, 0.003, 0.07, 0.7)


def vurgu(midi, sn, guc=1.0, cesit=0):
    """Sıcak akor vuruşu: çabuk kapanan süzgeç."""
    return analog(midi, sn, guc, cesit, "testere", 2600, 420, 11, 0.9, 3, 11, 0.004, 0.12, 0.7)


def pluk(midi, sn, guc=1.0, cesit=0):
    """Kısa parlak synth: ezgi için."""
    return analog(midi, min(sn, 0.2), guc, cesit, "kare", 3000, 500, 17, 0.8, 2, 6, 0.002, 0.14, 0.4)


def ortu(midi, sn, guc=1.0, cesit=0, yan=0):
    """Geniş ve yumuşak zemin."""
    return analog(midi, sn, guc, cesit, "testere", 900, 480, 0.8, 0.3, 3, 10, min(0.5, sn * 0.3), min(0.9, sn * 0.5), 1.0, yan)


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
    if ad == "kece":                                              # yumuşak tokmaklı büyük davul
        return _tekme(r, 0.36, 130, 52, 34, 12 + u(-1, 1), 0.05, guc)
    if ad == "tekme":                                             # elektronik, sıkı
        return _tekme(r, 0.34, 240, 49, 42, 10 + u(-0.5, 0.5), 0.16, guc)
    if ad == "derin":                                             # gerilimin ağır vuruşu
        return _tekme(r, 0.8, 110, 40, 22, 5, 0.05, guc)
    if ad == "siklatma":                                          # parmak şıklatma: iki çok yakın çarpma
        t = sure(0.16)
        g = _gurultu(r, t)
        e = np.exp(-t * 120) + 0.8 * np.where(t > 0.011, np.exp(-(t - 0.011) * 62), 0)
        y = (bant(g, 1500 + u(-80, 80), 2700) + 0.45 * bant(g, 3200, 6000)) * e + 0.25 * np.sin(PI2 * (1950 + u(-60, 60)) * t) * np.exp(-t * 95)
        return bitir(y, guc, 0.0006, 0.03)
    if ad == "alkis":
        t = sure(0.3)
        e = sum(np.where(t > d, np.exp(-(t - d) * 190), 0) for d in (0, 0.010 + u(0, 0.002), 0.021)) + np.where(t > 0.03, 0.7 * np.exp(-(t - 0.03) * 24), 0)
        return bitir(bant(_gurultu(r, t), 850, 4200) * e, guc, 0.0008, 0.04)
    if ad == "kenar":                                             # trampetin kenarı: kuru tahta
        t = sure(0.12)
        y = sum(g * np.sin(PI2 * f * (1 + u(-0.01, 0.01)) * t) * np.exp(-t * d) for f, g, d in ((430, 0.7, 55), (1120, 0.8, 75), (1730, 1, 95), (2650, 0.5, 120)))
        return bitir(y + 0.35 * bant(_gurultu(r, t), 1500, 6000) * np.exp(-t * 200), guc, 0.0004, 0.03)
    if ad == "firca":                                             # fırçayla trampet
        t = sure(0.22)
        y = bant(_gurultu(r, t), 1100, 7500) * np.minimum(1, t / 0.012) * np.exp(-t * 20)
        return bitir(y + 0.25 * np.sin(PI2 * 205 * t) * np.exp(-t * 34), guc, 0.002, 0.05)
    if ad in ("zil", "zilac"):                                    # kapalı ve açık zil: uyumsuz metal tınılar ve hava
        t = sure(0.07 if ad == "zil" else 0.34)
        d = 75 + u(-8, 8) if ad == "zil" else 11
        m = sum(np.sign(np.sin(PI2 * f * (1 + u(-0.004, 0.004)) * t + u(0, 6))) for f in (2050, 3040, 3690, 5220, 5400, 8000))
        y = (suz(m.astype(np.float32), [(3000, -60), (7000, -3), (9000, 0), (13000, -4), (20000, -24)]) * 0.35 + bant(_gurultu(r, t), 7000, 13000)) * np.exp(-t * d)
        return bitir(y, guc, 0.0008, 0.015)
    if ad == "cay":                                               # yumurta marakas
        t = sure(0.09)
        tepe = 0.022 + u(-0.004, 0.004)
        return bitir(bant(_gurultu(r, t), 5000, 11000) * np.where(t < tepe, (t / tepe) ** 2, np.exp(-(t - tepe) * 70)), guc, 0.002, 0.02)
    if ad in ("tik", "tak"):                                      # saat: iki farklı küçük tahta
        t, f = sure(0.07), 2380 if ad == "tik" else 1820
        y = np.sin(PI2 * f * (1 + u(-0.003, 0.003)) * t) * np.exp(-t * 140) + 0.5 * np.sin(PI2 * f * 1.62 * t) * np.exp(-t * 190)
        return bitir(y + 0.3 * bant(_gurultu(r, t), 2500, 7000) * np.exp(-t * 400), guc, 0.0004, 0.02)
    if ad in ("tom", "altom"):
        return _tekme(r, 0.5, 190 if ad == "tom" else 140, 98 if ad == "tom" else 70, 16, 9, 0.06, guc)
    if ad == "parmak":                                            # bongo benzeri, parmakla
        t, f = sure(0.16), 310 + u(-6, 6)
        y = np.sin(PI2 * np.cumsum(f * (1 + 0.25 * np.exp(-t * 90))) / SR) * np.exp(-t * 30)
        return bitir(y + 0.2 * bant(_gurultu(r, t), 900, 4000) * np.exp(-t * 180), guc, 0.0006, 0.04)
    raise KeyError(ad)


CALGI = dict(kontrbas=kontrbas, piyano=piyano, gitar=gitar, elektro=elektro, vibrafon=vibrafon, marimba=marimba, cam=cam, sentbas=sentbas,
             nabiz=nabiz, vurgu=vurgu, pluk=pluk, ortu=ortu)
