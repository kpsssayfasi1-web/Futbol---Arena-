"""Nusret Short'u, ikinci kurgu: her sahne kendi temiz tahtasında. Zamanlar sesin saniyesidir.
Renk dili: siyah = çizim, mavi = düşman, kırmızı = mayın ve Türk tarafı, yeşil = "temiz" raporu. Yazı hiçbir çizginin üstüne binmez (denetim.py ölçer)."""
from kalem3b import *
from gemiler import deniz, goz, bayrak
from harita import Harita, dikdortgen
from kalemler import _cizgiler
EN, BOY = 1440, 2560; SURE = 82.6; PATLAMA = 58.93
P, SEKME = {}, []        # P[ad] = dict(b=[(ad, a, b, hamleler)], s=[hareketliler]); SEKME = çekimler


def pano(ad): P[ad] = dict(b=[], s=[]); global _p; _p = P[ad]
def koy(ad, a, b, *L): assert b > a, ad; _p['b'].append((ad, a, b, [h for q in L for h in q]))
def boz(L): return [h for q in L for h in q]
def gorsel(ad, x, y, en, a, b, c=None, **k):
    """3 aşama: kontür, ayrıntı, boya."""
    R = cizim(ad, x, y, en, **k); c = c or b; d = b - a; koy(ad + '-dis', a, a + d * .5, R['dis']); koy(ad + '-ic', a + d * .5, b, R['ic']); koy(ad + '-boya', b, c + .01 if c > b else b + .4, R['boya'], R['golge']); return R
def hareketli(ad, hamleler, yol, a0=0.0, sonra=1e9, once=-1e9, kes=None): _p['s'].append(dict(ad=ad, h=hamleler, yol=yol, a0=a0, once=once, sonra=sonra, kes=kes))
def cekim(pano, a, b, *kam, gecis='sol'): SEKME.append(dict(p=pano, a=a, b=b, kam=kam, gecis=gecis))
yumusak = lambda u: u * u * u * (u * (6 * u - 15) + 10)


class Yol:
    """Eğri boyunca yumuşak kalkıp duran hareket: t -> (x, y, açı, ölçek)."""
    def __init__(s, N, a, b, bas=0.0, bit=1.0, kal=.25): s.Q = egri(*N, n=400); s.L = np.r_[0, np.cumsum(np.hypot(*np.diff(s.Q, axis=0).T))]; s.a, s.b, s.u0, s.u1, s.k = a, b, bas, bit, kal
    def oran(s, t): u = float(np.clip((t - s.a) / (s.b - s.a), 0, 1)); k = s.k; v = u * u / (2 * k) if u < k else u - k / 2 if u < 1 - k else 1 - k - (1 - u) ** 2 / (2 * k); return s.u0 + (s.u1 - s.u0) * v / (1 - k)
    def __call__(s, t):
        d = s.oran(t) * s.L[-1]; q = [np.interp(np.clip(d + e, 0, s.L[-1]), s.L, s.Q[:, i]) for e in (-26, 26, 0) for i in (0, 1)]; return q[4], q[5], np.degrees(np.arctan2(q[3] - q[1], q[2] - q[0])), 1.0


def etiket(m, x, y, boy, renk='siyah', uc=None, tohum=3, ay=30):
    """Harita levhası: altı temiz, çerçeveli; uc verilirse ince bir çizgiyle yeri gösterir. (x, y) sol üst köşe; '/' alt satıra geçirir."""
    S = m.split('/'); w = max(harf.en(q, boy) for q in S) * 1.03; x = min(x, 1384 - w - 2 * ay); h = boy * (1.30 + 1.32 * (len(S) - 1)) + 2.4 * ay; kx = [(x, y), (x + w + 2 * ay, y), (x + w + 2 * ay, y + h), (x, y + h)]; L = []
    if uc is not None: L += ciz(uc, 9, renk, tohum, .5)
    return L + sil(kx) + ciz(kx + kx[:1], 9, renk, tohum + 1, .6), [h_ for i, q in enumerate(S) for h_ in yaz(q, x + ay, y + ay * 1.2 + boy * (1.17 + 1.32 * i), boy, renk, boy * .18, tohum=tohum + i)]


def harita(H, a, b, c, w=12, renk='toprak', kal=40):
    """Çerçeve, kıyı, dolu kara boyası, kıyıda iki ince su çizgisi."""
    X = np.array(H.c.exterior.coords); koy('cerceve', a, a + (b - a) * .35, ciz(X, 11, 'siyah', 5, 1.0)); koy('kiyi', a + (b - a) * .2, b, H.kiyi(w)); koy('kara', b - (b - a) * .25, c, boya(H.kara, renk, kal, -35, sik=.90, dalga=.8)); koy('su', c, c + .15, H.su((22, 46), 6))


def gemi_ust(ad, boy, renk=None, tohum=1):
    """Haritada süzülen küçük gemi; pruva +x yönünde, merkez (0, 0)."""
    u = np.linspace(-1, 1, 41); g = np.clip(1 - np.where(u > 0, np.abs(u) ** 2.2, np.abs(u) ** 3.4), 0, 1) ** .75 * boy * .105; H = np.vstack([np.c_[u * boy / 2, -g], np.c_[u * boy / 2, g][::-1]]); renk = renk or 'mavi'
    K = boya(Polygon(H), renk, boy * .055, 0, tohum=tohum, sik=.72, ic=.2, dalga=.2) + ciz(np.vstack([H, H[:1]]), max(5, boy * .040), 'siyah', tohum, .2)
    for x in ((-.24, -.02, .17) if boy > 90 else (-.12, .12)): K += sil(daire(x * boy, 0, boy * .036, 16)) + ciz(daire(x * boy, 0, boy * .032, 16), max(3.5, boy * .02), 'siyah', tohum + 5, .1)
    return dict(h=K, k=Polygon(H).buffer(boy * .02))


