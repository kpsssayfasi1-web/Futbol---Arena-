"""Elektronik sesler: doğası gereği hesaplanan çalgılar (808 bas, testere dişi bas, kick, yükselen hışırtı, çarpma). Her işlev (notalar, örnek sayısı) -> (n, 2)."""
import functools
import numpy as np
SR = 48000
hz = lambda p: 440 * 2 ** ((p - 69) / 12)


def _koy(y, a, x):
    i = int(a * SR); m = min(len(x), len(y) - i)
    if m > 0: y[i:i + m] += x[:m]


def _cift(y): return np.repeat(y[:, None], 2, 1).astype(np.float32)


def _zarf(n, giris, birak): t = np.arange(n) / SR; return np.minimum(1, t / giris) * np.clip((n / SR - t) / birak, 0, 1)


def sekizyuzsekiz(notalar, n):
    """808: kısa bir perde düşüşüyle vurur, uzun söner; ardışık notaya kayarak geçer. Doygunluk, küçük hoparlörde de duyulmasını sağlar."""
    y = np.zeros(n, np.float32); s = sorted(notalar); son = None
    for i, (a, b, p, g) in enumerate(s):
        if i + 1 < len(s): b = min(b, s[i + 1][0] + 0.01)
        m = int((b - a) * SR); t = np.arange(m) / SR; f = hz(p) * (1 + 1.6 * np.exp(-t / 0.018))
        if son and a - son[1] < 0.06: f = f * (hz(son[0]) / hz(p)) ** np.exp(-t / 0.045)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.9) * _zarf(m, 0.002, 0.03) * g / 100; _koy(y, a, np.tanh(2.8 * x) * 0.7 + 0.3 * x); son = (p, b)
    return _cift(y)


@functools.lru_cache(4096)
def _testere(p, m, ac, cent):
    """Süzgeci vuruşla açılıp kapanan testere dişi; harmonikler tek tek toplanır, cızırtı (aliasing) oluşmaz."""
    t = np.arange(m) / SR; f = hz(p) * 2 ** (cent / 1200); fc = 180 + ac * np.exp(-t / 0.11) + ac * 0.18; y = np.zeros(m, np.float32)
    for k in range(1, int(min(9000, ac * 2.5 + 400) / f) + 1): y += (np.sin(2 * np.pi * k * f * t + k * 0.7) / k / np.sqrt(1 + (k * f / fc) ** 6)).astype(np.float32)
    return y * _zarf(m, 0.003, 0.02)


def testere(notalar, n):
    """Vuruşlu synth bas: şiddet süzgeci açar."""
    y = np.zeros((n, 2), np.float32)
    for a, b, p, g in notalar:
        m = int((b - a) * SR); ac = int(120 * 2 ** ((g - 40) / 13) // 60 * 60)
        for c, pay in ((-7, (0.9, 0.5)), (7, (0.5, 0.9))): _koy(y, a, _testere(p, m, ac, c)[:, None] * np.array(pay, np.float32))
        t = np.arange(m) / SR; _koy(y, a, (np.sin(2 * np.pi * hz(p) * t) * _zarf(m, 0.004, 0.02) * 0.6).astype(np.float32)[:, None] * np.ones(2, np.float32))
    return np.tanh(1.3 * y) / 1.3


def tekme(notalar, n):
    """Kick altlığı: 160 Hz'den 48 Hz'e inen gövde ve kısa tık; gerçek kick kaydının altına konur."""
    y = np.zeros(n, np.float32); m = int(0.34 * SR); t = np.arange(m) / SR; x = np.sin(2 * np.pi * np.cumsum(48 + 150 * np.exp(-t / 0.022)) / SR) * np.exp(-t / 0.13) * _zarf(m, 0.0008, 0.05); x = np.tanh(2.2 * x); x[:200] += np.random.default_rng(1).normal(0, 0.25, 200) * np.exp(-np.arange(200) / 40)
    for a, _, _, g in notalar: _koy(y, a, (x * g / 100).astype(np.float32))
    return _cift(y)


def saplak(notalar, n):
    """Trampet altlığı: 190 Hz gövde, parlak hışırtı."""
    y = np.zeros((n, 2), np.float32); m = int(0.3 * SR); t = np.arange(m) / SR; r = np.random.default_rng(5); h = r.normal(0, 1, (m, 2)); h = h - np.stack([np.convolve(h[:, c], np.ones(24) / 24, 'same') for c in (0, 1)], 1); x = (np.sin(2 * np.pi * np.cumsum(185 + 90 * np.exp(-t / 0.015)) / SR) * np.exp(-t / 0.06))[:, None] * 0.9 + h * 0.45 * np.exp(-t / 0.085)[:, None]; x = np.tanh(1.8 * x * _zarf(m, 0.0006, 0.05)[:, None])
    for a, _, _, g in notalar: _koy(y, a, (x * g / 100).astype(np.float32))
    return y


def yukselis(notalar, n):
    """Patlamadan önce nota boyunca yükselen hışırtı."""
    y = np.zeros((n, 2), np.float32)
    for a, b, _, g in notalar:
        m = int((b - a) * SR); u = np.linspace(0, 1, m); x = np.random.default_rng(3).normal(0, 1, (m, 2)); pen = 2048; c = np.zeros((m + pen, 2)); w = np.hanning(pen); f = np.fft.rfftfreq(pen, 1 / SR)
        for i in range(0, m - pen, pen // 2): q = 300 * 2 ** (4.6 * u[i]); c[i:i + pen] += np.fft.irfft(np.fft.rfft(x[i:i + pen] * w[:, None], axis=0) * np.exp(-(np.log2(np.maximum(f, 1) / q) / 0.9) ** 2)[:, None], pen, axis=0)
        _koy(y, a, (c[:m] * (u ** 2.2 * np.clip((1 - u) / 0.01, 0, 1))[:, None] * g / 100).astype(np.float32))
    return y


def carpma(notalar, n):
    """Bölüm başındaki derin çarpma: alçalan alt ses ve dağılan hışırtı."""
    y = np.zeros((n, 2), np.float32); m = int(2.2 * SR); t = np.arange(m) / SR; h = np.random.default_rng(9).normal(0, 1, (m, 2)); h = np.stack([np.convolve(h[:, c], np.hanning(20) / 10, 'same') for c in (0, 1)], 1); x = (np.sin(2 * np.pi * np.cumsum(34 + 60 * np.exp(-t / 0.12)) / SR) * np.exp(-t / 0.55))[:, None] + h * 0.35 * np.exp(-t / 0.28)[:, None]; x = np.tanh(1.5 * x) * _zarf(m, 0.001, 0.3)[:, None]
    for a, _, _, g in notalar: _koy(y, a, (x * g / 100).astype(np.float32))
    return y
