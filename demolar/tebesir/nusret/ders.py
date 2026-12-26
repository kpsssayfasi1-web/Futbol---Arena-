"""Nusret Short'unun tahtası: 3 x 3 göz, her göz bir ekran. Çizimler anlatımın saniyesine bağlıdır.
Renk dili: siyah = çizim, mavi = düşman ve yolu, kırmızı = mayın ve tuzak, yeşil = "temiz" raporu."""
import numpy as np
from kalemler import *; from gemiler import *; from harita import Harita, dikdortgen
from krem import KremTahta
EN, BOY = 1440, 2560; W, H = 3 * EN, 3 * BOY
KESIK, SUS = 58.98, .90                # "Tam o koya…" ile "Patlama!" arasına konan sessizlik
SURE = 83.4; KALEM = ANLATIM = True; CUBUK = False
z = lambda t: t if t <= KESIK else round(t + SUS, 3)
G = lambda s, r: (s * EN, r * BOY)      # gözün sol üst köşesi
SIRA = ('arma', 'ust', 'ince', 'mayin', 'boya')
B, ZAMAN, DURAK = {}, {}, []


def koy(ad, a, b, *L, goz=(0, 0)):
    """Hamleleri tahtadaki gözüne taşır, a-b saniyeleri arasına yazar."""
    dx, dy = G(*goz); L = [h for q in L for h in q]
    for h in L: h.x = h.x + dx; h.y = h.y + dy
    assert ad not in B and b > a, ad; B[ad] = L; ZAMAN[ad] = (z(a), z(b) if b != KESIK else b)


def sec(K, *ad): return [h for a in ad for h in K.get(a, [])]
def boz(L): return [h for q in L for h in q]


# 1 ─ Zırhlı, rapor, mayın ────────────────────────────────────────────────────────────────
g = (0, 0); K1 = bouvet().ver(96, 1330, 10.2, 1.25, kal=17, bkal=26)
koy('gemi', -1.5, .62, sec(K1, 'govde', 'ust'), goz=g); koy('gemi2', .62, 1.2, sec(K1, 'alt', 'ince', 'arma'), goz=g); koy('gemiboya', 1.2, 2.0, sec(K1, 'boya'), goz=g)
koy('su1', 2.0, 2.3, deniz(40, 94, 1334, 17, 2, 0) + deniz(1306, 1400, 1334, 17, 3, 0), goz=g); koy('batacak', 2.3, 2.62, ok([(1215, 1500), (1222, 1600), (1215, 1745)], 26, 'kirmizi', 84, 5), goz=g)
R = [(215, 322), (1235, 308), (1246, 806), (226, 818)]; koy('kagit', 2.66, 3.02, ciz(R + R[:1], 13, 'siyah', 6, 1.2), goz=g)
koy('rapor', 3.02, 3.44, yaz('RAPOR', 275, 450, 84, 'siyah', 17, tohum=4), ciz([(270, 505), (1185, 497)], 7, 'gri', 3), goz=g)
koy('temiz', 3.44, 4.05, yaz('TEMİZ', 275, 735, sigdir('TEMİZ', 180, 690), 'yesil', 36, tohum=6), goz=g); koy('tik', 4.10, 4.40, ciz([(1010, 655), (1060, 735), (1185, 560)], 32, 'yesil', 8, .6), goz=g)
MX, MY = 400, 1650; a_, b_ = mayin(MX, MY, 74, 15, dip=2010, tohum=5)
koy('dip', 5.15, 5.55, ciz([(120, 2060), (330, 2052), (560, 2066), (830, 2050), (1090, 2064), (1290, 2054)], 12, 'kahve', 4, 2, True), boz(ciz([(x, 2090), (x + 70, 2088)], 8, 'kahve', x) for x in (190, 420, 640, 900, 1120)), goz=g)
koy('mayin1', 5.60, 6.40, a_, b_, goz=g); koy('kim', 6.42, 6.98, yaz('kim', 610, 1735, 150, 'kirmizi', 32, tohum=3), yaz('koydu?', 610, 1930, 150, 'kirmizi', 32, tohum=5), goz=g)