def patlama_bulut(R, tohum=1):
    """Mayın patlaması: su kesiminde dağınık alev, üstüne yayılan koyu duman, iki yana sıçrayan su. (0, 0) su kesimi."""
    r = np.random.default_rng(tohum); C = []
    for a, u, q in ((-90, 1.30, .46), (-62, 1.28, .40), (-118, 1.24, .42), (-38, 1.02, .34), (-142, 1.00, .35), (-90, .78, .46), (-60, .74, .40), (-120, .72, .40), (-24, .70, .24), (-157, .68, .25), (-78, 1.66, .32), (-104, 1.60, .30), (-90, .30, .42)):
        c = np.radians(a + r.normal(0, 4)); u *= r.uniform(.95, 1.06); C.append((np.cos(c) * u * R, np.sin(c) * u * R * 1.04 - R * .10, q * R * r.uniform(.92, 1.08)))
    dis = make_valid(unary_union([Polygon(daire(x, y, q, 44)) for x, y, q in C])); dis = Polygon(max(getattr(dis, 'geoms', [dis]), key=lambda g: g.area).exterior).union(box(-R * .92, -R * .42, R * .92, R * .04)).intersection(box(-9 * R, -9 * R, 9 * R, R * .04))
    def alev(n, a, b, asag):  # sivri uçlu alev
        t = np.linspace(-np.pi * (1 + asag), np.pi * asag, 2 * n + 1); q = np.where(np.arange(2 * n + 1) % 2, a, b) * R * r.uniform(.84, 1.14, 2 * n + 1); return Polygon(np.r_[np.c_[q * np.cos(t), q * np.sin(t) * 1.08 - R * .06], [(0, R * .10)]])
    A1, A2 = alev(9, 1.02, .62, .06), alev(7, .58, .34, .06); K = boya(dis.difference(A1), 'gri', R * .085, 16, tohum=tohum, sik=.80)
    for j, (x, y, q) in enumerate(C):  # topakların gölgesi: alt sağ kenarda koyu tarama ve kıvrım
        ay_ = Polygon(daire(x, y, q * .93, 40)).difference(Polygon(daire(x - q * .30, y - q * .34, q * 1.02, 40))).intersection(dis).difference(A1)
        for z_ in C[j + 1:]: ay_ = ay_.difference(Polygon(daire(z_[0], z_[1], z_[2] * .55, 24)))
        if ay_.area > R * R * .01: K += boya(ay_, 'koyugri', R * .06, 40, tohum=tohum + j, sik=.86)
        u = np.linspace(r.uniform(3.3, 3.9), r.uniform(5.0, 5.7), 16); k = LineString(np.c_[x + q * .97 * np.cos(u), y + q * .97 * np.sin(u)]).intersection(dis.buffer(-R * .07)).difference(A1.buffer(R * .03))
        for g in _cizgiler(k):
            if g.length > R * .16: K += ciz(np.array(g.coords), R * .024, 'siyah', 40 + j, .4)
    K += boya(A1.difference(A2), 'turuncu', R * .07, -20, tohum=tohum + 1, sik=.78) + boya(A2, 'altin', R * .06, 10, tohum=tohum + 2, sik=.76)
    K += boz(ciz(p, R * .046, 'siyah', 70 + i, .6) for i, p in enumerate(koseler(np.array(dis.exterior.coords), 28)) if len(p) > 1 and not (p[:, 1] > -R * .02).all())
    K += boz(ciz(p, R * .036, 'kirmizi', 120 + i, .4) for i, p in enumerate(koseler(np.array(A1.exterior.coords)[:-2], 20)) if len(p) > 1)
    for i, (a, b) in enumerate(((-66, 1.25), (-52, 1.0), (-76, .80), (66, 1.25), (52, 1.0), (76, .80))):  # sıçrayan su
        c = np.radians(a); x0 = np.sin(c) * R * .95; K += ciz([(x0, R * .02), (x0 + np.sin(c) * R * .30 * b, -np.cos(c) * R * .95 * b), (x0 + np.sin(c) * R * .52 * b, -np.cos(c) * R * .80 * b)], R * .036, 'mavi', 90 + i, .6, True)
    for i in range(10): a = (-1) ** i * r.uniform(.78, 1.35); u = R * r.uniform(1.75, 2.15); K += ciz([(np.sin(a) * u, -np.cos(a) * u), (np.sin(a) * (u + R * .11), -np.cos(a) * (u + R * .11))], R * .045, 'siyah', 140 + i, .2)
    return dict(h=K, k=unary_union([dis, A1]))


