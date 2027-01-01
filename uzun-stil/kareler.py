"""Hamlenin iki karesinin görünüşü: pirinç kakma. Girdiler: b (isaret.Boya), kare, renk, hamle yönü,
dolu 0-1 (renk gelir), bos 0-1 (sıradaki hamlede hamle yönüne çekilir)."""
import math
import numpy as np
from sahne_renk import srgb, yer

KREM, PIRINC = (np.array(srgb(v)[:3], np.float32) for v in ('#fff1dc', '#e2b45c'))
yum = lambda x: (lambda p: p * p * (3 - 2 * p))(np.clip(x, 0, 1))


def tonlar(renk): return renk * 1.02 + KREM * 0.085, renk * 0.60        # geride açık, gidiş yönünde koyu; ikisi de örtücü, altındaki kareyle karışıp kirlenmez


def kutu(p, q, en, boy, c): p, q = np.abs(p) - en + c, np.abs(q) - boy + c; return np.hypot(np.maximum(p, 0), np.maximum(q, 0)) + np.minimum(np.maximum(p, q), 0) - c


def yerel(b, k, yon):
    """Karenin pikselleri: yerel koordinat ve hamle yönünde 0-1 ilerleme."""
    x, y = yer(k); i = b.alan(x, y, 0.5); u, v = b.d.u[i] - x, b.d.v[i] - y; return i, u, v, (u * yon[0] + v * yon[1]) / (abs(yon[0]) + abs(yon[1])) + 0.5


def cephe(p, dolu, bos, y=0.35): return yum((dolu * (1 + y) - p) / y) * (1 - yum((bos * (1 + y) - p) / y))


def _boya(b, i, ton, a, sd): b.doldur(i, np.maximum(ton, 0).astype(np.float32), (np.clip(0.5 - sd / b.d.px[i], 0, 1) * a).astype(np.float32))


def _aci(u, v, yon): return np.arccos(np.clip(-(u * yon[0] + v * yon[1]) / np.maximum(np.hypot(u, v), 1e-4), -1, 1)) / math.pi        # 0: arka, 1: ön


def _cizgi(b, i, d, renk, a, kal=0.0085): b.koy(i, np.abs(d) - kal, renk, np.asarray(a, np.float32), kabart=0, golge=0.22)


SOLUK, GERIDE_YILDIZ = 0.71, 0.78        # geride kalan kare: hamlenin renginden ne kadar alır, yıldızın içi ne kadar koyu


def kakma(b, k, renk, yon, dolu, bos, geride=False):
    """Pirinç kakma: iç içe geçen iki kareden sekiz köşeli yıldız. Varılan kare tam renk dolar; geride kalan kare aynı rengin yumuşak tonunu alır."""
    i, u, v, p = yerel(b, k, yon); acik, koyu = tonlar(renk); sd = kutu(u, v, 0.476, 0.476, 0.03); s2 = math.sqrt(0.5); e, f = (u + v) * s2, (u - v) * s2; k1, k2 = kutu(u, v, 0.272, 0.272, 0.004), kutu(e, f, 0.272, 0.272, 0.004); yildiz, ic = np.minimum(k1, k2), np.maximum(k1, k2); c = cephe(p, dolu, bos)
    g = yum(p)[:, None]; ton = (acik * (1 - g) + koyu * g) * 0.92; ton = np.where((yildiz < 0)[:, None], ton * 0.66, ton); ton = np.where((ic < 0)[:, None], acik * 1.04, ton)
    if geride:      # varılan karenin yumuşak eşi: renk, karenin parlaklığındaki griyle karışır, mavide mora kaçmaz
        gri = b.d.kare[i].mean(1, keepdims=True); canli = renk / max(renk.max(), 1e-3); ton = (canli * (0.14 + 0.85 * gri) * SOLUK + gri * np.array((1.02, 1.0, 0.96), np.float32) * (1 - SOLUK)) * np.where((yildiz < 0)[:, None], GERIDE_YILDIZ, 1.0)
    _boya(b, i, ton, c, sd); ciz = yum((dolu * 1.25 - 0.12 - _aci(u, v, yon)) / 0.12) * (1 - yum((bos * 1.35 - p) / 0.35)) * (0.45 if geride else 1)
    for d in (k1, k2) if geride else (k1, k2, kutu(u, v, 0.425, 0.425, 0.012)): _cizgi(b, i, d, PIRINC, 0.96 * ciz)
