"""Hızlı anlatım: her çizim, anlatımdaki kelimesiyle birlikte gelir (cikti/anlatim.json)."""
import json, cv2, numpy as np
from motor import Tahta, Hamle; from gemi import Kamera, gemi, deniz, egri; from harf import yaz, ok; from kesit import kesit, su_yan
UST, ALT = 900, 1250; W, H = 3300, 5867 + UST + ALT  # üstte ve altta kameraya pay
K = 62; ANLATIM = True; CUBUK = False
_K = json.load(open('cikti/anlatim.json')); SURE = round(_K[-1][3] + 1.6, 2)


def an(cumle, kelime=None, son=False):  # kelimenin başladığı (ya da bittiği) saniye
    for i, k, a, b in _K:
        if i == cumle and (kelime is None or k.lower().startswith(kelime)): return b if son else a
    raise KeyError((cumle, kelime))


def ic_su(P, y0, tohum=3):  # yatık gövdenin alçak yanında biriken su
    r = np.random.default_rng(tohum); m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [P.astype(np.int32)], 1); m = cv2.erode(m, np.ones((61, 61), np.uint8)); L = []
    for i, y in enumerate(range(int(y0), int(P[:, 1].max()) - 60, 31)):
        x = np.flatnonzero(m[y])
        if len(x) > 80: L.append(Hamle([[x[0], y], [x[-1], y + r.normal(0, 4)]], 52 if i == 0 else 40, .95 if i == 0 else r.uniform(.5, .72), 'mavi', r.integers(1 << 24), kati=.93 if i == 0 else .8, cizgili=.3, yass=.1, net=.5 if i == 0 else 0))
    return L


def plan():
    k = Kamera(W, H, az=24, yuk=3, olcek=850, uzak=13, orta=(1440, 1760), merkez=(.14, .92, 0)); c, dal = gemi(k, K); su = k([0, .01, .25])[1] + 4; D = lambda ad: c.h[slice(*dal[ad])]; B = {}
    B['yer'] = yaz('İsveç,', 640, 560, 235, 'sari', kal=52, tohum=3); B['yil'] = yaz('1628', 1700, 565, 270, 'sari', kal=60, tohum=6)
    B['govde'] = D('govde'); B['govdeton'] = D('govdeton'); B['direk'] = D('direk'); B['yelken'] = sum((D('yelken' + a) for a in ('anaA', 'anaU', 'onA', 'onU', 'mizana')), []); B['flama'] = D('flama'); B['deniz'] = deniz(c, su, 200, 2560, derin=190)
    B['vasa'] = yaz('Vasa', 2660, 1190, 300, kal=70, orta=True, tohum=9, kat=2); x = np.linspace(0, 1, 40); B['vasaalt'] = [Hamle(np.stack([2220 + x * 860, 1300 - x * 22 + np.sin(x * 5) * 8], 1), 46, [1, 1, .9, .7], 'sari', 11, net=.6)]
    B['lumboz'] = D('lumboz'); B['top64'] = yaz('64', 2890, 2240, 320, 'kirmizi', kal=74, orta=True, tohum=4); B['toplar'] = yaz('top', 2890, 2510, 230, 'kirmizi', kal=52, orta=True, tohum=5)
    u = np.linspace(-.35, 2 * np.pi - .1, 110); ly = k([.0, .13, .25])[1]; B['halka'] = [Hamle(np.stack([1330 + 790 * np.cos(u), ly + 12 + 165 * np.sin(u) + 28 * np.cos(u) * -1], 1), 40, 1, 'kirmizi', 12, net=.7)]
    B['batti'] = yaz('battı', 2090, 3150, 270, 'kirmizi', kal=62, orta=True, tohum=13); B['neden'] = yaz('neden', 960, 3150, 270, 'beyaz', kal=62, orta=True, tohum=14) + yaz('?', 2720, 3150, 300, 'beyaz', kal=68, orta=True, tohum=15)
    y, b = 4420, 640; A1, G1 = kesit(860, y, b, genis=1.0, kat=2, tas=.50, tohum=4, kalin=K); A2, G2 = kesit(2370, y, b, genis=1.0, kat=2, tas=.50, yat=21, tohum=7, kalin=K); ic2 = kesit.ic; sec = lambda A, *ad: [h for h in A if h.ad in ad]
    B['kesit'] = sec(A1, 'dolgu') + sec(A1, 'kesit') + su_yan(70, 330, y, w=50) + su_yan(1390, 1640, y, w=50, tohum=9); B['kesittop'] = sec(A1, 'top'); B['kesittas'] = sec(A1, 'tas')
    B['agir'] = yaz('ağır', 860, 3565, 200, 'kirmizi', kal=40, orta=True, tohum=10)
    B['az'] = yaz('az taş', 860, 5205, 195, 'sari', kal=46, orta=True, tohum=11) + ok([(620, 5060), (660, 4960), (760, 4870)], 40, 'sari', 80, 34)
    B['ruzgar'] = [h for i, (yy, L) in enumerate(((3560, 330), (3730, 400), (3900, 330))) for h in ok([(1470 + i * 12, yy), (1470 + L * .5, yy - 32), (1470 + L, yy)], 48, 'mavi', 90, 20 + i)]
    B['yatik'] = sec(A2, 'dolgu') + sec(A2, 'kesit') + sec(A2, 'top') + sec(A2, 'tas') + su_yan(1690, 1800, y, w=50, tohum=5) + su_yan(3010, 3240, y, w=50, tohum=6); B['yatis'] = ok([(2760, 3560), (3010, 3640), (3120, 3870)], 50, 'sari', 105, 31)
    B['giren'] = ok([(3190, 4220), (3040, 4180), (2860, 4275)], 48, 'mavi', 90, 35); B['su'] = yaz('su', 3040, 4760, 200, 'mavi', kal=48, orta=True, tohum=16); B['dolan'] = ic_su(ic2, y + 40)
    B['metre'] = yaz('1.300 metre', 1650, 5640, 280, 'kirmizi', kal=66, orta=True, tohum=17); B['metrealt'] = [Hamle(np.stack([420 + x * 2460, 5750 - x * 26 + np.sin(x * 5) * 9], 1), 50, [1, 1, .9, .7], 'sari', 18, net=.6)]
    for h in sum(B.values(), []): h.y = h.y + UST  # tahtanın üst boşluğu
    return {a: h for a, h in B.items() if h}


