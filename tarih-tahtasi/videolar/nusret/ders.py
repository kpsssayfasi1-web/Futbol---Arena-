"""Nusret Short'u, üçüncü kurgu: her sahne kendi temiz tahtasında. Zamanlar sesin saniyesidir.
Renk dili: siyah = çizim, mavi = düşman, kırmızı = mayın ve Türk tarafı, yeşil = "temiz" raporu. Yazı hiçbir çizginin üstüne binmez (denetim.py ölçer).
Nesnelerin hepsi cizim/takim.py ve cizim/cizgiler/ içindeki ayrıntılı çizimlerden gelir; adı _ ile başlayan parçalar zemin boyasıdır."""
import os, sys; sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'cizim'))  # ortak çizim takımı
from takim import *
EN, BOY = 1440, 2560; SURE = 82.6; PATLAMA = 58.93
P, SEKME = {}, []        # P[ad] = dict(b=[(ad, a, b, hamleler)], s=[hareketliler]); SEKME = çekimler


def pano(ad): P[ad] = dict(b=[], s=[]); global _p; _p = P[ad]
def koy(ad, a, b, *L): assert b > a, ad; _p['b'].append((ad, a, b, [h for q in L for h in q]))
def boz(L): return [h for q in L for h in q]
def gorsel(ad, x, y, en, a, b, c=None, **k):
    """3 aşama: kontür, ayrıntı, boya."""
    R = cizim(ad, x, y, en, **k); c = c or b; d = b - a; koy(ad + '-dis', a, a + d * .5, R['dis']); koy(ad + '-ic', a + d * .5, b, R['ic']); koy(ad + '-boya', b, c + .01 if c > b else b + .4, R['boya'], R['golge']); return R
def hareketli(ad, hamleler, yol, a0=0.0, sonra=1e9, once=-1e9, kes=None): _p['s'].append(dict(ad=ad, h=hamleler, yol=yol, a0=a0, once=once, sonra=sonra, kes=kes))
def patla(ad, x, y, olc, t, kal=8, tohum=1):
    """Kare kare çizilmiş patlama; (x, y) su kesimi, olc birim başına piksel."""
    D = patlama(olc, kal, tohum=tohum); _p['s'].append(dict(ad=ad, h=D[-1], dizi=D, adim=ADIM, yol=lambda q: (x, y, 0.0, 1.0), a0=0.0, once=t, sonra=1e9, kes=None))
def cekim(pano, a, b, *kam, gecis='sol'): SEKME.append(dict(p=pano, a=a, b=b, kam=kam, gecis=gecis))
yumusak = lambda u: u * u * u * (u * (6 * u - 15) + 10)


class Yol:
    """Eğri boyunca yumuşak kalkıp duran hareket: t -> (x, y, açı, ölçek)."""
    def __init__(s, N, a, b, bas=0.0, bit=1.0, kal=.25): s.Q = egri(*N, n=400); s.L = np.r_[0, np.cumsum(np.hypot(*np.diff(s.Q, axis=0).T))]; s.a, s.b, s.u0, s.u1, s.k = a, b, bas, bit, kal
    def oran(s, t): u = float(np.clip((t - s.a) / (s.b - s.a), 0, 1)); k = s.k; v = u * u / (2 * k) if u < k else u - k / 2 if u < 1 - k else 1 - k - (1 - u) ** 2 / (2 * k); return s.u0 + (s.u1 - s.u0) * v / (1 - k)
    def __call__(s, t):
        d = s.oran(t) * s.L[-1]; q = [np.interp(np.clip(d + e, 0, s.L[-1]), s.L, s.Q[:, i]) for e in (-26, 26, 0) for i in (0, 1)]; return q[4], q[5], np.degrees(np.arctan2(q[3] - q[1], q[2] - q[0])), 1.0


_TEPE = {}
def harita(H, kaynak, a, b, c, w=10, kal=40, sig=9, gul=None):
    """Çerçeve, kıyı, dolu deniz, kara, gerçek yükseltiden gölgeli tepeler, kıyıya koşut su çizgileri."""
    X = np.array(H.c.exterior.coords); d = b - a; koy('cerceve', a, a + d * .35, cerceve(X)); koy('_deniz', a + d * .1, b, suboya(H.deniz, 'sumavi', kal + 4, 0, .8)); koy('kiyi', a + d * .2, b, H.kiyi(w))
    if id(H) not in _TEPE: _TEPE[id(H)] = tepeler(H, kaynak, sig)
    koy('_kara', b - d * .25, b + (c - b) * .5, boya(H.kara, 'toprak', kal, -35, sik=.90, dalga=.8)); koy('_tepe', b + (c - b) * .3, c, _TEPE[id(H)]); koy('su', c, c + .15, H.su((20, 42), 5))
    if gul: koy('gul', c, c + .15, pusula(*gul))


