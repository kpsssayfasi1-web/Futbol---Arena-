"""Tahtanın üstünde olup biten her şey: kare renkleri, oklar, tehdit, şah, engel. Taşlardan bağımsız hesaplanır; ışık ve gölge ham kareden gelir (renk.py).
Koordinat: kare birimi, tahtanın ortası (0, 0), a1 (-3.5, -3.5)."""
import math
import numpy as np
import hikaye as H
from sahne_renk import GORUNUM, srgb, yer

W, HH = 1920, 1080
R = {k: np.array(srgb(v)[:3], np.float32) for k, v in dict(
    tehdit='#ee2408', krem='#fff1dc', niyet='#00a08c', erik='#6d2f96', altin='#ee9410', kapali='#8e1a14', koyu_yazi='#14264a',
    iyi='#128374', harika='#0683b0', hata='#cf2c12', mat='#0f8f52').items()}
yum = lambda x: (lambda p: p * p * (3 - 2 * p))(np.clip(x, 0, 1))
cik = lambda x: 1 - (1 - min(max(x, 0), 1)) ** 3


def kamera_matrisi(k):
    """hikaye.kamera durumu -> (dünya noktası -> ekran) 3x4 izdüşüm; Blender kamerasıyla aynı (test)."""
    y = 1 if H.TARAF == 'b' else -1; e, a = math.radians(k['egim']), math.radians(k['yan'])
    yon = np.array([math.sin(a) * math.cos(e), y * math.cos(a) * math.cos(e), math.sin(e)]); goz = np.array(k['hedef'], float) + yon * k['uzak']
    ileri = -yon; sag = np.cross(ileri, (0, 0, 1)); sag /= np.linalg.norm(sag); ust = np.cross(sag, ileri); f = 85 / 36 * W
    m = np.stack([f * sag + (W * (0.5 - k['kay'][0])) * ileri, -f * ust + (HH / 2 + W * k['kay'][1]) * ileri, ileri]); return np.hstack([m, (-m @ goz)[:, None]])


def izdusum(k, p): q = kamera_matrisi(k) @ np.array([*p, 1.0]); return q[0] / q[2], q[1] / q[2]


class Duzlem:
    """Ekrandaki her tahta pikselinin tahta koordinatı, piksel boyu ve karenin kendi rengi."""
    def __init__(s, kamera):
        m = np.linalg.inv(kamera_matrisi(kamera)[:, [0, 1, 3]]); x = np.arange(W) + 0.5; y = np.arange(HH) + 0.5
        w = m[2, 0] * x[None] + m[2, 1] * y[:, None] + m[2, 2]; u = (m[0, 0] * x[None] + m[0, 1] * y[:, None] + m[0, 2]) / w; v = (m[1, 0] * x[None] + m[1, 1] * y[:, None] + m[1, 2]) / w
        ic = (np.abs(u) < 4.02) & (np.abs(v) < 4.02) & (np.sign(w) == np.sign(np.median(w))); s.yer = np.flatnonzero(ic); s.u, s.v = u[ic].astype(np.float32), v[ic].astype(np.float32)
        s.px = np.sqrt(np.abs(np.gradient(u, axis=1) * np.gradient(v, axis=0) - np.gradient(u, axis=0) * np.gradient(v, axis=1)))[ic].astype(np.float32)
        g = GORUNUM['porselen']; koyu = ((np.floor(s.u + 4) + np.floor(s.v + 4)).astype(int) % 2 == 0)[:, None]; s.kare = np.where(koyu, np.array(srgb(g['koyu'])[:3], np.float32), np.array(srgb(g['acik'])[:3], np.float32))


