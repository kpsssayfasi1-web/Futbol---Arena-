"""Gemiler ve nesneler, metre ölçüsüyle (x: kıç 0 -> baş, y: su çizgisi 0). Boylar gerçektir: Bouvet ~120 m, Nusret ~40 m, Queen Elizabeth ~196 m."""
import numpy as np
from kalemler import *


def _baca(R, x, y0, y1, en, renk='gri', w=.8, bant=True, egik=0.0):
    R.alan([(x - en / 2, y0), (x - en / 2 + egik, y1), (x + en / 2 + egik, y1), (x + en / 2, y0)], renk, w, 90, 'ust', kalem=.8)
    R.alan([(x - en * .62 + egik, y1 - .3), (x - en * .62 + egik, y1 + 1.1), (x + en * .62 + egik, y1 + 1.1), (x + en * .62 + egik, y1 - .3)], 'koyugri', w * .7, 0, 'ust', kalem=.5)
    if bant: R.cizgi([(x - en / 2 + egik * .7, y0 + (y1 - y0) * .72), (x + en / 2 + egik * .7, y0 + (y1 - y0) * .72)], .4)


def _kule(R, x, y, yon=1, boy=11, namlu=11.5, ikiz=False, yuk=3.6, w=.85):
    """Top kulesi; namlu önce eklenir ki gövdenin arkasından çıksın."""
    for k in ((0, .9) if ikiz else (0,)): R.alan([(x + yon * boy * .3, y + yuk * .42 + k), (x + yon * (boy * .5 + namlu), y + yuk * .72 + k), (x + yon * (boy * .5 + namlu), y + yuk * .72 + 1.0 + k), (x + yon * boy * .3, y + yuk * .42 + 1.35 + k)], 'koyugri', w * .62, 0, 'ust', kalem=.4)
    R.alan([(x - boy * .5, y), (x - yon * boy * .42 if yon > 0 else x - boy * .30, y + yuk), (x + boy * .30 if yon > 0 else x + boy * .42, y + yuk), (x + boy * .5, y)], 'gri', w, 0, 'ust', kalem=.7)


def _askeri_direk(R, x, y0, y1, en=2.6, kule=((.55, 5.4), (.84, 4.4))):
    R.alan([(x - en / 2, y0), (x - en * .36, y1), (x + en * .36, y1), (x + en / 2, y0)], 'gri', .62, 90, 'ust', kalem=.55)
    R.cizgi([(x, y1), (x, y1 + 7)], .42, kat='ust')
    for f, g in kule: y = y0 + (y1 - y0) * f; R.alan([(x - g / 2, y), (x - g * .56, y + 2.3), (x + g * .56, y + 2.3), (x + g / 2, y)], 'acikgri', .62, 0, 'ust', kalem=.55)


def bouvet(alt=True, tohum=3):
    """Fransız zırhlısı: içe yatık borda, iki askerî direk, iki baca, başta ve kıçta tek toplu kule, mahmuzlu burun."""
    R = Resim(tohum)
    _askeri_direk(R, 86, 8, 27); _askeri_direk(R, 36, 8, 23, 2.3, ((.70, 4.6),))
    R.cizgi([(86, 33), (118, 9)], .26, kat='arma'); R.cizgi([(86, 33), (36, 29)], .26, kat='arma'); R.cizgi([(36, 29), (3, 6)], .26, kat='arma')
    _baca(R, 67, 9, 22, 5.6); _baca(R, 53, 9, 22, 5.6)
    _kule(R, 100, 8.0, 1, 10.5, 9.5); _kule(R, 19, 5.0, -1, 10.5, 9.5)
    R.alan([(78, 7.6), (78, 13), (80, 13), (80, 16.4), (92, 16.4), (92, 13), (94, 13), (94, 7.6)], 'acikgri', .8, 0, 'ust', kalem=.7)
    for x in (81.5, 84.3, 87.1, 89.9): R.alan([(x, 13.9), (x, 15.4), (x + 1.7, 15.4), (x + 1.7, 13.9)], 'koyugri', .34, 0, 'ince', kalem=.35)
    R.alan([(31, 7.6), (31, 11.8), (74, 11.8), (74, 7.6)], 'acikgri', .8, 0, 'ust', kalem=.7)
    for x in (42, 58): R.alan([(x, 12.4), (x + 1.2, 11.1), (x + 8.5, 11.1), (x + 9.8, 12.8), (x + 5, 12.3)], 'kahve', .5, 0, 'ince', kalem=.4)
    if alt:
        R.alan([(3, 0), (5, -3.2), (10, -7.2), (18, -8.4), (106, -8.4), (114, -7.2), (119, -4.8), (121.5, -3.0), (119.6, -1.0), (118.6, 0)], 'pas', .85, 0, 'alt', kalem=.9)
        R.alan([(4.2, -1.2), (.6, -1.6), (.6, -7.6), (8.4, -7.4)], 'koyugri', .6, 90, 'alt', kalem=.5)
    R.alan([(1.2, 0), (0, 3), (1.4, 5.4), (30, 5.1), (30.4, 7.9), (72, 7.9), (112, 8.8), (113.4, 8.7), (114.2, 5.5), (116, 2.4), (118.6, 0)], 'gri', 1.0, 0, 'govde', golge=('koyugri', .62))
    for x in (47, 66): R.alan([(x + 5, 3.4), (x + 14, 4.0), (x + 14, 4.9), (x + 5, 4.7)], 'koyugri', .42, 0, 'ince', kalem=.35); R.alan(daire(x + 3, 4.3, 3.1, 30), 'acikgri', .6, 0, 'ince', kalem=.6)
    R.cizgi([(2, 2.0), (115.6, 2.4)], .4)
    for x in np.r_[8:28:5.0, 84:110:5.2]: R.alan(daire(x, 4.0 if x < 40 else 5.6, .75, 16), 'koyugri', .34, 0, 'ince', kalem=.3)
    return R


