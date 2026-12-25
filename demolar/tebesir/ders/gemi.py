"""Vasa'nın gerçek oranlı 3B modeli (yarım gövde boyu = 1 birim ~ 23,5 m) ve ondan çıkan tebeşir hamleleri.
Görünmeyen çizgiler derinlik haritasıyla ayıklanır; tonlama yüzeyin kıvrımını izleyen tebeşir taramasıdır."""
import numpy as np, cv2, numba as nb
from motor import Hamle

ISIK = np.array([-0.35, 0.62, 0.70]); ISIK /= np.linalg.norm(ISIK)


@nb.njit(cache=True)
def _ucgen(P, F, Z, B, kim):
    H, W = Z.shape
    for f in range(len(F)):
        a, b, c = P[F[f, 0]], P[F[f, 1]], P[F[f, 2]]; al = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(al) < 1e-9: continue
        for y in range(max(0, int(min(a[1], b[1], c[1]))), min(H, int(max(a[1], b[1], c[1])) + 2)):
            for x in range(max(0, int(min(a[0], b[0], c[0]))), min(W, int(max(a[0], b[0], c[0])) + 2)):
                u = ((b[0] - x) * (c[1] - y) - (c[0] - x) * (b[1] - y)) / al; v = ((c[0] - x) * (a[1] - y) - (a[0] - x) * (c[1] - y)) / al; w = 1 - u - v
                if u < -1e-6 or v < -1e-6 or w < -1e-6: continue
                z = u * a[2] + v * b[2] + w * c[2]
                if z < Z[y, x]: Z[y, x] = z; B[y, x] = kim


class Kamera:
    def __init__(k, W, H, az=38, yuk=9, uzak=7.2, merkez=(0.05, 0.95, 0), olcek=1000, orta=(1350, 1000)):
        a, e = np.radians(az), np.radians(yuk); k.W, k.H, k.olcek, k.orta = W, H, olcek, orta
        ileri = -np.array([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)]); k.goz = np.array(merkez) - ileri * uzak
        sag = np.cross(ileri, [0, 1, 0]); sag /= np.linalg.norm(sag); k.R = np.stack([sag, -np.cross(sag, ileri), ileri]); k.uzak = uzak

    def __call__(k, p):
        q = (np.asarray(p, float) - k.goz) @ k.R.T; z = q[..., 2]; s = k.olcek * k.uzak / z
        return np.stack([k.orta[0] + q[..., 0] * s, k.orta[1] + q[..., 1] * s, z], -1)


# --- gövde biçimi -------------------------------------------------------------------------------
def kupeste(x):  # borda üst kenarı
    return np.interp(x, [-1.02, -.80, -.78, -.52, -.50, -.22, .1, .42, .46, .78, 1.0], [.70, .62, .53, .47, .37, .315, .285, .30, .36, .39, .43])
def yari_en(x, y):
    t = np.clip(x, -1.05, 1); arka = 0.165 + 0.085 * np.clip((t + 1.0) / 0.75, 0, 1) ** 0.7; on = np.clip(1 - np.clip((t - .12) / (.80 + .16 * np.clip(y / .4, 0, 1)), 0, 1) ** 2.3, 0, 1) ** .62
    dar = 1 - 0.34 * np.clip((y - .1) / .6, 0, 1) ** 1.2; return np.where(t < .12, arka, .25 * on) * dar * np.where(y < 0, 1 + y * .8, 1)
def bodoslama(y): return .80 + .19 * np.clip(y / .42, 0, 1.2) ** .62  # öne yatık, yuvarlak burun
def hat(x): return np.where(x < .1, .285 + .19 * ((x - .1) / 1.1) ** 2, .285 + .15 * ((x - .1) / .9) ** 2)  # kuşakların düzgün kavsi
def bordaP(u, v, yan=1):  # u: kıç 0 -> baş 1, v: su çizgisi 0 -> küpeşte 1
    u, v = np.broadcast_arrays(np.asarray(u, float), np.asarray(v, float)); x0 = -1.0 + u * 1.92; y = v * kupeste(x0); x = -1.0 - .05 * v + u * (bodoslama(y) + 1.0 + .05 * v)
    return np.stack([x, y, yan * yari_en(x, y)], -1)


