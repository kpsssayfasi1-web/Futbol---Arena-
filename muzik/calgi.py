# -*- coding: utf-8 -*-
"""Besteleyicinin çalgıları. Her ses burada sıfırdan hesaplanır: hazır kayıt, örnek ses ya da model yoktur."""
import functools
import zlib
import numpy as np

SR = 48000
TAU = 2 * np.pi


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def rng_of(*key):
    """Aynı anahtar her zaman aynı sesi verir."""
    return np.random.default_rng(zlib.crc32(repr(key).encode()))


def hizli_boy(n):
    """n'den küçük olmayan, FFT'nin hızlı çalıştığı boy."""
    b = 1 << max(0, int(np.ceil(np.log2(n))) - 4)
    return int(np.ceil(n / b)) * b


def band(x, lo=0, hi=0, order=2):
    """Yumuşak bant süzgeci (lo altını, hi üstünü keser)."""
    n = hizli_boy(len(x))
    f = np.fft.rfftfreq(n, 1 / SR).astype(np.float32)
    g = np.ones_like(f)
    if lo:
        g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * order))
    if hi:
        g *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    g = g if x.ndim == 1 else g[:, None]
    return np.fft.irfft(np.fft.rfft(x, n, axis=0) * g, n, axis=0)[:len(x)].astype(np.float32)


def env(n, a=0.005, r=0.05):
    e = np.ones(n, np.float32)
    na, nr = min(n, max(1, int(a * SR))), min(n, max(1, int(r * SR)))
    e[:na] *= np.linspace(0, 1, na)
    e[-nr:] *= np.linspace(1, 0, nr) ** 1.5
    return e


def _n(sec):
    return max(2, int(sec * SR))


# ---------------- perdeli çalgılar (tek kanal) ----------------
TABLO, PARLAKLIK = 8192, 10          # dalga tablosunun boyu ve parlaklık basamağı


@functools.lru_cache(maxsize=400)
def _dalgalar(f0, top, seviye):
    """Testere dalgasının bir turu, her parlaklık basamağı için: her nota için sinüsleri yeniden toplamaktan çok hızlı."""
    h = np.arange(1, top + 1)
    sin = np.sin(TAU * np.outer(h, np.arange(TABLO) / TABLO)) / h[:, None]
    g = 1 / np.sqrt(1 + (h * f0 / np.array(seviye)[:, None]) ** 4)
    return (g @ sin).astype(np.float32)


@functools.lru_cache(maxsize=400)
def saw(midi, sec, cut0, cut1, sweep=0.25, voices=1, spread=0.0, a=0.005, r=0.05, seed=0):
    """Testere dalgası; parlaklığı cut0'dan cut1'e iner ya da çıkar. voices/spread: kalın, geniş ses."""
    n, f0 = _n(sec), hz(midi)
    t = np.arange(n, dtype=np.float32) / SR
    top = min(36, int(min(9000, 5 * max(cut0, cut1)) / f0) + 1)
    seviye = np.geomspace(min(cut0, cut1), max(cut0, cut1) * 1.0001, PARLAKLIK)
    tablo = _dalgalar(f0, top, tuple(seviye))
    cut = cut1 + (cut0 - cut1) * np.exp(-t / max(sweep, 1e-3))
    k = np.log(cut / seviye[0]) / np.log(seviye[-1] / seviye[0]) * (PARLAKLIK - 1)
    k0 = np.clip(k.astype(np.int32), 0, PARLAKLIK - 2)
    oran = np.clip(k - k0, 0, 1).astype(np.float32)
    rng, y = rng_of("saw", midi, voices, seed), np.zeros(n, np.float32)
    for v in range(voices):
        f = f0 * 2 ** (spread * (v - (voices - 1) / 2) / 1200)
        yer = ((np.arange(n) * (f / SR) + rng.random()) % 1.0 * TABLO).astype(np.int32) % TABLO
        y += tablo[k0, yer] * (1 - oran) + tablo[k0 + 1, yer] * oran
    return (y * env(n, a, r) * 0.5 / np.sqrt(voices)).astype(np.float32)