def kale(x, y, en=112, t=1): R = cizim('tabya', x, y, en, kal=5.4, orta=2.8, ince=2, bkal=8, enaz=5, golgeli=False, demir='alt', tohum=t); return silk(R['k'], 4) + sira(R)
def ekle(L, x, y):
    for h in L: h.x, h.y = h.x + x, h.y + y
    return L
def gemi_ciz(ad, R, a, b, c):
    """Kontür, ayrıntı, boya."""
    d = b - a; koy(ad + '-dis', a, a + d * .5, R['dis']); koy(ad + '-ic', a + d * .5, b, R['ic']); koy(ad + '-boya', b, c, R['boya'], R['golge'])
def su(ad, a, b, x0, x1, y, derin=150, t=1, disi=None, dip=None): D, C = deniz(x0, x1, y, derin, t, disi, dip); koy('_' + ad, a, a + (b - a) * .7, D); koy(ad, a + (b - a) * .6, b, C)
GEMI = dict(kal=13, orta=6.5, ince=4, bkal=25)

# 1 ─ Zırhlı ───────────────────────────────────────────────────────────────────────────────
pano('gemi'); Rb = cizim('bouvet', 720, 905, 1290, **GEMI); SU = float(Rb['nokta'][0][1]); DIP = 2070; gemi_ciz('gemi', Rb, -2.2, -.35, .75); koy('bayrak', .55, .8, bayrakli(Rb, 20.5, 118, 'fr'))
koy('duman', .75, 1.25, baca_dumani(*ust(Rb, -2), 22, 2, Rb['k']), baca_dumani(*ust(Rb, 10), 22, 1, Rb['k'])); su('su', .95, 1.85, 0, 1440, SU, t=2, disi=Rb['k'].buffer(3), dip=DIP); koy('ok', 1.86, 2.3, ok([(1130, 1190), (1138, 1290), (1130, 1420)], 26, 'kirmizi', 84, 5))
kd, ks = deniz_dibi(DIP, tohum=2, kayalar=(('kaya1', 1130, 44, 420), ('kaya3', 120, 40, 210)), yosun=((230, 210), (1330, 260))); koy('_kum', 5.0, 5.25, kd); koy('dip', 5.2, 5.45, ks); m1, m1b = mayin(480, 1560, 142, 2116, 4); koy('ip', 5.4, 5.65, m1b); koy('mayin', 5.6, 6.35, m1); koy('soru', 6.42, 6.95, yaz('?', 850, 1930, 400, 'kirmizi', 68, tohum=3))

# 2 ─ Rapor ────────────────────────────────────────────────────────────────────────────────
def rapor(t0, t1, t2, tarih=None, tt=None):
    R = cizim('pano', 720, 1170, 1090, kal=15, orta=7, ince=4.4, bkal=26, tohum=6); koy('pano', t0, t0 + .30, R['dis'], R['ic'], R['boya'], R['golge']); X = lambda x, y: R['yer'](x, y)
    koy('baslik', t0 + .30, t0 + .62, yaz('RAPOR', *X(-3.9, 3.2), 150, 'siyah', 29, tohum=4)); koy('cizgi', t0 + .5, t0 + .7, ciz([X(-3.95, 2.62), X(3.9, 2.66)], 8, 'siyah', 11, .8))
    koy('satir', t0 + .6, t1, *([ciz([X(-3.9, y), X(x, y + .03)], 10, 'gri', int(y * 9) + 40, 1.2) for y, x in ((1.75, 3.7), (1.0, 3.7), (.25, 2.2))] if not tarih else [yaz(tarih, *X(-3.9, .75), 150, 'mavi', 30, tohum=5)]))
    a, b = tt or (t1, t2); koy('temiz', a, b, yaz('TEMİZ', *X(-3.85, -3.0), sigdir('TEMİZ', 270, 830), 'yesil', 50, tohum=6)); koy('tik', b, b + .3, ciz([X(.4, -4.3), X(1.15, -5.05), X(2.75, -3.75)], 34, 'yesil', 8, .6))
pano('rapor1'); rapor(2.45, 3.42, 4.1)