def mayin_ciz(x, y, r, dip, tohum=1):
    """Demirli mayın: gövde 3B cetvelden, altında halat ve ağırlık."""
    R = cizim('mayin', x, y, r * 2.9, kal=max(7, r * .075), orta=max(4, r * .045), ince=max(3, r * .03), bkal=max(8, r * .15), golgeli=False, tohum=tohum); y1 = R['kutu'][3]; w = r * .8
    ip = ciz([(x, y1), (x + r * .10, (y1 + dip) / 2), (x, dip - r * .5)], max(5, r * .055), 'siyah', tohum, .8, True); Q = [(x - w * .62, dip), (x - w * .42, dip - r * .5), (x + w * .42, dip - r * .5), (x + w * .62, dip)]
    return R['dis'] + R['ic'] + R['boya'], ip + boya(Polygon(Q), 'koyugri', max(6, r * .14), 0, tohum=tohum) + ciz(Q + Q[:1], max(6, r * .07), 'siyah', tohum + 2, .4)


def zemin_cizgi(y, x0=110, x1=1330, t=1): return ciz([(x0, y + 6), (x0 + 300, y - 3), (x0 + 640, y + 7), (x1, y - 2)], 11, 'kahve', t, 1.5, True)


def dalgalar(x0, x1, y, t=1, n=3, bos=()):
    """Su yüzü: tek kararlı çizgi, altında seyrelen kısa mavi çizgiler."""
    r = np.random.default_rng(t); u = np.linspace(x0, x1, 80); L = []; g = LineString(np.c_[u, y + 5 * np.sin(u / 61 + t) + 3 * np.sin(u / 23)])
    for q in ([g] if not bos else getattr(g.difference(unary_union([box(a, y - 99, b, y + 99) for a, b in bos])), 'geoms', [g])): L += ciz(np.array(q.coords), 15, 'mavi', t, .5)
    for i in range(n):
        yy = y + 46 + i * 44; m = 3 - (i > 1)
        for j in range(m): L_ = (x1 - x0) * r.uniform(.12, .22); x = x0 + (x1 - x0) * (j + r.uniform(.15, .55)) / m; v = np.linspace(x, min(x + L_, x1), 24); L += ciz(np.c_[v, yy + 4 * np.sin(v / 37 + i)], 9, 'acikmavi', t + 7 * i + j, .5)
    return L


GEMI = dict(kal=13, orta=6.5, ince=4, bkal=25)
# 1 ─ Zırhlı ───────────────────────────────────────────────────────────────────────────────
pano('gemi'); SU = 1010; Rb = cizim('bouvet', 720, 905, 1300, **GEMI); SU = float(Rb['nokta'][0][1]); koy('govde', -2.2, .15, Rb['dis']); koy('ayrinti', -.6, .85, Rb['ic']); koy('boya', .55, 1.75, Rb['boya'], Rb['golge']); koy('su', 1.45, 1.85, dalgalar(14, 60, SU, 2, 0) + dalgalar(1384, 1428, SU, 3, 0))
koy('ok', 1.86, 2.3, ok([(1130, 1190), (1138, 1290), (1130, 1420)], 26, 'kirmizi', 84, 5))
m1, m1b = mayin_ciz(430, 1560, 135, 2090, 4); koy('dip', 5.0, 5.3, zemin_cizgi(2096)); koy('ip', 5.3, 5.6, m1b); koy('mayin', 5.45, 6.35, m1); koy('soru', 6.42, 6.95, yaz('?', 890, 1950, 400, 'kirmizi', 68, tohum=3))

# 2 ─ Rapor ────────────────────────────────────────────────────────────────────────────────
def rapor(t0, t1, t2, tarih=None):
    K = [(150, 560), (1130, 545), (1296, 712), (1306, 1720), (140, 1734)]; koy('kagit', t0, t0 + .28, ciz(K + K[:1], 14, 'siyah', 6, 1.0), ciz([(1130, 545), (1138, 706), (1296, 712)], 10, 'siyah', 7, .8))
    koy('baslik', t0 + .28, t0 + .62, yaz('RAPOR', 250, 820, 130, 'siyah', 25, tohum=4)); koy('satir', t0 + .5, t1, *[ciz([(250, y), (x, y - 5)], 12, 'gri', y, 1.6) for y, x in ((960, 1180), (1050, 1120))] if not tarih else [yaz(tarih, 250, 1040, 120, 'mavi', 24, tohum=5)])
    koy('temiz', t1, t2, yaz('TEMİZ', 240, 1500, sigdir('TEMİZ', 270, 960), 'yesil', 52, tohum=6)); koy('tik', t2, t2 + .3, ciz([(905 + 60, 1590), (905 + 130, 1665), (905 + 290, 1545)], 34, 'yesil', 8, .6))
pano('rapor1'); rapor(2.45, 3.42, 4.1)