# 2 ─ 1915, Marmara ────────────────────────────────────────────────────────────────────────
g = (1, 0); M1 = Harita('marmara', (27.18, 40.55), (720, 1170), 425, 0, dikdortgen(30, 690, 1410, 1625), 1.6)
koy('yil', 7.70, 8.75, yaz('1915', 720, 590, 270, 'mavi', 56, orta=True, tohum=4), goz=g); koy('marmara', 8.0 + .78, 9.75, M1.kiyi(10, 46), goz=g); koy('marbant', 9.75, 10.2, M1.bant(48, 22, sik=.95), goz=g)
koy('ing', 10.2, 10.72, boz(bayrak(60, 676, 125, 'ing', 7, 3)), yaz('İngiliz', 212, 752, 78, 'mavi', 16, tohum=3), goz=g)
koy('fra', 10.72, 11.3, boz(bayrak(60, 800, 125, 'fr', 7, 4)), yaz('Fransız', 212, 876, 78, 'mavi', 16, tohum=5), goz=g)
CX, CY = M1((26.33, 40.10)); Is = M1((28.99, 41.02))
koy('canak', 11.34, 12.05, halka(CX, CY, 62, 62, 13, 'kirmizi', 4), yaz('Çanakkale', CX + 180, CY + 172, 98, 'siyah', 21, tohum=6), goz=g)
koy('filo', 12.1, 12.75, boz(boz(ustten(x, y, 128, a, tohum=i, w=6)) for i, (x, y, a) in enumerate(((118, 1318, -4), (300, 1428, -26), (238, 1560, -40)))), goz=g)
koy('gecis', 12.75, 13.3, ok([(CX - 78, CY + 28), (CX + 12, CY - 12), (CX + 80, CY - 112), (CX + 225, CY - 205)], 19, 'mavi', 56, 7), goz=g)
koy('hedef', 13.4, 14.15, ok([(CX + 262, CY - 222), (900, 1050), (Is[0] - 75, Is[1] + 52)], 17, 'mavi', 56, 8, kesik=True), goz=g)
def cami(x, y, s):  # kubbe ve minareler
    R = Resim(6)
    for m in (-46, 46): R.alan([(m - 3.4, 0), (m - 3.4, 60), (m, 76), (m + 3.4, 60), (m + 3.4, 0)], 'acikgri', .7, 90, 'ust', kalem=.4)
    u = np.linspace(np.pi, 0, 24); R.alan(np.stack([25 * np.cos(u), 27 + 24 * np.sin(u)], 1), 'gri', .9, 0, 'ust', kalem=.7); R.cizgi([(0, 51), (0, 62)], .6)
    for m in (-28, 28): R.alan(np.stack([m + 12 * np.cos(u), 14 + 13 * np.sin(u)], 1), 'gri', .8, 0, 'ust', kalem=.6)
    R.alan([(-40, 0), (-40, 15), (-26, 15), (-26, 27), (26, 27), (26, 15), (40, 15), (40, 0)], 'acikgri', .9, 0, 'govde', kalem=.7); return R.ver(x, y, s, kal=10, bkal=16)
Kc = cami(Is[0] - 25, 905, 1.7); koy('istanbul', 14.2, 15.1, sec(Kc, 'govde', 'ust', 'ince', 'boya'), yaz('İstanbul', 680, 795, sigdir('İstanbul', 105, 520), 'kirmizi', 21, tohum=7), halka(Is[0], Is[1], 30, 30, 11, 'kirmizi', 9), goz=g)

