"""Geride kalan karenin (ve varılan karenin) görünüşleri. Hepsi aynı girdiyi alır: b (isaret.Boya), kare, renk, hamle yönü,
dolu 0-1 (renk gelir), bos 0-1 (sıradaki hamlede hamle yönüne çekilir), q (başladığından beri geçen saniye). Adlar: STIL."""
import math
import numpy as np
from sahne_renk import srgb, yer

KREM, PIRINC, DERZ = (np.array(srgb(v)[:3], np.float32) for v in ('#fff1dc', '#e2b45c', '#14264a'))
yum = lambda x: (lambda p: p * p * (3 - 2 * p))(np.clip(x, 0, 1))


def tonlar(renk): return renk * 1.02 + KREM * 0.085, renk * 0.60        # geride açık, gidiş yönünde koyu; ikisi de örtücü, altındaki kareyle karışıp kirlenmez


def kutu(p, q, en, boy, c): p, q = np.abs(p) - en + c, np.abs(q) - boy + c; return np.hypot(np.maximum(p, 0), np.maximum(q, 0)) + np.minimum(np.maximum(p, q), 0) - c


def yerel(b, k, yon):
    """Karenin pikselleri: yerel koordinat ve hamle yönünde 0-1 ilerleme."""
    x, y = yer(k); i = b.alan(x, y, 0.5); u, v = b.d.u[i] - x, b.d.v[i] - y; return i, u, v, (u * yon[0] + v * yon[1]) / (abs(yon[0]) + abs(yon[1])) + 0.5


def cephe(p, dolu, bos, y=0.35): return yum((dolu * (1 + y) - p) / y) * (1 - yum((bos * (1 + y) - p) / y))


def _boya(b, i, ton, a, sd): b.doldur(i, np.maximum(ton, 0).astype(np.float32), (np.clip(0.5 - sd / b.d.px[i], 0, 1) * a).astype(np.float32))


def _aci(u, v, yon): return np.arccos(np.clip(-(u * yon[0] + v * yon[1]) / np.maximum(np.hypot(u, v), 1e-4), -1, 1)) / math.pi        # 0: arka, 1: ön


def _serpme(*k): n = np.sin(sum(np.asarray(x) * c for x, c in zip(k, (127.1, 311.7, 74.7)))) * 43758.5453; return n - np.floor(n)        # her parçaya sabit rastgele değer


def _cizgi(b, i, d, renk, a, kal=0.0085): b.koy(i, np.abs(d) - kal, renk, np.asarray(a, np.float32), kabart=0, golge=0.22)


def mine(b, k, renk, yon, dolu, bos, q):
    """Kakma karo: renk taşın ardından akar, ince krem çizgi arkadan öne iki koldan çizilir."""
    i, u, v, p = yerel(b, k, yon); acik, koyu = tonlar(renk); sd = kutu(u, v, 0.462, 0.462, 0.055); g = yum(p)[:, None]
    _boya(b, i, (acik * (1 - g) + koyu * g) * (1 - 0.22 * np.clip(1 + sd / 0.035, 0, 1) ** 2)[:, None], cephe(p, dolu, bos), sd)
    _cizgi(b, i, kutu(u, v, 0.408, 0.408, 0.045), KREM, 0.92 * yum((dolu * 1.12 - _aci(u, v, yon)) / 0.12) * (1 - yum((bos * 1.35 - p) / 0.35)))


def kadran(b, k, renk, yon, dolu, bos, q):
    """Saat kadranı: ortadan yayılan ince ışın oymaları; üzerlerindeki ışık bir kez döner ve hamle yönünde durur."""
    i, u, v, p = yerel(b, k, yon); acik, koyu = tonlar(renk); m, a = np.hypot(u, v), np.arctan2(v, u); sd = kutu(u, v, 0.476, 0.476, 0.05)
    hedef = math.atan2(yon[1], yon[0]); don = hedef - 2.2 * (1 - float(yum(q / 1.1))); isik = np.abs(np.cos(a - don)) ** 5; oyma = np.cos(a * 36) * np.clip((m * 72 / 6.3 * b.d.px[i].mean() ** -1 - 200) / 200, 0.25, 1)
    g = np.clip(m / 0.62, 0, 1); ton = (acik * (1 - 0.55 * g[:, None]) + koyu * 0.55 * g[:, None]) * (0.80 + 0.42 * isik + 0.075 * oyma)[:, None]; r = float(dolu) * 0.80; ac = np.clip((r - m) / 0.10, 0, 1) if dolu < 1 else 1.0
    _boya(b, i, ton, ac * cephe(p, 1, bos), sd); a2 = yum((dolu - 0.55) / 0.45) * cephe(p, 1, bos)
    _cizgi(b, i, m - 0.405, PIRINC, 0.95 * a2, 0.0095); _cizgi(b, i, m - 0.045, PIRINC, 0.95 * a2, 0.012)


