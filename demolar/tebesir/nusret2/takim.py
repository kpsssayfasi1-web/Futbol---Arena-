"""Sahne takımı: tepeli harita, dolu deniz, deniz dibi, harita gemileri, mayın, takvim, patlama dizisi. Hepsi düz kalem çizimi."""
from kalem3b import *
from kalem3b import _alanlar, _cizgiler, _hamle, _poli
from gemiler import bayrak
from harita import Harita, dikdortgen, COS
_Y = np.load(os.path.join(BURA, 'yukselti.npz')); duz = lambda L: [h for q in L for h in q]


# ── Harita ──
def tepeler(H, ad, sig, tohum=1, ton=((.74, 'hafiftoprak', 13, .66), (.90, 'kahve', 3.2, 3.0))):
    """Gerçek yükseltiden tahtadaki ışığa (sol üst) göre gölge: alanlar kalemle taranır; güneş gören sırtlar açılır."""
    x0, y0, x1, y1 = H.c.bounds; A = 3; X, Y = np.meshgrid(np.arange(x0, x1, A), np.arange(y0, y1, A)); dx, dy = X - H.o[0], -(Y - H.o[1]); c, s = np.cos(H.a), np.sin(H.a); lon = H.m[0] + (dx * c + dy * s) / (COS * H.s); lat = H.m[1] + (-dx * s + dy * c) / H.s
    T, (b0, e0, b1, e1) = _Y[ad].astype(np.float32), _Y[ad + '_k']; h, w = T.shape; Z = cv2.remap(cv2.GaussianBlur(T, (0, 0), 1.0), ((lon - b0) / (b1 - b0) * w).astype(np.float32), ((e1 - lat) / (e1 - e0) * h).astype(np.float32), cv2.INTER_LINEAR); Z = cv2.GaussianBlur(Z, (0, 0), sig / A)
    gx, gy = cv2.Sobel(Z, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(Z, cv2.CV_32F, 0, 1, ksize=3); I = -(gx + gy)  # ışık sol üstten: sağ alta inen yamaç gölgede
    m = np.zeros(Z.shape, np.uint8)
    for g in getattr(H.kara, 'geoms', [H.kara]): 
        if g.geom_type == 'Polygon': cv2.fillPoly(m, [np.int32((np.array(q.coords) - (x0, y0)) / A) for q in (g.exterior, *g.interiors)], 1)
    k = I[m > 0]; ic = H.kara.buffer(-9); koy_, ac = [], []; geri = lambda p: affinity.affine_transform(p, [A, 0, 0, A, x0, y0])
    for i, (q, renk, kal, sik) in enumerate(ton):
        for j, p in enumerate(_alanlar((I > np.quantile(k, q)) & (m > 0), 26)):
            g = make_valid(geri(p).simplify(1.5)).intersection(ic)
            if g.area > 220: koy_ += boya(g, renk, kal, -52, sik, tohum + i * 400 + j, dalga=.4)
    for p in _alanlar((I < np.quantile(k, .12)) & (m > 0), 40): ac += ak(make_valid(geri(p).simplify(2)).intersection(ic), .42)
    return ac + koy_


def cerceve(X, w=9, tohum=5, kal=17, adim=66):
    """Eski harita çerçevesi: iki çizgi arasında dönüşümlü dolu kenar."""
    (x0, y0), (x1, y1) = np.min(X, 0), np.max(X, 0); o = kal; L = ciz([(x0, y0), (x1, y0), (x1, y1), (x0, y1), (x0, y0)], w * .8, 'siyah', tohum, .6) + ciz([(x0 - o, y0 - o), (x1 + o, y0 - o), (x1 + o, y1 + o), (x0 - o, y1 + o), (x0 - o, y0 - o)], w, 'siyah', tohum + 1, .6)
    for a, b, f in ((x0, x1, lambda u: [(u, y0 - o / 2)]), (x0, x1, lambda u: [(u, y1 + o / 2)]), (y0, y1, lambda u: [(x0 - o / 2, u)]), (y0, y1, lambda u: [(x1 + o / 2, u)])):
        n = 2 * int((b - a) / adim / 2) + 1; e = (b - a) / n
        for i in range(0, n, 2): L += ciz([f(a + e * i + 3)[0], f(a + e * (i + 1) - 3)[0]], o * .72, 'koyugri', tohum + i, .3)
    return L


def pusula(x, y, r, aci):
    """Kuzey gülü; aci: kuzeyin tahtadaki yönü (derece, yukarıdan sola)."""
    a0 = np.radians(-90 - aci); D = daire(x, y, r, 60); L = sil(daire(x, y, r + 7)) + ak(D, .8) + ciz(D, r * .055, 'siyah', 3, .3) + ciz(daire(x, y, r * .60, 50), r * .03, 'koyugri', 4, .3)
    for i in range(8):
        a = a0 + i * np.pi / 4; b = r * (.80 if i % 2 == 0 else .52); u, v = np.array([np.cos(a), np.sin(a)]), np.array([-np.sin(a), np.cos(a)]); q = r * (.17 if i % 2 == 0 else .12); c = np.array([x, y]); uc, y1, y2 = c + u * b, c + (u + v) * q * .8, c + (u - v) * q * .8
        L += boya(Polygon([c, y1, uc]), 'kirmizi' if i == 0 else 'siyah', r * .06, np.degrees(a), .6, 9 + i, ic=.1, dalga=.1) + ciz([y2, uc, y1], r * .032, 'siyah', 20 + i, .2)
    return L


def etiket(m, x, y, boy, renk='siyah', uc=None, tohum=3, ay=30, sag=1384):
    """Beyaz kâğıt levha; altında ince gölge. uc: levhadan yere giden ince çizgi. '/' alt satıra geçirir."""
    S = m.split('/'); w = max(harf.en(q, boy) for q in S) * 1.03; x = min(x, sag - w - 2 * ay); h = boy * (1.30 + 1.32 * (len(S) - 1)) + 2.4 * ay; X1, Y1 = x + w + 2 * ay, y + h; kx = np.array([(x, y), (X1, y), (X1, Y1), (x, Y1)]); L = []
    if uc is not None: L += ciz(uc, 8, 'siyah', tohum, .4)
    L += sil(kx + (0, 0)) + sil([(x + 14, Y1 - 2), (X1, Y1 - 2), (X1, y + 14), (X1 + 12, y + 14), (X1 + 12, Y1 + 12), (x + 14, Y1 + 12)]) + boya(box(x + 14, Y1, X1 + 12, Y1 + 13), 'gri', 12, 0, .9, tohum, ic=.3, dalga=.2) + boya(box(X1, y + 14, X1 + 13, Y1 + 12), 'gri', 12, 90, .9, tohum, ic=.3, dalga=.2)
    L += ak(kx) + ciz(np.vstack([kx, kx[:1]]), 9, 'siyah', tohum + 1, .5)
    return L, [h_ for i, q in enumerate(S) for h_ in yaz(q, x + ay, y + ay * 1.2 + boy * (1.17 + 1.32 * i), boy, renk, boy * .18, tohum=tohum + i)]


def igne(x, y, boy=74, tohum=1): R = cizim('igne', x, y, boy * .4, kal=6, orta=3.4, ince=2.4, bkal=8, demir='alt', tohum=tohum); return sil(np.array(unary_union([R['k'].buffer(4)]).convex_hull.exterior.coords)) + sira(R) + ak(daire(x - boy * .09, y - boy * .86, boy * .05, 14), .8)


# ── Harita gemisi: gerçek üstten görünüş, arkasında dümen suyu ──
def gemi_ust(ad, boy, renk='mavi', tohum=1, iz=True):
    k = max(.55, boy / 165) ** .7; R = cizim(ad + '_ust', 0, 0, boy, kal=4.6 * k, orta=2.3 * k, ince=1.7 * k, bkal=8 * k, enaz=5, golgeli=boy > 200, renk=dict(gri=renk, pas=renk, koyu='acikgri', ahsap='toprak', beyaz=renk if boy < 120 else None), tohum=tohum); K = [h for q in _poli(R['k']) for h in ak(q) + boya(q.buffer(-1.5 * k), renk, max(5, boy * .040), 0, 1.0, tohum + 60, ic=.1, dalga=.1)] + R['dis'] + R['ic'] + R['golge']; W = []
    if boy < 260:  # küçük boyda okunan güverte: kuleler ve namlular ya da Nusret'in kasarası, bacası, mayınları
        w = max(3, boy * .017); D = lambda x, r, dolu=None: ak(daire(x * boy, 0, r * boy, 18), .95) + (boya(Polygon(daire(x * boy, 0, r * boy, 18)), dolu, r * boy * .5, 0, .8, tohum, ic=.05, dalga=.1) if dolu else []) + ciz(daire(x * boy, 0, r * boy, 18), w, 'siyah', tohum + 7, .1); kut = lambda a, b, e: (lambda q: sil(q) + ak(q, .95) + ciz(np.vstack([q, q[:1]]), w, 'siyah', tohum + 8, .1))(np.array([(a * boy, -e * boy), (b * boy, -e * boy), (b * boy, e * boy), (a * boy, e * boy)]))
        if ad == 'nusret': K += kut(-.04, .22, .034) + sil(daire(.05 * boy, 0, .02 * boy, 16)) + D(.05, .020, 'gri') + [h for x in (-.12, -.20, -.28, -.36) for h in sil(daire(x * boy, 0, .022 * boy, 16)) + D(x, .020)]
        else: K += [h for x, s_ in ((-.30, -1), (.30, 1)) for h in ciz([(x * boy, 0), ((x + .10 * s_) * boy, 0)], w * 1.3, 'siyah', tohum, .1) + sil(daire(x * boy, 0, .040 * boy, 18)) + D(x, .036)] + kut(-.15, .17, .030) + [h for x in (-.05, .05) for h in sil(daire(x * boy, 0, .020 * boy, 16)) + D(x, .018, 'koyugri')]
    if iz:
        e = R['kutu'][3] - R['kutu'][1]; u = np.linspace(0, 1, 16); ic = np.r_[np.c_[-boy * (.44 + .62 * u), e * (.20 + .34 * u)], np.c_[-boy * (.44 + .62 * u), -e * (.20 + .34 * u)][::-1]]; W = ak(ic, .6, 9)
        for s in (-1, 1): W += ciz(np.c_[-boy * (.40 + .72 * u), s * e * (.30 + .62 * u ** .9)], 4.2 * k, 'acikmavi', tohum + s + 9, .3) + ciz(np.c_[boy * (.44 - .50 * u), s * e * (.24 + .56 * u ** .8)], 3.4 * k, 'acikmavi', tohum + 24 + s, .3)
    return dict(h=W + K, k=R['k'].buffer(1.5))


# ── Deniz ──
def suboya(*a, **k):
    L = boya(*a, **k)
    for h in L: h.ad = 'suboya'
    return L
yuzey = lambda x, y, t=1, g=1.0: y + g * (6 * np.sin(np.asarray(x) / 58 + t) + 3.2 * np.sin(np.asarray(x) / 23 + 2 * t))
def deniz(x0, x1, y, derin=150, t=1, disi=None, dip=None):
    """Dolu su: yüzey çizgisi, iki ton mavi, köpük ve kısa çırpıntılar. disi: suyun önündeki gövde. dip: suyun tabanı (deniz dibi sahneleri)."""
    r = np.random.default_rng(t); X = np.linspace(x0, x1, 160); U = np.c_[X, yuzey(X, y, t)]; kes = lambda g: g.difference(disi) if disi is not None else g; L, C = [], []
    if dip is None:
        def tabaka(d, e, renk, w, tt): V = np.linspace(x1, x0, 60); a = np.c_[V, y + d * (1 - .55 * np.abs((V - (x0 + x1) / 2) / ((x1 - x0) / 2)) ** 3) + 7 * np.sin(V / 47 + tt)]; return (suboya if e == 6 else boya)(kes(make_valid(Polygon(np.vstack([U + (0, e), a])))), renk, w, 0, .80, tt, dalga=1.6)
        L += tabaka(derin, 6, 'sumavi', 40, t + 3) + tabaka(derin * .42, 8, 'derinmavi', 26, t + 9)
    else: L += suboya(kes(make_valid(Polygon(np.vstack([U + (0, 6), [(x1, dip), (x0, dip)]])))), 'sumavi', 62, 0, .80, t + 3, dalga=2) + boya(kes(make_valid(Polygon(np.vstack([U + (0, 8), (U + (0, 78 + 0 * t))[::-1]])))), 'derinmavi', 30, 0, .80, t + 9)
    for g in _cizgiler(kes(LineString(U))): C += ciz(np.array(g.coords), 11, 'mavi', t, .4)
    n = int((x1 - x0) / 150); taban = (dip - y) * .8 if dip else derin * .82
    for i in range(3 if dip is None else 2):  # çırpıntı: sivri tepeli küçük dalga ve altında beyaz
        for j in range(max(2, n - i * 2)):
            a = x0 + (x1 - x0) * (j + r.uniform(.1, .9)) / max(2, n - i * 2); e = r.uniform(34, 62) * (1 + .15 * i); yy = y + (34 + i * 38 if dip is None else 40 + i * 44) + r.normal(0, 6); u = np.linspace(-1, 1, 25); q = np.c_[a + e * u, yy - 7 * np.cos(u * np.pi * 1.5) * (1 - .35 * np.abs(u))]
            if (disi is not None and LineString(q).buffer(8).intersects(disi)) or q[0, 0] < x0 + 8 or q[-1, 0] > x1 - 8: continue
            C += ak(np.vstack([q, (q + (0, 9))[::-1]]), .75) + ciz(q, 6.5, 'mavi', int(r.integers(1 << 20)), .3)
    return L, C


def kopuk(x0, x1, y, t=1, r0=15):
    """Gövdenin suya değdiği yerde küçük köpük topakları."""
    r = np.random.default_rng(t); D = []; x = x0
    while x < x1: q = r0 * r.uniform(.6, 1.25); D.append(Polygon(daire(x, yuzey(x, y, 1) + r.normal(2, 3), q, 22))); x += q * 1.25
    g = unary_union(D); L = ak(g)
    for i, q in enumerate(_cizgiler(g.boundary)): L += ciz(np.array(q.coords), 5, 'mavi', t + i, .2)
    return L


def deniz_dibi(y, x0=0, x1=1440, tohum=1, kayalar=(), yosun=()):
    r = np.random.default_rng(tohum); X = np.linspace(x0, x1, 70); T = y + 9 * np.sin(X / 150 + tohum) + 5 * np.sin(X / 61); L = boya(Polygon(np.vstack([np.c_[X, T], [(x1, y + 130), (x0, y + 130)]])), 'kumrengi', 40, 0, .8, tohum, dalga=2) + ciz(np.c_[X, T], 10, 'kahve', tohum, .8)
    for i in range(26): a = r.uniform(x0 + 20, x1 - 20); b = y + r.uniform(26, 118); L += ciz([(a, b), (a + r.uniform(8, 26), b + r.normal(0, 2))], 5, 'kahve', 40 + i, .3)
    N = []
    for ad, x, dy, en in kayalar: R = cizim(ad, x, y + dy, en, kal=8, orta=4, ince=2.8, bkal=14, demir='alt', tohum=int(x)); N += sil(np.array(R['k'].convex_hull.exterior.coords) if R['k'].geom_type != 'Polygon' else np.array(R['k'].exterior.coords)) + sira(R)
    for x, boy in yosun:
        for j, s in enumerate((-1, 0, 1)): u = np.linspace(0, 1, 26); q = np.c_[x + s * 17 * u + 11 * np.sin(u * 7 + s + x) * u, y + 12 - boy * (1 - .22 * abs(s)) * u]; N += ciz(q, 13, 'yosun', int(x) + j, .4) + ciz(q[4:-3] + (2, 0), 3, 'koyugri', int(x) + j + 9, .2)
    return L, N


# ── Mayın ──
def mayin(x, y, r, dip, tohum=1):
    """Demirli mayın: gövde, baklalı zincir, tekerlekli ağırlık."""
    R = cizim('mayin', x, y, r * 2.9, kal=max(7, r * .075), orta=max(4, r * .042), ince=max(3, r * .03), bkal=max(8, r * .13), tohum=tohum); A = cizim('agirlik', x, dip, r * 1.75, kal=max(6, r * .06), orta=max(3.4, r * .034), ince=2.6, bkal=max(7, r * .10), demir='alt', tohum=tohum + 3); y0, y1 = R['kutu'][3] - r * .02, A['kutu'][1] + r * .10; b = r * .17; n = max(3, int((y1 - y0) / (b * 1.45))); Z = []
    for i in range(n):
        c = y0 + (y1 - y0) * (i + .5) / n; e = (y1 - y0) / n * .72; w = b * (.42 if i % 2 == 0 else .13); xx = x + r * .05 * np.sin(np.pi * (c - y0) / (y1 - y0) * 2)
        Z += ciz(np.c_[xx + w * np.cos(np.linspace(0, 6.4, 22)), c + e * np.sin(np.linspace(0, 6.4, 22))], max(3.6, r * .038), 'koyugri' if i % 2 else 'siyah', tohum + i, .1)
    p_ = egri((x - r * .62, y - r * .30), (x - r * .42, y - r * .58), (x - r * .22, y - r * .68), (x - r * .30, y - r * .54), (x - r * .48, y - r * .32), (x - r * .62, y - r * .30), n=40) + (0, r * .16); p = sil(p_) + ak(p_); return silk(R['k'], 3) + R['dis'] + R['ic'] + R['boya'] + R['golge'] + p, silk(A['k'], 3) + Z + A['dis'] + A['ic'] + A['boya'] + A['golge']
def mini(x, y, en=36, tohum=1): R = cizim('mayin', x, y, en, kal=3.4, orta=1.8, ince=1.4, bkal=5.5, enaz=5, golgeli=False, tohum=tohum); return sil(daire(x, y, en * .42, 20)) + R['boya'] + R['dis'] + R['ic']


# ── Patlama dizisi ──
def patlama(olc, kal=9, n=12, tohum=1):
    L = []
    for i in range(n): R = cizim(f'patlama{i:02d}', 0, 0, 0, olc=olc, demir='sifir', kal=kal, orta=kal * .55, ince=kal * .36, bkal=kal * 1.7, enaz=7, tohum=tohum + i); L.append(dict(h=[h for h in sira(R) if h.ad in ('sil', 'ak') or h.ad_dolgu or h.y.min() < -.45 * olc], k=R['k']))
    return L
ADIM = lambda e: int(np.searchsorted((.07, .14, .21, .30, .40, .50, .62, .76, .92, 1.1, 1.3), e, 'right'))  # başta her iki karede bir, sonra yavaşlar


def baca_dumani(x, y, olc, tohum=1, disi=None):
    R = cizim('duman', x, y, 0, olc=olc, demir='sifir', kal=7, orta=4, ince=2.8, bkal=15, tohum=tohum); g = R['k'].difference(disi.buffer(5)) if disi is not None else R['k']; return silk(g) + kirp(sira(R), disi.buffer(5)) if disi is not None else silk(g) + sira(R)


# ── Bayrak, dürbün, takvim, rapor ──
def ust(R, px):
    """Modelin px noktasındaki en üst noktası (baca ağzı, direk ucu)."""
    x = R['yer'](px, 0)[0]; return x, R['k'].intersection(box(x - 5, -9999, x + 5, 9999)).bounds[1]
def bayrakli(R, px, en, ulke, w=5.5, tohum=1):
    """Direğin ucunda geriye dalgalanan bayrak."""
    x, y = ust(R, px); K, B = bayrak(x - 5, y + 5, en, ulke, w, tohum, -1); g = Polygon([(x - 5 - u * en, y + 5 + v * en * .64 + en * .05 * np.sin(u * 5.2)) for u, v in [(u, 0) for u in np.linspace(0, 1, 14)] + [(u, 1) for u in np.linspace(1, 0, 14)]]); return silk(g) + ak(g, .95) + K + B


def durbun(x, y, en, renk, tohum=1):
    """Gözetleyen taraf: gövdesi o tarafın renginde dürbün."""
    R = cizim('durbun', x, y, en, kal=13, orta=6.5, ince=4, bkal=22, renk=dict(koyu=renk), tohum=tohum); b = en / 12.5; L = []
    for s in (-1, 1):
        cx, cy = R['yer'](s * 3.35, 0)
        for r0, a0, a1, k in ((1.62, 3.5, 4.5, .34), (1.62, 4.75, 5.0, .34)): u = np.linspace(a0, a1, 16); e = k * b * np.sin(np.linspace(.35, np.pi - .35, 16)); q = np.vstack([np.c_[cx + (r0 * b + e / 2) * np.cos(u), cy + (r0 * b + e / 2) * np.sin(u)], np.c_[cx + (r0 * b - e / 2) * np.cos(u), cy + (r0 * b - e / 2) * np.sin(u)][::-1]]); L += sil(q) + ak(q)
    return R, L


def yaprak(R, m, alt=None, renk='siyah', boy=430, tohum=3):
    """Takvim yaprağı: ortası (0, 0); kopup düşebilsin diye ayrı parça."""
    (x0, y0), (x1, y1) = R['yer'](-4.62, 2.9), R['yer'](4.62, -5.28); w, h = x1 - x0, y1 - y0; q = np.array([(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]); d = h * .115 if alt else boy * .36
    return dict(h=ak(q) + ciz(np.vstack([q, q[:1]]), 9, 'siyah', tohum, .5) + yaz(m, 0, d, boy, renk, boy * .20, orta=True, tohum=tohum) + (yaz(alt, 0, h * .37, 150, 'kirmizi', 31, orta=True, tohum=tohum + 1) if alt else []), k=Polygon(q)), ((x0 + x1) / 2, (y0 + y1) / 2)


def dus(yer, t0):
    """Yaprağın kopup savrularak düşmesi."""
    def f(t): e = max(0., t - t0); return yer[0] - 150 * e - 420 * e * e, yer[1] + 260 * e + 3300 * e * e, 34 * (1 - np.exp(-3 * e)) + 30 * e, 1.0
    return f


# ── Gök ──
def gunes(x, y, r):
    u = np.linspace(np.pi, 2 * np.pi, 50); D = np.c_[x + r * np.cos(u), y + r * np.sin(u)]; g = Polygon(D); L = ak(g) + boya(g, 'sari', r * .16, 0, .74, 4, ic=.2) + boya(g.difference(Polygon(daire(x - r * .22, y - r * .16, r * .96))), 'turuncu', r * .08, 40, .9, 5, ic=.2) + ciz(D, r * .10, 'siyah', 4, .4)
    for i, a in enumerate(np.linspace(np.pi * 1.06, np.pi * 1.94, 9)):
        n = np.array([np.cos(a), np.sin(a)]); t = np.array([-n[1], n[0]]); c = np.array([x, y]); q = np.array([c + n * r * 1.24 + t * r * .10, c + n * r * (1.86 if i % 2 == 0 else 1.58), c + n * r * 1.24 - t * r * .10]); L += boya(Polygon(q), 'turuncu', r * .06, np.degrees(a), .7, 9 + i, ic=.1, dalga=.1) + ciz(np.vstack([q, q[:1]]), r * .055, 'siyah', 30 + i, .2)
    return L + ciz([(x - r * 2.0, y + 3), (x + r * 2.0, y)], r * .10, 'siyah', 6, .5)
def hilal(x, y, r, tohum=4):
    g = Polygon(daire(x, y, r, 90)).difference(Polygon(daire(x + r * .50, y - r * .26, r * .86, 90))); L = ak(g) + boya(g, 'sari', r * .13, 60, .74, tohum, ic=.2) + boya(g.difference(affinity.translate(g, r * .11, -r * .10)), 'turuncu', r * .07, 60, .9, tohum + 1, ic=.15)
    return L + duz(ciz(p, r * .085, 'siyah', tohum + i, .3) for i, p in enumerate(koseler(np.array(g.exterior.coords))) if len(p) > 1)
def yildiz(x, y, r, t=1): a = np.arange(8) * np.pi / 4 - np.pi / 2; q = np.c_[x + np.where(np.arange(8) % 2, .30, 1) * r * np.cos(a), y + np.where(np.arange(8) % 2, .30, 1) * r * np.sin(a)]; return ak(q) + boya(Polygon(q), 'sari', r * .22, 0, .74, t, ic=.1) + ciz(np.vstack([q, q[:1]]), max(4, r * .13), 'siyah', t, .2)


def isabet(R, t):
    """Tabyaya düşen mermi: çok uçlu alev, çevresinde duman topakları."""
    r = np.random.default_rng(t); D = [Polygon(daire(R * .74 * np.cos(a), R * .62 * np.sin(a) - R * .10, R * r.uniform(.36, .48), 30)) for a in np.linspace(.3, 2 * np.pi + .3, 8)[:-1]]; dis = unary_union(D); dis = Polygon(max(_g(dis), key=lambda q: q.area).exterior); a = np.linspace(0, 2 * np.pi, 21)[:-1]; q = np.where(np.arange(20) % 2, .44, .82) * r.uniform(.88, 1.1, 20) * R; X = np.c_[q * np.cos(a), q * np.sin(a)]; A = Polygon(X); w = max(4.5, R * .062)
    L = boya(dis.difference(A), 'gri', R * .10, 0, .8, t, ic=.1) + boya(dis.difference(affinity.translate(dis, -R * .16, -R * .18)).difference(A), 'koyugri', R * .07, 0, .8, t + 1, ic=.1) + ciz(np.array(dis.exterior.coords), w, 'siyah', t, .3)
    return dict(h=L + ak(A) + boya(A, 'turuncu', R * .11, 10, .74, t + 2, ic=.12) + sil(X * .54) + ak(X * .54) + boya(Polygon(X * .54), 'sari', R * .10, 0, .74, t + 3, ic=.1) + ciz(np.vstack([X, X[:1]]), w * .85, 'siyah', t + 4, .2), k=dis)
def _g(g): return list(getattr(g, 'geoms', [g]))


def kabarcik(x, y, r): D = daire(x, y, r, 34); u = np.linspace(3.5, 4.7, 10); return ak(D, .55) + ciz(D, max(5, r * .17), 'mavi', int(x), .3) + ciz(np.c_[x + r * .62 * np.cos(u), y + r * .62 * np.sin(u)], max(4, r * .13), 'acikmavi', int(x) + 1, .1)


def serit(yer, p, q, en):
    """İki ucu incelen parlama şeridi (model koordinatında)."""
    p, q = np.array(p, float), np.array(q, float); u = np.linspace(0, 1, 30)[:, None]; n = np.array([(q - p)[1], -(q - p)[0]]) / np.hypot(*(q - p)); e = en / 2 * np.sin(np.pi * np.clip(u, .02, .98)) ** .5; X = p + (q - p) * u; return np.array([yer(*a) for a in np.vstack([X + n * e, (X - n * e)[::-1]])])