def ingiliz(alt=False, tohum=5, n=2):
    """İngiliz zırhlısı (Irresistible/Ocean tipi): iki baca, iki direk, başta ve kıçta ikiz toplu kule, bordada kazamatlar."""
    R = Resim(tohum)
    for x, y1 in ((92, 30), (34, 28)): R.alan([(x - .9, 8), (x - .5, y1), (x + .5, y1), (x + .9, 8)], 'gri', .5, 90, 'ust', kalem=.4); R.cizgi([(x, y1), (x, y1 + 8)], .4, kat='ust'); R.alan([(x - 2.4, y1 - 8), (x - 3, y1 - 5.6), (x + 3, y1 - 5.6), (x + 2.4, y1 - 8)], 'acikgri', .6, 0, 'ust', kalem=.5); R.cizgi([(x - 7, y1 + 1), (x + 7, y1 + 1)], .4, kat='ust')
    R.cizgi([(92, 37), (128, 8)], .26, kat='arma'); R.cizgi([(92, 37), (34, 35)], .26, kat='arma'); R.cizgi([(34, 35), (2, 7)], .26, kat='arma')
    _baca(R, 74, 9, 25, 6.0); _baca(R, 58, 9, 25, 6.0)
    _kule(R, 108, 7.6, 1, 11, 9, True); _kule(R, 20, 7.0, -1, 11, 9, True)
    R.alan([(82, 7.4), (82, 13), (85, 13), (85, 17), (97, 17), (97, 13), (100, 13), (100, 7.4)], 'acikgri', .8, 0, 'ust', kalem=.7)
    R.alan([(30, 7.0), (30, 11.6), (82, 11.6), (82, 7.4)], 'acikgri', .8, 0, 'ust', kalem=.7)
    for x in (44, 63): R.alan([(x, 13), (x + 1, 11.6), (x + 8, 11.6), (x + 9.4, 13.4)], 'kahve', .5, 0, 'ince', kalem=.4)
    if alt: R.alan([(4, 0), (10, -6.8), (18, -8), (112, -8), (122, -6), (127, -3), (126, 0)], 'pas', .85, 0, 'alt', kalem=.9)
    R.alan([(3, 0), (0, 4), (.8, 6.8), (60, 7.0), (127, 8.6), (126.2, 4), (126, 0)], 'gri', 1.0, 0, 'govde', golge=('koyugri', .62))
    for x in (38, 50, 62, 74, 86): R.alan(daire(x, 4.3, 1.9, 24), 'acikgri', .5, 0, 'ince', kalem=.45); R.cizgi([(x + 1, 4.4), (x + 6, 4.9)], .5)
    R.cizgi([(2, 2.0), (126, 2.3)], .4); return R


