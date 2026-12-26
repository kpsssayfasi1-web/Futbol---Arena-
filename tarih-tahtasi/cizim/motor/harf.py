"""Kanala özgü öğretmen el yazısı: her harf gerçek tebeşir hamleleriyle, her seferinde biraz farklı yazılır.
Ölçü: 0 = büyük harf tepesi, 100 = satır çizgisi, 40 = küçük harf tepesi."""
import json, os, numpy as np
from motor import Hamle
from gemi import egri
_B = json.load(open(os.path.join(os.path.dirname(__file__), 'buyuk.json')))
D, E = 0, 1  # düz / eğri hamle
gb = (E, (45, 50), (27, 40), (8, 54), (5, 78), (18, 99), (35, 92), (45, 66)); ced = lambda x: (E, (x, 101), (x + 7, 110), (x, 121), (x - 12, 119)); nok = lambda x, y=17: (D, (x - 2, y - 2), (x + 2, y + 3))
K = {'a': (55, gb, (E, (46, 42), (45, 82), (50, 99), (59, 95))), 'b': (54, (D, (9, 0), (7, 98)), (E, (8, 62), (24, 41), (45, 49), (50, 74), (35, 98), (8, 94))), 'c': (46, (E, (45, 51), (28, 40), (8, 55), (6, 82), (24, 100), (46, 89))),
 'd': (56, (E, (46, 52), (28, 40), (8, 55), (6, 82), (20, 100), (38, 91), (46, 68)), (E, (49, 0), (47, 60), (48, 92), (56, 98))), 'e': (48, (E, (7, 71), (30, 68), (44, 57), (34, 41), (14, 46), (5, 72), (14, 97), (32, 99), (47, 88))),
 'f': (36, (E, (42, 9), (30, 0), (19, 14), (17, 58), (15, 101)), (D, (1, 45), (37, 41))), 'g': (54, gb, (E, (47, 42), (46, 98), (38, 126), (20, 131), (3, 119))), 'h': (54, (D, (9, 0), (7, 100)), (E, (8, 66), (24, 43), (41, 47), (45, 70), (45, 100))),
 'ı': (22, (E, (8, 42), (7, 80), (12, 99), (23, 94))), 'j': (24, (E, (19, 42), (18, 106), (8, 127), (-7, 122)), nok(20)), 'k': (46, (D, (9, 0), (7, 100)), (D, (42, 43), (10, 75)), (D, (19, 67), (47, 100))), 'l': (24, (E, (10, 0), (8, 78), (13, 99), (25, 93))),
 'm': (76, (D, (8, 42), (7, 100)), (E, (8, 64), (21, 42), (34, 48), (37, 72), (36, 100)), (E, (37, 65), (51, 42), (65, 48), (68, 72), (68, 100))), 'n': (53, (D, (8, 42), (7, 100)), (E, (8, 66), (24, 42), (40, 47), (45, 70), (45, 100))),
 'o': (54, (E, (32, 40), (12, 49), (4, 73), (16, 97), (34, 98), (50, 76), (44, 49), (26, 40))), 'p': (54, (D, (8, 42), (6, 133)), (E, (8, 60), (26, 40), (46, 50), (49, 76), (33, 99), (8, 92))), 'r': (37, (D, (8, 42), (7, 100)), (E, (8, 68), (20, 46), (38, 43))),
 's': (42, (E, (39, 49), (22, 40), (7, 50), (15, 66), (33, 74), (38, 89), (21, 101), (2, 92))), 't': (37, (E, (20, 12), (17, 76), (22, 98), (38, 93)), (D, (1, 45), (37, 41))), 'u': (56, (E, (8, 42), (6, 76), (17, 99), (35, 93), (46, 70)), (E, (48, 42), (46, 82), (50, 99), (58, 95))),
 'v': (48, (D, (3, 42), (23, 100), (47, 41))), 'y': (50, (D, (4, 42), (25, 95)), (E, (48, 41), (30, 88), (17, 122), (2, 130))), 'z': (46, (D, (4, 45), (42, 42), (4, 99), (46, 96))), 'w': (72, (D, (3, 42), (19, 100), (36, 52), (52, 100), (70, 41))), 'x': (46, (D, (4, 42), (44, 100)), (D, (43, 42), (3, 100)))}