# 3 ─ 1915 ve Marmara ──────────────────────────────────────────────────────────────────────
pano('yil'); koy('yil', 7.62, 8.6, yaz('1915', 720, 1230, 390, 'mavi', 80, orta=True, tohum=4)); koy('alt', 8.65, 9.1, ciz([(270, 1360), (720, 1342), (1180, 1356)], 26, 'mavi', 5, 1.5, True))
pano('marmara'); CER = dikdortgen(50, 760, 1390, 1690); M1 = Harita('marmara', (27.32, 40.52), (720, 1225), 440, 0, CER, 1.4); harita(M1, 9.2, 9.9, 10.5, 9, kal=26)
CX, CY = M1((26.33, 40.08)); IX, IY = M1((28.985, 41.02))
filo = [((-40, 1690), (120, 1580), (CX - 175, CY + 60)), ((-40, 1440), (100, 1425), (CX - 250, CY - 40)), ((180, 1790), (240, 1690), (CX - 95, CY + 150))]
for i, N in enumerate(filo): hareketli(f'filo{i}', gemi_ust('x', 122, tohum=i), Yol(N, 9.6 + i * .3, 11.6 + i * .25), once=9.6 + i * .3, kes=CER)
e, y_ = etiket('Çanakkale', 560, 1790, 125, 'siyah', [(CX + 14, CY + 44), (690, 1792)], 6); koy('canakkale', 11.34, 11.55, e); koy('canakkale-yazi', 11.5, 12.1, y_); koy('canhalka', 11.2, 11.4, halka(CX, CY, 46, 46, 13, 'kirmizi', 4))
koy('hedef', 13.35, 14.35, ok([(CX + 58, CY - 50), (CX + 190, CY - 190), (900, 1075), (IX - 70, IY + 48)], 19, 'mavi', 58, 8, kesik=True)); koy('isthalka', 14.35, 14.5, halka(IX, IY, 40, 40, 13, 'kirmizi', 9))
e, y_ = etiket('İstanbul', 800, 500, 125, 'kirmizi', [(IX, IY - 42), (IX - 30, 690)], 7); koy('istanbul', 14.5, 14.65, e); koy('istanbul-yazi', 14.62, 15.15, y_)

# 4 ─ Boğaz: mayın hatları ─────────────────────────────────────────────────────────────────
CB = dikdortgen(50, 330, 1390, 2130); HB = Harita('bogaz', (26.310, 40.078), (720, 1235), 6000, 46, CB)
def hatlar():
    L = []; o = HB((26.383, 40.120)); y0 = o[1]
    for i, y in enumerate(np.linspace(740, 935, 10)):
        q = LineString([(540, y + 10), (900, y - 8)]).intersection(HB.deniz.buffer(-10)); q = max(getattr(q, 'geoms', [q]), key=lambda s: s.length); X = np.array(q.coords); L.append(ciz(X if i % 2 else X[::-1], 10, 'kirmizi', 60 + i, .8))
    return L
def kuzey(): n = np.array((206., 500.)); u = -np.array([np.sin(np.radians(46)), np.cos(np.radians(46))]); return sil(daire(163, 443, 88)) + ciz(daire(163, 443, 88), 6, 'siyah', 3, .5) + ok([n, n + u * 76], 8, 'siyah', 26, 4) + yaz('K', 113, 430, 42, 'siyah', 9)
pano('hat'); harita(HB, 15.35, 16.2, 16.75)
for i, L in enumerate(hatlar()): koy(f'hat{i}', 16.95 + i * .092, 17.03 + i * .092, L)
koy('acilir', 21.95, 23.1, ok([(690, 1120), (684, 860), (655, 735), (560, 660), (452, 600), (408, 500), (440, 400)], 26, 'mavi', 78, 6, kesik=True))

# 5 ─ Mayın tarama ─────────────────────────────────────────────────────────────────────────
pano('tarama'); Rt = cizim('balikci', 690, 640, 1020, **GEMI); SY = Rt['kutu'][3]; koy('trol-dis', 17.9, 18.55, Rt['dis'], Rt['ic']); koy('trol-boya', 18.55, 19.05, Rt['boya'], Rt['golge']); koy('su', 18.95, 19.25, dalgalar(40, 1400, SY, 4, 1))
koy('dip', 19.25, 19.4, zemin_cizgi(2060)); XM = (400, 760, 1120); tm = [mayin_ciz(x, y, 105, 2052, 20 + i) for i, (x, y) in enumerate(zip(XM, (1410, 1470, 1410)))]
for i, (g, ip) in enumerate(tm): koy(f'tm{i}', 19.50 + i * .17, 19.78 + i * .17, ip, g)
koy('tel', 20.42, 21.15, ciz([(250, SY - 40), (120, SY + 190), (130, 1500), (260, 1830), (400, 1850), (560, 1838)], 15, 'mavi', 7, 1.0, True, ad='ok')); koy('kes', 21.15, 21.5, ciz([(352, 1800), (448, 1896)], 26, 'mavi', 8, .5, ad='ok') + ciz([(448, 1800), (352, 1896)], 26, 'mavi', 9, .5, ad='ok'))

# 6 ─ Açık yakalamak ───────────────────────────────────────────────────────────────────────
pano('gozcu'); gk, gb = goz(720, 800, 760, 'kirmizi', 30, 3); koy('goz', 23.5, 24.4, gk, gb); koy('bakis', 24.45, 25.0, kesikli([(720, 1050), (720, 1390)], 17, 'kirmizi', 38, 30, 3, False)); Rk = cizim('bouvet_su', 720, 1640, 760, kal=10, orta=5, ince=3.2, bkal=16, tohum=8); koy('uzak', 24.3, 25.0, Rk['dis'], Rk['ic']); koy('uzak-boya', 25.0, 25.3, Rk['boya'], Rk['golge']); koy('su', 25.2, 25.45, dalgalar(230, 1210, Rk['kutu'][3], 5, 1))