# 3 ─ Boğaz haritası, mayın hatları ───────────────────────────────────────────────────────
g = (1, 1); CER = dikdortgen(50, 300, 1390, 2210); M2 = Harita('bogaz', (26.310, 40.075), (720, 1290), 6100, 46, CER)
koy('mercek', 15.50, 15.92, ciz([(EN + CX - 52, CY + 40), (EN + 56, BOY + 300)], 9, 'siyah', 3, 2) + ciz([(EN + CX + 60, CY + 26), (EN + 1384, BOY + 300)], 9, 'siyah', 4, 2), ciz([(EN + a, BOY + b) for a, b in CER + CER[:1]], 11, 'siyah', 5, 2))
koy('kiyi2', 15.92, 16.4, M2.kiyi(14), goz=g); koy('bant2', 16.4, 16.6, M2.bant(105, 38), goz=g)
from shapely.geometry import LineString as _Ls
hat = []
for i, y in enumerate(np.linspace(792, 985, 10)):
    q = _Ls([(560, y + 10), (900, y - 8)]).intersection(M2.deniz.buffer(-9)); q = max(getattr(q, 'geoms', [q]), key=lambda s: s.length); P = np.array(q.coords); hat += ciz(P if i % 2 else P[::-1], 9, 'kirmizi', 60 + i, .8)
koy('mayin', 17.0, 17.3, yaz('mayın', 940, 880, 100, 'kirmizi', 21, tohum=3), goz=g); koy('hatlar', 17.3, 18.05, hat, goz=g)
koy('kuzey', 16.6, 16.76, ok([(1250, 2120), (1250 - 118 * np.sin(np.radians(46)), 2120 - 118 * np.cos(np.radians(46)))], 10, 'siyah', 36, 4), yaz('K', 1118, 1985, 58, 'siyah', 13), goz=g)

g = (0, 1); Kt = trol().ver(120, 930, 22, 1.12, kal=17, bkal=26)
koy('trol', 18.2, 18.95, sec(Kt, 'govde', 'ust', 'ince', 'arma'), goz=g); koy('trolboya', 18.95, 19.2, sec(Kt, 'boya'), goz=g); koy('trolsu', 19.2, 19.35, deniz(60, 1360, 934, 18, 4, 2), goz=g)
Mt = [mayin(x, y, 62, 13, dip=1800, tohum=i + 20) for i, (x, y) in enumerate(((620, 1330), (900, 1370), (1180, 1330)))]
koy('tmayin', 19.35, 19.62, *[q for m in Mt for q in m], goz=g); koy('buyutec', 19.64, 20.05, halka(620, 1330, 132, 132, 26, 'mavi', 4), ciz([(525, 1428), (400, 1560)], 44, 'mavi', 5, .5, ad='halka'), goz=g)
koy('tarama', 20.4, 21.0, ciz([(196, 850), (110, 1000), (150, 1400), (380, 1640), (640, 1640), (830, 1610)], 13, 'mavi', 7, 1.5, True, ad='ok'), goz=g)
koy('kes', 21.0, 21.45, ciz([(586, 1600), (668, 1684)], 24, 'mavi', 8, .5, ad='ok') + ciz([(668, 1600), (586, 1684)], 24, 'mavi', 9, .5, ad='ok'), goz=g)
g = (1, 1); koy('acilir', 21.86, 23.2, ok([(700, 1120), (695, 900), (665, 765), (575, 700), (455, 630), (412, 520), (455, 400)], 22, 'mavi', 66, 6, kesik=True), goz=g)

