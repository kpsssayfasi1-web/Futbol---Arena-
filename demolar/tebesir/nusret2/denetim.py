"""Yazı denetimi: hiçbir yazı başka çizginin üstüne binmesin, görünürken ekrandan taşmasın, aynı anda çok yazı olmasın."""
import ders as D, video as V
from kalem3b import *
kat = lambda hs: unary_union([LineString(np.c_[h.x, h.y]).buffer(h.w / 2 + 2) if len(h.x) > 1 else Point(h.x[0], h.y[0]) for h in hs]); sorun = 0; YAZI = []
for ad, p in D.P.items():
    yz = [(b, [h for h in b[3] if h.ad == 'yazi']) for b in p['b']]; T = [(b, kat(h)) for b, h in yz if h]; sira_ = {id(b): i for i, b in enumerate(sorted(p['b'], key=lambda b: b[1]))}
    for b, g in T:
        kutu = box(*g.bounds).buffer(8)
        for c in p['b']:
            d = [h for h in c[3] if h.ad not in ('yazi', 'sil', 'ak') and c[0][0] != '_' and box(h.x.min() - h.w, h.y.min() - h.w, h.x.max() + h.w, h.y.max() + h.w).intersects(kutu)]
            sil_ = [Polygon(np.c_[h.x, h.y]) for e in p['b'] if sira_[id(e)] >= sira_[id(c)] for h in e[3] if h.ad == 'sil']
            if d:
                k = kat(d); k = k.difference(unary_union(sil_)) if sil_ else k
                k = k.difference(unary_union([kat([h for h in b[3] if h.ad == 'ok'])]).buffer(1)) if c is b and any(h.ad == 'ok' for h in b[3]) else k
                if k.intersection(unary_union([g.convex_hull if len(b[3]) < 9 else g]).buffer(4)).area > 60: sorun += 1; print('ÜST ÜSTE', ad, b[0], 'x', c[0], round(k.intersection(g.convex_hull).area))
        for c, g2 in T:
            if c is not b and g2.intersects(g.buffer(12)): sorun += 1; print('YAZI YAZIYA', ad, b[0], c[0])
        for s in D.SEKME:
            if s['p'] != ad or b[1] > s['b']: continue
            for t in np.arange(max(s['a'] + D.G / 2, b[1]), s['b'] - D.G / 2, .2):
                x, y, w = V.kamera(s['k'], t); h = w * 16 / 9; e = .025 * w; q = g.bounds
                if q[0] < x - w / 2 + e or q[2] > x + w / 2 - e or q[1] < y - h / 2 + .05 * h or q[3] > y + h / 2 - .16 * h: sorun += 1; print('TAŞAN', ad, b[0], round(t, 1), [round(v) for v in (q[0] - x + w / 2, x + w / 2 - q[2], q[1] - y + h / 2, y + h / 2 - q[3])]); break
            YAZI.append((ad, b[0], max(b[1], s['a']), s['b']))
        for s in (q for q in p['s'] if not q['ad'].startswith('yaprak')):
            for t in np.arange(b[1], max(c['b'] for c in D.SEKME if c['p'] == ad), .1):
                if s['once'] <= t < s['sonra']:
                    x, y, a, o = s['yol'](t); m = affinity.translate(affinity.rotate(affinity.scale(s['h']['k'], o, o, origin=(0, 0)), a, origin=(0, 0)), x, y)
                    if m.intersects(g.convex_hull): sorun += 1; print('GEMİ YAZIDA', ad, b[0], s['ad'], round(t, 1)); break
for ad, p in D.P.items():  # uzun bir hamle arkasındakileri bekletmesin
    son, geç = -9, {}
    for a, b, h, blok in V.takvim(p):
        geç[blok] = max(geç.get(blok, 0), son - a); son = max(son, b)
    for blok, g in geç.items():
        if g > .30: sorun += 1; print('GECİKEN', ad, blok, round(g, 2))
print('en çok yazı bloğu aynı anda:', max((sum(a <= t < b for _, _, a, b in YAZI), t) for t in np.arange(0, D.SURE, .25)), '| sorun:', sorun)
