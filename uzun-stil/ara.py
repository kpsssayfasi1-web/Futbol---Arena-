"""Ara kareler: kamera yavaş kayarken sahne durur; iki yanındaki çizilmiş karelerden derinlikle hesaplanır, ışık yeniden çözülmez.
Kameranın hızlı olduğu karelere dokunulmaz, hepsi çizilir (SINIR)."""
import math
import numba as nb
import numpy as np
import OpenEXR
from scipy.ndimage import minimum_filter
import hikaye as H

W, HH, ODAK = 1920, 1080, 85 / 36 * 1920
MERCEK = 0.085                 # 85 mm, sahne birimiyle
SINIR, EN_COK = 14.0, 12       # iki çizilmiş kare arasında tahtadaki bir nokta en çok bu kadar piksel kayar; en çok bu kadar kare atlanır
TUTAR, UZAK = 0.006, 500.0     # derinlik uyuşma payı; zemin dışı
Y, X = np.mgrid[0:HH, 0:W].astype(np.float64) + 0.5
SINAMA = np.array([(x, y, z) for x in (-4, 0, 4) for y in (-4, -2, 0, 2, 4) for z in (0, 1.6)], float)


_yakin = None


def sec(yakin):
    """Hangi yakın çekimin kareleri hesaplanacak (hikaye.yakin)."""
    global _yakin; _yakin = yakin


def durum(k): return H.kamera_k(_yakin, k)


def kamera(f):
    """(konum, eksenler [sağ, üst, ileri], kaydırma); sahne.Sahne.bak ile aynı kamera."""
    q = durum(f); e, a = math.radians(q['egim']), math.radians(q['yan']); s = 1 if H.TARAF == 'b' else -1
    g = np.array((math.sin(a) * math.cos(e), s * math.cos(a) * math.cos(e), math.sin(e))); sag = np.cross(-g, (0, 0, 1.0)); sag /= np.linalg.norm(sag)
    return np.array(q['hedef']) + g * q['uzak'], np.stack([sag, np.cross(sag, -g), -g]), q['kay']


def izdus(k, p):
    """Dünya noktaları -> piksel x, y ve kameraya uzaklık."""
    o, r, s = k; q = (p - o) @ r.T
    return W / 2 + ODAK * q[..., 0] / q[..., 2] - s[0] * W, HH / 2 - ODAK * q[..., 1] / q[..., 2] + s[1] * W, np.linalg.norm(q, axis=-1)


def isinlar(k): s = k[2]; return np.stack([(X - W / 2 + s[0] * W) / ODAK, -(Y - HH / 2 - s[1] * W) / ODAK, np.ones_like(X)], -1)


def noktalar(k, z):
    d = isinlar(k); return k[0] + (d / np.linalg.norm(d, axis=-1, keepdims=True)) @ k[1] * z[..., None]


def kayma(a, b):
    """İki kare arasında, ekranda görünen tahta noktalarının en büyük yer değiştirmesi (piksel)."""
    p, q = (np.stack(izdus(kamera(f), SINAMA)[:2], -1) for f in (a, b)); i = ((p > 0) & (p < (W, HH))).all(1)
    return float(np.hypot(*(p - q)[i].T).max())


def anahtarlar(ilk, son):
    """Gerçekten çizilecek kareler: iki uç ve aradan, kayma SINIR'ı geçmeyecek kadar seyrek."""
    c = [ilk]
    while c[-1] < son:
        g = c[-1] + 1
        while g < son and g - c[-1] < EN_COK and kayma(c[-1], g + 1) <= SINIR: g += 1
        c.append(g)
    return c


def komsu(f, liste):
    """f'nin iki yanındaki çizilmiş kareler."""
    return max(q for q in liste if q < f), min(q for q in liste if q > f)


@nb.njit
def _agirlik(t): return -.5 * t + t * t - .5 * t ** 3, 1 - 2.5 * t * t + 1.5 * t ** 3, .5 * t + 2 * t * t - 1.5 * t ** 3, -.5 * t * t + .5 * t ** 3


@nb.njit(cache=True)
def ornekle(k, x, y):
    """Keskin (bikübik) örnekleme; taşma komşu dört pikselin aralığına kısılır."""
    h, w, n = k.shape; o = np.zeros((x.shape[0], x.shape[1], n), np.float32)
    for j in range(x.shape[0]):
        for i in range(x.shape[1]):
            a = min(max(x[j, i] - .5, -2.), w + 1.); b = min(max(y[j, i] - .5, -2.), h + 1.); i0 = int(np.floor(a)); j0 = int(np.floor(b)); wx = _agirlik(a - i0); wy = _agirlik(b - j0)
            for c in range(n):
                s = 0.; lo = 1e30; hi = -1e30
                for q in range(4):
                    for p in range(4):
                        v = k[min(max(j0 + q - 1, 0), h - 1), min(max(i0 + p - 1, 0), w - 1), c]; s += v * wx[p] * wy[q]
                        if 0 < p < 3 and 0 < q < 3: lo = min(lo, v); hi = max(hi, v)
                o[j, i, c] = min(max(s, lo), hi)
    return o


def derinlik(yol, f):
    """Blender'ın keskin derinlik karesi -> kameraya uzaklık; öndeki taşın bulanık kenarı kadar dışarı taşırılır, kenar lekesi taşıyla birlikte kayar."""
    z = next(next(iter(p.channels.values())).pixels for p in OpenEXR.File(yol).parts if 'Depth' in p.name()); k = kamera(f); q = durum(f)
    z = (np.minimum(z, UZAK) * np.linalg.norm(isinlar(k), axis=-1)).astype(np.float32)
    x, y, _ = izdus(kamera(f + 1), noktalar(k, z.astype(np.float64))); cap = MERCEK / q['aciklik'] if q.get('aciklik') else 0
    r = 0.5 * cap * np.abs(z - q['uzak']) / z * ODAK / q['uzak'] + 0.25 * np.hypot(x - X, y - Y) + 1.5; o = z.copy()
    for m in range(1, 13): o = np.minimum(o, minimum_filter(np.where(r >= m, z, np.float32(1e9)), 2 * m + 1))
    return o


def hesapla(f, a, b, ka, kb, za, zb, zf):
    """ka, kb: çizilmiş karelerin katmanları (renk.ham_kare); z*: derinlikler. Aynı katmanları f karesi için verir."""
    p = noktalar(kamera(f), zf.astype(np.float64)); u = (f - a) / (b - a); top = pay = 0
    for g, kat, z, w in ((a, ka, za, 1 - u), (b, kb, zb, u)):
        x, y, d = izdus(kamera(g), p); q = ornekle(np.concatenate([k if k.ndim == 3 else k[..., None] for k in kat] + [z[..., None]], -1).astype(np.float32), x, y)
        s = np.clip(2 - np.abs(q[..., -1] / d - 1) / TUTAR, 0.002, 1)[..., None] * w; top = top + q[..., :-1] * s; pay = pay + s        # karede görünmeyen yer öteki kareden alınır
    c = (top / pay).astype(np.float32); son = np.cumsum([0] + [k.shape[2] if k.ndim == 3 else 1 for k in ka])
    return tuple(c[..., i:j] if k.ndim == 3 else c[..., i] for k, i, j in zip(ka, son, son[1:]))