K['i'] = K['ı'] + (nok(9),); K['ç'] = K['c'] + (ced(25),); K['ş'] = K['s'] + (ced(20),); K['ö'] = K['o'] + (nok(17), nok(38, 16)); K['ü'] = K['u'] + (nok(16), nok(39, 16)); K['ğ'] = K['g'] + ((E, (12, 13), (27, 25), (43, 11)),)
for c, t in zip('âîû', 'aıu'): K[c] = K[t] + ((D, (14, 22), (26, 8)), (D, (26, 8), (38, 22)))
for c, h in _B.items(): K[c] = (h[0], *[(D if s.get('kose') else E, *map(tuple, s['p'])) for s in h[1:]])
# net yazı: küçük harfler daha iri ve geniş, kalın çizgide içleri kapanmaz
def _ac(q, c):
    x, y = q; return (x * GEN, y) if c.isupper() or c.isdigit() or c in '?!.,:+-\'' else (x * GEN, y * .62 if y < 40 else 25 + (y - 40) * 1.25 if y <= 100 else 100 + (y - 100) * .95)
GEN = 1.12; K = {c: (h[0] * GEN, *[(s[0], *[_ac(q, c) for q in s[1:]]) for s in h[1:]]) for c, h in K.items()}
ARA, BOS = 27, 44


def en(m, b): return (sum(K[c][0] + ARA if c in K else BOS for c in m) - ARA) * b / 100


def yaz(metin, x, y, boy, renk='beyaz', kal=None, p=1.0, orta=False, tohum=1, kat=1, egim=-.045, yokus=-.004, net=1.0):
    """kat=2: başlıkta olduğu gibi harfin üstünden ikinci kez geçilir."""
    r = np.random.default_rng(tohum * 131 + len(metin)); k = boy / 100; w = kal or boy * .20; X = x - (en(metin, boy) / 2 if orta else 0); X0 = X; H = []
    for c in metin:
        if c not in K: X += BOS * k; continue
        dy = r.normal(0, .8) + yokus * (X - X0) / k; olc = 1 + r.normal(0, .02); ac = egim + r.normal(0, .014)
        for tur, *pt in K[c][1:]:
            P = np.array(pt, float) + r.normal(0, .5, (len(pt), 2)); P[:, 1] = (P[:, 1] - 100) * olc; Q = egri(*P, n=70) if tur == E and len(P) > 2 else P
            Q = np.stack([X + (Q[:, 0] + Q[:, 1] * ac) * k, y + (Q[:, 1] + dy) * k], 1); n = 9; bas = p * (1 + .10 * np.sin(np.linspace(0, 2.6, n) + r.uniform(0, 2))) * np.interp(np.linspace(0, 1, n), [0, .15, .8, 1], [1.05, 1, 1, .96])
            for t in range(kat):
                o = r.normal(0, w * .10, 2) if t else 0; H.append(Hamle(Q + o, w * (1 if not t else .72), bas * (1 if not t else .62), renk, r.integers(1 << 24), uc=-42, yass=.16, ad='yazi', net=net, cizgili=.10))
        X += (K[c][0] + ARA) * k
    return H


def ok(noktalar, w, renk='beyaz', uc=70, tohum=1, p=1.0):
    r = np.random.default_rng(tohum); Q = egri(*noktalar, n=60); a = np.arctan2(*(Q[-1] - Q[-8])[::-1]); H = [Hamle(Q, w, p, renk, r.integers(1 << 24), ad='ok', net=.8)]
    return H + [Hamle(np.array([Q[-1], Q[-1] - uc * np.array([np.cos(a + s), np.sin(a + s)])]), w, p, renk, r.integers(1 << 24), ad='ok', net=.8) for s in (.52, -.5)]