# 3 ─ 1915 ve Marmara ──────────────────────────────────────────────────────────────────────
pano('yil'); Ry = cizim('takvim', 720, 1190, 1130, kal=15, orta=7, ince=4.4, bkal=27, tohum=3); koy('takvim', 7.3, 7.72, Ry['dis'], Ry['ic'], Ry['boya'], Ry['golge']); koy('yil', 7.72, 8.5, yaz('1915', Ry['yer'](0, 0)[0], Ry['yer'](0, -.55)[1], sigdir('1915', 390, 900), 'mavi', 72, orta=True, tohum=4))
koy('gunler', 8.5, 8.95, *[ciz(np.vstack([q, q[:1]]), 5, 'gri', 50 + i * 9 + j, .3) for j in range(3) for i in range(7) for q in [np.array([Ry['yer'](-4.02 + i * 1.18 + u, -1.75 - j * 1.12 - v) for u, v in ((0, 0), (.94, 0), (.94, .86), (0, .86))])]])
pano('marmara'); CER = dikdortgen(60, 760, 1380, 1690); M1 = Harita('marmara', (27.32, 40.52), (720, 1225), 440, 0, CER, 1.4); harita(M1, 'marmara', 9.2, 9.9, 10.5, 7, 26, 5)
CX, CY = M1((26.33, 40.08)); IX, IY = M1((28.985, 41.02))
filo = [((-40, 1690), (120, 1580), (CX - 175, CY + 60)), ((-40, 1440), (100, 1425), (CX - 250, CY - 40)), ((180, 1790), (240, 1690), (CX - 95, CY + 150))]
for i, N in enumerate(filo): hareketli(f'filo{i}', gemi_ust('bouvet', 140, tohum=i + 1), Yol(N, 9.6 + i * .3, 11.6 + i * .25), once=9.6 + i * .3, kes=CER)
e, y_ = etiket('Çanakkale', 560, 1800, 125, 'siyah', [(CX + 12, CY + 14), (690, 1802)], 6); koy('canakkale', 11.34, 11.55, e); koy('canakkale-yazi', 11.5, 12.1, y_); koy('canigne', 11.55, 11.7, igne(CX, CY + 4, 118, 4))
koy('hedef', 13.35, 14.35, ok([(CX + 58, CY - 64), (CX + 185, CY - 196), (900, 1075), (IX - 74, IY + 48)], 19, 'mavi', 58, 8, kesik=True)); koy('istigne', 14.35, 14.5, igne(IX, IY + 4, 118, 9))
e, y_ = etiket('İstanbul', 790, 480, 125, 'kirmizi', [(IX - 4, IY - 112), (IX - 20, 690)], 7); koy('istanbul', 14.5, 14.65, e); koy('istanbul-yazi', 14.62, 15.15, y_)

# 4 ─ Boğaz: mayın hatları ─────────────────────────────────────────────────────────────────
CB = dikdortgen(60, 340, 1380, 2130); HB = Harita('bogaz', (26.310, 40.078), (720, 1235), 6000, 46, CB); GUL = (178, 462, 92, 46)
def hatlar():
    L = []
    for i, y in enumerate(np.linspace(740, 935, 10)):
        q = LineString([(540, y + 10), (900, y - 8)]).intersection(HB.deniz.buffer(-12)); q = max(getattr(q, 'geoms', [q]), key=lambda s: s.length); n = max(3, int(q.length / 23)); X = [q.interpolate(j / (n - 1), True).coords[0] for j in range(n)]; L.append([h for j, (x, y1) in enumerate(X if i % 2 else X[::-1]) for h in ciz(daire(x, y1, 4.2, 9), 9.5, 'kirmizi', 60 + i * 40 + j, .1)])
    return L
def kaleler(): return kale(*KIL, t=2) + kale(*CIM, t=3)
KIL, CIM = HB((26.3795, 40.1470)) + (-98, 34), HB((26.3995, 40.1475)) + (104, 44)
pano('hat'); harita(HB, 'bogaz', 15.3, 15.95, 16.7, gul=GUL); koy('kale', 16.75, 16.95, kaleler())
for i, L in enumerate(hatlar()): koy(f'hat{i}', 16.95 + i * .092, 17.03 + i * .092, L)
koy('acilir', 21.95, 23.1, ok([(690, 1120), (684, 860), (655, 735), (560, 660), (452, 600), (408, 500), (440, 400)], 26, 'mavi', 78, 6, kesik=True))

