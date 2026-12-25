"""Geminin enine kesiti: güverteler, toplar, dipteki taşlar. Öğretmenin tahtaya çizdiği anlatım çizimi."""
import numpy as np
from motor import Hamle
from gemi import egri


EKSEN = .122  # namlu ekseninin güverteden yüksekliği


def kesit(cx, su, b, genis=1.0, kat=2, tas=.30, yat=0.0, kalin=44, tohum=2, delik=True):
    """cx, su: ortası ve su çizgisi (piksel); b: birim; kat: top güvertesi sayısı; tas: dipteki taşların üst seviyesi; yat: yatma açısı"""
    r = np.random.default_rng(tohum); a = np.radians(yat); don = np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]]); ust = -.52 - .36 * kat; H = []
    def G(P): P = np.asarray(P, float) * [genis, 1]; return P @ don.T * b + [cx, su]
    def h(P, w, p=.92, renk='beyaz', ad='kesit', **o): H.append(Hamle(G(P), w, p, renk, r.integers(1 << 24), ad=ad, **{'net': .55 if o.get('kati', 1) > .9 else 0, **o}))
    yan = np.array([(.50, ust), (.53, ust + .25), (.63, -.32), (.68, .04), (.60, .40), (.36, .64), (.09, .75)]); dis = egri(*yan, n=90); ic = egri(*(yan * [.875, 1] + np.linspace(0, -.075, 7)[:, None] * [0, 1]), n=90)
    tar = dict(kati=.8, cizgili=.34, yass=.1, uclar=False)
    kats = [-.16 - .36 * i for i in range(kat)]
    def parcali(E, m, w, p):  # lumboz açıklığında borda çizgisi kesilir
        g = np.min([np.abs(E[:, 1] - (y - EKSEN)) for y in kats], 0) > .068; k = np.flatnonzero(np.diff(np.r_[0, g.astype(int), 0]))
        for a0, b0 in zip(k[::2], k[1::2]):
            if b0 - a0 > 2: h(E[a0:b0] * m, w, p)
    for s in (1, -1):  # borda kalınlığı: kısa çapraz taramalar
        m = [s, 1]
        for i in range(2, 88, 3):
            if min(abs(dis[i, 1] - (y - EKSEN)) for y in kats) > .075: h(np.array([dis[i], ic[min(89, i + 3)]]) * m, 26, r.uniform(.5, .75), 'kahve', 'dolgu', **tar)
        parcali(ic, m, kalin * .42, .85); parcali(dis, m, kalin, 1.0); h(np.array([[.505, ust], [.435, ust]]) * m, kalin * .7, .95)
    h([(-.10, .735), (-.085, .87), (.085, .87), (.10, .735)], kalin * .85, .95)
    def icx(y): return np.interp(y, ic[:, 1], ic[:, 0])
    for y in [.16] + kats: h([(-icx(y), y), (icx(y), y + .004)], kalin * .55, .9, 'turuncu')
    for y in [ust + .16]: h([(-icx(y), y), (icx(y), y)], kalin * .5, .88, 'turuncu')
    h([(0, .16), (0, .66)], kalin * .34, .6, 'turuncu')
    for y in kats:  # toplar: ağza doğru incelen namlu, tekerlekli kundak
        for s in (1, -1):
            x = np.interp(y, dis[:, 1], dis[:, 0]); m = [s, 1]; n0, n1 = x - .36, x + .17; yo = y - EKSEN
            for f, p in ((-.026, .95), (-.006, .75), (.014, .40)): h(np.array([(n0 + .02, yo + f), (n1 - .02, yo + f * .75)]) * m, 20, p, 'beyaz', 'top', **tar)
            h(np.array([(n1, yo - .034), (n0 + .16, yo - .047), (n0, yo - .050)]) * m, kalin * .5, .97, ad='top'); h(np.array([(n1, yo + .034), (n0 + .16, yo + .045), (n0, yo + .048)]) * m, kalin * .5, .97, ad='top')
            h(np.array([(n1 + .004, yo - .050), (n1 + .004, yo + .050)]) * m, kalin * .62, 1, ad='top'); h(egri((n0, yo - .05), (n0 - .028, yo), (n0, yo + .048), n=16) * m, kalin * .5, .97, ad='top'); h(np.array([(n0 - .03, yo), (n0 - .062, yo + .002)]) * m, kalin * .6, 1, ad='top')
            h(np.array([(n0 - .03, y - .052), (n0 + .10, y - .066), (n0 + .25, y - .066)]) * m, kalin * .62, .95, 'sari', 'top')
            for t0 in (.02, .20): t = np.linspace(0, 6.6, 22); h(np.stack([n0 + t0 + .026 * np.cos(t), y - .030 + .026 * np.sin(t)], 1) * m, kalin * .34, .95, 'sari', 'top')
    y = .585  # taşlar
    while y > tas:
        g = max(.05, icx(y) - .05); n = max(2, int(2 * g / .125))
        for i in range(n):
            X = -g + (i + .5) * 2 * g / n + r.normal(0, .008); R = .052 * r.uniform(.9, 1.15); t = np.linspace(.4, 6.5, 26); q = np.stack([X + R * np.cos(t) * r.uniform(1, 1.15), y + r.normal(0, .006) + R * .84 * np.sin(t)], 1)
            h([(X - R * .6, y - R * .28), (X + R * .35, y - R * .34)], 24, .62, 'beyaz', 'tas', **tar); h(q, kalin * .34, .92, ad='tas')
        y -= .098
    kesit.ic = G(np.vstack([ic, (ic * [-1, 1])[::-1]]))  # iç boşluğun çevresi (su doldurmak için)
    return H, G


def su_yan(x0, x1, y, w=42, tohum=4, derin=190):
    r = np.random.default_rng(tohum); x = np.linspace(x0, x1, 60); H = []
    for i in range(int(12 * derin / 190)): f = r.uniform(0, 1); L = r.uniform(.45, .8) * (x1 - x0); a = r.uniform(x0, x1 - L); H.append(Hamle([[a, y + 26 + f * derin], [a + L, y + 24 + f * derin]], r.uniform(26, 38), np.array([.15, .6, .55, .1]) * (1 - .45 * f), 'mavi', r.integers(1 << 24), kati=.8, cizgili=.35, yass=.1, uclar=False, ad='su'))
    return H + [Hamle(np.stack([x, y + 9 * np.sin((x - x0) / 42)], 1), w, .95, 'mavi', r.integers(1 << 24), ad='su')]
