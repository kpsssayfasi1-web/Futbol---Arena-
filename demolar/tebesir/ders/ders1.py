"""Örnek ders tahtası (dikey). plan(): bölüm adı -> sıralı hamleler. ZAMAN: bölümün saniyeleri."""
import numpy as np
from motor import Tahta, Hamle; from gemi import Kamera, gemi, deniz, egri; from harf import yaz, ok; from kesit import kesit, su_yan
W, H = 3300, 5867; OX, OY = 300, 330; K = 54  # K: ana kontür kalınlığı


def nokta(c, R=46, renk='kirmizi', tohum=1):  # dolu ağırlık noktası ve çevresindeki halka
    t = np.linspace(0, 15, 90); q = np.linspace(4, R, 90); u = np.linspace(-2, 4.7, 60); return [Hamle(np.stack([c[0] + q * np.cos(t), c[1] + q * np.sin(t)], 1), 36, 1, renk, tohum), Hamle(np.stack([c[0] + (R + 44) * np.cos(u), c[1] + (R + 40) * np.sin(u)], 1), 20, .9, renk, tohum + 1)]


def plan():
    k = Kamera(W, H, az=24, yuk=3, olcek=800, uzak=13, orta=(OX + 1255, OY + 1560), merkez=(.14, .92, 0)); c, dal = gemi(k, K); su = k([0, .01, .25])[1] + 4; B = {}
    Y = lambda m, x, y, *a, **o: yaz(m, OX + x, OY + y, *a, **o); O = lambda p, *a, **o: ok([(OX + x, OY + y) for x, y in p], *a, **o)
    B['baslik'] = Y('Vasa neden battı?', 1340, 420, 236, kal=58, p=1.0, orta=True, tohum=3, kat=2)
    x = np.linspace(0, 1, 40); B['alti'] = [Hamle(np.stack([OX + 330 + x * 2050, OY + 545 - x * 24 + np.sin(x * 5) * 9], 1), 42, np.array([1, .95, .85, .5]), 'sari', 11)]
    for ad, (a, b) in dal.items(): B[ad] = c.h[a:b]
    B['deniz'] = deniz(c, su, OX + 130, OX + 2560, derin=170); B['tarih'] = Y('1628', 2360, 1090, 215, 'sari', kal=42, orta=True, tohum=6)
    YA = lambda m, x, y, *a, **o: Y(m, x, y + 100, *a, **o); OA = lambda p, *a, **o: O([(x, y + 100) for x, y in p], *a, **o)
    AL = 100; y = OY + AL + 3520; b = 610; A1, G1 = kesit(OX + 690, y, b, genis=1.14, kat=1, tas=.26, tohum=4, kalin=K); A2, G2 = kesit(OX + 2010, y - 10, b, genis=.95, kat=2, tas=.50, yat=15, tohum=7, kalin=K)
    B['kesit1'] = A1 + su_yan(OX + 10, OX + 205, y) + su_yan(OX + 1175, OX + 1345, y, tohum=9); B['kesit2'] = A2 + su_yan(OX + 1470, OX + 1585, y, tohum=5) + su_yan(OX + 2445, OX + 2680, y, tohum=6)
    B['nokta1'] = nokta(G1([0, .30])); B['nokta2'] = nokta(G2([0, -.30]), tohum=5)
    B['ad1'] = YA('sağlam gemi', 690, 2600, 150, kal=25, orta=True, tohum=8); B['ad2'] = YA('Vasa', 2360, 2560, 185, kal=32, orta=True, tohum=9)
    B['ruzgar'] = [h for i, (yy, L) in enumerate(((2800, 270), (2950, 320))) for h in OA([(1200 + i * 15, yy), (1200 + L * .5, yy - 28), (1200 + L, yy)], 40, 'mavi', 76, 20 + i)]
    B['yatis'] = OA([(2330, 2660), (2520, 2720), (2600, 2900)], 42, 'sari', 90, 31)
    B['yazi1'] = YA('ağırlık aşağıda', 690, 4270, 142, 'yesil', kal=25, orta=True, tohum=10); B['yazi2'] = YA('ağırlık yukarıda', 2060, 4270, 142, 'kirmizi', kal=25, orta=True, tohum=11)
    B['isaret1'] = [Hamle(egri((OX + 590, OY + AL + 4425), (OX + 655, OY + AL + 4510), (OX + 860, OY + AL + 4360), n=30), 52, 1, 'yesil', 41)]; B['isaret2'] = [Hamle([[OX + 1980, OY + AL + 4370], [OX + 2130, OY + AL + 4500]], 52, 1, 'kirmizi', 42), Hamle([[OX + 2135, OY + AL + 4365], [OX + 1975, OY + AL + 4505]], 52, 1, 'kirmizi', 43)]
    return B


SURE = 28.0
ZAMAN = dict(baslik=(-.25, 3.0), alti=(3.05, 3.5), taslak=(3.8, 4.8), govdeton=(4.8, 6.4), govde=(6.4, 7.5), lumboz=(7.5, 8.8), direk=(8.8, 10.0), yelkenanaA=(10.0, 10.8), yelkenanaU=(10.8, 11.4), yelkenonA=(11.4, 12.0), yelkenonU=(12.0, 12.5), yelkenmizana=(12.5, 13.0), flama=(13.0, 13.4), deniz=(13.4, 14.5), tarih=(14.6, 15.2),
             ad1=(15.7, 16.4), kesit1=(16.4, 18.7), nokta1=(18.8, 19.2), yazi1=(19.3, 20.1), isaret1=(20.1, 20.35), ad2=(20.7, 21.1), kesit2=(21.1, 23.3), nokta2=(23.4, 23.8), ruzgar=(23.9, 24.5), yatis=(24.5, 24.9), yazi2=(25.0, 25.9), isaret2=(25.95, 26.3))
# kamera: zaman, merkez x, merkez y, görüş genişliği (tahta pikseli)
KAMERA = [(0, 980, 1080, 1180), (.9, 1240, 1080, 1180), (2.6, 2290, 1090, 1230), (3.5, 2050, 1330, 1500), (4.8, 1560, 1820, 2500), (6.2, 1330, 2130, 1500), (7.6, 1750, 2160, 1480), (8.7, 1980, 2130, 1500), (10.0, 1560, 1750, 2350), (12.4, 1600, 1660, 2250), (14.4, 1580, 1780, 2560), (15.3, 1600, 1950, 2500), (16.3, 1010, 3540, 1560), (18.2, 1000, 3890, 1500), (20.3, 1020, 4270, 1520), (21.1, 2250, 3590, 1640), (23.4, 2290, 3790, 1640), (24.6, 2230, 3650, 1750), (25.6, 2330, 4190, 1700), (26.9, 1650, 2933, 3295), (28, 1650, 2933, 3295)]


def zemin():
    T = Tahta(W, H, 3); T.eski_ders(yaz('E = m.g.h', 500, 1800, 330, tohum=2) + yaz('ders 4', 1900, 2900, 300, tohum=4) + yaz('12 x 7 = 84', 400, 4500, 300, tohum=7) + yaz('devam', 2000, 5500, 280, tohum=8)); return T