def bordaY(u, f, yan=1):  # f: düzgün kavise göre yükseklik
    u = np.asarray(u, float); x = -1 + u * 1.92; return bordaP(u, np.clip(np.asarray(f) * hat(x) / kupeste(x), -.2, 1.0), yan)


class Cizim:
    def __init__(c, kam, tohum=5):
        c.k = kam; c.Z = np.full((kam.H, kam.W), 1e9); c.B = np.zeros((kam.H, kam.W), np.int32); c.ad = {}; c.h = []; c.r = np.random.default_rng(tohum); c.bos = np.zeros((kam.H, kam.W), np.uint8)

    def ag(c, ad, G):  # G: n x m x 3 yüzey
        n, m = G.shape[:2]; i = np.arange(n * m).reshape(n, m); F = np.concatenate([np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:]], -1).reshape(-1, 3), np.stack([i[:-1, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 3)])
        c.ad.setdefault(ad, len(c.ad) + 1); _ucgen(c.k(G).reshape(-1, 3), F, c.Z, c.B, c.ad[ad])

    def hazir(c, bosluk=11): c.Zy = cv2.erode(c.Z.astype(np.float32), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (bosluk * 2 + 1,) * 2))

    def cizgi(c, P, w, p=.85, renk='beyaz', kim='', gizle=True, pay=.03, el=1.0, genel=False, **o):
        """3B eğriyi görünür parçalarına ayırıp hamle yapar."""
        P = np.asarray(P, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; n = 260; q = np.linspace(0, d[-1], n); P = np.stack([np.interp(q, d, P[:, i]) for i in range(3)], 1); S = c.k(P)
        p = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, np.size(p)), np.atleast_1d(p)) if np.size(p) > 1 else np.full(n, float(p)); X = np.clip(S[:, 0].astype(int), 0, c.k.W - 1); Y = np.clip(S[:, 1].astype(int), 0, c.k.H - 1)
        gor = np.ones(n, bool)
        if gizle: gor &= S[:, 2] <= (c.Zy if genel else c.Z)[Y, X] + pay
        gor &= c.bos[Y, X] == 0; faz = c.r.uniform(0, 9, 4); t = q / max(d[-1], 1e-6); boy = np.hypot(*(S[-1, :2] - S[0, :2])); gen = min(boy * .004, 3.2) * el
        S = S[:, :2] + np.stack([np.sin(t * 7 + faz[0]) + .5 * np.sin(t * 17 + faz[1]), np.sin(t * 6 + faz[2]) + .5 * np.sin(t * 19 + faz[3])], 1) * gen
        k = np.flatnonzero(np.diff(np.r_[0, gor.astype(int), 0])); c_ = []
        for a, b in zip(k[::2], k[1::2]):
            if b - a < 3 or np.hypot(*np.diff(S[a:b], axis=0).T).sum() < w * .5: continue
            c_.append(Hamle(S[a:b], w, p[a:b], renk, c.r.integers(1 << 24), ad=kim, **{'net': .55 if w >= 18 and o.get('kati', 1) > .9 else 0, **o}))
        c.h += c_; return c_

    def duz(c, S, w, p=.85, renk='beyaz', kim='', **o): h = Hamle(S, w, p, renk, c.r.integers(1 << 24), ad=kim, **o); c.h.append(h); return h