class Boya:
    """Bir anın tahtası: zemin (karelerin yeni rengi) ve üst katman (oklar, çerçeveler; kendi rengi ve örtüsüyle)."""
    def __init__(s, d):
        s.d = d; s.zemin = d.kare.copy(); n = len(d.u); s.ust = np.zeros((n, 3), np.float32); s.ortu = np.zeros(n, np.float32); s.golge = np.zeros(n, np.float32); s.degen = np.zeros(n, bool)

    def alan(s, x, y, r, r2=None):
        r2 = r if r2 is None else r2; return np.flatnonzero((np.abs(s.d.u - x) < r) & (np.abs(s.d.v - y) < r2))

    def doldur(s, i, renk, a): a = a[:, None]; s.zemin[i] = s.zemin[i] * (1 - a) + renk * a; s.degen[i] |= a[:, 0] > 0.002

    def koy(s, i, sd, renk, a, kabart=1.0, golge=0.40, uyum=False):
        """sd: şeklin kenarına uzaklık (içeride eksi). Kenar ışığa göre çok hafif kabarır, altına ince gölge düşer."""
        if uyum: renk = np.broadcast_to(renk, (len(i), 3)) * np.where(s.d.kare[i, :1] > 0.3, 0.55, 1.0)        # açık karede koyu ton
        px = s.d.px[i]; k = np.clip(0.5 - sd / px, 0, 1) * a; ic = np.clip(-sd / 0.022, 0, 1)
        renk = np.broadcast_to(renk, (len(i), 3)) * (1 + kabart * 0.20 * (1 - ic))[:, None]
        g = golge * a * np.clip(1 - sd / 0.055, 0, 1) ** 2; s.golge[i] = np.maximum(s.golge[i], g); o = s.ortu[i]; y = k + o * (1 - k)
        s.ust[i] = np.where(y[:, None] > 1e-5, (renk * k[:, None] + s.ust[i] * (o * (1 - k))[:, None]) / np.maximum(y, 1e-5)[:, None], 0); s.ortu[i] = y; s.degen[i] |= (k > 0.002) | (g > 0.002)

    # ---- parçalar
    def kare(s, k, renk, dolu, yon=None, bas=1.0, son=1.0, yumus=0.22):
        """Kareyi yon doğrultusunda ilerleyen yumuşak bir cephe doldurur; örtü geriden (bas) ileriye (son) değişir."""
        if dolu <= 0: return
        x, y = yer(k); i = s.alan(x, y, 0.5); a, b = s.d.u[i] - x, s.d.v[i] - y; p = (a * yon[0] + b * yon[1]) / (abs(yon[0]) + abs(yon[1])) * 1.0 + 0.5 if yon else 0.5 * np.ones_like(a)
        c = yum((dolu * (1 + yumus) - p) / yumus) if yon else dolu; kenar = np.maximum(np.abs(a), np.abs(b)) / 0.492
        s.doldur(i, renk * (1 - 0.16 * yum((kenar - 0.72) / 0.28))[:, None], (c * (bas + (son - bas) * yum(p))).astype(np.float32))

    def halka(s, k, renk, a, r=0.40, kal=0.030, yon=None, acik=1.0, uyum=False):
        """Taşın çevresinde halka; okun geldiği yandan iki yana doğru çizilir."""
        if a <= 0: return
        x, y = yer(k); i = s.alan(x, y, r + 0.1); p, q = s.d.u[i] - x, s.d.v[i] - y; m = np.hypot(p, q); sd = np.abs(m - r) - kal
        if acik < 1: ac = np.arccos(np.clip(-(p * yon[0] + q * yon[1]) / np.maximum(m, 1e-4), -1, 1)); sd = np.maximum(sd, (ac - math.pi * acik) * r)
        s.koy(i, sd, renk, a, uyum=uyum)

    def kose(s, k, renk, a, q=0.43, kal=0.027, boy=0.19, uyum=True):
        """Dört köşe ayracı: kareyi hedef olarak kilitler."""
        if a <= 0: return
        x, y = yer(k); i = s.alan(x, y, q + 0.09); p, r = np.abs(s.d.u[i] - x), np.abs(s.d.v[i] - y); c = 0.10; b1, b2 = p - q + c, r - q + c
        kutu = np.hypot(np.maximum(b1, 0), np.maximum(b2, 0)) + np.minimum(np.maximum(b1, b2), 0) - c; s.koy(i, np.maximum(np.abs(kutu) - kal, q - boy - np.minimum(p, r)), renk, a, uyum=uyum)

    def carpi(s, x, y, renk, a, boy=0.15):
        if a <= 0: return
        i = s.alan(x, y, boy + 0.1); p, q = s.d.u[i] - x, s.d.v[i] - y; p, q = (p + q) / math.sqrt(2), (p - q) / math.sqrt(2)
        c = lambda p, q: np.hypot(np.maximum(np.abs(p) - boy, 0), q) - 0.038; s.koy(i, np.minimum(c(p, q), c(q, p)), renk, a)

    def ok(s, yol, renk, uz, dolu, a=1.0, bas=0.0, bitis=0.47, isik=None, kesik=False, uc=True, kal=1.0, solgun=0.45):
        """yol: köşeleri yumuşatılmış kırık çizgi. uz: uzama 0-1; dolu: rengin uca doğru ilerlemesi 0-1; bas: kuyruğun uca çekilmesi 0-1; bitis: hedef ortasından önce durma payı."""
        if a <= 0 or uz <= 0: return
        P = _yol(yol, bitis); L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; T = L[-1]; e = max(T * uz, 0.12); n = np.searchsorted(L, e); w = (e - L[n - 1]) / (L[n] - L[n - 1]) if n < len(L) else 1
        P = np.vstack([P[:n], P[n - 1] + (P[min(n, len(P) - 1)] - P[n - 1]) * w]); L = np.r_[L[:n], e]; m, r = (P.min(0) + P.max(0)) / 2, (P.max(0) - P.min(0)) / 2 + 0.32; i = s.alan(*m, *r); u, v = s.d.u[i], s.d.v[i]
        en, sy = np.full(len(i), 9.0, np.float32), np.zeros(len(i), np.float32); hb = min(0.36, e * 0.6) if uc else 0; o = hb / 0.36 if uc else 1; govde = e - hb * 0.86
        for (x0, y0), (x1, y1), l0, l1 in zip(P, P[1:], L, L[1:]):
            if l0 >= govde or l1 - l0 < 1e-6: continue
            g = (min(l1, govde) - l0) / (l1 - l0); x1, y1, l1 = x0 + (x1 - x0) * g, y0 + (y1 - y0) * g, min(l1, govde); dx, dy = x1 - x0, y1 - y0; q = np.clip(((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy), 0, 1); d = np.hypot(u - x0 - q * dx, v - y0 - q * dy); b = d < en; en[b] = d[b]; sy[b] = (l0 + q * (l1 - l0))[b]
        sd = en - (0.036 + 0.036 * np.clip(sy / T, 0, 1)) * kal
        if uc:
            d = P[-1] - P[-2]; d = d / max(np.hypot(*d), 1e-6); p, q = (u - P[-1][0]) * d[0] + (v - P[-1][1]) * d[1], np.abs(-(u - P[-1][0]) * d[1] + (v - P[-1][1]) * d[0]); en_b = 0.205 * o; nx, ny = hb, en_b; k = math.hypot(nx, ny); yv = 0.028 * o
            bas_sd = np.maximum((p * ny + q * nx) / k + yv, -(p + hb) - 0.16 * q + yv); bas_sd = np.where(bas_sd > 0, bas_sd, bas_sd) - yv; b = bas_sd < sd; sd = np.minimum(sd, bas_sd); sy = np.where(b, np.clip(e + p, 0, e), sy)
        kuyruk = yum((sy - bas * e) / max(solgun * T, 0.05)) if solgun else yum((sy - bas * e) / 0.06 + 1); c = kuyruk * (0.34 + 0.66 * yum((dolu * (e + 0.3) - sy) / 0.3)) * a
        if kesik: c = c * np.clip(0.5 + (0.062 - np.abs((sy % 0.21) - 0.105)) / s.d.px[i], 0, 1)
        rk = np.broadcast_to(renk, (len(i), 3))
        if isik is not None: rk = rk * (1 + 0.55 * np.exp(-((sy - isik * (T + 0.8) + 0.4) / 0.20) ** 2))[:, None]
        s.koy(i, sd, rk, c.astype(np.float32))


def _yol(kareler, bitis, bas=0.10, yaricap=0.34):
    p = [np.array(yer(k) if isinstance(k, str) else k, float) for k in kareler]; b = lambda a, c: (c - a) / np.hypot(*(c - a)); p[0] = p[0] + b(p[0], p[1]) * bas; p[-1] = p[-1] - b(p[-2], p[-1]) * bitis; c = [p[0]]
    for o, q, r in zip(p, p[1:], p[2:]): u, v = q - b(o, q) * yaricap, q + b(q, r) * yaricap; c += [(1 - t) ** 2 * u + 2 * t * (1 - t) * q + t * t * v for t in np.linspace(0, 1, 9)]
    return np.array(c + [p[-1]])


def _yon(a, b): (x0, y0), (x1, y1) = yer(a), yer(b); l = math.hypot(x1 - x0, y1 - y0); return (x1 - x0) / l, (y1 - y0) / l


def nabiz(t, sure=1.7): return 0.5 - 0.5 * math.cos(2 * math.pi * t / sure)


KARE_STILI = 'mine'      # geride kalan kare: 'mine' (kakma karo), 'yon' (yöne akan çentikler), 'donen' (dönüp renkli yüzü gelen karo)


def _tonlar(renk): return renk * 1.02 + R['krem'] * 0.085, renk * 0.60        # geride açık, gidiş yönünde koyu; ikisi de örtücü, altındaki kareyle karışıp kirlenmez


def _kutu(p, q, en, boy, c): p, q = np.abs(p) - en + c, np.abs(q) - boy + c; return np.hypot(np.maximum(p, 0), np.maximum(q, 0)) + np.minimum(np.maximum(p, q), 0) - c


def _yerel(b, k, yon):
    """Karenin pikselleri: yerel koordinat ve hamle yönünde 0-1 ilerleme."""
    x, y = yer(k); i = b.alan(x, y, 0.5); u, v = b.d.u[i] - x, b.d.v[i] - y; return i, u, v, (u * yon[0] + v * yon[1]) / (abs(yon[0]) + abs(yon[1])) + 0.5


def _cephe(p, dolu, bos, y=0.35): return yum((dolu * (1 + y) - p) / y) * (1 - yum((bos * (1 + y) - p) / y))


def mine(b, k, renk, yon, dolu, bos, cizgi):
    """Karenin içine oturan mine karo: renk taşın ardından akar, ince krem çizgi arkadan öne iki koldan çizilir; giderken renk yine hamle yönüne çekilir."""
    if dolu <= 0 or bos >= 1: return
    i, u, v, p = _yerel(b, k, yon); acik, koyu = _tonlar(renk); px = b.d.px[i]; c = _cephe(p, dolu, bos); sd = _kutu(u, v, 0.462, 0.462, 0.055); g = yum(p)[:, None]
    ton = (acik * (1 - g) + koyu * g) * (1 - 0.22 * np.clip(1 + sd / 0.035, 0, 1) ** 2)[:, None]; b.doldur(i, ton, (np.clip(0.5 - sd / px, 0, 1) * c).astype(np.float32))
    aci = np.arccos(np.clip(-(u * yon[0] + v * yon[1]) / np.maximum(np.hypot(u, v), 1e-4), -1, 1)) / math.pi; hat = np.abs(_kutu(u, v, 0.408, 0.408, 0.045)) - 0.0085
    b.koy(i, hat, R['krem'], (0.92 * yum((cizgi * 1.12 - aci) / 0.12) * (1 - yum((bos * 1.35 - p) / 0.35))).astype(np.float32), kabart=0, golge=0.22)


def yon_centik(b, k, renk, yon, dolu, bos, q):
    """Kare tek renge döner; üç çentik sırayla gidiş yönüne akar, en öndeki en koyu kalır."""
    if dolu <= 0 or bos >= 1: return
    i, u, v, p = _yerel(b, k, yon); acik, koyu = _tonlar(renk); c = _cephe(p, dolu, bos); b.doldur(i, np.broadcast_to(renk * 0.95 + R['krem'] * 0.03, (len(i), 3)), (0.95 * c).astype(np.float32))
    e, n = u * yon[0] + v * yon[1], np.abs(-u * yon[1] + v * yon[0])
    for j in range(3):
        g = cik((q - 0.10 - 0.13 * j) / 0.34)
        if g <= 0: continue
        uc = -0.13 + 0.19 * j - 0.16 * (1 - g); d = (uc - e - n) / math.sqrt(2); sd = np.maximum(np.abs(d + 0.0) - 0.030, n - 0.215); b.koy(i, sd, R['krem'], (g * (0.38 + 0.30 * j) * c).astype(np.float32), kabart=0, golge=0.18)


def donen(b, k, renk, yon, q, bos):
    """Karo kendi ekseninde döner, alttaki renkli yüzü gelir; hamle yönüne doğru koyulaşır."""
    if q <= 0 or bos >= 1: return
    i, u, v, p = _yerel(b, k, yon); yat = abs(yon[0]) > abs(yon[1]); e, n = (u, v) if yat else (v, u); aci = math.pi * float(yum(q)); w = max(abs(math.cos(aci)), 0.02); px = b.d.px[i]; acik, koyu = _tonlar(renk); on = aci > math.pi / 2
    if q < 1: b.doldur(i, np.broadcast_to(R['koyu_yazi'] * 0.35, (len(i), 3)), np.ones(len(i), np.float32))
    pp = np.clip((e / w * (yon[0] if yat else yon[1]) / max(abs(yon[0]), abs(yon[1])) + 0.5), 0, 1); g = yum(pp)[:, None]; ton = acik * (1 - g) + koyu * g if on else b.d.kare[i]
    egik = math.sin(aci); isik = 1 - 0.55 * egik * (0.5 + 0.5 * np.sign(e) * (1 if on else -1)); sd = np.abs(e) - 0.5 * w * (1 - 0.03 * (q >= 1)); sd = np.maximum(sd, np.abs(n) - (0.5 if q >= 1 else 0.485))
    b.doldur(i, ton * isik[:, None], (np.clip(0.5 - sd / px, 0, 1) * (1 - yum((bos * 1.35 - p) / 0.35) if on else np.clip(0.5 - sd / px, 0, 1))).astype(np.float32))


def hamle_izi(b, t):
    """Geride kalan kare KARE_STILI'ne göre canlanır; varılan kare köşelerle bekler, taş inince geliş yönünden dolar. Rengi hamlenin değeridir. Sıradaki hamle kalkarken renk hamle yönüne çekilip kaybolur."""
    ham = H.konumlar()[1]
    for i, h in enumerate(ham):
        if t <= h['t0']: break
        son = ham[i + 1]['t0'] if i + 1 < len(ham) else 1e9; bos = float(yum((t - son) / 0.42)); s = h['t1'] - h['t0']; r = R[h['deger']]; yon = _yon(h['nereden'], h['nereye']); q = t - h['t0'] - 0.12
        if bos >= 1: continue
        gelen = R['niyet']; m = float(yum((t - h['t1'] + 0.02) / 0.26)); ilk = gelen * (1 - m) + r * m         # taş havadayken nötr turkuaz; değer ancak inince belli olur
        dolu = float(yum(q / (0.72 * s)))
        if KARE_STILI == 'mine': mine(b, h['nereden'], ilk, yon, dolu, bos, float(yum((q - 0.12) / (0.80 * s))))
        elif KARE_STILI == 'yon': yon_centik(b, h['nereden'], ilk, yon, dolu, bos, q)
        else: donen(b, h['nereden'], ilk, yon, q / 0.52, bos)
        b.kose(h['nereye'], gelen, float(yum((t - h['t0'] - 0.05) / 0.25) * (1 - yum((t - h['t1'] + 0.03) / 0.16))), 0.43 + 0.17 * (1 - cik((t - h['t0']) / s)))
        inis = float(yum((t - h['t1'] + 0.05) / 0.36))
        if KARE_STILI == 'mine': mine(b, h['nereye'], r, yon, inis, bos, float(yum((t - h['t1'] - 0.04) / 0.42)))
        else: b.kare(h['nereye'], r, inis, yon, 0.86 * (1 - bos), 0.92 * (1 - bos))


def olay(b, t, tur, k, t0, t1):
    if not t0 < t < t1: return
    q = t - t0; son = 0.55 if tur == 'kapali' else 0.32; cek = float(yum((t - t1 + son) / son))        # beş koyu kare birden söner, daha ağır çekilir
    a = 1 - cek; isik = ((q - 0.9) / 1.7) % 1 if q > 0.9 else None; uz, dolu = cik(q / 0.42), float(yum((q - 0.08) / 0.58))
    if tur == 'tehdit':
        yon = _yon(k[-2], k[-1]); b.kare(k[-1], R['tehdit'], float(yum((q - 0.42) / 0.40)), yon, (0.74 + 0.12 * nabiz(q)) * a, (0.84 + 0.14 * nabiz(q)) * a)
        b.ok(k, R['tehdit'], uz, dolu, a, cek, 0.49, isik); g = cik((q - 0.40) / 0.45); b.halka(k[-1], R['krem'], min(g * 2, 1) * a, 0.405 + 0.05 * (1 - g), yon=yon, acik=g)
    elif tur == 'niyet':
        yon = _yon(k[-2], k[-1]); g = cik((q - 0.42) / 0.40); b.kare(k[-1], R['niyet'], float(yum((q - 0.45) / 0.40)), yon, (0.42 + 0.20 * nabiz(q)) * a, (0.64 + 0.24 * nabiz(q)) * a)
        b.ok(k, R['niyet'], uz, dolu, a, cek, 0.30, isik); b.kose(k[-1], R['niyet'], min(g * 1.6, 1) * a, 0.43 + 0.16 * (1 - g) + 0.012 * nabiz(q))
    elif tur == 'sah':           # ok koşar, şahın karesi dolar, köşeler şahı kilitler; ok_son'dan sonra yalnız kilit kalır
        yon = _yon(k[-2], k[-1]); g = cik((q - 0.55) / 0.30); vur = max(0, 1 - abs(q - 0.95) / 0.14); b.kare(k[-1], R['tehdit'], float(yum((q - 0.42) / 0.38)), yon, (0.78 + 0.14 * nabiz(q, 2.1)) * a, (0.86 + 0.14 * nabiz(q, 2.1)) * a)
        c = float(yum((t - H.SAH_OKU_BITER) / 0.32)); b.ok(k, R['tehdit'], uz, dolu, a * (1 - c), max(cek, c), 0.50, isik); b.kose(k[-1], R['krem'], min(g * 1.6, 1) * a, 0.425 + 0.28 * (1 - g) - 0.03 * vur, 0.030, 0.20, False)
    elif tur == 'kapali':        # şahın kaçabileceği kareler sırayla kapanır
        for n, x in enumerate(k): g = float(yum((q - 0.16 * n) / 0.24)); b.kare(x, R['kapali'], g, _yon(x, 'e1'), 0.93 * a, 0.86 * a); b.kose(x, R['tehdit'], g * a, 0.43 + 0.12 * (1 - g), 0.020, 0.15)
    elif tur == 'engel':         # k: almak isteyen taş, almak istediği taş, araya giren. Yol taşların arkasında kaldığı için karelerle anlatılır
        yon = _yon(k[0], k[1]); b.kare(k[0], R['erik'], float(yum(q / 0.35)), yon, 0.62 * a, 0.90 * a); g = cik((q - 0.35) / 0.40); b.kare(k[1], R['erik'], float(yum((q - 0.35) / 0.35)), yon, 0.70 * a, 0.88 * a); b.halka(k[1], R['krem'], min(g * 2, 1) * a, 0.405 + 0.05 * (1 - g), yon=yon, acik=g)
        g = cik((q - 0.95) / 0.38); b.kare(k[2], R['altin'], float(yum((q - 0.90) / 0.30)), (-yon[0], -yon[1]), 0.92 * a, 0.97 * a); b.kose(k[2], R['krem'], min(g * 1.6, 1) * a, 0.425 + 0.26 * (1 - g), 0.030, 0.20, False)
    elif tur == 'red':           # denenen ama kurala takılan hamle
        b.ok(k, R['erik'], uz, dolu, a, cek, 0.36, solgun=0.3); (x0, y0), (x1, y1) = yer(k[0]), yer(k[1]); g = cik((q - 0.55) / 0.25); b.carpi((x0 + x1) / 2, (y0 + y1) / 2, R['tehdit'], min(g * 2, 1) * a, 0.13 + 0.09 * (1 - g))
    elif tur == 'bag':           # k: çeken taş, bağlı taş, arkasındaki şah
        g = cik((q - 0.45) / 0.40); yon = _yon(k[0], k[1]); b.kare(k[1], R['altin'], float(yum((q - 0.45) / 0.40)), yon, 0.45 * a, 0.70 * a); b.ok(k[1:], R['altin'], cik((q - 0.70) / 0.35), 1, a * float(yum((q - 0.7) / 0.2)), 0, 0.50, kesik=True, solgun=0)
        b.ok(k[:2], R['altin'], cik(q / 0.55), float(yum((q - 0.1) / 0.6)), a, cek, 0.49, isik); b.halka(k[1], R['altin'], min(g * 2, 1) * a, 0.415 + 0.05 * (1 - g), yon=yon, acik=g, uyum=True)


def tahta(d, t):
    b = Boya(d); hamle_izi(b, t)
    for o in H.OLAY: olay(b, t, *o)
    return b