# 4 ─ Dönüş yolu ──────────────────────────────────────────────────────────────────────────
KOY = M2((26.298, 40.028)); koy('flama', 23.95, 24.65, boz(bayrak(985, 470, 210, 'osm', 9, 5)), ciz([(985, 460), (985, 700)], 13, 'siyah', 3), goz=g)
koy('unlem', 24.68, 25.4, yaz('!', 1225, 625, 175, 'kirmizi', 38, tohum=3), goz=g)
koy('cikis', 26.02, 26.62, ok([(470, 2130), (585, 1930), (650, 1650), (688, 1360), (694, 1190)], 24, 'mavi', 74, 6), goz=g)
koy('donus', 26.64, 27.45, ok([(730, 1240), (800, 1235), (858, 1330), (868, 1480), (805, 1660), (720, 1850), (610, 2010)], 24, 'mavi', 74, 7), goz=g)
koy('erenkoy', 27.5, 28.55, yaz('Erenköy', 985, 1500, sigdir('Erenköy', 98, 380), 'siyah', 16, tohum=4), yaz('Koyu', 985, 1598, sigdir('Erenköy', 98, 380), 'siyah', 16, tohum=6), goz=g)
koy('koyhalka', 28.62, 29.2, kesikli(np.stack([850 + 118 * np.cos(np.linspace(-1.2, 5.2, 90)), 1500 + 265 * np.sin(np.linspace(-1.2, 5.2, 90))], 1), 15, 'kirmizi', 44, 30, 5, False), goz=g)

# 5 ─ Nusret ─────────────────────────────────────────────────────────────────────────────
g = (2, 0); Kn = nusret().ver(125, 1410, 29, 1.13, kal=18, bkal=30)
ay = Polygon(daire(265, 640, 74)).intersection(Polygon([(0, 0), (268, 0), (268, 2000), (0, 2000)])); yildiz = boz(ciz([(x - 11, y), (x + 11, y)], 7, 'gece', x) + ciz([(x, y - 11), (x, y + 11)], 7, 'gece', x + 1) for x, y in ((470, 640), (640, 780), (150, 850), (1120, 640), (1270, 760), (960, 600)))
koy('yedi', 29.36, 30.3, yaz('7 Mart', 720, 480, 165, 'gece', 35, orta=True, tohum=5), goz=g); koy('ay', 30.36, 30.92, ciz(np.vstack([np.array(ay.exterior.coords)]), 10, 'gece', 4, .8), boya(ay, 'altin', 14, 90, sik=.74), yildiz, goz=g)
koy('nusret', 30.96, 32.3, sec(Kn, 'govde', 'ust', 'ince', 'arma'), goz=g); koy('nusretboya', 32.3, 32.9, sec(Kn, 'boya'), goz=g); koy('nusretmayin', 32.9, 33.1, sec(Kn, 'mayin'), goz=g); koy('nusretsu', 33.1, 33.4, deniz(60, 1380, 1414, 20, 6, 3), goz=g)
koy('nusretad', 33.78, 34.25, yaz('NUSRET', 690, 1790, 220, 'kirmizi', 46, orta=True, tohum=6), goz=g); koy('nusretbayrak', 34.25, 34.5, ciz([(140, 1312), (108, 1130)], 10, 'siyah', 3), boz(bayrak(112, 1128, 175, 'osm', 8, 4)), goz=g)