# 7 ─ Dönüş ────────────────────────────────────────────────────────────────────────────────
GELIS = [(430, 2110), (560, 1880), (628, 1610), (672, 1330), (684, 1150)]; DONUS = [(684, 1150), (722, 1090), (800, 1130), (846, 1260), (842, 1420), (770, 1620), (680, 1810), (570, 1990)]
def rota(ad, a, b, N, renk='mavi', w=22): koy(ad, a, b, ok(N, w, renk, 70, 6))
pano('donus'); harita(HB, 25.75, 26.3, 26.75); koy('kuzey', 26.7, 26.8, kuzey())
Y3 = GELIS + DONUS[1:]; koy('iz', 26.8, 29.2, kesikli(egri(*Y3, n=300)[:-34], 14, 'mavi', 40, 26, 5, False)); hareketli('z1', gemi_ust('x', 165, tohum=3), Yol(Y3, 26.45, 29.3, 0, 1, .12), once=26.4, kes=CB)
e, y_ = etiket('Erenköy/Koyu', 850, 1720, 88, 'kirmizi', [(880, 1625), (930, 1722)], 4, 26); koy('erenkoy', 27.45, 27.6, e); koy('erenkoy-yazi', 27.55, 28.3, y_); koy('koy', 28.5, 29.0, kesikli(np.c_[838 + 108 * np.cos(np.linspace(-1.2, 5.2, 90)), 1390 + 250 * np.sin(np.linspace(-1.2, 5.2, 90))], 15, 'kirmizi', 44, 30, 5, False))

# 8 ─ Nusret ───────────────────────────────────────────────────────────────────────────────
pano('nusret'); ay = Polygon(daire(1190, 470, 96)).difference(Polygon(daire(1240, 444, 88))); koy('yedi', 29.3, 30.3, yaz('7 Mart', 130, 560, 185, 'gece', 38, tohum=5)); koy('ay', 30.3, 30.6, boya(ay, 'altin', 15, 60, sik=.72, ic=.2), boz(ciz(p, 9, 'gece', 4, .3) for p in koseler(np.array(ay.exterior.coords)) if len(p) > 1))
koy('yildiz', 30.6, 30.9, *[ciz([(x - 13, y), (x + 13, y)], 7, 'gece', x, .2) + ciz([(x, y - 13), (x, y + 13)], 7, 'gece', x + 1, .2) for x, y in ((1330, 640), (240, 760), (590, 810), (960, 700), (1290, 320))])
Rn = cizim('nusret', 720, 1195, 1270, **GEMI); koy('nusret-dis', 30.95, 32.0, Rn['dis'], Rn['ic']); koy('nusret-boya', 32.0, 32.75, Rn['boya'], Rn['golge']); koy('su', 32.75, 33.1, dalgalar(30, 1410, Rn['kutu'][3], 6, 3)); bx, by = Rn['kutu'][0] + 14, Rn['kutu'][1] + 330
koy('ad', 33.74, 34.1, yaz('NUSRET', 720, 1930, 215, 'kirmizi', 46, orta=True, tohum=6))

# 9 ─ 26 mayın ─────────────────────────────────────────────────────────────────────────────
CK = dikdortgen(50, 500, 1390, 2130); HK = Harita('bogaz', (26.305, 40.034), (800, 1330), 15500, 46, CK, 1); KK = HK((26.37, 40.105)) - HK((26.20, 40.0)); KK = KK / np.hypot(*KK)  # hat, Kumkale-Kepez doğrultusuna koşut
DIZ = np.array([np.array((712., 1920.)) + KK * i * 44 for i in range(26)]); nokta = lambda i: ciz(daire(*DIZ[i], 9, 14), 20, 'kirmizi', 80 + i, .15)
pano('koy'); harita(HK, 34.35, 34.85, 35.2, 15, kal=46); GX, GY = 1110, 440; u_ = np.linspace(np.pi, 2 * np.pi, 40); gun = Polygon(np.c_[GX + 88 * np.cos(u_), GY + 88 * np.sin(u_)])
koy('gunes', 35.0, 35.45, boya(gun, 'altin', 16, 0, sik=.74, ic=.2), ciz(np.c_[GX + 88 * np.cos(u_), GY + 88 * np.sin(u_)], 12, 'turuncu', 4, .5), ciz([(GX - 170, GY + 4), (GX + 170, GY)], 12, 'turuncu', 5, .8), *[ciz([(GX + 118 * np.cos(a), GY + 118 * np.sin(a)), (GX + 165 * np.cos(a), GY + 165 * np.sin(a))], 12, 'turuncu', 9, .3) for a in np.linspace(np.pi * 1.1, np.pi * 1.9, 6)])
ka = np.array([KK[0], KK[1]]); G1 = [(910, 380), (890, 700), (800, 1200), tuple(DIZ[0] + (-95, 20))]; hareketli('nus1', gemi_ust('x', 150, 'kirmizi', 5), Yol(G1, 34.9, 36.75), once=34.85, sonra=36.75, kes=CK)
G2 = [tuple(DIZ[0] + (-95, 20)), tuple(DIZ[0] + (-60, 78)), tuple(DIZ[0] + (4, 40)), *[tuple(DIZ[i] + KK * 60) for i in (3, 10, 18, 25)], tuple(DIZ[25] + KK * 260 + (-14, 0)), (830, 330)]; yol2 = Yol(G2, 36.75, 39.75, 0, 1, .06); hareketli('nus2', gemi_ust('x', 150, 'kirmizi', 5), yol2, once=36.75, kes=CK)
def gectigi(q, yol, a, b):  # geminin kıçı noktayı geçince mayın görünür
    T_ = np.linspace(a, b, 400); X = np.array([yol(t)[:3] for t in T_]); K = X[:, :2] - 70 * np.c_[np.cos(np.radians(X[:, 2])), np.sin(np.radians(X[:, 2]))]; return float(T_[np.argmin(np.hypot(*(K - q).T))])