def egri(*p, n=60):
    """Verilen noktalardan geçen yumuşak eğri (Catmull-Rom)."""
    p = np.asarray(p, float); q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); o = []
    for i in range(1, len(q) - 2):
        t = np.linspace(0, 1, max(4, n // (len(p) - 1)), endpoint=i == len(q) - 3)[:, None]; a, b, c, d = q[i - 1:i + 3]
        o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(o)


def yelken(x, y0, y1, g0, g1, sis=.17, aci=0.0, n=30, m=24):
    """Kare yelken: x direk, y0 alt, y1 üst, g yarı genişlikler; rüzgârla öne doğru şişer. -> n x m x 3"""
    v, u = np.meshgrid(np.linspace(0, 1, n), np.linspace(-1, 1, m), indexing='ij'); g = g1 + (g0 - g1) * v; y = y1 + (y0 - y1) * v + .055 * (1 - u * u) * v ** 2 * 1.3
    kar = sis * np.sin(np.pi * np.clip(v * .86 + .06, 0, 1)) ** .8 * (1 - .72 * np.abs(u) ** 2.2) ; z = u * g * (1 - .05 * np.sin(np.pi * v)); a = np.radians(aci)
    return np.stack([x + .035 + kar * np.cos(a) + z * np.sin(a), y, z * np.cos(a) - kar * np.sin(a)], -1)


def normal(G): a = np.gradient(G, axis=0); b = np.gradient(G, axis=1); n = np.cross(a, b); return n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9)


def gemi(kam, kalin=46):
    c = Cizim(kam); K = kalin; goz = kam.goz
    u, v = np.meshgrid(np.linspace(0, 1, 90), np.linspace(-.12, 1, 26), indexing='ij'); Gy = bordaP(u, v, 1); Gu = bordaP(u, v, -1); c.ag('borda', Gy); c.ag('uzak', Gu)
    ux = np.linspace(.0, .985, 60); D1 = bordaP(ux, .86, 1); D2 = bordaP(ux, .86, -1); c.ag('guverte', np.stack([D1, D2], 1))
    ay = np.linspace(0, 1, 12); K1 = bordaP(0, ay, 1); K2 = bordaP(0, ay, -1); c.ag('ayna', np.stack([K1, K2], 1))
    # baş süsü (mahmuz) ve cıvadra
    mah = egri([.93, .17, 0], [1.10, .20, 0], [1.24, .27, 0], [1.30, .35, 0]); mahU = egri([.98, .33, 0], [1.10, .29, 0], [1.22, .33, 0], [1.29, .38, 0]); c.ag('mahmuz', np.stack([mah, mahU], 1) + [0, 0, .012])
    direk = {'ana': ([-.06, .2, 0], [-.10, 2.02, 0]), 'on': ([.62, .3, 0], [.66, 1.80, 0]), 'kic': ([-.66, .4, 0], [-.72, 1.42, 0]), 'civ': ([.86, .40, 0], [1.62, .80, 0])}
    def boru(a, b, r0, r1): a, b = np.array(a), np.array(b); e = (b - a) / np.linalg.norm(b - a); x = np.cross(e, [0, 0, 1.0]); x /= np.linalg.norm(x); y = np.cross(e, x); t = np.linspace(0, 1, 30)[:, None, None]; f = np.linspace(0, 2 * np.pi, 12)[None, :, None]; return a + (b - a) * t + (x * np.cos(f) + y * np.sin(f)) * (r0 + (r1 - r0) * t)
    for ad, (a, b) in direk.items(): c.ag('direk' + ad, boru(a, b, .021, .009))
    A = -16; Y = {'anaA': yelken(-.07, .62, 1.18, .50, .44, .22, A), 'anaU': yelken(-.085, 1.24, 1.70, .41, .27, .17, A), 'onA': yelken(.64, .60, 1.08, .43, .38, .19, A), 'onU': yelken(.65, 1.14, 1.54, .36, .24, .15, A)}
    s, t = np.meshgrid(np.linspace(0, 1, 26), np.linspace(0, 1, 20), indexing='ij'); q0 = np.array([-.42, .74, .05]); q1 = np.array([-.98, 1.36, -.04]); q2 = np.array([-.99, .84, .10]); ust = q0 + (q1 - q0) * s[..., None]; alt = q0 + (q2 - q0) * s[..., None]
    M = ust + (alt - ust) * t[..., None]; M[..., 2] += .11 * np.sin(np.pi * t) * np.sin(np.pi * s ** .8); Y['mizana'] = M
    for ad, G in Y.items(): c.ag(ad, G)
    kapak = []  # top lumbozları: iki sıra
    for vv, us in ((.30, np.linspace(.14, .83, 9)), (.60, np.linspace(.18, .80, 8))):
        for uu in us: kapak.append((uu, vv * hat(-1 + uu * 1.92) / kupeste(-1 + uu * 1.92)))
    c.hazir()
    for uu, vv in kapak:
        S = c.k(bordaP(np.array([uu - .0165, uu + .0165, uu + .0165, uu - .0165]), np.array([vv - .09, vv - .09, vv + .09, vv + .09]) * (.285 / kupeste(-1 + uu * 1.92))))[:, :2]; cv2.fillPoly(c.bos, [S.astype(np.int32)], 1)
    su = c.k([0, .012, .25])[1]; c.bos[int(su):] = 1; lumboz = c.bos.copy(); dol = dict(kati=.8, cizgili=.34, yass=.10, uclar=False)
    dal = {}
    # 1) taslak: çok hafif yerleştirme çizgileri
    basla = len(c.h); c.bos[:] = 0
    for G in Y.values(): c.cizgi(np.vstack([G[0, [0, -1]], G[-1, [-1, 0]], G[0, :1]]), 9, .30, gizle=False)
    c.cizgi(bordaP(np.linspace(0, 1, 50), 1.0), 9, .30, gizle=False); c.cizgi(bordaP(np.linspace(0, 1, 50), 0.0), 9, .3, gizle=False); c.cizgi([[-.10, .1, 0], [-.10, 2.06, 0]], 9, .3, gizle=False); c.cizgi([[.63, .1, 0], [.66, 1.85, 0]], 9, .3, gizle=False)
    dal['taslak'] = (basla, len(c.h)); c.bos[:] = lumboz
    # 2) gövde tonu: kaplama tahtaları boyunca, ışık alan yerde bastırarak
    basla = len(c.h); N = normal(Gy); N *= np.sign((N * (goz - Gy)).sum(-1, keepdims=True)); uu = np.linspace(0, 1, 90)
    for i, vv in enumerate(np.linspace(.03, 1.62, 33)):
        xx = -1 + uu * 1.92; oy = vv * hat(xx) / kupeste(xx); j = np.clip(((oy + .12) / 1.12 * 25).astype(int), 0, 25); isik = np.clip(N[np.arange(90), j] @ ISIK, 0, 1); ton = .16 + .60 * isik ** 1.4; ton *= .62 + .42 * np.clip(vv, 0, 1); ton = np.where(oy > .975, 0, ton); ton *= np.interp(uu, [0, .08, .55, .9, 1], [.75, 1.05, 1.0, .8, .5])
        c.cizgi(bordaY(uu, vv), 32, ton * (1 + .16 * np.sin(i * 2.3)), 'kahve' if vv < .74 else 'turuncu', 'govde', pay=.02, **dol)
    dal['govdeton'] = (basla, len(c.h)); basla = len(c.h)
    # 3) gövde hatları
    for vv, w, p, rn in ((.0, K * .7, .8, 'beyaz'), (.14, K * .40, .72, 'turuncu'), (.455, K * .55, .9, 'sari'), (.78, K * .55, .9, 'sari')): c.cizgi(bordaY(uu, vv), w, p, rn, 'govde', pay=.03)
    ku = np.linspace(0, 1, 260); c.cizgi(bordaP(ku, 1.0), K, 1.0, 'beyaz', 'govde', pay=.03)
    c.cizgi(np.vstack([bordaP(1, np.linspace(0, 1, 20))]), K, 1, kim='govde', gizle=False); c.cizgi(bordaP(0, np.linspace(0, 1, 20)), K, 1, kim='govde', pay=.05)
    for x in (.0785, .115, .15): pass
    c.cizgi(mah, K * .8, .95, kim='govde', pay=.05); c.cizgi(mahU, K * .62, .9, kim='govde', pay=.05); c.cizgi(egri([1.24, .30, 0], [1.33, .40, 0], [1.37, .37, 0], [1.33, .31, 0], n=30), K * .8, .95, 'sari', 'govde', gizle=False)
    for x in np.linspace(1.02, 1.2, 4): c.cizgi([[x, np.interp(x, mah[:, 0], mah[:, 1]), 0], [x + .02, np.interp(x, mahU[:, 0], mahU[:, 1]), 0]], K * .35, .8, 'sari', 'govde', gizle=False)
    dal['govde'] = (basla, len(c.h)); basla = len(c.h)
    # kıç kasarası süsleri ve küpeşte babaları
    for x in np.linspace(.02, .235, 7): c.cizgi(bordaP(x, np.linspace(.77, .985, 8)), K * .30, .85, 'sari', 'sus')
    c.cizgi(bordaP(np.linspace(0, .245, 20), .87), K * .30, .8, 'sari', 'sus')
    for x in np.linspace(.29, .70, 15): c.cizgi(bordaP(x, np.linspace(.80, 1.0, 6)), K * .24, .7, 'beyaz', 'sus')
    # lumbozlar: karanlık delik, kenarı ve yukarı açılmış kırmızı kapağı
    c.bos[:] = 0; c.bos[int(su):] = 1
    for u0, v0 in kapak:
        g = .0165; h = .09 * (.285 / kupeste(-1 + u0 * 1.92)); a = bordaP(u0 - g, v0 + h); b = bordaP(u0 + g, v0 + h); disa = np.array([0, .035, .05])
        for f in (.25, .75): c.cizgi([a + disa * f, b + disa * f], 15, .85, 'kirmizi', 'lumboz', pay=.08)
        c.cizgi(bordaP(np.array([u0 - g, u0 - g, u0 + g, u0 + g]), np.array([v0 + h, v0 - h, v0 - h, v0 + h])), K * .30, .9, 'beyaz', 'lumboz', pay=.05)
    dal['lumboz'] = (basla, len(c.h)); basla = len(c.h)
    # 4) direkler, serenler, halatlar
    for ad, (a, b) in direk.items():
        a, b = np.array(a), np.array(b); c.cizgi([a, b], K * (.62 if ad != 'civ' else .8), .95, kim='direk', pay=.035)
    for x, ys in ((-.075, 1.18), (-.085, 1.70), (.64, 1.08), (.65, 1.54)):
        g = {1.18: .50, 1.70: .32, 1.08: .43, 1.54: .28}[ys]; a = np.radians(A); c.cizgi([[x + .03 - g * np.sin(a), ys + .012, -g * np.cos(a)], [x + .03 + g * np.sin(a), ys + .012, g * np.cos(a)]], K * .72, .95, 'turuncu', 'direk', pay=.09)
    c.cizgi([[-.36, .67, .05], [-1.02, 1.41, -.04]], K * .6, .95, 'turuncu', 'direk', pay=.09)
    ip = dict(genel=True, pay=.012, el=.4)
    for x0, y, xs in ((-.09, 1.24, (-.30, -.245, -.19, -.135)), (.65, 1.14, (.42, .47, .52, .57)), (-.70, 1.02, (-.80, -.76, -.72))):
        for x in xs: uq = (x + 1) / 1.92; c.cizgi([bordaP(uq, .96), [x0, y, 0]], 11, .8, kim='halat', **ip)
        for f in (.14, .27, .40, .53): P = [bordaP((x + 1) / 1.92, .96) * (1 - f) + np.array([x0, y, 0]) * f for x in (xs[0], xs[-1])]; c.cizgi(P, 8, .7, kim='halat', **ip)
    for a, b in (((-.10, 1.98, 0), (.655, 1.16, 0)), ((.66, 1.77, 0), (1.60, .80, 0)), ((.65, 1.12, 0), (1.28, .63, 0)), ((-.72, 1.40, 0), (-.09, .66, 0))): c.cizgi([a, b], 12, .85, kim='halat', **ip)
    dal['direk'] = (basla, len(c.h)); basla = len(c.h)
    # 5) yelkenler: kumaşın kıvrımı boyunca dikey tarama + kalın dış çizgi
    for ad, G in Y.items():
        kim = 'yelken' + ad; kod = c.ad[ad]; n = normal(G); n *= np.sign((n * (goz - G)).sum(-1, keepdims=True)); L = np.clip(n @ ISIK, 0, 1); L = (L - L.min()) / max(np.ptp(L), 1e-6); R = 34
        if ad == 'mizana': G2, L2 = G.transpose(1, 0, 2), L.T
        else: G2, L2 = G, L
        m = G2.shape[1]; gen = np.linalg.norm(np.diff(c.k(G2[G2.shape[0] // 2])[:, :2], axis=0), axis=1).sum(); say = max(5, int(gen / (R * .62)))
        for q in np.linspace(.02, .98, say):
            f = q * (m - 1); i = min(int(f), m - 2); f -= i; P = G2[:, i] * (1 - f) + G2[:, i + 1] * f; l = L2[:, i] * (1 - f) + L2[:, i + 1] * f; dv = np.linspace(0, 1, len(P))
            ton = (.24 + .66 * l ** 1.2) * np.interp(dv, [0, .07, .16, .85, 1], [.45, .75, 1, 1, .72]) * (1 + .20 * np.sin(q * 23 + dv * 2.0)); c.cizgi(P, R, np.clip(ton, .04, .9), 'beyaz', kim, pay=.012, **dol)
        if ad != 'mizana':
            for q in (.33, .66): c.cizgi(G[:, int(q * (m - 1))], 13, .6, kim=kim, pay=.02)
            c.cizgi(G[int(len(G) * .30)], 13, .6, kim=kim, pay=.02)
            kn = [G[:, 0], G[-1], G[::-1, -1]]
        else: kn = [G[:, -1], G[-1]]
        for P in kn: c.cizgi(P, K, [1, .92, 1], kim=kim, pay=.12, genel=False)
        dal[kim] = (basla, len(c.h)); basla = len(c.h)
    # 6) flamalar
    for tepe, boy in ((direk['ana'][1], .42), (direk['on'][1], .34), (direk['kic'][1], .28)):
        t = np.linspace(0, 1, 40); tp = np.array(tepe)
        for dy, rn in ((-.012, 'mavi'), (-.045, 'sari'), (-.078, 'mavi')): c.cizgi(tp + np.stack([t * boy, dy * (1 - .55 * t) + .028 * np.sin(t * 8) * t + .02, t * .10], 1), 24 , np.array([.95, .85, .6]), rn, 'flama', gizle=False)
    dal['flama'] = (basla, len(c.h)); return c, dal


def deniz(c, su_y, x0, x1, derin=300, tohum=8):
    """Çizilmiş geminin önüne su: yatay geniş geçişler, tepede kalın hat, gövde yansıması."""
    r = np.random.default_rng(tohum); H = []
    def y_on(x): return su_y + 16 * np.sin((x - x0) / 118) + 9 * np.sin((x - x0) / 47 + 1)
    for i in range(46):
        f = (i / 45) ** 1.15; y = su_y + 26 + f * derin; L = r.uniform(.22, .55) * (x1 - x0) * (1 - .45 * f); a = r.uniform(x0 + 110 * f, x1 - L - 110 * f); t = np.linspace(0, 1, 40)
        H.append(Hamle(np.stack([a + t * L, y + np.sin(t * 9 + r.uniform(0, 6)) * 8 * (1 + f)], 1), r.uniform(26, 44), np.array([.12, .55, .62, .45, .1]) * r.uniform(.65, 1.1) * (1 - .4 * f), 'mavi', r.integers(1 << 24), kati=.8, cizgili=.35, yass=.1, uclar=False, ad='su'))
    for i in range(15):
        f = r.uniform(.05, .85); y = su_y + 30 + f * derin; L = r.uniform(110, 330); a = r.uniform(x0 + 100, x1 - L - 100); t = np.linspace(0, 1, 30); H.append(Hamle(np.stack([a + t * L, y - 13 * np.sin(np.pi * t) ** 2 + 5 * np.sin(t * 7)], 1), r.uniform(12, 20), np.array([.3, .9, .85, .3]), 'beyaz', r.integers(1 << 24), ad='su'))
    x = np.linspace(x0, x1, 160); k = [x0, x0 + (x1 - x0) * .37, x0 + (x1 - x0) * .70, x1]
    for a, b in zip(k[:-1], k[1:]): m = (x >= a - 25) & (x <= b + 25); H.append(Hamle(np.stack([x[m], y_on(x[m])], 1), 46, np.array([.7, .95, .9, .75]), 'mavi', r.integers(1 << 24), ad='su'))
    return H