g = (2, 1); CER3 = dikdortgen(50, 300, 1390, 1690); M3 = Harita('bogaz', (26.305, 40.036), (820, 1000), 15500, 46, CER3, 1); kare = [(790, 1270), (960, 1270), (960, 1740), (790, 1740)]
koy('mercek2', 34.55, 34.80, ciz([(EN + 1010, BOY + 1235), (2 * EN + 50, BOY + 300)], 9, 'siyah', 3, 2) + ciz([(EN + 960, BOY + 1790), (2 * EN + 50, BOY + 1690)], 9, 'siyah', 4, 2) + ciz([(2 * EN + a, BOY + b) for a, b in CER3 + CER3[:1]], 11, 'siyah', 5, 2))
koy('kiyi3', 34.80, 35.08, M3.kiyi(18), goz=g); koy('bant3', 35.08, 35.24, M3.bant(190, 46), goz=g); koy('su3', 35.24, 35.32, M3.su((34, 66), 9), goz=g)
KK = M3((26.37, 40.105)) - M3((26.20, 40.0)); KK = KK / np.hypot(*KK)  # hat, Kumkale-Kepez doğrultusuna koşut
DIZ = np.array([np.array((770., 1590.)) + KK * i * 43 for i in range(26)][::-1])
nk = lambda x, y, s: sec(nusret(ince=False, mayin=False).ver(x, y, s, 1.2, kal=8, bkal=12), 'govde', 'ust', 'ince', 'boya')
nokta = lambda a, b: boz(ciz(daire(x, y, 9, 14), 19, 'kirmizi', 80 + i, .2) for i, (x, y) in enumerate(DIZ[a:b]))
GX, GY = 1225, 455; u_ = np.linspace(0, 2 * np.pi, 9)[:-1] + .2
koy('gunes', 35.32, 35.62, sil(daire(GX, GY, 104)), ciz(daire(GX, GY, 52), 11, 'turuncu', 4, 1), boya(Polygon(daire(GX, GY, 52)), 'altin', 14, -30, sik=.74), boz(ciz([(GX + 70 * np.cos(a), GY + 70 * np.sin(a)), (GX + 98 * np.cos(a), GY + 98 * np.sin(a))], 11, 'turuncu', 9) for a in u_), goz=g)
koy('gun', 35.66, 36.3, nk(700, 445, 5.4), goz=g); koy('dizi', 36.86, 37.52, nokta(0, 15), goz=g); koy('yirmialti', 37.54, 37.86, yaz('26', 130, 1330, 250, 'kirmizi', 52, tohum=4), goz=g)
koy('dizi2', 37.86, 38.3, nokta(15, 26), goz=g); koy('mayinyaz', 38.3, 38.6, yaz('mayın', 130, 1490, 110, 'kirmizi', 23, tohum=4), goz=g)
koy('kaybol', 38.98, 39.6, kesikli([(700, 1580), (672, 1300), (690, 900), (668, 520)], 13, 'koyugri', 30, 28, 4), goz=g)

# 6 ─ Bekleyiş ───────────────────────────────────────────────────────────────────────────
gk, gb = goz(370, 640, 400, 'mavi', 20, 3); koy('goz', 40.1, 41.1, gk, gb, goz=g)
koy('bakis', 41.16, 41.95, kesikli([(585, 665), (680, 700), (775, 745)], 15, 'mavi', 34, 26, 3), goz=g)
cen = lambda i, a, b: ciz([(a, 1800), (a + b, 2010)], 25, 'siyah', 30 + i, 2)
koy('c1', 42.56, 42.95, cen(0, 200, 8), goz=g); koy('c5', 43.46, 44.0, cen(1, 275, 4), cen(2, 350, 8), cen(3, 425, 3), ciz([(160, 1985), (485, 1830)], 25, 'siyah', 4, 2), goz=g)
koy('c10', 44.5, 45.0, cen(5, 600, 6), cen(6, 675, 3), cen(7, 750, 8), cen(8, 825, 5), ciz([(560, 1985), (885, 1830)], 25, 'siyah', 5, 2), goz=g); koy('ongun', 45.02, 45.3, yaz('gün', 960, 1960, 130, 'siyah', 27, tohum=3), goz=g)
koy('gormez', 46.3, 46.9, ciz([(150, 850), (600, 440)], 36, 'kirmizi', 6, 1, ad='halka'), goz=g)

