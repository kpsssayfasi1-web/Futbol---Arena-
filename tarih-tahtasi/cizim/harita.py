"""Gerçek kıyı çizgisinden (GSHHG, kiyi.json) harita. Boğaz haritası dikey ekrana sığsın diye çevrilir; kuzey oku haritada durur."""
import json, os
from kalemler import *
_K = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kiyi.json')))
COS = float(np.cos(np.radians(40.1)))


class Harita:
    def __init__(h, kaynak, merkez, orta, olcek, cevir=0.0, cerceve=None, sade=2.0):
        """merkez: (boylam, enlem) tahtada orta noktasına gelir; olcek: derece enlem başına piksel; cevir: derece, saat yönünün tersine."""
        h.m, h.o, h.s, h.a = merkez, orta, olcek, np.radians(cevir); h.c = Polygon(cerceve) if cerceve is not None else None
        kara = unary_union([make_valid(Polygon(h(np.array(q['dis'])))) for q in _K[kaynak]]); h.kara = make_valid(kara.simplify(sade)); h.kara = h.kara.intersection(h.c) if h.c is not None else h.kara; h.deniz = h.c.difference(h.kara) if h.c is not None else None

    def __call__(h, P):
        P = np.asarray(P, float); q = (P - h.m) * (COS, 1) * h.s; x, y = q[..., 0], q[..., 1]; return np.stack([h.o[0] + x * np.cos(h.a) - y * np.sin(h.a), h.o[1] - (x * np.sin(h.a) + y * np.cos(h.a))], -1)

    def kiyi(h, w=13, enaz=60, tohum=1):
        """Kıyı kontürü: çerçeve kenarı çizilmez."""
        c = h.kara.boundary; c = c.intersection(h.c.buffer(-3)) if h.c is not None else c; L = []
        from shapely.ops import linemerge
        c = linemerge(c) if c.geom_type != 'LineString' else c
        for i, q in enumerate(sorted(_cizgiler(c), key=lambda q: -q.length)):
            if q.length > enaz: P = np.array(q.coords); P = P if P[0][1] > P[-1][1] else P[::-1]; L += ciz(P, w, 'siyah', tohum + i, .5)
        return L

    def bant(h, en=110, w=30, renk='toprak', aci=-35, tohum=1, sik=.92):
        """Kara, kıyı boyunca taranır (öğretmen haritası)."""
        c = h.kara.boundary; c = c.intersection(h.c.buffer(-3)) if h.c is not None else c; return boya(h.kara.intersection(c.buffer(en)), renk, w, aci, tohum=tohum, sik=sik)

    def su(h, en=(20, 44), w=7, tohum=1):
        """Kıyıya koşut ince mavi su çizgileri."""
        L = []
        for i, e in enumerate(en):
            c = h.kara.buffer(e).boundary.intersection((h.deniz if h.deniz is not None else c).buffer(-6)).simplify(2)
            for j, q in enumerate(_cizgiler(c)):
                if q.length > 70: L += kesikli(np.array(q.coords), w, 'acikmavi', 150, 60, tohum + i * 50 + j, False)
        for q in L: q.ad_dolgu = True
        return L


from kalemler import _cizgiler
def dikdortgen(x0, y0, x1, y1): return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
