"""Kanalın profil resmi ve kapağı; videolarla aynı tahta, aynı kalem.   python marka.py profil | python marka.py kapak "Ad" dosya ["Ad2" dosya2 ...]"""
import copy, os, sys, types
YER = os.path.dirname(os.path.abspath(__file__)); N2 = os.path.join(YER, '..', 'nusret2'); sys.path[:0] = [N2]; os.chdir(N2)
from takim import *
sys.modules['ders'] = types.SimpleNamespace(EN=1440, BOY=2560, G=.4)   # video.py yalnız ölçüleri ister; sahneler kurulmasın
from video import Tahta, TONLAR
SLOGAN = 'Savaşlar, kuşatmalar, gerçek olaylar'
GUVENLI = (508, 509, 2052, 931)   # 2560x1440 kapakta her cihazda görünen alan


def tahta(w, h):
    r = np.random.default_rng(5); n = cv2.GaussianBlur(r.standard_normal((h, w)).astype(np.float32), (0, 0), 1.1); n /= n.std()
    T = Tahta.__new__(Tahta); T._yazi = T._kopya = None; T.W, T.H = w, h; T.S, T.K, T.A = (np.zeros((h, w), np.float32) for _ in range(3)); T.Y = np.zeros((h, w, 3), np.float32)
    T.zemin = TONLAR['krem']; T.Z = np.clip(TONLAR['krem'] * .985 * (1 + .0026 * n[..., None]), 0, 1).astype(np.float32); return T
def bas(T, *L):
    for q in L:
        for h in q: T.sur(h)
def kaydet(T, ad, olc=1.0):
    I = np.clip(T.Z * np.exp(-T.yogun()) * 255, 0, 255).astype(np.uint8)[..., ::-1]; I = cv2.resize(I, None, fx=olc, fy=olc, interpolation=cv2.INTER_AREA) if olc != 1 else I; cv2.imwrite(os.path.join(YER, ad), I); return I
def kapali(P): P = np.asarray(P, float); return np.vstack([P, P[:1]])


def cokgen(P, renk, tohum, kal=34, kontur=26, aci=0, golge=None):
    """Kontürlü dolu biçim; boya kontürün altında kalır, dışarı taşmaz."""
    g = P if hasattr(P, 'geom_type') else make_valid(Polygon(P)); L = (boya(g.buffer(-kontur * .1), renk, kal * .62, aci, .62, tohum, ic=.30, dalga=.2) if renk else ak(g))
    if golge: L += boya(golge[0].intersection(g.buffer(-kontur * .3)), golge[1], kal * .55, aci, .62, tohum + 7, ic=.45, dalga=.3)
    return L + ciz(np.array(g.exterior.coords), kontur, 'siyah', tohum + 3, .4)
def dolu_ok(N, en, bas_en, bas_boy, renk, tohum=5, kontur=22):
    """Gövdesi incelerek başlayan, siyah kontürlü ok."""
    Q = egri(*N, n=90); d = np.gradient(Q, axis=0); d /= np.hypot(*d.T)[:, None]; n = np.c_[-d[:, 1], d[:, 0]]; u = np.r_[0, np.cumsum(np.hypot(*np.diff(Q, axis=0).T))]; k = int(np.searchsorted(u, u[-1] - bas_boy)); w = en / 2 * np.linspace(.55, 1, k)[:, None]
    y = Q[-1] - Q[k - 1]; y /= np.hypot(*y); m = np.array([-y[1], y[0]]); return cokgen(np.vstack([Q[:k] + n[:k] * w, Q[k - 1] + m * bas_en / 2, Q[-1], Q[k - 1] - m * bas_en / 2, (Q[:k] - n[:k] * w)[::-1]]), renk, tohum, 40, kontur, np.degrees(np.arctan2(y[1], y[0])))


def burc(T, x0, x1, y0, y1):
    """Taş burç: dışa taşan mazgallı baş, taş sıraları, kemerli kapı, ok yarıkları; ışık sol üstten."""
    g = x1 - x0; c = (x0 + x1) / 2; t = 62; B0, B1, bw = x0 - t, x1 + t, (g + 2 * t); d = bw / 7; r = np.random.default_rng(4)
    govde = box(x0, y0, x1, y1); bas_ = unary_union([box(B0, y0 - 130, B1, y0 + 6), *[box(B0 + 2 * i * d, y0 - 250, B0 + (2 * i + 1) * d, y0 - 120) for i in range(4)]])
    bas(T, cokgen(govde, 'toprak', 3, 46, 32, -38, (box(x1 - g * .30, y0, x1 + 9, y1), 'koyutoprak')))
    for j, y in enumerate(np.arange(y0 + 95, y1 - 40, 92)):  # taşlar: her sırada kayık birkaç taş
        for x in np.arange(x0 + 60 + (j % 2) * 75, x1 - 80, 150):
            e = r.uniform(70, 104); x_ = x + r.uniform(-14, 14)
            if x_ + e > x1 - 24 or (abs(x_ + e / 2 - c) < 195 and y > y1 - 330) or (abs(x_ + e / 2 - c) < 95 and y < y0 + 260) : continue
            bas(T, cokgen(box(x_, y, x_ + e, y + 42).buffer(5), 'koyutoprak', int(x + y), 30, 8))
    bas(T, boya(box(x0 + 18, y0 + 16, x1 - 18, y0 + 50), 'kahve', 22, 0, .7, 8, ic=.2), cokgen(bas_, 'toprak', 5, 46, 32, -38, (box(B1 - bw * .27, y0 - 260, B1 + 9, y0), 'koyutoprak')), ciz([(B0 + 34, y0 - 62), (B1 - 34, y0 - 60)], 11, 'kahve', 31, .5))
    bas(T, cokgen(box(c - 21, y0 + 95, c + 21, y0 + 225), 'siyah', 12, 20, 16, 90))
    u = np.linspace(np.pi, 0, 40); K = lambda q: np.vstack([[(c - q, y1)], np.c_[c + q * np.cos(u), y1 - 165 - q * np.sin(u)], [(c + q, y1)]]); bas(T, cokgen(K(124), 'gri', 14, 30, 24), cokgen(K(80), 'kahve', 16, 34, 20, 90))
    for q in (np.pi * .25, np.pi * .5, np.pi * .75): v = np.array([np.cos(q), -np.sin(q)]); bas(T, ciz([np.array([c, y1 - 165]) + v * 88, np.array([c, y1 - 165]) + v * 116], 11, 'siyah', int(q * 9), .1))
    bas(T, ciz([(c, y1 - 238), (c, y1 - 8)], 10, 'siyah', 41, .3), *[ciz([(c - 72, y1 - h), (c + 72, y1 - h)], 13, 'siyah', 50 + h, .3) for h in (150, 60)])