# 5 ─ Mayın tarama ─────────────────────────────────────────────────────────────────────────
pano('tarama'); Rt = cizim('balikci', 690, 640, 1020, **GEMI); SY = Rt['kutu'][3] - 6; gemi_ciz('trol', Rt, 17.9, 18.5, 18.85); koy('duman', 18.7, 18.95, baca_dumani(*ust(Rt, -3.6), 34, 3, Rt['k'])); su('su', 18.85, 19.25, 0, 1440, SY, t=4, disi=Rt['k'].buffer(3), dip=2040)
kd, ks = deniz_dibi(2040, tohum=3, kayalar=(('kaya2', 200, 30, 210), ('kaya1', 1290, 60, 330)), yosun=((80, 240), (590, 150), (1390, 260))); koy('_kum', 19.2, 19.35, kd); koy('dip', 19.3, 19.45, ks); XM = (400, 760, 1120); tm = [mayin(x, y, 108, 2084, 20 + i) for i, (x, y) in enumerate(zip(XM, (1410, 1470, 1410)))]
for i, (g, ip) in enumerate(tm): koy(f'tm{i}', 19.50 + i * .17, 19.78 + i * .17, ip, g)
koy('tel', 20.42, 21.15, ciz([(250, SY - 40), (120, SY + 190), (130, 1500), (260, 1790), (400, 1812), (560, 1800)], 15, 'mavi', 7, 1.0, True, ad='ok')); koy('kes', 21.15, 21.5, ciz([(352, 1764), (448, 1860)], 26, 'mavi', 8, .5, ad='ok') + ciz([(448, 1764), (352, 1860)], 26, 'mavi', 9, .5, ad='ok'))

# 6 ─ Açık yakalamak ───────────────────────────────────────────────────────────────────────
def gozle(x, y, en, renk, a, b): R, p = durbun(x, y, en, renk, 3); koy('durbun', a, a + (b - a) * .55, R['dis'], R['ic']); koy('durbun-boya', a + (b - a) * .55, b, R['boya'], R['golge'], p)
pano('gozcu'); gozle(720, 790, 900, 'kirmizi', 23.5, 24.4); koy('bakis', 24.45, 25.0, kesikli([(720, 1120), (720, 1390)], 17, 'kirmizi', 38, 30, 3, False)); Rk = cizim('bouvet_su', 720, 1640, 820, kal=9.5, orta=4.8, ince=3, bkal=16, tohum=8); koy('uzak', 24.3, 25.0, Rk['dis'], Rk['ic']); koy('uzak-boya', 25.0, 25.3, Rk['boya'], Rk['golge'], bayrakli(Rk, 20.5, 78, 'fr', 4.5)); su('su', 25.1, 25.45, 130, 1310, Rk['kutu'][3] - 4, 150, 5, Rk['k'].buffer(3))

# 7 ─ Dönüş ────────────────────────────────────────────────────────────────────────────────
GELIS = [(430, 2110), (560, 1880), (628, 1610), (672, 1330), (684, 1150)]; DONUS = [(684, 1150), (722, 1090), (800, 1130), (846, 1260), (842, 1420), (770, 1620), (680, 1810), (570, 1990)]
def rota(ad, a, b, N, renk='mavi', w=22): koy(ad, a, b, ok(N, w, renk, 70, 6))
pano('donus'); harita(HB, 'bogaz', 25.75, 26.3, 26.75, gul=GUL)
Y3 = GELIS + DONUS[1:]; koy('iz', 26.9, 29.2, kesikli(egri(*Y3, n=300)[:-34], 14, 'mavi', 40, 26, 5, False)); hareketli('z1', gemi_ust('bouvet', 205, tohum=3), Yol(Y3, 26.45, 29.3, 0, 1, .12), once=26.4, kes=CB)
e, y_ = etiket('Erenköy/Koyu', 850, 1720, 88, 'kirmizi', [(880, 1625), (930, 1722)], 4, 26, 1360); koy('erenkoy', 27.45, 27.6, e); koy('erenkoy-yazi', 27.55, 28.3, y_); koy('koy', 28.5, 29.0, kesikli(np.c_[838 + 108 * np.cos(np.linspace(-1.2, 5.2, 90)), 1390 + 250 * np.sin(np.linspace(-1.2, 5.2, 90))], 15, 'kirmizi', 44, 30, 5, False))

