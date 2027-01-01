"""Karenin yalnız değişen yerleri tam kalitede çizilir. Neresinin değiştiği tahmin edilmez, ölçülür: kare önce 1/5 boyda bütünüyle çizilir ve
taşsız tahtayla karşılaştırılır; gölge, tahtadaki yansıma, öteki taşların parlak yerleri, toz, hepsi maskeye girer. Denetim: test/denet.py"""
import numpy as np
from PIL import Image
from scipy.ndimage import binary_dilation, gaussian_filter, label, maximum

W, HH, KUCUK = 1920, 1080, 5
ESIK = 1.2 / 255          # bundan az değişen yer gözle seçilmez (ekran rengi)
YUK = 1500                # bir pencerenin sabit maliyeti, piksel karşılığı
PAY = 4                   # maskenin çevresindeki pay (küçük piksel; 1 = 5 piksel)
BIN = 4                   # komşu pencereler birbirine bu kadar piksel biner


def ekran(x): x = np.clip(x, 0, 1); return np.where(x < 0.0031308, 12.92 * x, 1.055 * np.maximum(x, 1e-9) ** (1 / 2.4) - 0.055)


def maske(a, b):
    """İki küçük çizimin farklı olduğu yerler (payıyla birlikte)."""
    d = gaussian_filter(np.abs(ekran(a) - ekran(b)).max(-1), 0.7); m = d > ESIK; no, n = label(m, np.ones((3, 3)))
    if n: k = np.arange(1, n + 1); buyuk = np.bincount(no.ravel(), minlength=n + 1)[1:] >= 6; guclu = maximum(d, no, k) > 4 * ESIK; m = np.isin(no, k[buyuk | guclu])        # tek tük gürültü noktaları sayılmaz
    return binary_dilation(m, iterations=PAY)


def _sar(m, y, x):
    """Maskenin y:x bölgesindeki dolu yerini saran (x0, y0, x1, y1); küçük piksel."""
    q = m[y, x]; r, c = np.flatnonzero(q.any(1)), np.flatnonzero(q.any(0)); return None if not len(r) else (x.start + c[0], y.start + r[0], x.start + c[-1] + 1, y.start + r[-1] + 1)


def _bedel(k): return ((k[2] - k[0]) * KUCUK + 2 * BIN) * ((k[3] - k[1]) * KUCUK + 2 * BIN) + YUK


def _bol(m, k):
    """Kutuyu, toplam çizim ucuzlayana kadar ikiye böler."""
    x0, y0, x1, y1 = k; eniyi = (_bedel(k), [k])
    for d in (0, 1):
        for c in range((x0, y0)[d] + 4, (x1, y1)[d] - 3, 2):
            p = [_sar(m, slice(y0, y1), slice(x0, c)), _sar(m, slice(y0, y1), slice(c, x1))] if d == 0 else [_sar(m, slice(y0, c), slice(x0, x1)), _sar(m, slice(c, y1), slice(x0, x1))]; p = [q for q in p if q]; b = sum(map(_bedel, p))
            if b < eniyi[0]: eniyi = (b, p)
    return [k] if eniyi[1] == [k] or len(eniyi[1]) == 1 and eniyi[1][0] == k else [r for q in eniyi[1] for r in _bol(m, q)]


def kutular(m):
    """Maskeyi örten pencereler (tam ekran pikseli)."""
    k = _sar(m, slice(0, m.shape[0]), slice(0, m.shape[1]))
    if k is None: return []
    return [[max(0, int(a) * KUCUK - BIN), max(0, int(b) * KUCUK - BIN), min(W, int(c) * KUCUK + BIN), min(HH, int(d) * KUCUK + BIN)] for a, b, c, d in _bol(m, k)]


def ortu(m):
    """Maskeden tam ekran yumuşak örtü: değişen yerde 1, payın sonunda 0. Ekranın kenarında azalmaz."""
    q = np.pad(m, 12, 'edge').astype(np.float32); u = binary_dilation(~(q > 0.5), iterations=2); q = gaussian_filter((~u).astype(np.float32), 0.8)[12:-12, 12:-12]; return np.asarray(Image.fromarray(q).resize((W, HH), Image.BICUBIC)).clip(0, 1)


def koy(taban, kutu, r, A):
    """Çizilen pencereleri (r: her pencere için renk.ham_kare katmanları) A örtüsüyle tabanın üstüne koyar. Değişen dikdörtgenleri döndürür."""
    dolu = np.zeros((HH, W), bool); kesler = []; eski = [[t[y0:y1, x0:x1].copy() for t in taban] for x0, y0, x1, y1 in kutu]
    for (x0, y0, x1, y1), q, e in zip(kutu, r, eski):
        kes = (slice(y0, y1), slice(x0, x1)); h, w = y1 - y0, x1 - x0; assert q[2].shape == (h, w), (kutu, q[2].shape)
        u, v = (np.minimum(np.arange(n) + 1, np.arange(n)[::-1] + 1) / (2 * BIN) for n in (w, h)); s = np.where(dolu[kes], np.minimum(*np.meshgrid(u, v)).clip(0, 1), 1).astype(np.float32); a = A[kes]        # önceki pencereye bindiği yerde yumuşak geçer
        for t, yeni, es in zip(taban, q, e): A_, s_ = (a[..., None], s[..., None]) if t.ndim == 3 else (a, s); t[kes] = t[kes] * (1 - s_) + (es * (1 - A_) + yeni * A_) * s_
        dolu[kes] = True; kesler.append(kes)
    return kesler