def flama(T, x, y0, y1, en, boy):
    """Direkte dalgalanan, ucu çatallı kırmızı flama."""
    bas(T, cokgen(box(x - 13, y1, x + 13, y0), 'koyutoprak', 20, 16, 16, 90)); u = np.linspace(0, 1, 40); f = lambda k: y1 + 22 + k + 20 * np.sin(u * 5.6 + .4); X = x + 13 + en * u
    F = np.vstack([np.c_[X, f(0)], [(x + 13 + en * .80, f(boy / 2)[-1] - 4)], np.c_[X, f(boy)][::-1]]); g = make_valid(Polygon(F)); dal = Polygon(np.vstack([np.c_[X, f(boy * .66)], np.c_[X, f(boy)][::-1]])); bas(T, cokgen(g, 'kirmizi', 22, 34, 26, 4, (dal, 'kirmizi')), cokgen(daire(x, y1 - 8, 24, 30), 'altin', 23, 14, 15))


def profil():
    """Kuşatılan kale: burç, kırmızı flama ve gelen mavi ok. Yuvarlak kesimde de tam görünür."""
    T = tahta(1600, 1600); flama(T, 905, 460, 185, 330, 190); burc(T, 660, 1150, 700, 1330)
    bas(T, ciz([(395, 1336), (1330, 1333)], 32, 'siyah', 9, .6), dolu_ok([(225, 1130), (250, 890), (420, 770), (610, 850)], 92, 236, 170, 'mavi')); return kaydet(T, 'profil.png', .5)


def su_yuzu(T, Y, dip, disi, w):
    """Kapağın denizi: yüzeye koşut uzun kalem hatları, altta koyulaşan ton yok, gövdeler suyun önünde."""
    X = np.linspace(-40, w + 40, 260); y = yuzey(X, 0, 2); L = []
    for i, d in enumerate(np.arange(16, dip - Y + 20, 26)): L += ciz(np.c_[X, Y + d + y * np.exp(-d / 160)], 34, 'sumavi', 60 + i, .6)
    for h in L: h.ad = 'suboya'
    for i, d in enumerate((14, 34, 54)): L += ciz(np.c_[X, Y + d + y], 26, 'derinmavi', 200 + i, .5)
    bas(T, kirp(L, disi), kirp(ciz(np.c_[X, Y + y], 10, 'mavi', 7, .4), disi))


def kapak(*adlar):
    T = tahta(2560, 1440); SU, DIP, C = 872, 1330, 1280; gx0, gy0, gx1, gy1 = GUVENLI; K = dict(kal=9, orta=4.6, ince=3, bkal=17)
    def gemi(m, x, en, **k): R = cizim(m, x, 700, en, **K, **k); return cizim(m, x, 700 + SU - float(R['nokta'][0][1]), en, **K, **k)
    A, B = gemi('bouvet', 258, 440), gemi('nusret', 2305, 400, ayna=True); g = unary_union([A['k'].buffer(4), B['k'].buffer(4)]); su_yuzu(T, SU, DIP, g, 2560); L, N = deniz_dibi(DIP, 0, 2560, 2, kayalar=(('kaya1', 2200, 40, 380), ('kaya3', 330, 36, 230)), yosun=((130, 170), (1500, 150), (2440, 190)))
    bas(T, sira(A), sira(B), baca_dumani(*ust(A, -2), 8, 2, A['k']), baca_dumani(*ust(A, 10), 8, 1, A['k']), sil([(0, DIP - 4), (2560, DIP - 4), (2560, 1440), (0, 1440)]), L, N)
    for i, (x, y, r) in enumerate(((760, 1090, 62), (1280, 1112, 62), (1800, 1085, 62))): a, b = mayin(x, y, r, 1352, i + 2)[:2]; bas(T, b, a)
    bas(T, pusula(C, 235, 120, 0))
    for ad, dosya in zip(adlar[::2], adlar[1::2]): kapak_yazi(copy.deepcopy(T), ad, dosya, C, gx1 - gx0 - 60)


def kapak_yazi(T, ad, dosya, C, en):
    boy = min(208, sigdir(ad, 208, en)); w = harf.en(ad, boy) / 2
    bas(T, yaz(ad, C, 700, boy, 'siyah', boy * .19, orta=True, tohum=4), ciz(egri((C - w, 766), (C, 760), (C + w, 768), n=60), 14, 'kirmizi', 5, .8), yaz(SLOGAN, C, 839, sigdir(SLOGAN, 58, 1300), 'mavi', 11, orta=True, tohum=6)); return kaydet(T, dosya)


if __name__ == '__main__': profil() if sys.argv[1] == 'profil' else kapak(*sys.argv[2:])