# 8 ─ Nusret ───────────────────────────────────────────────────────────────────────────────
pano('nusret'); koy('yedi', 29.3, 30.3, yaz('7 Mart', 130, 560, 185, 'gece', 38, tohum=5)); koy('ay', 30.3, 30.6, hilal(1200, 480, 112)); koy('yildiz', 30.6, 30.9, *[yildiz(x, y, r, x) for x, y, r in ((1345, 620, 26), (250, 760, 24), (600, 720, 17), (1020, 705, 20), (1345, 340, 18))])
Rn = cizim('nusret', 720, 1195, 1270, **GEMI); gemi_ciz('nusret', Rn, 30.95, 32.0, 32.6); koy('bayrak', 32.6, 32.8, bayrakli(Rn, 13.2, 150, 'osm')); koy('duman', 32.8, 33.0, baca_dumani(*ust(Rn, 2.6), 40, 5, Rn['k'])); su('su', 32.95, 33.4, 0, 1440, Rn['kutu'][3] - 6, 230, 6, Rn['k'].buffer(3))
koy('ad', 33.74, 34.1, yaz('NUSRET', 720, 1975, 215, 'kirmizi', 46, orta=True, tohum=6))

# 9 ─ 26 mayın ─────────────────────────────────────────────────────────────────────────────
CK = dikdortgen(60, 500, 1380, 2130); HK = Harita('bogaz', (26.305, 40.034), (800, 1330), 15500, 46, CK, 1); KK = HK((26.37, 40.105)) - HK((26.20, 40.0)); KK = KK / np.hypot(*KK)  # hat, Kumkale-Kepez doğrultusuna koşut
DIZ = np.array([np.array((712., 1920.)) + KK * i * 44 for i in range(26)]); nokta = lambda i: mini(*DIZ[i], 41, 80 + i)
pano('koy'); harita(HK, 'bogaz', 34.35, 34.85, 35.2, 12, 46, 16); koy('gunes', 35.0, 35.45, gunes(1120, 452, 92))
G1 = [(910, 380), (890, 700), (800, 1200), tuple(DIZ[0] + (-95, 20))]; hareketli('nus1', gemi_ust('nusret', 190, 'kirmizi', 5), Yol(G1, 34.9, 36.75), once=34.85, sonra=36.75, kes=CK)
G2 = [tuple(DIZ[0] + (-95, 20)), tuple(DIZ[0] + (-60, 78)), tuple(DIZ[0] + (4, 40)), *[tuple(DIZ[i] + KK * 60) for i in (3, 10, 18, 25)], tuple(DIZ[25] + KK * 260 + (-14, 0)), (830, 330)]; yol2 = Yol(G2, 36.75, 39.75, 0, 1, .06); hareketli('nus2', gemi_ust('nusret', 190, 'kirmizi', 5), yol2, once=36.75, kes=CK)
def gectigi(q, yol, a, b):  # geminin kıçı noktayı geçince mayın görünür
    T_ = np.linspace(a, b, 400); X = np.array([yol(t)[:3] for t in T_]); K = X[:, :2] - 88 * np.c_[np.cos(np.radians(X[:, 2])), np.sin(np.radians(X[:, 2]))]; return float(T_[np.argmin(np.hypot(*(K - q).T))])
MZ = [gectigi(q, yol2, 36.85, 39.7) for q in DIZ]
for i, t in enumerate(MZ): koy(f'm{i}', t, t + .05, nokta(i))
koy('26', 37.54, 37.95, yaz('26', 175, 1340, 265, 'kirmizi', 54, tohum=4)); koy('mayinyaz', 37.97, 38.4, yaz('mayın', 175, 1520, 120, 'kirmizi', 25, tohum=4))

# 10 ─ Fark ederse ─────────────────────────────────────────────────────────────────────────
pano('fark'); gozle(720, 740, 900, 'mavi', 39.85, 40.5); su('su', 40.45, 40.75, 0, 1440, 1270, t=7, dip=2040); kd, ks = deniz_dibi(2040, tohum=5, kayalar=(('kaya3', 540, 36, 190), ('kaya2', 1370, 50, 230)), yosun=((110, 230), (900, 170), (1290, 210))); koy('_kum', 40.7, 40.8, kd); koy('dip', 40.75, 40.9, ks); koy('bakis', 40.95, 41.4, kesikli([(720, 1062), (720, 1225)], 17, 'mavi', 38, 30, 3, False))
for i, x in enumerate((330, 720, 1110)): g, ip = mayin(x, 1590, 100, 2084, 30 + i); koy(f'fm{i}', 40.4 + i * .2, 40.75 + i * .2, ip, g)
koy('carpi', 45.85, 46.4, ciz([(300, 1040), (1140, 470)], 48, 'kirmizi', 6, 1, ad='halka'))