# 7 ─ "Yol temiz!" ───────────────────────────────────────────────────────────────────────
g = (0, 0); koy('onsekiz', 47.45, 48.5, yaz('18 Mart', 1195 - harf.en('18 Mart', 74), 450, 74, 'mavi', 16, tohum=5), goz=g); koy('temiz2', 49.84, 50.65, ciz([(280, 778), (620, 764), (955, 772)], 24, 'yesil', 5, 1.5, True, ad='ok'), goz=g)
g = (1, 1); koy('filo2', 51.1, 52.6, boz(boz(ustten(x, y, 165, a, tohum=i + 5, w=7)) for i, (x, y, a) in enumerate(((680, 1400, -84), (640, 1660, -79), (560, 1960, -62)))), goz=g)
def ates(x0, y0, x1, y1, i): t = np.linspace(0, 1, 30); return kesikli(np.stack([x0 + (x1 - x0) * t - 60 * np.sin(np.pi * t), y0 + (y1 - y0) * t], 1), 10, 'turuncu', 26, 18, i, False)
koy('bomba', 52.7, 53.95, ates(672, 1310, 555, 850, 3), boz(patlama(545, 790, 64, 4, 9)), ates(690, 1310, 800, 735, 5), boz(patlama(812, 675, 68, 6, 9)), ates(655, 1310, 500, 1010, 7), boz(patlama(488, 965, 54, 8, 8)), goz=g)
g = (2, 1); Kb = ustten(735, 745, 290, 62, tohum=9, w=11); koy('bouvetust', 55.1, 56.3, *Kb, goz=g); koy('bouvetad', 56.35, 56.75, yaz('Bouvet', 140, 985, 92, 'mavi', 20, tohum=4), goz=g)
koy('bouvetok', 56.75, 57.5, ok([(800, 880), (806, 915), (803, 965)], 18, 'mavi', 44, 4), goz=g)

# 8 ─ Patlama ────────────────────────────────────────────────────────────────────────────
g = (0, 0); pk, pb, pc = patlama(MX - 30, 1510, 245, 11, 22)
koy('patla', 59.13, 59.25, pk, goz=g); koy('patla2', 59.25, 59.48, pb, goz=g)
g = (0, 2); Kb2 = bouvet().ver(700, 1050, 10.2, 1.22, yat=27, su=1050, eksen=(62, 0), kal=17, bkal=26)
koy('batan', 60.1, 61.2, sec(Kb2, 'govde', 'alt', 'ust', 'ince', 'arma'), goz=g); koy('batanboya', 61.2, 61.65, sec(Kb2, 'boya'), goz=g); koy('batansu', 61.66, 61.95, deniz(50, 1390, 1054, 20, 5, 4), goz=g)
koy('kabarcik', 61.95, 62.2, boz(ciz(daire(x, y, r, 22), 9, 'mavi', x) for x, y, r in ((900, 1200, 24), (980, 1270, 16), (850, 1290, 14), (1060, 1190, 20))), goz=g); koy('batad', 62.2, 62.7, ok([(1190, 1130), (1200, 1220), (1190, 1330)], 26, 'kirmizi', 80, 4), yaz('Bouvet', 130, 540, 130, 'mavi', 28, tohum=6), goz=g)
mk, mb = mermi(520, 1640, 330, 24, 15, 5); koy('mermi', 63.15, 64.0, mk, mb, goz=g); koy('mermisoz', 64.0, 64.75, yaz('top mermisi?', 690, 1960, 125, 'mavi', 26, orta=True, tohum=5), goz=g)
g = (1, 2); HX = 560; Ki = [ingiliz().ver(130, y, 8.9, 1.25, kal=16, bkal=24, eksen=(0, 0)) for y in (830, 1560)]
hx = lambda y: HX + (y - 1300) * .06
koy('aynihat', 65.4, 65.75, boz(ciz(daire(hx(y), y, 9, 14), 21, 'kirmizi', 200 + i, .2) for i, y in enumerate(range(404, 2060, 58)) if not (490 < y < 860 or 1220 < y < 1590)), goz=g)
koy('irr', 65.75, 66.3, sec(Ki[0], 'govde', 'ust', 'ince', 'arma'), goz=g); koy('irrb', 66.3, 66.5, sec(Ki[0], 'boya'), deniz(60, 1380, 834, 18, 5, 0), goz=g)
koy('oce', 66.72, 67.2, sec(Ki[1], 'govde', 'ust', 'ince', 'arma'), goz=g); koy('oceb', 67.2, 67.38, sec(Ki[1], 'boya'), deniz(60, 1380, 1564, 18, 6, 0), goz=g)
P1, P2 = (patlama(hx(y), y + 45, 135, 3 + i, 14) for i, y in enumerate((830, 1560))); koy('irrp', 67.6, 67.82, P1[0], P1[1], goz=g); koy('ocep', 67.92, 68.14, P2[0], P2[1], goz=g)
koy('ad1', 66.5, 66.7, yaz('Irresistible', 760, 985, 82, 'mavi', 17, tohum=4), goz=g); koy('ad2', 67.38, 67.58, yaz('Ocean', 760, 1715, 82, 'mavi', 17, tohum=5), goz=g)