MZ = [gectigi(q, yol2, 36.85, 39.7) for q in DIZ]
for i, t in enumerate(MZ): koy(f'm{i}', t, t + .05, nokta(i))
koy('26', 37.54, 37.95, yaz('26', 165, 1340, 265, 'kirmizi', 54, tohum=4)); koy('mayinyaz', 37.97, 38.4, yaz('mayın', 165, 1520, 120, 'kirmizi', 25, tohum=4))

# 10 ─ Fark ederse ─────────────────────────────────────────────────────────────────────────
pano('fark'); gk, gb = goz(720, 800, 760, 'mavi', 30, 3); koy('goz', 39.85, 40.6, gk, gb); koy('su', 40.5, 40.8, dalgalar(60, 1380, 1290, 7, 1)); koy('bakis', 40.8, 41.4, kesikli([(720, 1045), (720, 1240)], 17, 'mavi', 38, 30, 3, False)); koy('dip', 40.6, 40.75, zemin_cizgi(2060))
for i, x in enumerate((330, 720, 1110)): g, ip = mayin_ciz(x, 1640, 95, 2052, 30 + i); koy(f'fm{i}', 40.4 + i * .2, 40.75 + i * .2, ip, g)
koy('carpi', 45.85, 46.4, ciz([(330, 1030), (1110, 560)], 48, 'kirmizi', 6, 1, ad='halka'))

# 11 ─ On gün ──────────────────────────────────────────────────────────────────────────────
pano('gun'); cen = lambda i, x: ciz([(x, 860), (x + (6, -4, 8, 3)[i % 4], 1180)], 36, 'siyah', 30 + i, 2)
koy('c1', 42.5, 42.8, cen(0, 230)); koy('c5', 43.44, 43.95, cen(1, 340), cen(2, 450), cen(3, 560), ciz([(165, 1130), (630, 905)], 36, 'siyah', 4, 2)); koy('c10', 44.2, 44.6, cen(4, 850), cen(5, 960), cen(6, 1070), cen(7, 1180), ciz([(785, 1130), (1250, 905)], 36, 'siyah', 5, 2)); koy('yazi', 44.62, 44.92, yaz('10 gün', 720, 1590, 225, 'siyah', 46, orta=True, tohum=3))

# 12 ─ 18 Mart ─────────────────────────────────────────────────────────────────────────────
pano('rapor2'); rapor(47.2, 48.5, 49.5, '18 Mart'); _p['b'] = [b for b in _p['b'] if b[0] not in ('temiz', 'tik')]; koy('temiz', 49.8, 50.3, yaz('TEMİZ', 240, 1500, sigdir('TEMİZ', 270, 960), 'yesil', 52, tohum=6)); koy('tik', 50.3, 50.55, ciz([(965, 1590), (1035, 1665), (1195, 1545)], 34, 'yesil', 8, .6))

# 13 ─ Bombardıman ─────────────────────────────────────────────────────────────────────────
pano('bomba'); harita(HB, 45, 45.5, 46); koy('hat', 46, 46.5, *hatlar()); koy('kuzey', 46.5, 46.6, kuzey())
FY = [Yol([(330, 2280), (450, 2060), (575, 1850), (640, 1590), (680, 1300)], 50.75 + i * .22, 53.2 + i * .1, 0, u) for i, u in enumerate((.98, .72, .46))]
for i, y in enumerate(FY): hareketli(f'f{i}', gemi_ust('x', 165, tohum=10 + i), y, once=50.6, kes=CB)
def parla(R, t): r = np.random.default_rng(t); a = np.linspace(0, 2 * np.pi, 19)[:-1]; q = np.where(np.arange(18) % 2, .52, 1.0) * r.uniform(.86, 1.1, 18) * R; X = np.c_[q * np.cos(a), q * np.sin(a)]; return dict(h=boya(Polygon(X), 'turuncu', R * .16, 10, tohum=t, sik=.72, ic=.15) + boya(Polygon(X * .5), 'altin', R * .14, 0, tohum=t + 1, sik=.7, ic=.1) + ciz(np.vstack([X, X[:1]]), max(5, R * .09), 'kirmizi', t, .3), k=Polygon(X))
class Bir:
    """Yerinde büyüyüp duran efekt."""
    def __init__(s, x, y, t, s1=1.0, d=.16): s.q = x, y, t, s1, d
    def __call__(s, t): x, y, t0, s1, d = s.q; u = np.clip((t - t0) / d, .02, 1); b = 1 - (1 - u) ** 3; return x, y, 0.0, s1 * (b * (1 + .10 * np.sin(min(1, (t - t0) / (d * 2.4)) * np.pi)))
class Bulut(Bir):
    """Patlama: çok hızlı büyür, sonra duman yavaşça kabarmayı sürdürür."""
    def __call__(s, t): x, y, t0, s1, d = s.q; e = max(t - t0, 0); u = np.clip(e / d, .02, 1); return x, y, 0.0, s1 * ((1 - (1 - u) ** 3) * .90 + .16 * (1 - np.exp(-e / .8)))