# 11 ─ On gün ──────────────────────────────────────────────────────────────────────────────
pano('gun'); Rg = cizim('takvim', 720, 1180, 1130, kal=15, orta=7, ince=4.4, bkal=27, tohum=5); koy('takvim', 41.0, 41.6, sira(Rg))
for m, t in (('10', None), ('5', 44.12), ('1', 43.32)):
    h, yer_ = yaprak(Rg, m, 'gün', 'siyah', 430, 7 + len(m))
    if t is None: koy('_yaprak', 41.7, 41.8, ekle([q for q in h['h'] if q.ad != 'yazi'], *yer_)); koy('on', 41.8, 42.0, ekle([q for q in h['h'] if q.ad == 'yazi'], *yer_))
    else: hareketli('yaprak' + m, h, dus(yer_, t), sonra=t + 1.3)

# 12 ─ 18 Mart ─────────────────────────────────────────────────────────────────────────────
pano('rapor2'); rapor(47.2, 48.5, 49.5, '18 Mart', (49.8, 50.3))

# 13 ─ Bombardıman ─────────────────────────────────────────────────────────────────────────
pano('bomba'); harita(HB, 'bogaz', 45, 45.5, 46, gul=GUL); koy('kale', 46.3, 46.4, kaleler()); koy('hat', 46.4, 46.6, *hatlar())
FY = [Yol([(330, 2280), (450, 2060), (575, 1850), (640, 1590), (680, 1300)], 50.75 + i * .22, 53.2 + i * .1, 0, u) for i, u in enumerate((.98, .70, .42))]
for i, y in enumerate(FY): hareketli(f'f{i}', gemi_ust('bouvet', 205, tohum=10 + i), y, once=50.6, kes=CB)
class Bir:
    """Yerinde büyüyüp duran efekt."""
    def __init__(s, x, y, t, s1=1.0, d=.16): s.q = x, y, t, s1, d
    def __call__(s, t): x, y, t0, s1, d = s.q; u = np.clip((t - t0) / d, .02, 1); b = 1 - (1 - u) ** 3; return x, y, 0.0, s1 * (b * (1 + .10 * np.sin(min(1, (t - t0) / (d * 2.4)) * np.pi)))
BOMBA = [(52.72, 905, 600), (53.02, 480, 850), (53.34, 965, 800), (53.66, 500, 1130)]
for i, (t, x, y) in enumerate(BOMBA): hareketli(f'b{i}', isabet(104, 20 + i), Bir(x, y, t), once=t)

# 14 ─ Bouvet dönüyor ──────────────────────────────────────────────────────────────────────
pano('tuzak'); harita(HK, 'bogaz', 50, 50.5, 51, 12, 46, 16); koy('dizi', 51, 52, *[nokta(i) for i in range(26)]); BV = Yol([(480, 560), (505, 800), (600, 1060), tuple(DIZ[13] + (-22, -72))], 54.2, PATLAMA + .25, 0, 1, .10); hareketli('bouvet', gemi_ust('bouvet', 330, tohum=15), BV, kes=CK)
koy('bouvetyazi', 55.95, 56.45, yaz('Bouvet', 130, 1640, 98, 'mavi', 21, tohum=4))

# 15 ─ Patlama ve batış ────────────────────────────────────────────────────────────────────
pano('patla'); Rp = cizim('bouvet', 720, 1160, 1290, **GEMI); SP = float(Rp['nokta'][0][1]); koy('gemi', 50, 51, sira(Rp), bayrakli(Rp, 20.5, 118, 'fr')); su('su', 51, 52, 0, 1440, SP, t=2, disi=Rp['k'].buffer(3), dip=DIP); koy('_kum', 52, 52.5, *deniz_dibi(DIP, tohum=2, kayalar=(('kaya1', 1130, 44, 420), ('kaya3', 120, 40, 210)), yosun=((230, 210), (1330, 260)))); patla('bulut', 500, SP + 8, 56, PATLAMA, 11, 5)
pano('batan'); Rs = cizim('bouvet_batan', 700, 1190, 1240, demir='alt', **GEMI); gemi_ciz('batan', Rs, 59.75, 60.8, 61.3); su('su', 60.95, 61.45, 0, 1440, 1190, t=8, disi=Rs['k'].buffer(3), dip=DIP); koy('_kum', 61.4, 61.6, *deniz_dibi(DIP, tohum=2, kayalar=(('kaya1', 1130, 44, 420), ('kaya3', 120, 40, 210)), yosun=((230, 210), (1330, 260)))); koy('kabarcik', 61.6, 61.95, *[kabarcik(x, y, r) for x, y, r in ((1010, 1420, 40), (1110, 1500, 26), (930, 1530, 21), (1070, 1600, 31), (1190, 1640, 18), (960, 1660, 14))]); koy('ok', 61.95, 62.4, ok([(560, 1400), (568, 1530), (560, 1690)], 32, 'kirmizi', 104, 4))