# 9 ─ Cevap ──────────────────────────────────────────────────────────────────────────────
g = (1, 1); koy('aksam', 69.3, 70.7, ok([(770, 1760), (700, 1890), (600, 2010), (420, 2120)], 36, 'mavi', 96, 5), goz=g)
koy('gelis', 72.4, 73.4, yaz('geliş', 95, 1500, 96, 'mavi', 20, tohum=5), ok([(450, 1462), (530, 1445), (628, 1470)], 16, 'mavi', 48, 6), goz=g)
u = np.array((KK[0], KK[1])); u = u if u[1] > 0 else -u
koy('donusyaz', 73.8, 74.5, yaz('dönüş', 985, 1360, sigdir('dönüş', 118, 370), 'kirmizi', 20, tohum=6), goz=g)
koy('cevap', 74.55, 75.25, ciz([np.array((872, 1330)), np.array((872, 1330)) + u * 400], 40, 'kirmizi', 7, 1.5, ad='halka'), goz=g)

# 10 ─ Büyük ve küçük (aynı ölçekte: 196 m ve 40 m) ──────────────────────────────────────
g = (2, 2); Kq = kralice().ver(76, 930, 6.6, 1.25, kal=15, bkal=20); Kk = nusret(ince=False).ver(560, 1500, 6.6, 1.25, kal=10, bkal=10)
koy('buyuk', 75.6, 77.0, sec(Kq, 'govde', 'ust', 'ince', 'arma'), goz=g); koy('buyukboya', 77.0, 77.5, sec(Kq, 'boya'), goz=g); koy('buyuksu', 77.5, 77.75, deniz(40, 1400, 934, 18, 7, 2), goz=g)
koy('buyukyaz', 77.76, 78.35, yaz('en büyük', 700, 1170, 130, 'mavi', 27, orta=True, tohum=4), goz=g)
koy('kucuk', 78.75, 79.15, sec(Kk, 'govde', 'ust', 'ince', 'boya', 'mayin'), goz=g); koy('kucuksu', 79.15, 79.25, deniz(430, 950, 1504, 14, 8, 1), goz=g); koy('kucukhalka', 79.25, 79.5, halka(690, 1455, 265, 165, 24, 'kirmizi', 6), goz=g)
koy('kucukyaz', 79.5, 80.1, yaz('en küçük', 700, 1850, 185, 'kirmizi', 39, orta=True, tohum=5), goz=g)

# ── Kamera: her durak, o an anlatılan çizimleri ekrana oturtur ──────────────────────────
UST_PAY, ALT_PAY, YAN_PAY = .085, .205, .045  # Shorts arayüzü: altta başlık, sağda düğmeler


def kutu(*adlar): L = [h for a in adlar for h in B[a]]; return min(h.x.min() - h.w / 2 for h in L), min(h.y.min() - h.w / 2 for h in L), max(h.x.max() + h.w / 2 for h in L), max(h.y.max() + h.w / 2 for h in L)


def bak(a, b, adlar, son=.965, enaz=700, kay=(0, 0)):
    x0, y0, x1, y1 = kutu(*adlar.split()); w = max((x1 - x0) / (1 - 2 * YAN_PAY), (y1 - y0) / (16 / 9 * (1 - UST_PAY - ALT_PAY)), enaz) / min(1, son); dar = 1460; x = (x0 + x1) / 2 if w <= dar else (int((x0 + x1) / 2 / EN) + .5) * EN; w = min(w, dar)
    y = (y0 + y1) / 2 + w * 16 / 9 * (ALT_PAY - UST_PAY) / 2; DURAK.append((z(a), z(b), x + kay[0], y + kay[1], w, w * son))