BOMBA = [(52.72, 905, 600), (53.02, 480, 850), (53.34, 965, 800), (53.66, 500, 1130)]
for i, (t, x, y) in enumerate(BOMBA): hareketli(f'b{i}', parla(88, 20 + i), Bir(x, y, t), once=t)

# 14 ─ Bouvet dönüyor ──────────────────────────────────────────────────────────────────────
pano('tuzak'); harita(HK, 50, 50.5, 51, 15, kal=46); koy('dizi', 51, 52, *[nokta(i) for i in range(26)]); BV = Yol([(480, 560), (505, 800), (600, 1060), tuple(DIZ[13] + (-22, -72))], 54.2, PATLAMA + .25, 0, 1, .10); hareketli('bouvet', gemi_ust('x', 270, tohum=15), BV, kes=CK)
e = yaz('Bouvet', 130, 1640, 98, 'mavi', 21, tohum=4); koy('bouvetyazi', 55.95, 56.45, e)

# 15 ─ Patlama ve batış ────────────────────────────────────────────────────────────────────
pano('patla'); Rp = cizim('bouvet', 720, 1110, 1300, **GEMI); SP = float(Rp['nokta'][0][1]); koy('gemi', 50, 51, sira(Rp)); koy('su', 51, 52, dalgalar(14, 60, SP, 2, 0) + dalgalar(1384, 1428, SP, 3, 0)); hareketli('bulut', patlama_bulut(335, 5), Bulut(500, SP + 6, PATLAMA, 1.0, .28), once=PATLAMA)
pano('batan'); Rs = cizim('bouvet_batan', 700, 1190, 1240, demir='alt', **GEMI); koy('batan-dis', 59.75, 60.9, Rs['dis'], Rs['ic']); koy('batan-boya', 60.9, 61.6, Rs['boya'], Rs['golge']); koy('su', 61.0, 61.4, dalgalar(30, 1410, 1196, 8, 3)); koy('kabarcik', 61.6, 61.95, *[ciz(daire(x, y, r, 26), 10, 'mavi', x, .3) for x, y, r in ((1010, 1420, 34), (1110, 1500, 22), (940, 1530, 18), (1070, 1590, 26), (1170, 1640, 15))]); koy('ok', 61.95, 62.4, ok([(560, 1400), (568, 1530), (560, 1690)], 32, 'kirmizi', 104, 4))

# 16 ─ Top mermisi sandılar ────────────────────────────────────────────────────────────────
pano('mermi'); Rm = cizim('mermi', 500, 1060, 720, kal=14, orta=8, ince=5, bkal=30); koy('mermi-dis', 63.1, 63.7, Rm['dis'], Rm['ic']); koy('mermi-boya', 63.7, 64.1, Rm['boya'], Rm['golge']); koy('soru', 64.1, 64.65, yaz('?', 930, 1330, 520, 'mavi', 86, tohum=3))

# 17 ─ İki zırhlı daha ─────────────────────────────────────────────────────────────────────
pano('iki'); YI = (760, 1620); XI = (470, 560)
for i, y in enumerate(YI):
    R = cizim('ingiliz', 720, y, 1300, demir='alt', tohum=4 + i, **GEMI); t = 65.3 + i * .75; koy(f'i{i}-dis', t, t + .55, R['dis'], R['ic']); koy(f'i{i}-boya', t + .55, t + .9, R['boya'], R['golge']); koy(f'i{i}-su', t + .85, t + 1.0, dalgalar(20, 1420, y, 5 + i, 2)); hareketli(f'p{i}', patlama_bulut(165, 7 + i), Bulut(XI[i], y + 4, (67.58, 68.06)[i], 1.0, .24), once=(67.58, 68.06)[i])

# 18 ─ Akşam ───────────────────────────────────────────────────────────────────────────────
pano('aksam'); harita(HB, 60, 60.5, 61); koy('kuzey', 61, 61.1, kuzey()); koy('hat', 61, 61.5, *hatlar())
for i, u in enumerate((.02, .24, .46)): hareketli(f'a{i}', gemi_ust('x', 165, tohum=20 + i), Yol([(676, 1230), (640, 1500), (570, 1780), (450, 2050), (330, 2330), (230, 2640), (190, 2760)], 68.7 + (2 - i) * .1, 71.3, u, u + .60, .2), kes=CB)

# 19 ─ Cevap ───────────────────────────────────────────────────────────────────────────────
pano('cevap'); harita(HB, 60, 60.5, 61); koy('kuzey', 61, 61.1, kuzey()); rota('gelis', 72.0, 72.9, GELIS, w=28); e, y_ = etiket('geliş', 150, 1010, 108, 'mavi', [(455, 1090), (655, 1340)], 5); koy('geldigi', 72.35, 72.5, e); koy('geldigi-yazi', 72.48, 73.1, y_)
rota('donus', 73.55, 74.2, [(745, 1165), (806, 1180), (846, 1290), (838, 1450), (770, 1640), (690, 1800)], w=28); e, y_ = etiket('dönüş', 1010, 1180, 100, 'kirmizi', [(868, 1290), (1012, 1262)], 6, 26); koy('donecegi', 73.75, 73.9, e); koy('donecegi-yazi', 73.88, 74.5, y_)
kd = egri(*[(745, 1165), (806, 1180), (846, 1290), (838, 1450), (770, 1640), (690, 1800)], n=300); kl = np.r_[0, np.cumsum(np.hypot(*np.diff(kd, axis=0).T))]; mz = [(np.interp(q, kl, kd[:, 0]), np.interp(q, kl, kd[:, 1])) for q in np.arange(150, 590, 46)]; koy('tuzak', 74.35, 75.05, *[sil(daire(x, y, 27, 24)) + ciz(daire(x, y, 8, 14), 20, 'kirmizi', 300 + i, .1) for i, (x, y) in enumerate(mz)])