# 16 ─ Top mermisi sandılar ────────────────────────────────────────────────────────────────
pano('mermi'); Rm = cizim('mermi', 500, 1060, 720, kal=14, orta=8, ince=5, bkal=30); koy('mermi-dis', 63.1, 63.7, Rm['dis'], Rm['ic']); koy('mermi-boya', 63.7, 64.1, Rm['boya'], Rm['golge'], (lambda q: sil(q) + ak(q))(serit(Rm['yer'], (-.62, .98), (-.47, 4.3), .14))); koy('soru', 64.1, 64.65, yaz('?', 930, 1330, 520, 'mavi', 86, tohum=3))

# 17 ─ İki zırhlı daha ─────────────────────────────────────────────────────────────────────
pano('iki'); YI = (760, 1620); XI = (470, 560)
for i, y in enumerate(YI):
    R = cizim('ingiliz', 720, y, 1290, demir='alt', tohum=4 + i, **GEMI); t = 65.3 + i * .75; gemi_ciz(f'i{i}', R, t, t + .5, t + .75); koy(f'i{i}-ek', t + .7, t + .85, baca_dumani(*ust(R, -6), 19, 3 + i, R['k']), baca_dumani(*ust(R, 8), 19, 5 + i, R['k']), bayrakli(R, 18.5, 118, 'ing')); su(f'i{i}-su', t + .8, t + 1.0, 0, 1440, y - 6, 200, 5 + i, R['k'].buffer(3)); patla(f'p{i}', XI[i], y + 2, 24, (67.58, 68.06)[i], 7, 7 + i)

# 18 ─ Akşam ───────────────────────────────────────────────────────────────────────────────
pano('aksam'); harita(HB, 'bogaz', 60, 60.5, 61, gul=GUL); koy('kale', 61.3, 61.4, kaleler()); koy('hat', 61.4, 61.6, *hatlar())
for i, u in enumerate((.02, .24, .46)): hareketli(f'a{i}', gemi_ust('bouvet', 205, tohum=20 + i), Yol([(676, 1230), (640, 1500), (570, 1780), (450, 2050), (330, 2330), (230, 2640), (190, 2760)], 68.7 + (2 - i) * .1, 71.3, u, u + .60, .2), kes=CB)

# 19 ─ Cevap ───────────────────────────────────────────────────────────────────────────────
pano('cevap'); harita(HB, 'bogaz', 60, 60.5, 61, gul=GUL); rota('gelis', 72.0, 72.9, GELIS, w=28); e, y_ = etiket('geliş', 150, 1010, 108, 'mavi', [(455, 1090), (655, 1340)], 5); koy('geldigi', 72.35, 72.5, e); koy('geldigi-yazi', 72.48, 73.1, y_)
KD = [(745, 1165), (806, 1180), (846, 1290), (838, 1450), (770, 1640), (690, 1800)]; rota('donus', 73.55, 74.2, KD, w=28); e, y_ = etiket('dönüş', 1000, 1180, 100, 'kirmizi', [(872, 1290), (1002, 1262)], 6, 26, 1360); koy('donecegi', 73.75, 73.9, e); koy('donecegi-yazi', 73.88, 74.5, y_)
kd = egri(*KD, n=300); kl = np.r_[0, np.cumsum(np.hypot(*np.diff(kd, axis=0).T))]; mz = [(np.interp(q, kl, kd[:, 0]), np.interp(q, kl, kd[:, 1])) for q in np.arange(150, 590, 58)]; koy('tuzak', 74.35, 75.05, *[mini(x, y, 52, 300 + i) for i, (x, y) in enumerate(mz)])