def kralice(tohum=7):
    """Queen Elizabeth: donanmanın en büyük gemisi; dört ikiz kule, iki baca, üç ayaklı direk."""
    R = Resim(tohum)
    for a in (-6, 0, 5): R.cizgi([(128 + a, 12), (127, 38)], .6, kat='ust')
    R.cizgi([(127, 38), (127, 48)], .4, kat='ust'); R.alan([(122, 34), (121, 38), (133, 38), (132, 34)], 'acikgri', .62, 0, 'ust', kalem=.5)
    R.cizgi([(76, 12), (76, 42)], .55, kat='ust'); R.cizgi([(70, 33), (82, 33)], .4, kat='ust'); R.cizgi([(127, 47), (193, 11)], .24, kat='arma'); R.cizgi([(127, 47), (76, 42)], .24, kat='arma'); R.cizgi([(76, 42), (3, 8)], .24, kat='arma')
    _baca(R, 113, 12, 31, 9.5); _baca(R, 98, 12, 31, 9.5)
    _kule(R, 149, 13.6, 1, 13, 12, True, 4.6); _kule(R, 165, 9.4, 1, 13, 12, True, 4.6); _kule(R, 48, 11.8, -1, 13, 12, True, 4.6); _kule(R, 31, 6.8, -1, 13, 12, True, 4.6)
    R.alan([(142.5, 9), (142.5, 13.6), (155.5, 13.6), (155.5, 9)], 'acikgri', .7, 0, 'ust', kalem=.6); R.alan([(41.5, 7), (41.5, 11.8), (54.5, 11.8), (54.5, 7)], 'acikgri', .7, 0, 'ust', kalem=.6)
    R.alan([(118, 9), (118, 18), (121, 18), (121, 25), (136, 25), (136, 18), (140, 18), (140, 9)], 'acikgri', .8, 0, 'ust', kalem=.7)
    for x in (123, 127, 131): R.alan([(x, 20.6), (x, 23), (x + 2.6, 23), (x + 2.6, 20.6)], 'koyugri', .34, 0, 'ince', kalem=.35)
    R.alan([(60, 9), (60, 13.5), (118, 13.5), (118, 9)], 'acikgri', .8, 0, 'ust', kalem=.7)
    R.alan([(4, 0), (0, 4), (1.4, 6.8), (58, 6.8), (58, 9.2), (150, 9.4), (194.6, 11.6), (193, 6), (194, 0)], 'gri', 1.0, 0, 'govde', golge=('koyugri', .62))
    for x in range(112, 148, 7): R.alan(daire(x, 6.4, 1.5, 20), 'acikgri', .42, 0, 'ince', kalem=.4); R.cizgi([(x + 1, 6.5), (x + 5, 6.9)], .42)
    R.cizgi([(3, 2.2), (193.4, 2.8)], .4); return R


def nusret(tohum=9, alt=False, mayin=True, ince=True):
    """Mayın gemisi Nusret: alçak gövde, dik burun, kaptan köşkü, tek uzun baca, iki direk; kıç güvertede mayınlar."""
    R = Resim(tohum)
    R.cizgi([(28.6, 3), (28.3, 17.5)], .62, kat='ust'); R.cizgi([(9.5, 3), (9.5, 14.2)], .55, kat='ust')
    if ince:
        R.cizgi([(28.3, 17.4), (39.2, 4.4)], .28, kat='arma'); R.cizgi([(28.3, 17.4), (9.5, 14.2)], .28, kat='arma'); R.cizgi([(9.5, 14.2), (1.2, 3.4)], .28, kat='arma'); R.cizgi([(26.2, 13.6), (30.6, 13.6)], .45, kat='ust')
        R.cizgi([(9.5, 6.4), (4.4, 10.2)], .5, kat='ust'); R.cizgi([(4.4, 10.2), (4.4, 6.2)], .3, kat='arma')
    _baca(R, 20.2, 5.0, 13.2, 2.5, 'koyugri', .75, True, -.25)
    R.alan([(33.8, 3.8), (33.8, 5.0), (35.0, 5.4), (35.0, 3.9)], 'koyugri', .5, 0, 'ust', kalem=.35); R.cizgi([(34.6, 5.0), (38.0, 5.9)], .62, kat='ust')
    R.alan([(22.4, 5.4), (22.4, 8.4), (22.0, 8.4), (22.0, 9.0), (27.2, 9.0), (27.2, 8.4), (26.8, 8.4), (26.8, 5.4)], 'acikgri', .8, 0, 'ust', kalem=.6)
    for x in (23.1, 24.5, 25.8): R.alan([(x, 6.8), (x, 7.9), (x + .8, 7.9), (x + .8, 6.8)], 'koyugri', .34, 0, 'ince', kalem=.3)
    R.alan([(15.4, 2.9), (15.4, 5.4), (28.4, 5.4), (28.4, 3.2)], 'acikgri', .8, 0, 'ust', kalem=.65)
    if ince:
        for x in (16.8, 18.6, 25.2, 27.0): R.alan(daire(x, 4.3, .38, 16), 'koyugri', .34, 0, 'ince', kalem=.25)
        R.alan([(11.3, 6.0), (11.8, 5.2), (15.2, 5.2), (15.9, 6.2)], 'kahve', .45, 0, 'ince', kalem=.35)
    if mayin:
        for x in (2.6, 4.7, 6.8, 12.0): R.alan(daire(x, 3.62, .82, 26), 'kirmizi', .5, 0, 'mayin', kalem=.45)
    if alt: R.alan([(2.6, 0), (4.4, -2.2), (8, -3.0), (36, -3.0), (39.2, -1.8), (39.6, 0)], 'pas', .85, 0, 'alt', kalem=.8)
    R.alan([(1.8, 0), (.4, 1.2), (0, 2.9), (14, 2.8), (29, 3.1), (40, 4.6), (39.7, 0)], 'gri', 1.0, 0, 'govde', golge=('koyugri', .55))
    if ince:
        for x in (20, 23, 26, 29, 32): R.alan(daire(x, 1.95, .34, 16), 'koyugri', .32, 0, 'ince', kalem=.25)
        R.cizgi([(1, 1.0), (39.7, 1.15)], .36)
    return R