def mozaik(b, k, renk, yon, dolu, bos, q, n=6):
    """Kare küçük taşlardan bir mozaiğe dönüşür; taşlar hamle yönünde dalga dalga yerine oturur."""
    i, u, v, _ = yerel(b, k, yon); acik, koyu = tonlar(renk); en = 0.95 / n; a, c = np.clip(np.floor((u + 0.475) / en), 0, n - 1), np.clip(np.floor((v + 0.475) / en), 0, n - 1); x, y = (a + 0.5) * en - 0.475, (c + 0.5) * en - 0.475
    r = _serpme(a, c, sum(map(ord, k))); p = (x * yon[0] + y * yon[1]) / (abs(yon[0]) + abs(yon[1])) + 0.5; s = yum((dolu * 1.45 - p - 0.10 * r) / 0.35) * (1 - yum((bos * 1.45 - p - 0.10 * r) / 0.35)); g = np.clip(p + 0.34 * (r - 0.5), 0, 1)[:, None]
    zemin = kutu(u, v, 0.485, 0.485, 0.03); _boya(b, i, np.broadcast_to(DERZ * 0.55 + renk * 0.12, (len(i), 3)), s, zemin); sd = kutu(u - x, v - y, en * 0.455 * np.maximum(s, 0.02), en * 0.455 * np.maximum(s, 0.02), 0.012)
    egim = ((u - x) * 0.55 + (v - y)) / en * -0.16; ton = (acik * (1 - g) + koyu * g) * (0.94 + 0.22 * _serpme(c, a, 3) + egim)[:, None]; altin = (_serpme(a, c, 9 + ord(k[0])) > 0.90)[:, None]; _boya(b, i, np.where(altin, PIRINC * (0.90 + egim)[:, None], ton), s, sd)


def kakma(b, k, renk, yon, dolu, bos, q):
    """Pirinç kakma: mine zeminin üstüne iç içe geçen iki kareden sekiz köşeli yıldız çizilir."""
    i, u, v, p = yerel(b, k, yon); acik, koyu = tonlar(renk); sd = kutu(u, v, 0.476, 0.476, 0.03); s2 = math.sqrt(0.5); e, f = (u + v) * s2, (u - v) * s2; k1, k2 = kutu(u, v, 0.272, 0.272, 0.004), kutu(e, f, 0.272, 0.272, 0.004); yildiz, ic = np.minimum(k1, k2), np.maximum(k1, k2); c = cephe(p, dolu, bos)
    g = yum(p)[:, None]; ton = (acik * (1 - g) + koyu * g) * 0.92; ton = np.where((yildiz < 0)[:, None], ton * 0.66, ton); ton = np.where((ic < 0)[:, None], acik * 1.04, ton); _boya(b, i, ton, c, sd)
    ciz = yum((dolu * 1.25 - 0.12 - _aci(u, v, yon)) / 0.12) * (1 - yum((bos * 1.35 - p) / 0.35))
    for d, w in ((k1, 0.0085), (k2, 0.0085), (kutu(u, v, 0.425, 0.425, 0.012), 0.0085)): _cizgi(b, i, d, PIRINC, 0.96 * ciz, w)


def panjur(b, k, renk, yon, dolu, bos, q, n=6):
    """Panjur: kare ince kanatlara ayrılır, kanatlar hamle yönünde sırayla dönüp renkli yüzünü gösterir."""
    i, u, v, _ = yerel(b, k, yon); acik, koyu = tonlar(renk); yat = abs(yon[0]) > abs(yon[1]); e = u * np.sign(yon[0]) if yat else v * np.sign(yon[1]); o = v if yat else u; en = 0.97 / n
    a = np.clip(np.floor((e + 0.485) / en), 0, n - 1); x = e - ((a + 0.5) * en - 0.485); p = (a + 0.5) / n; w = np.clip((dolu * 1.5 - p) / 0.5, 0, 1); w = yum(w) * (1 - yum(np.clip((bos * 1.5 - p) / 0.5, 0, 1))); aci = math.pi * w; gen = np.maximum(np.abs(np.cos(aci)), 0.03); on = aci > math.pi / 2; hareket = (w > 0.001)
    b.doldur(i, np.broadcast_to(DERZ * 0.35, (len(i), 3)), (hareket * (np.abs(o) < 0.478) * np.where(w > 0.999, 0.55, 1)).astype(np.float32)); g = (a / (n - 1))[:, None]; yuz = np.where(on[:, None], acik * (1 - g) + koyu * g, b.d.kare[i]); golge = 1 - 0.50 * np.sin(aci) * (0.5 + 0.5 * np.sign(x) * np.where(on, 1, -1)) + np.where(on, -0.20 * x / en * np.abs(np.cos(aci)), 0)
    _boya(b, i, yuz * golge[:, None], hareket * 1.0, np.maximum(np.abs(x) - 0.5 * en * gen * 0.955, np.abs(o) - 0.476))