# 20 ─ En büyük, en küçük (aynı ölçek) ─────────────────────────────────────────────────────
pano('son'); Rq = cizim('kralice', 720, 900, 1330, demir='alt', kal=12, orta=6, ince=3.6, bkal=20); koy('kralice-dis', 75.5, 76.6, Rq['dis'], Rq['ic']); koy('kralice-boya', 76.6, 77.2, Rq['boya'], Rq['golge']); koy('su', 77.1, 77.4, dalgalar(20, 1420, 900, 7, 1)); koy('buyuk', 77.25, 77.9, yaz('en büyük', 720, 1180, 155, 'mavi', 34, orta=True, tohum=4))
ORAN = 1330 / 199.; Rk = cizim('nusret', 720, 1560, 41.5 * ORAN, demir='alt', kal=6.5, orta=3.6, ince=2.6, bkal=9, enaz=5, golgeli=False); koy('kucuk-gemi', 78.6, 79.0, sira(Rk)); koy('kucuk-su', 79.0, 79.1, dalgalar(520, 920, 1560, 8, 1)); koy('halka', 79.1, 79.4, halka(720, 1505, 300, 175, 26, 'kirmizi', 6)); koy('kucuk', 79.2, 79.85, yaz('en küçük', 720, 1930, 185, 'kirmizi', 39, orta=True, tohum=5))

# ── Çekimler: (tahta, başlangıç, bitiş, kamera durakları (saniye, x, y, genişlik)) ─────────
G = .36  # geçiş süresi
def cek(p, a, b, *k): SEKME.append(dict(p=p, a=a, b=b, k=k or ((a, 720, 1180, 1440), (b, 720, 1170, 1392))))
cek('gemi', 0, 2.42, (0, 720, 1090, 1380), (2.4, 720, 1080, 1430)); cek('rapor1', 2.42, 5.0); cek('gemi', 5.0, 7.45, (5.0, 720, 1300, 1440), (5.5, 720, 1340, 1440), (7.4, 720, 1350, 1420)); cek('yil', 7.45, 9.2, (7.45, 720, 1200, 1440), (9.2, 720, 1190, 1330)); cek('marmara', 9.2, 15.86, (9.2, 720, 1300, 1440), (15.6, 720, 1270, 1440))
cek('hat', 15.86, 17.98, (15.8, 720, 1280, 1440), (16.6, 720, 1270, 1440), (17.9, 710, 1050, 1080)); cek('tarama', 17.98, 21.68, (18, 720, 1230, 1440), (21.6, 720, 1270, 1400)); cek('hat', 21.68, 23.5, (21.7, 710, 1130, 1330), (23.5, 700, 1100, 1240)); cek('gozcu', 23.5, 25.82, (23.5, 720, 1200, 1440), (25.8, 720, 1200, 1380)); cek('donus', 25.82, 29.3, (25.8, 720, 1330, 1440), (29.3, 720, 1370, 1440))
cek('nusret', 29.3, 35.0, (29.3, 720, 1230, 1440), (35.0, 720, 1240, 1410)); cek('koy', 35.0, 39.85, (35.0, 720, 1290, 1440), (39.8, 720, 1300, 1410)); cek('fark', 39.85, 42.25, (39.85, 720, 1270, 1440), (42.2, 720, 1270, 1390)); cek('gun', 42.25, 45.6, (42.25, 720, 1270, 1440), (45.6, 720, 1260, 1380)); cek('fark', 45.6, 47.2, (45.6, 720, 1270, 1440), (47.2, 720, 1220, 1370))
cek('rapor2', 47.2, 50.8); cek('bomba', 50.8, 54.1, (50.8, 720, 1290, 1440), (54.1, 720, 1230, 1380)); cek('tuzak', 54.1, PATLAMA, (54.1, 720, 1290, 1440), (56.6, 720, 1270, 1400), (PATLAMA, 668, 1320, 1190)); cek('patla', PATLAMA, 59.95, (PATLAMA, 720, 1000, 1440), (59.95, 720, 1000, 1400)); cek('batan', 59.95, 62.98, (59.95, 720, 1210, 1440), (62.9, 720, 1220, 1390)); cek('mermi', 62.98, 65.15, (63, 720, 1180, 1440), (65.1, 720, 1170, 1390))
cek('iki', 65.15, 68.65, (65.15, 720, 1200, 1440), (68.6, 720, 1200, 1430)); cek('aksam', 68.65, 70.8, (68.6, 720, 1290, 1440), (70.8, 720, 1330, 1440)); cek('cevap', 70.8, 75.4, (70.8, 720, 1240, 1440), (75.4, 720, 1240, 1440)); cek('son', 75.4, SURE, (75.4, 720, 1250, 1440), (78.4, 720, 1250, 1430), (SURE, 720, 1290, 1370))