def trol(tohum=11):
    """Mayın tarayan balıkçı gemisi (trol)."""
    R = Resim(tohum); R.cizgi([(26, 4), (26, 15)], .6, kat='ust'); R.cizgi([(6, 4), (6, 12)], .5, kat='ust'); R.cizgi([(26, 15), (33.4, 5.6)], .28, kat='arma'); R.cizgi([(26, 15), (6, 12)], .28, kat='arma')
    _baca(R, 14, 5, 11.2, 2.4, 'koyugri', .75); R.alan([(16, 3), (16, 7.6), (20.6, 7.6), (20.6, 3)], 'acikgri', .8, 0, 'ust', kalem=.6); R.alan([(17, 5.4), (17, 6.8), (19.6, 6.8), (19.6, 5.4)], 'koyugri', .35, 0, 'ince', kalem=.35)
    R.alan([(9, 2.6), (9, 5), (16, 5), (16, 2.6)], 'acikgri', .7, 0, 'ust', kalem=.6)
    R.alan([(2, 0), (0, 1.6), (.2, 3.6), (9, 2.7), (22, 3.0), (34, 6.0), (33, 0)], 'kahve', 1.0, 0, 'govde', golge=('pas', .6)); R.cizgi([(1, 1.7), (33.2, 2.7)], .36); return R


def mayin(x, y, r, w=11, renk='kirmizi', dip=None, tohum=1, boynuz=True, ip='siyah'):
    """Demirli mayın: boynuzlu küre, zinciri ve dipteki ağırlığı. -> kontür, boya"""
    A, B = [], []
    if dip: A += ciz([(x, y + r), (x + r * .16, (y + r + dip) / 2), (x, dip)], w * .55, ip, tohum + 5, yumusak=True)
    if boynuz:
        for a in np.radians((-155, -122, -90, -58, -25)): u = np.array([np.cos(a), np.sin(a)]); A += ciz([(x, y) + u * r * .96, (x, y) + u * r * 1.30], w * 1.05, renk, tohum + int(a * 9) + 40)
    A += [halka(x, y, r, r, w, renk, tohum, -1.2, 1.03, '')[0]]; B += boya(Polygon(daire(x, y, r)), renk, r * .42, -28, tohum=tohum, ic=.42)
    if dip: q = [(x - r * .62, dip + r * .5), (x - r * .42, dip), (x + r * .42, dip), (x + r * .62, dip + r * .5)]; A += ciz(q + q[:1], w * .8, 'siyah', tohum + 6); B += boya(Polygon(q), 'koyugri', r * .3, 0, tohum=tohum + 2)
    return A, B