def _gurultu(u, v, tohum, olcek):
    x, y = u * olcek + 50, v * olcek + 50; a, c = np.floor(x), np.floor(y); fx, fy = yum(x - a), yum(y - c); h = lambda p, r: _serpme(p, r, tohum); return (h(a, c) * (1 - fx) + h(a + 1, c) * fx) * (1 - fy) + (h(a, c + 1) * (1 - fx) + h(a + 1, c + 1) * fx) * fy


def murekkep(b, k, renk, yon, dolu, bos, q):
    """Mürekkep: renk taşın kalktığı yerden suya damlamış gibi yayılır, ebru damarlarıyla durulur."""
    i, u, v, p = yerel(b, k, yon); acik, koyu = tonlar(renk); t = sum(map(ord, k)); m = np.hypot(u, v); f = lambda o, z: _gurultu(u, v, t + z, o); kay = 0.16 * (f(4, 1) - 0.5) + 0.09 * (f(9, 2) - 0.5) + 0.04 * (f(20, 3) - 0.5); r = 0.92 * float(dolu) ** 0.75
    a = np.clip((r - m - kay * min(1, 3 * r) + 0.01) / 0.035, 0, 1) if dolu < 1 else 1.0; akis = 0.35 * (1 - float(yum(q / 1.8))); x = 0.8 * f(2.6, 4) + 0.22 * f(6, 5) + akis + p * 0.55; damar = np.abs(((x * 3.1) % 1) - 0.5) * 2; g = np.clip(0.16 + 0.52 * p + 0.62 * (damar - 0.5), 0, 1)[:, None]
    ton = acik * (1 - g) + koyu * g; kenar = np.exp(-((r - m - kay) / 0.05) ** 2) * (dolu < 1); ton = ton * (1 - 0.35 * kenar)[:, None] + KREM * (0.05 * yum((damar - 0.55) / 0.45))[:, None]; _boya(b, i, ton, a * cephe(p + kay, 1, bos), kutu(u, v, 0.478, 0.478, 0.04))


def elmas(b, k, renk, yon, dolu, bos, q):
    """Elmas kesim: sekizgen tabla, çevresinde sekiz yüzey ve dört köşe; yüzeyler hamle yönünde sırayla dolar, üzerlerinden bir ışık geçer."""
    i, u, v, p = yerel(b, k, yon); acik, koyu = tonlar(renk); s2 = math.sqrt(0.5); e, f = np.abs(u + v) * s2, np.abs(u - v) * s2; masa = np.maximum(np.maximum(np.abs(u), np.abs(v)), np.maximum(e, f)) - 0.262; kose = np.maximum(e, f) - 0.500; dilim = np.arctan2(v, u) / (2 * math.pi) * 8; n = np.floor(dilim + 0.5) % 8
    a = n / 8 * 2 * math.pi; m, d = masa < 0, (kose > 0) & (masa >= 0); y = np.where(m, 0.36, 0.46 + 0.44 * np.cos(a - 2.0)); y = np.where(d, np.clip(y + 0.18, 0, 1), y); pp = np.where(m, 0.5, 0.5 + 0.42 * (np.cos(a) * yon[0] + np.sin(a) * yon[1])); s = yum((dolu * 1.5 - pp) / 0.5) * (1 - yum((bos * 1.5 - pp) / 0.5)); g = np.clip(y, 0, 1)[:, None]
    ton = (koyu * 0.82 * (1 - g) + (acik * 1.10 + KREM * 0.05) * g) * (1 + 0.55 * np.exp(-((q * 1.25 - 0.25 - p) / 0.16) ** 2))[:, None]; _boya(b, i, ton, s, kutu(u, v, 0.476, 0.476, 0.02))
    pah = np.where(m | d, 9.0, np.abs(np.abs(dilim - np.floor(dilim)) - 0.5) / 8 * 2 * math.pi * np.hypot(u, v)); _cizgi(b, i, np.minimum(np.minimum(np.abs(masa), np.where(m, 9.0, np.abs(kose))), pah), KREM, 0.22 * s, 0.0035)


STIL = dict(mine=mine, kadran=kadran, mozaik=mozaik, kakma=kakma, panjur=panjur, murekkep=murekkep, elmas=elmas)