@functools.lru_cache(maxsize=200)
def sub(midi, sec, drive=2.0, slide=0, dec=0.0):
    """808 bas: kısa perde düşüşü ve doygunluk (telefon hoparlöründe de duyulsun diye üst sesli)."""
    n = _n(sec)
    t = np.arange(n) / SR
    f = hz(midi) * (1 + 1.2 * np.exp(-t / 0.018)) * 2 ** (slide / 12 * np.clip((t - 0.55 * sec) / (0.2 * sec), 0, 1))
    y = np.sin(TAU * np.cumsum(f) / SR)
    y = np.tanh(drive * y) / np.tanh(drive) + 0.12 * np.tanh(3 * np.sin(2 * TAU * np.cumsum(f) / SR))
    if dec:
        y = y * np.exp(-t / dec)
    return (y * env(n, 0.003, 0.06) * 0.8).astype(np.float32)


@functools.lru_cache(maxsize=300)
def pluck(midi, sec=1.2, damp=0.992, bright=2600):
    """Tel çekişi (Karplus-Strong): susturulmuş gitar."""
    f = hz(midi)
    p = int(SR / f)
    buf = band(rng_of("pluck", midi).uniform(-1, 1, p * 4).astype(np.float32), 0, bright)[p:2 * p]
    buf = buf - buf.mean()
    rows = []
    for _ in range(int(sec * f) + 2):
        rows.append(buf)
        buf = damp * (0.5 * buf + 0.5 * np.roll(buf, 1))
    raw = np.concatenate(rows)
    n = _n(sec)
    y = np.interp(np.arange(n) * f * (p + 0.5) / SR, np.arange(len(raw)), raw, right=0)   # tam perdeye getir
    return (y / (np.abs(y).max() + 1e-9) * env(n, 0.001, 0.15) * 0.7).astype(np.float32)


@functools.lru_cache(maxsize=300)
def piano(midi, sec=3.0, soft=1.0):
    """Keçeli piyano: hafif uyumsuz üst sesler, her biri kendi hızında söner; çekiç gürültüsü çok az."""
    n, f = _n(sec), hz(midi)
    t = np.arange(n, dtype=np.float32) / SR
    y, rng = np.zeros(n, np.float32), rng_of("piano", midi)
    for h in range(1, 13):
        fh = f * h * np.sqrt(1 + 0.0004 * h * h)
        if fh > 7000:
            break
        g = h ** -1.1 * np.exp(-fh / (1500 * soft)) * (0.6 + 0.4 * abs(np.sin(h * 0.42)))
        dec = 2.6 * (220 / f) ** 0.45 / (1 + 0.35 * (h - 1))
        for det in (-0.35, 0.4):
            y += 0.5 * g * np.sin(TAU * fh * 2 ** (det / 1200) * t + rng.random() * TAU) * np.exp(-t / dec)
    m = _n(0.04)
    y[:m] += 0.05 * band(rng.standard_normal(m).astype(np.float32), 200, 1500) * np.exp(-np.arange(m) / (0.01 * SR))
    return (y * env(n, 0.004, min(0.4, sec / 3)) * 0.9).astype(np.float32)


@functools.lru_cache(maxsize=300)
def bell(midi, sec=1.6, kind="kalimba"):
    """Kalimba (tahta, kısa) ya da çan (metal, uzun)."""
    parts = dict(kalimba=((1, 1, 0.55), (2.01, 0.12, 0.2), (5.4, 0.16, 0.06), (8.9, 0.05, 0.03)),
                 can=((1, 1, 1.4), (2.0, 0.35, 0.9), (2.76, 0.28, 0.6), (5.4, 0.12, 0.3)))[kind]
    n, f = _n(sec), hz(midi)
    t = np.arange(n) / SR
    y = sum(g * np.sin(TAU * f * r * t) * np.exp(-t / d) for r, g, d in parts if f * r < 12000)
    return (y * env(n, 0.002, 0.1) * 0.6).astype(np.float32)


@functools.lru_cache(maxsize=60)
def braam(midi, sec=3.0):
    """Ağır, bozulmuş alçak vuruş: gerilim müziğinin imzası."""
    y = saw(midi, sec, 2600, 260, 0.6, 5, 26, 0.02, 0.9) + 0.7 * saw(midi + 7, sec, 1600, 200, 0.5, 3, 18, 0.03, 0.9)
    y = y + 0.8 * saw(midi - 12, sec, 600, 200, 0.6, 1, 0, 0.02, 0.9)
    return (np.tanh(3.2 * y) * 0.6 * np.exp(-np.arange(len(y)) / (sec * 0.5 * SR))).astype(np.float32)


# ---------------- davullar ----------------
def _hit(key, sec):
    n = _n(sec)
    return n, np.arange(n) / SR, rng_of(key).standard_normal(n).astype(np.float32)