def ustten(x, y, boy, aci, renk='mavi', w=7, tohum=1):
    """Haritadaki zırhlı, tepeden: sivri gövde, iki kule, iki baca. aci: baş yönü (derece, tahta ekseninde)."""
    e = boy * .15; G = np.array([(-.5, -.35), (-.46, -.8), (-.2, -1), (.15, -1), (.36, -.62), (.5, 0), (.36, .62), (.15, 1), (-.2, 1), (-.46, .8), (-.5, .35)]) * (boy, e); a = np.radians(aci); D = lambda P: np.asarray(P, float) @ np.array([[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]]) + (x, y)
    P = D(egri(*G, G[0], n=80)); K = sil(P) + ciz(P, w, 'siyah', tohum); B = boya(Polygon(P), renk, max(9, e * .8), aci, tohum=tohum)
    for f in (-.27, .22): K += ciz(D(daire(f * boy, 0, e * .42, 20)), w * .6, 'siyah', tohum + int(f * 90) + 40); K += ciz(D([(f * boy + np.sign(f) * e * .4, 0), (f * boy + np.sign(f) * e * 1.2, 0)]), w * .7, 'siyah', tohum + 7)
    for f in (-.08, .04): K += ciz(D(daire(f * boy, 0, e * .24, 14)), w * .5, 'siyah', tohum + 60 + int(f * 90))
    return K, B


def bayrak(x, y, en, ulke, w=7, tohum=1, yon=1):
    """Dalgalı küçük bayrak. ulke: fr | ing | osm"""
    b = en * .64; t = np.linspace(0, 1, 24); dal = lambda u: en * .05 * np.sin(u * 5.2); U = lambda u, v: (x + yon * u * en, y + v * b + dal(u)); alan = lambda u0, u1, v0=0, v1=1: Polygon([U(u, v0) for u in np.linspace(u0, u1, 14)] + [U(u, v1) for u in np.linspace(u1, u0, 14)])
    K = ciz([U(u, 0) for u in t], w, 'siyah', tohum) + ciz([U(1, 0), U(1, 1)], w, 'siyah', tohum + 1) + ciz([U(u, 1) for u in t[::-1]], w, 'siyah', tohum + 2) + ciz([U(0, 1), U(0, 0)], w, 'siyah', tohum + 3); k = max(5, en * .05); B = []
    if ulke == 'fr': B = boya(alan(0, .34), 'mavi', k * 1.4, 90, tohum=tohum, sik=.74) + boya(alan(.67, 1), 'kirmizi', k * 1.4, 90, tohum=tohum + 1, sik=.74)
    if ulke == 'ing': B = ciz([U(u, .5) for u in np.linspace(.03, .97, 20)], b * .17, 'kirmizi', tohum + 8, .3) + boya(alan(.43, .54), 'kirmizi', k, 90, tohum=tohum + 1, ic=.1, sik=.7) + boya(alan(0, .39, 0, .38), 'mavi', k, 0, tohum=tohum + 2, sik=.7)
    if ulke == 'osm':
        c = U(.40, .5); s = b * .31; hilal = Polygon(daire(*c, s)).difference(Polygon(daire(c[0] + yon * s * .36, c[1], s * .80))); a = np.arange(10) * np.pi / 5 + np.pi; yil = Polygon(np.stack([c[0] + yon * s * 1.18 + np.where(np.arange(10) % 2, .19, .46) * s * np.cos(a), c[1] + np.where(np.arange(10) % 2, .19, .46) * s * np.sin(a)], 1)); B = boya(alan(0, 1).difference(hilal.buffer(k * .10)).difference(yil.buffer(k * .12)), 'kirmizi', max(4.2, k * .62), 0, tohum=tohum, sik=.66, ic=.2, dalga=.4)
    return K, B


def duman(x, y, boy, tohum=1, yon=-1, w=9):
    """Bacadan geriye yatan duman: büyüyen yuvarlak topaklar, tek kontür."""
    r = np.random.default_rng(tohum); g = unary_union([Polygon(daire(x + yon * boy * t, y - boy * .30 * t ** .75 + r.normal(0, boy * .012), boy * (.045 + .095 * t) * r.uniform(.9, 1.1), 40)) for t in np.linspace(.03, 1, 8)]); g = max(getattr(g, 'geoms', [g]), key=lambda q: q.area)
    return ciz(np.array(g.exterior.coords), w, 'koyugri', tohum, .8), boya(g, 'acikgri', boy * .06, -18, tohum=tohum, sik=1.15)