A = an; ZAMAN = dict(yer=(A(0) - .1, A(0, 'bin') - .05), yil=(A(0, 'bin'), A(0, 'yirmi') + .2), govdeton=(A(1) - .1, A(1, 'güçlü')), govde=(A(1, 'güçlü'), A(1, 'gemilerinden')), direk=(A(1, 'gemilerinden'), A(1, 'biri') - .15), yelken=(A(1, 'biri') - .15, A(1, 'denize') + .25), flama=(A(1, 'denize') + .25, A(1, 'açılıyor')), deniz=(A(1, 'açılıyor'), A(1, 'açılıyor', True) + .1),
    vasa=(A(2, 'vasa') - .15, A(2, 'vasa', True)), vasaalt=(A(2, 'vasa', True), A(3) + .05), lumboz=(A(3) + .05, A(3, 'altmış')), top64=(A(3, 'altmış'), A(3, 'dört') + .2), toplar=(A(3, 'top') - .05, A(3, 'var')), halka=(A(3, 'var') - .05, A(3, 'var', True)), batti=(A(4, 'batıyor') - .15, A(4, 'batıyor', True)), neden=(A(5) - .05, A(5, son=True) + .1),
    kesit=(A(6) - .15, A(6, 'yukarıda') - .1), agir=(A(6, 'yukarıda') - .1, A(6, 'yukarıda', True)), kesittop=(A(7) - .05, A(7, 'kat', True)), kesittas=(A(7, 'dipteki'), A(7, 'taş') + .1), az=(A(7, 'taş') + .1, A(7, 'az', True)), ruzgar=(A(8, 'rüzgâr') - .25, A(8, 'yetiyor') + .2), yatik=(A(8, 'yetiyor') + .2, A(9, 'yatıyor')), yatis=(A(9, 'yatıyor'), A(9, 'yatıyor', True)),
    giren=(A(9, 'deliklerinden'), A(9, 'su') - .15), su=(A(9, 'su') - .15, A(9, 'su', True) + .05), dolan=(A(9, 'su', True) + .05, A(9, 'doluyor', True) + .05), metre=(A(10, 'bin') - .15, A(10, 'metre', True) - .1), metrealt=(A(10, 'metre', True) - .1, A(10, 'sürüyor', True)))
# kamera durakları: (başlangıç, bitiş, x, y, genişlik); aralarda ~0,45 sn'lik hızlı geçiş
DURAK = [(0, A(0, 'sekiz') + .2, 1560, 780, 2380), (A(1), A(1, 'gemilerinden'), 1520, 1900, 2560), (A(1, 'biri'), A(1, 'açılıyor', True) - .25, 1480, 1700, 2640), (A(2) + .05, A(2, 'vasa', True), 2130, 1500, 2300), (A(3, 'altmış') - .15, A(3, 'var', True), 2170, 2200, 2240), (A(4, 'ilk'), A(5, son=True) + .1, 1650, 2550, 3180),
    (A(6, 'ağırlık') - .15, A(7, 'kat', True) - .1, 865, 4500, 1430), (A(7, 'taş') - .1, A(7, 'az', True) + .1, 865, 4500, 1430), (A(8, 'rüzgâr') - .2, A(9, 'yatıyor', True) - .1, 2370, 4720, 1690), (A(9, 'deliklerinden'), A(9, 'doluyor', True) - .1, 2440, 4720, 1690), (A(10, 'bin') - .1, A(10, 'sürüyor') + .2, 1650, 4850, 2700), (SURE - 1.15, SURE, 1650, 2933, 3298)]
KAMERA = [q for i, (a, b, x, y, w) in enumerate(DURAK) for q in ((a, x, y + UST, w * 1.02), (b, x, y + UST, w * .98 if i < len(DURAK) - 1 else w))]
assert all(a[0] < b[0] for a, b in zip(KAMERA, KAMERA[1:])), KAMERA


def zemin():
    T = Tahta(W, H, 3); o = dict(net=0, p=.9); T.eski_ders(yaz('E = mgh', 500, 2700, 330, kal=40, tohum=2, **o) + yaz('ders 4', 1900, 3800, 300, kal=40, tohum=4, **o) + yaz('12 x 7 = 84', 300, 5400, 300, kal=40, tohum=7, **o)); return T
