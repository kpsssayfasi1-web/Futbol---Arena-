"""Krem tahtanın çizim takımı: kontür, boyama, yazı, ok. Her parça gerçek bir tahta kalemi hamlesidir.
Öndeki parça arkadakinin çizgisini keser (shapely); boyama kontürün üstüne taşmaz (krem.py)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'motor'))
import numpy as np
from shapely.geometry import LineString, Polygon, MultiLineString
from shapely.ops import unary_union
from shapely import affinity, make_valid
from motor import Hamle
from gemi import egri
import harf
from kalem import MUREKKEP

RENK = {**MUREKKEP, 'koyugri': (112, 120, 136), 'acikgri': (196, 203, 212), 'toprak': (226, 196, 140), 'koyutoprak': (206, 166, 104),
        'pas': (188, 120, 84), 'gece': (58, 74, 128), 'altin': (252, 196, 48), 'acikkirmizi': (240, 134, 124)}
RENK = {k: np.asarray(v, np.float32) / (255 if np.max(v) > 1.01 else 1) for k, v in RENK.items()}
_sayac = [0]


def yeni_kume(): _sayac[0] += 1; return float(_sayac[0])


def _hamle(P, w, renk, dolgu=False, ad='', p=1.0, tohum=1, kume=0.0, uclar=True):
    h = Hamle(P, w, p, 'beyaz', tohum, uc=-42, yass=.10 if dolgu else .14, kati=.92 if dolgu else 1.0, cizgili=.1, ad=ad, net=1.0, uclar=uclar)
    h.renk = RENK[renk]; h.ad_dolgu = dolgu; h.kume = kume or yeni_kume(); h.p = np.full_like(h.p, .80) if dolgu else np.clip(h.p, .80, 1); h.w = float(h.w0.max()); return h


def el(P, r, gen=1.6, adim=14):
    """Çizgiye el titremesi verir; uçlar yerinde kalır."""
    P = np.asarray(P, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; T = d[-1]
    if T < 6: return P
    q = np.unique(np.r_[np.linspace(0, T, max(3, int(T / adim))), d]); Q = np.stack([np.interp(q, d, P[:, i]) for i in (0, 1)], 1); f = r.uniform(0, 6.3, 4); g = gen * min(1, T / 160)
    n = np.stack([np.sin(q / 71 + f[0]) + .5 * np.sin(q / 29 + f[1]), np.sin(q / 83 + f[2]) + .5 * np.sin(q / 31 + f[3])], 1); return Q + n * g * np.minimum(1, np.minimum(q, T - q) / 20 + .25)[:, None]


def ciz(P, w=9, renk='siyah', tohum=1, gen=1.6, yumusak=False, ad='', kume=0.0, p=1.0):
    P = egri(*P, n=max(40, 14 * len(P))) if yumusak else np.asarray(P, float); return [_hamle(el(P, np.random.default_rng(tohum), gen), w, renk, ad=ad, tohum=tohum, kume=kume, p=p)]


def kesikli(P, w, renk, boy=46, ara=34, tohum=1, yumusak=True, ad=''):
    P = egri(*P, n=200) if yumusak else np.asarray(P, float); L = LineString(P); H = []; s = 0; k = yeni_kume()
    from shapely.ops import substring
    while s < L.length - 8: q = substring(L, s, min(s + boy, L.length)); H += ciz(np.array(q.coords), w, renk, tohum + int(s), .5, kume=k, ad=ad); s += boy + ara
    return H


def _cizgiler(g):
    if g.is_empty: return []
    if g.geom_type == 'LineString': return [g]
    return [x for q in getattr(g, 'geoms', []) for x in _cizgiler(q)]


def boya(g, renk, w=24, aci=0, sik=.86, tohum=1, ic=.30, dalga=1.2, tek=True):
    """Kapalı alanı düzgün kalem taramasıyla doldurur. sik: aralık / kalınlık (küçük = daha dolu)."""
    g = make_valid(g if hasattr(g, 'geom_type') else Polygon(g)).buffer(-w * ic)
    if g.is_empty: return []
    r = np.random.default_rng(tohum); c = g.centroid; q = affinity.rotate(g, -aci, origin=c); x0, y0, x1, y1 = q.bounds; H = []; y = y0 + w * .12; k = yeni_kume()
    while y < y1:
        e = r.normal(0, w * .05); s = LineString([(x0 - 9, y + e), (x1 + 9, y - e)]).intersection(q)
        for m in sorted(_cizgiler(s), key=lambda m: m.coords[0][0]):
            if m.length < w * .25: continue
            P = np.array(affinity.rotate(m, aci, origin=c).coords); P = P[::-1] if len(H) % 2 else P; H.append(_hamle(el(P, r, dalga), w * r.uniform(.94, 1.05), renk, True, tohum=int(r.integers(1 << 24)), kume=k))
        y += w * sik
    return H


def koseler(P, esik=38):
    """Halkayı keskin köşelerinden ayrı hamlelere böler."""
    P = np.asarray(P, float); d = np.hypot(*np.diff(P, axis=0).T); P = P[np.r_[True, d > 1e-6]]
    if len(P) < 3: return [P]
    a = np.degrees(np.arctan2(*np.diff(P, axis=0).T[::-1])); b = np.abs((np.diff(a) + 180) % 360 - 180); k = np.r_[0, np.flatnonzero(b > esik) + 1, len(P) - 1]; return [P[i:j + 1] for i, j in zip(k[:-1], k[1:]) if j > i]


class Resim:
    """Metreyle tanımlı parçalar; sonra eklenen öndedir. ver(): kontür, ince çizgi ve boya hamleleri."""
    def __init__(s, tohum=1): s.L = []; s.r = tohum
    def alan(s, P, renk=None, w=1.0, aci=0, kat='govde', kalem=1.0, yumusak=False, golge=None):
        P = egri(*P, P[0], n=160) if yumusak else np.asarray(P, float); s.L.append(('alan', make_valid(Polygon(P)), P, renk, w, aci, kat, kalem, golge)); return s
    def cizgi(s, P, w=.45, renk='siyah', kat='ince', yumusak=False): P = egri(*P, n=60) if yumusak else np.asarray(P, float); s.L.append(('cizgi', None, P, renk, w, 0, kat, 1, None)); return s

    def ver(s, x, y, olcek, dikey=1.0, ayna=False, yat=0.0, kal=15, su=None, bkal=24, eksen=(0, 0)):
        """su: bu tahta yüksekliğinin altı gösterilmez (batan gemi). yat: derece, eksen (metre) çevresinde."""
        a = np.radians(yat)
        def T(P):
            P = np.asarray(P, float) - eksen; X = P[:, 0] * olcek * (-1 if ayna else 1); Y = -P[:, 1] * olcek * dikey; return np.stack([x + X * np.cos(a) - Y * np.sin(a), y + X * np.sin(a) + Y * np.cos(a)], 1)
        kes = Polygon([(-1e5, su), (1e5, su), (1e5, 1e5), (-1e5, 1e5)]) if su is not None else None; K = {}; on = kes; r = s.r * 101; isler = []
        for i in range(len(s.L) - 1, -1, -1):
            tur, g, P, renk, w, aci, kat, kalem, golge = s.L[i]; Q = T(P); gq = make_valid(Polygon(Q)) if tur == 'alan' else None; isler.append((i, tur, gq, P, Q, renk, w, aci, kat, kalem, golge, on))
            if gq is not None: on = gq if on is None else unary_union([on, gq])
        for i, tur, gq, P0, Q, renk, w, aci, kat, kalem, golge, on in reversed(isler):
            kal2 = max(3.2, kal * w); say = 0
            for P in (koseler(np.vstack([Q, Q[:1]])) if tur == 'alan' else [Q]):
                if w <= 0: break
                m = LineString(P); m = m.difference(on.buffer(-kal2 * .1)) if on is not None else m; hepsi = _cizgiler(m)
                for q in hepsi:
                    if q.length > max(4, kal2 * .5): K.setdefault(kat, []).extend(ciz(np.array(q.coords), kal2, renk if tur == 'cizgi' else 'siyah', r + i * 37 + say, 1.1)); say += 1
            if tur == 'alan' and renk:
                g2 = gq.difference(on) if on is not None else gq
                K.setdefault('boya', []).extend(boya(g2, renk, bkal * kalem, aci + (-yat if ayna else yat) * 1.0, tohum=r + i))
                if golge:
                    P = P0; py0, py1 = P[:, 1].min(), P[:, 1].max() * .72; h = py0 + (py1 - py0) * (1 - golge[1]); alt = make_valid(Polygon(T([(-9, py0 - 2), (P[:, 0].max() + 9, py0 - 2), (P[:, 0].max() + 9, h), (-9, h)]))); K['boya'].extend(boya(g2.intersection(alt), golge[0], bkal * kalem * .8, aci + yat, tohum=r + i + 7))
        return K


def yaz(m, x, y, boy, renk='siyah', kal=None, orta=False, tohum=1, ad='yazi', **o):
    H = harf.yaz(m, x, y, boy, 'beyaz', kal=kal or boy * .19, orta=orta, tohum=tohum, **o); k = yeni_kume()
    for h in H: h.renk = RENK[renk]; h.w0 = h.w0 * .95; h.p = np.clip(h.p, .82, 1); h.kati = 1.0; h.ad_dolgu = False; h.kume = k; h.w = float(h.w0.max()); h.ad = ad
    return H


def ok(P, w=20, renk='mavi', uc=60, tohum=1, ad='ok', kesik=False):
    Q = egri(*P, n=90) if len(P) > 2 else np.linspace(P[0], P[-1], 40); a = np.arctan2(*(Q[-1] - Q[-9])[::-1]); k = yeni_kume()
    H = kesikli(Q, w, renk, uc * .85, uc * .62, tohum, False) if kesik else [_hamle(el(Q, np.random.default_rng(tohum), 1.2), w, renk, ad=ad, tohum=tohum, kume=k)]
    return H + [_hamle(np.array([Q[-1], Q[-1] - uc * np.array([np.cos(a + s), np.sin(a + s)])]), w, renk, ad=ad, tohum=tohum + 3 + i, kume=k) for i, s in enumerate((.55, -.55))]


def sil(P):
    """Kapalı alanın altını temizler (öndeki nesne arkadakini kapatır)."""
    return [_hamle(np.asarray(P, float), 4, 'gri', ad='sil')]


def sigdir(m, boy, en): return min(boy, boy * en / harf.en(m, boy))


def halka(x, y, rx, ry, w=18, renk='kirmizi', tohum=1, bas=-.5, tur=1.06, ad='halka', egim=0.0):
    u = np.linspace(bas, bas + 2 * np.pi * tur, 120); g = 1 + .03 * np.linspace(-1, 1, 120); return [_hamle(np.stack([x + rx * g * np.cos(u) + egim * ry * np.sin(u), y + ry * g * np.sin(u)], 1), w, renk, ad=ad, tohum=tohum)]


def daire(x, y, r, n=60): u = np.linspace(0, 2 * np.pi, n); return np.stack([x + r * np.cos(u), y + r * np.sin(u)], 1)