def deniz(x0, x1, y, w=16, tohum=1, derin=3, ara=30, bosluk=()):
    """Su çizgisi ve altındaki açık mavi çalkantı."""
    r = np.random.default_rng(tohum); x = np.linspace(x0, x1, int((x1 - x0) / 12) + 2); f = r.uniform(0, 6, 2); H = [_h for _h in ciz(np.stack([x, y + 5 * np.sin(x / 47 + f[0]) + 3 * np.sin(x / 19 + f[1])], 1), w, 'mavi', tohum, .6, ad='dalga')]
    for i in range(derin):
        n = max(3, int((x1 - x0) / 260))
        for j in range(n): a = r.uniform(x0, x1 - 90); b = min(x1, a + r.uniform(90, 300)); t = np.linspace(a, b, 24); H.append(ciz(np.stack([t, y + 26 + i * ara + r.normal(0, 6) + 4 * np.sin(t / 30)], 1), w * .72, 'acikmavi', int(r.integers(1 << 20)), .8)[0]); H[-1].ad_dolgu = True
    return H


def patlama(x, y, R, tohum=1, w=13, su=True):
    """Kırmızı kontürlü patlama; ortası sarı. Üstüne su sütunu."""
    r = np.random.default_rng(tohum); n = 13; a = np.linspace(0, 2 * np.pi, 2 * n, endpoint=False) - 1.4; d = np.where(np.arange(2 * n) % 2, .56, 1) * r.uniform(.86, 1.12, 2 * n); P = np.stack([x + R * d * np.cos(a), y + R * d * np.sin(a) * .96], 1); g = Polygon(P); ic = affinity.scale(g, .50, .50, origin=(x, y)); k = yeni_kume()
    K = sil(P)
    for i, q in enumerate(koseler(np.vstack([P, P[:1]]), 20)): K += ciz(q, w, 'kirmizi', tohum + i, .6, ad='halka', kume=k)
    B = boya(g, 'sari', R * .10, -35, tohum=tohum, sik=.74, ic=.2) + boya(g.difference(affinity.scale(g, .60, .60, origin=(x, y))), 'turuncu', R * .07, -35, tohum=tohum + 1, sik=.72, ic=.1); C = []
    for i in range(12): u = r.uniform(-2.75, -.40); q = r.uniform(1.18, 1.32); L = r.uniform(.22, .5); C += ciz([(x + R * q * np.cos(u), y + R * q * np.sin(u)), (x + R * (q + L) * np.cos(u), y + R * (q + L) * np.sin(u))], w * .8, 'kirmizi' if i % 3 else 'turuncu', tohum + 50 + i)
    return K, B, C


def goz(x, y, en, renk='mavi', w=15, tohum=1):
    a = en / 2; K = ciz([(x - a, y), (x - a * .45, y - a * .46), (x + a * .1, y - a * .52), (x + a * .6, y - a * .36), (x + a, y)], w, renk, tohum, yumusak=True) + ciz([(x + a, y), (x + a * .45, y + a * .40), (x - a * .1, y + a * .45), (x - a * .6, y + a * .30), (x - a, y)], w, renk, tohum + 1, yumusak=True) + [halka(x, y - a * .03, a * .34, a * .34, w * .9, renk, tohum, ad='')[0]]
    return K, boya(Polygon(daire(x, y - a * .03, a * .30)).difference(Polygon(daire(x + a * .1, y - a * .12, a * .09))), 'siyah', a * .10, 0, tohum=tohum + 2, ic=.2, sik=.6)


def mermi(x, y, boy, aci, w=11, tohum=1):
    """Uçan top mermisi ve hız çizgileri."""
    a = np.radians(aci); D = lambda P: np.asarray(P, float) @ np.array([[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]]) * boy + (x, y); e = .17; P = egri((-.5, -e), (.05, -e), (.34, -e * .62), (.5, 0), n=40); G = np.vstack([P, P[::-1] * (1, -1), P[:1]])
    K = ciz(D(P), w, 'siyah', tohum) + ciz(D(P[::-1] * (1, -1)), w, 'siyah', tohum + 1) + ciz(D([(-.5, e), (-.5, -e)]), w, 'siyah', tohum + 2) + ciz(D([(-.34, -e), (-.34, e)]), w * .7, 'turuncu', tohum + 3)
    for v, L in ((-.12, .34), (.0, .5), (.12, .30)): K += ciz(D([(-.62, v), (-.62 - L, v)]), w * .8, 'koyugri', tohum + 9 + int(v * 50))
    return K, boya(Polygon(D(G)), 'gri', boy * .09, aci, tohum=tohum)