bak(0, .85, 'gemi gemi2'); bak(1.45, 2.5, 'gemi gemi2 batacak'); bak(2.92, 4.8, 'kagit gemi gemi2'); bak(5.25, 7.3, 'kagit gemi gemi2 mayin1 dip kim')
bak(7.74, 9.6, 'yil marmara'); bak(10.1, 11.2, 'yil ing fra filo canak'); bak(11.55, 13.2, 'ing fra canak filo gecis'); bak(13.65, 15.4, 'ing fra canak filo istanbul')
bak(16.0, 16.7, 'kiyi2'); bak(17.0, 18.05, 'hatlar mayin', .95, 900); bak(18.45, 19.2, 'trol trolsu'); bak(19.6, 21.5, 'trol tmayin buyutec tarama'); bak(21.92, 23.4, 'acilir hatlar mayin', .95, 900)
bak(23.8, 25.5, 'flama unlem hatlar mayin', .96, 1000); bak(26.0, 27.3, 'flama cikis donus'); bak(27.7, 29.1, 'erenkoy koyhalka cikis hatlar mayin', .95)
bak(29.5, 30.8, 'yedi ay nusret'); bak(31.2, 34.5, 'yedi nusret nusretad'); bak(34.95, 36.4, 'kiyi3 bant3'); bak(36.95, 39.6, 'gun dizi dizi2 yirmialti mayinyaz kiyi3')
bak(40.1, 41.95, 'goz bakis dizi dizi2 yirmialti mayinyaz', kay=(0, -120)); bak(42.45, 45.55, 'goz dizi dizi2 c1 c5 c10 ongun'); bak(45.95, 47.05, 'goz dizi dizi2 yirmialti mayinyaz', .95, kay=(0, -160))
bak(47.55, 50.75, 'kagit gemi gemi2', .95); bak(51.2, 52.4, 'flama filo2 cikis donus'); bak(52.8, 53.95, 'flama bomba filo2 hatlar', .96)
bak(54.4, 57.4, 'bouvetust bouvetad bouvetok goz dizi dizi2 yirmialti mayinyaz', kay=(0, -160))
DURAK.append((57.95, z(59.13) - .14, 2 * EN + 930, BOY + 880, 660, 560))  # sessizlik boyunca yavaşça yaklaşır
bak(59.13, 59.95, 'kagit gemi gemi2 patla kim', 1.0); DURAK[-1] = (z(59.13) - .01, *DURAK[-1][1:])
bak(60.4, 62.75, 'batan batansu batad'); bak(63.25, 64.95, 'mermi mermisoz batad'); bak(65.55, 68.75, 'aynihat irr oce irrb oceb ad1 ad2')
bak(69.05, 71.0, 'flama cikis donus koyhalka aksam erenkoy'); bak(71.5, 73.3, 'gelis flama cikis koyhalka erenkoy'); bak(73.85, 75.25, 'gelis donusyaz erenkoy koyhalka cevap', .95)
bak(75.85, 78.4, 'buyuk buyuksu buyukyaz'); bak(78.9, 80.3, 'buyukyaz kucuk kucuksu kucukhalka kucukyaz', .97)
DURAK.append((SURE - 1.6, SURE, W / 2, H / 2, W - 8, W - 8))

KAMERA = [q for a, b, x, y, w0, w1 in DURAK for q in ((a, x, y, w0), (b, x, y, w1))]
assert all(a[0] < b[0] for a, b in zip(KAMERA, KAMERA[1:])), [(a, b) for a, b in zip(KAMERA, KAMERA[1:]) if a[0] >= b[0]]
_s = sorted(ZAMAN.items(), key=lambda q: q[1]); CAKISMA = [(a, b) for (a, x), (b, y) in zip(_s, _s[1:]) if y[0] < x[1] - 1e-6]
assert not CAKISMA, CAKISMA
def plan(): return B
def zemin(): return KremTahta(W, H, 3, 'krem')