# 20 ─ En büyük, en küçük (aynı ölçek) ─────────────────────────────────────────────────────
pano('son'); Rq = cizim('kralice', 720, 900, 1330, demir='alt', kal=12, orta=6, ince=3.6, bkal=20); gemi_ciz('kralice', Rq, 75.5, 76.4, 76.85); koy('duman', 76.8, 77.05, baca_dumani(*ust(Rq, -4), 21, 2, Rq['k']), baca_dumani(*ust(Rq, 13), 21, 4, Rq['k'])); su('su', 76.95, 77.25, 0, 1440, 894, 125, 7, Rq['k'].buffer(3)); koy('buyuk', 77.25, 77.9, yaz('en büyük', 720, 1210, 150, 'mavi', 33, orta=True, tohum=4))
ORAN = 1330 / 199.; Rk = cizim('nusret', 720, 1575, 41.5 * ORAN, demir='alt', kal=5.4, orta=2.9, ince=2.1, bkal=8, enaz=5); koy('kucuk-gemi', 78.6, 79.0, sira(Rk)); su('kucuk-su', 79.0, 79.12, 520, 920, 1573, 70, 8, Rk['k'].buffer(2)); koy('halka', 79.12, 79.4, halka(720, 1520, 300, 175, 26, 'kirmizi', 6)); koy('kucuk', 79.2, 79.85, yaz('en küçük', 720, 1945, 185, 'kirmizi', 39, orta=True, tohum=5))

# ── Çekimler: (tahta, başlangıç, bitiş, kamera durakları (saniye, x, y, genişlik)) ─────────
G = .36  # geçiş süresi
def cek(p, a, b, *k): SEKME.append(dict(p=p, a=a, b=b, k=k or ((a, 720, 1180, 1440), (b, 720, 1170, 1392))))
cek('gemi', 0, 2.42, (0, 720, 1090, 1380), (2.4, 720, 1080, 1430)); cek('rapor1', 2.42, 5.0); cek('gemi', 5.0, 7.45, (5.0, 720, 1300, 1440), (5.5, 720, 1340, 1440), (7.4, 720, 1350, 1420)); cek('yil', 7.45, 9.2, (7.45, 720, 1200, 1440), (9.2, 720, 1190, 1330)); cek('marmara', 9.2, 15.86, (9.2, 720, 1300, 1440), (15.6, 720, 1270, 1440))
cek('hat', 15.86, 17.98, (15.8, 720, 1280, 1440), (16.6, 720, 1270, 1440), (17.9, 710, 1050, 1080)); cek('tarama', 17.98, 21.68, (18, 720, 1230, 1440), (21.6, 720, 1270, 1400)); cek('hat', 21.68, 23.5, (21.7, 710, 1130, 1330), (23.5, 700, 1100, 1240)); cek('gozcu', 23.5, 25.82, (23.5, 720, 1200, 1440), (25.8, 720, 1200, 1380)); cek('donus', 25.82, 29.3, (25.8, 720, 1330, 1440), (29.3, 720, 1370, 1440))
cek('nusret', 29.3, 35.0, (29.3, 720, 1230, 1440), (35.0, 720, 1240, 1410)); cek('koy', 35.0, 39.85, (35.0, 720, 1290, 1440), (39.8, 720, 1300, 1410)); cek('fark', 39.85, 42.25, (39.85, 720, 1270, 1440), (42.2, 720, 1270, 1390)); cek('gun', 42.25, 45.6, (42.25, 720, 1270, 1440), (45.6, 720, 1260, 1380)); cek('fark', 45.6, 47.2, (45.6, 720, 1270, 1440), (47.2, 720, 1220, 1370))
cek('rapor2', 47.2, 50.8); cek('bomba', 50.8, 54.1, (50.8, 720, 1290, 1440), (54.1, 720, 1230, 1380)); cek('tuzak', 54.1, PATLAMA, (54.1, 720, 1290, 1440), (56.6, 720, 1270, 1400), (PATLAMA, 668, 1320, 1190)); cek('patla', PATLAMA, 59.95, (PATLAMA, 720, 1000, 1440), (59.95, 720, 1000, 1400)); cek('batan', 59.95, 62.98, (59.95, 720, 1210, 1440), (62.9, 720, 1220, 1390)); cek('mermi', 62.98, 65.15, (63, 720, 1180, 1440), (65.1, 720, 1170, 1390))
cek('iki', 65.15, 68.65, (65.15, 720, 1200, 1440), (68.6, 720, 1200, 1430)); cek('aksam', 68.65, 70.8, (68.6, 720, 1290, 1440), (70.8, 720, 1330, 1440)); cek('cevap', 70.8, 75.4, (70.8, 720, 1240, 1440), (75.4, 720, 1240, 1440)); cek('son', 75.4, SURE, (75.4, 720, 1250, 1440), (78.4, 720, 1250, 1430), (SURE, 720, 1290, 1370))