@functools.lru_cache(maxsize=None)
def drum(name):
    if name == "kick":
        n, t, w = _hit(name, 0.4)
        y = np.sin(TAU * np.cumsum(48 + 130 * np.exp(-t / 0.028)) / SR) * np.exp(-t / 0.13)
        y = np.tanh(2.2 * y) + 0.25 * band(w, 2000, 6000) * np.exp(-t / 0.004)
    elif name == "tok":                      # yumuşak, lo-fi bas davul
        n, t, w = _hit(name, 0.35)
        y = np.sin(TAU * np.cumsum(52 + 70 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.11)
    elif name == "boom":                     # uzak, büyük davul
        n, t, w = _hit(name, 2.2)
        y = np.sin(TAU * np.cumsum(38 + 60 * np.exp(-t / 0.06)) / SR) * np.exp(-t / 0.55)
        y = np.tanh(2.5 * y) + 0.5 * band(w, 60, 420) * np.exp(-t / 0.22)
    elif name == "snare":
        n, t, w = _hit(name, 0.35)
        y = 0.6 * np.sin(TAU * np.cumsum(180 + 90 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.07)
        y = np.tanh(1.6 * (y + 0.6 * band(w, 900, 9000) * np.exp(-t / 0.10)))
    elif name == "gate":                     # seksenler trampeti: geniş ve birden kesilen
        n, t, w = _hit(name, 0.45)
        y = 0.7 * np.sin(TAU * np.cumsum(165 + 80 * np.exp(-t / 0.025)) / SR) * np.exp(-t / 0.09)
        y = np.tanh(1.8 * (y + 0.45 * band(w, 500, 8000) * np.where(t < 0.22, 1 - t * 1.5, 0) * np.minimum(1, t / 0.001)))
    elif name == "clap":
        n, t, w = _hit(name, 0.3)
        e = sum(np.where(t >= d, np.exp(-np.maximum(t - d, 0) / 0.006), 0) for d in (0, 0.011, 0.022)) + \
            np.where(t >= 0.03, np.exp(-np.maximum(t - 0.03, 0) / 0.07), 0)
        y = 0.7 * band(w, 900, 6500) * e
    elif name == "snap":
        n, t, w = _hit(name, 0.12)
        y = band(w, 1600, 5200) * np.exp(-t / 0.011) + 0.5 * np.sin(TAU * 1900 * t) * np.exp(-t / 0.006)
    elif name == "brush":
        n, t, w = _hit(name, 0.25)
        y = 0.5 * band(w, 700, 4200) * np.minimum(1, t / 0.012) * np.exp(-t / 0.06)
    elif name == "hat":
        n, t, w = _hit(name, 0.07)
        y = 0.5 * band(w, 6500, 13000) * np.exp(-t / 0.014)
    elif name == "open":
        n, t, w = _hit(name, 0.35)
        y = 0.4 * band(w, 6000, 13000) * np.exp(-t / 0.09)
    elif name == "tick":                     # saat
        n, t, w = _hit(name, 0.05)
        y = np.sin(TAU * 2300 * t) * np.exp(-t / 0.004) + 0.4 * band(w, 3000, 8000) * np.exp(-t / 0.003)
    elif name == "metal":                    # sanayi vuruşu
        n, t, w = _hit(name, 0.7)
        y = sum(np.sin(TAU * f * t + i) * np.exp(-t / d) for i, (f, d) in
                enumerate(((311, .16), (587, .12), (843, .1), (1319, .07), (2093, .05)))) * 0.3
        y = np.tanh(2.5 * (y + 0.4 * band(w, 500, 5000) * np.exp(-t / 0.03))) * 0.7
    elif name == "tom":
        n, t, w = _hit(name, 0.6)
        y = np.tanh(1.8 * np.sin(TAU * np.cumsum(82 + 55 * np.exp(-t / 0.04)) / SR) * np.exp(-t / 0.18))
    elif name == "crash":
        n, t, w = _hit(name, 2.4)
        y = 0.5 * band(w, 3000, 12000) * np.exp(-t / 0.6) * np.minimum(1, t / 0.002)
    elif name == "impact":                   # dönüş ve doruk vuruşu
        n, t, w = _hit(name, 3.2)
        y = np.tanh(3 * np.sin(TAU * np.cumsum(34 + 95 * np.exp(-t / 0.05)) / SR) * np.exp(-t / 0.7))
        y = y + 0.8 * band(w, 80, 1800) * np.exp(-t / 0.28) + 0.25 * band(w, 3000, 9000) * np.exp(-t / 0.5)
    else:
        raise KeyError(name)
    return (y * env(n, 0.0005, 0.03)).astype(np.float32)


@functools.lru_cache(maxsize=16)
def riser(sec):
    """Vuruştan önce yükselen ses."""
    n = _n(sec)
    t = np.linspace(0, 1, n, dtype=np.float32)
    w = rng_of("riser").standard_normal(n).astype(np.float32)
    y = band(w, 300, 1400) * (1 - t) + band(w, 1800, 7000) * t
    y = y + 0.35 * np.sin(TAU * np.cumsum(180 * 2 ** (2 * t)) / SR)
    return (0.5 * y * t ** 2.2 * env(n, 0.01, 0.01)).astype(np.float32)


CESIT = 4               # aynı davulun birbirinden hafif farklı vuruşları


@functools.lru_cache(maxsize=None)
def vurus(name, v=0):
    """Davulun v. çeşidi: perdesi ve parlaklığı çok az oynar, art arda vuruşlar kopya gibi duyulmaz."""
    y = drum(name)
    if v % CESIT == 0:
        return y
    oran = 1 + (-0.018, 0.012, 0.024)[v % CESIT - 1]
    z = np.interp(np.arange(int(len(y) / oran)) * oran, np.arange(len(y)), y).astype(np.float32)
    return band(z, 0, (9000, 11500, 7500)[v % CESIT - 1], 1)


# ---------------- mekân ----------------
def reverb(x, sec=1.8, dark=4500):
    """Salon yankısı: ilk yansımalar, sonra tizleri baslardan önce sönen kuyruk (iki kanal ayrı)."""
    m, rng = _n(sec), rng_of("oda", sec)
    t = np.arange(m) / SR
    ir = np.zeros((m, 2), np.float32)
    for lo, hi, sonme in ((180, 700, 4.2), (700, 2200, 5.5), (2200, dark, 8.5)):
        w = rng.standard_normal((m, 2)).astype(np.float32) * np.exp(-t * sonme / sec)[:, None]
        ir += band(w.astype(np.float32), lo, hi)
    ir[:_n(0.022)] = 0
    for k in range(10):                                            # ilk yansımalar: odanın boyu duyulur
        ir[int(rng.uniform(0.011, 0.06) * SR), k % 2] += float(rng.choice([-1, 1])) * 2.2 * 0.86 ** k
    ir = band(ir, 180, dark)
    ir /= np.sqrt((ir ** 2).sum(0))
    size = hizli_boy(len(x) + m)
    return np.fft.irfft(np.fft.rfft(x, size, axis=0) * np.fft.rfft(ir, size, axis=0), size, axis=0)[:len(x)].astype(np.float32)


def koro(x, derinlik=0.0022, hiz=0.31):
    """Yavaşça salınan kısa gecikme: yatak seslerine genişlik ve hareket verir."""
    n = len(x)
    i, y = np.arange(n), np.empty_like(x)
    for k in (0, 1):
        d = (0.013 + 0.004 * k + derinlik * np.sin(TAU * hiz * i / SR + k * np.pi / 2)) * SR
        y[:, k] = np.interp(i - d, i, x[:, k], left=0)
    return 0.8 * x + 0.45 * y


def bus_sikistir(x, esik_db=-16.0, oran=2.0, pencere=0.12):
    """Yumuşak sıkıştırma: katmanları birbirine yapıştırır, tek tek fırlayan sesleri bastırır."""
    m = _n(pencere)
    guc = np.concatenate([[0.0], np.cumsum((x ** 2).mean(1), dtype=np.float64)])
    i = np.arange(len(x))
    a, b = np.maximum(i - m // 2, 0), np.minimum(i + m // 2 + 1, len(x))
    db = 10 * np.log10((guc[b] - guc[a]) / (b - a) + 1e-12)
    g = -np.maximum(db - esik_db, 0) * (1 - 1 / oran)
    return x * (10 ** (g / 20)).astype(np.float32)[:, None]


def echo(x, sec, fb=0.4, times=4):
    """Sağ sol dolaşan gecikme."""
    y, d = np.zeros_like(x), _n(sec)
    for k in range(1, times + 1):
        if k * d >= len(x):
            break
        src = x[:-k * d]
        y[k * d:] += fb ** k * (src[:, ::-1] if k % 2 else src)
    return y
