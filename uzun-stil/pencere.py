"""Çizim pencereleri: taşın kendisi ve gölgesinin düştüğü yer. Karenin yalnız bu parçaları çizilir, kalanı durağan levhadan gelir
(ölçüm, 1 Ocak 2027: kalabalık konumda vezir hamlesi, tam çizimle fark ortalama 0,15/255)."""
import numpy as np
from sahne_renk import yer

W, HH, PAY, BINDIR = 1920, 1080, 12, 60
ISIKLAR = (((9.5, -6.0, 9.0), 1.0, 0.9), ((-11.0, -4.0, 5.0), 0.55, 0.5))       # konum, gölgenin görünen payı, gölgenin tırmandığı taş boyu (sahne._isik, siyah altta)


def dikdortgen(izdus, p):
    x, y = zip(*(izdus(*q) for q in p)); return [max(0, int(min(x)) - PAY), max(0, int(min(y)) - PAY), min(W, int(max(x)) + PAY), min(HH, int(max(y)) + PAY)]


def birlestir(a, b): return [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])]


def alan(k): return max(0, k[2] - k[0]) * max(0, k[3] - k[1])


def tas(izdus, x, y, z, boy):
    """Bir taşın iki penceresi: gövdesi ve tabanıyla gölgesi."""
    k = [(x + a, y + b) for a in (-.5, .5) for b in (-.5, .5)]; govde = dikdortgen(izdus, [(*q, c) for q in k for c in (z, z + boy)]); g = [(*q, c) for q in k for c in (0, z)]
    for (lx, ly, lz), pay, tirman in ISIKLAR:
        h = (z + boy) / (lz - z - boy) * pay; sx, sy = x + (x - lx) * h, y + (y - ly) * h; g += [(sx + a, sy + b, c) for a in (-.4, .4) for b in (-.4, .4) for c in (0, tirman)]
    return govde, dikdortgen(izdus, g)


def topla(parcalar):
    """Birkaç taşın pencereleri -> üst üste en az çizim yapılan bir ya da iki dikdörtgen (ikincisi birincinin üstüne biner)."""
    govde, golge = parcalar[0]
    for a, b in parcalar[1:]: govde, golge = birlestir(govde, a), birlestir(golge, b)
    hepsi = birlestir(govde, golge); ust = [govde[0], govde[1], govde[2], min(golge[1] + BINDIR, govde[3])]
    return [golge, ust] if govde[1] < golge[1] and govde[3] <= golge[3] and alan(golge) + alan(ust) < 0.88 * alan(hepsi) else [hepsi]


def yumusak_kenar(x0, y0, w, h, n=26):
    """Pencerenin örtüsü: kenarı yumuşak, ekranın kenarına dayanan yanı tam."""
    u = np.minimum(np.arange(w) + (n if x0 == 0 else 0), np.arange(w)[::-1] + (n if x0 + w == W else 0)) / n; v = np.minimum(np.arange(h) + (n if y0 == 0 else 0), np.arange(h)[::-1] + (n if y0 + h == HH else 0)) / n
    return np.clip(np.minimum(*np.meshgrid(u, v)), 0, 1).astype(np.float32)


def koy(taban, kutu, r):
    """r (renk.ham_kare katmanları) pencereyi tabanın üstüne yumuşak kenarla koyar. Blender yuvarlarken üstten satır eksiltir, alt kenar sabittir."""
    x0, _, _, y1 = kutu; h, w = r[2].shape; y0 = y1 - h; kes = (slice(y0, y1), slice(x0, x0 + w)); a = yumusak_kenar(x0, y0, w, h)
    for g, q in zip(taban, r): m = a[..., None] if g.ndim == 3 else a; g[kes] = g[kes] * (1 - m) + q * m
    return kes
