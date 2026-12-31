"""Gemi dışındaki nesnelerin modelleri. Hepsi cetvel görevi görür: videoya yalnız düz görünüşlerinin çizgisi girer (cizgi.py)."""
import math, numpy as np
import modeller as M
from modeller import Model
M.RENK.update(alev=(.95, .50, .15), duman=(.62, .64, .68), kagit=(.97, .97, .95), tas=(.55, .55, .55), kum=(.85, .75, .55), pirinc=(.80, .62, .25), kopuk=(.93, .96, .98))


def levha(m, P, y0, y1, renk):
    """xz düzlemindeki çokgeni y boyunca kalınlaştırır (karşıdan görünen düz parça)."""
    n = len(P); return m.ag([(p[0], y0, p[1]) for p in P] + [(p[0], y1, p[1]) for p in P], [tuple(range(n)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], renk)
def dd(x0, z0, x1, z1, r=0.0, don=0.0):
    """Köşesi yuvarlak dikdörtgen."""
    r = max(r, 1e-3); P = np.array([(cx + r * math.cos(t), cz + r * math.sin(t)) for cx, cz, a in ((x1 - r, z1 - r, 0), (x0 + r, z1 - r, 90), (x0 + r, z0 + r, 180), (x1 - r, z0 + r, 270)) for t in np.radians(np.linspace(a, a + 90, 7 if r > .01 else 2))])
    if don: c = P.mean(0); a = math.radians(don); P = (P - c) @ np.array([[math.cos(a), math.sin(a)], [-math.sin(a), math.cos(a)]]) + c
    return P
def simit(m, c, R, r, renk, eksen='y', a0=0, a1=360, n=36, k=12):
    V, F = [], []; tam = a1 - a0 >= 360; U = np.radians(np.linspace(a0, a1, n, endpoint=not tam))
    for u in U:
        for v in np.linspace(0, 2 * np.pi, k, endpoint=False):
            q = R + r * math.cos(v); p = (q * math.cos(u), r * math.sin(v), q * math.sin(u)); p = p if eksen == 'y' else (p[1], p[0], p[2]); V.append(tuple(np.add(c, p)))
    for i in range(n if tam else n - 1): F += [(i * k + j, i * k + (j + 1) % k, ((i + 1) % n) * k + (j + 1) % k, ((i + 1) % n) * k + j) for j in range(k)]
    return m.ag(V, F, renk)
def kure(m, c, r, renk, n=26, bas=1.0): return m.torna([(r * math.sin(t) + 1e-3, -r * bas * math.cos(t)) for t in np.linspace(0, np.pi, n // 2 + 1)], c, renk=renk, n=n)


def pano():
    m = Model('pano'); levha(m, dd(-5.35, -7.1, 5.35, 7.0, .55), .4, .0, 'ahsap'); levha(m, dd(-4.72, -6.55, 4.88, 6.1, 0, -1.6), -.02, -.05, 'kagit')
    P = [(-4.75, -6.5), (3.55, -6.5), (4.75, -5.3), (4.75, 6.15), (-4.75, 6.15)]; levha(m, P, -.10, -.14, 'kagit'); levha(m, [(3.55, -6.5), (4.75, -5.3), (3.72, -5.12)], -.15, -.19, 'gri')
    levha(m, dd(-2.5, 5.75, 2.5, 6.75, .22), -.2, -.62, 'gri'); levha(m, dd(-1.9, 6.55, 1.9, 7.55, .42), -.3, -.8, 'koyu'); levha(m, dd(-2.75, 5.45, 2.75, 5.86, .16), -.2, -.95, 'koyu'); simit(m, (0, -.55, 7.75), .52, .15, 'gri')
    for x in (-1.45, 1.45): m.torna([(.24, 0), (.24, .12), (.12, .2), (1e-3, .2)], (x, -.82, 7.05), 'y', 'gri', 18)
    return m


def takvim():
    m = Model('takvim'); levha(m, dd(-5.0, -5.6, 5.0, 5.4, .3), .3, 0, 'koyu')
    for i in range(4): levha(m, dd(-4.7 + .05 * i, -5.35 + .16 * i, 4.7 - .05 * i, 4.4), -.02 - .05 * i, -.05 - .05 * i, 'kagit')
    levha(m, dd(-4.85, 2.95, 4.85, 5.15, .25), -.3, -.7, 'kirmizi')
    for x in (-3.0, 3.0): levha(m, dd(x - .34, 4.15, x + .34, 4.75, .3), -.7, -.76, 'siyah'); simit(m, (x, -.75, 5.35), .82, .17, 'gri', 'x', n=40)
    return m


def durbun():
    """Karşıdan görünen dürbün: iki büyük mercek, prizma gövdeleri, orta mil."""
    m = Model('durbun')
    for s in (-1, 1):
        m.torna([(1.9, 3.2), (2.15, 2.2), (2.15, 1.7), (2.55, 1.4), (2.62, -.8), (2.9, -.95), (2.9, -1.5), (2.55, -1.5), (2.42, -1.05), (2.36, -.9)], (0, 0, 0) if False else (s * 3.35, 0, 0), 'y', 'koyu', 56) if False else None
        def halka(prof, renk, x=s * 3.35, z=0): 
            V, F = [], []; n = 60; u = np.linspace(0, 2 * np.pi, n, endpoint=False)
            for r, y in prof: V += [(x + r * math.cos(t), y, z + r * math.sin(t)) for t in u]
            for j in range(len(prof) - 1): F += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
            return m.ag(V, F, renk)
        halka([(2.25, 3.0), (2.45, 1.0), (2.45, -.6)], 'koyu'); halka([(2.45, -.6), (3.0, -.6), (3.0, -1.7), (2.62, -1.7), (2.62, -1.1)], 'gri'); halka([(2.62, -1.12), (2.36, -1.12), (2.30, -.7)], 'siyah'); halka([(2.34, -.80), (1.9, -.94), (1.2, -1.05), (.01, -1.1)], 'cam')
        levha(m, dd(s * 2.1 - 1.9, .8, s * 2.1 + 1.9, 4.3, .8), 5.4, 2.2, 'koyu'); halka([(1.0, 7.5), (1.25, 7.0), (1.25, 5.2)], 'gri', s * 2.1, 3.0)
    levha(m, dd(-.62, -1.5, .62, 3.4, .5), 2.6, -.2, 'koyu'); levha(m, dd(-1.5, -.35, 1.5, .35, .15), 2.2, .3, 'gri'); levha(m, dd(-1.5, 1.7, 1.5, 2.4, .15), 2.2, .3, 'gri'); m.boru((0, -.55, .0), (0, .2, .0), .44, 'gri', n=26); return m


def igne():
    m = Model('igne'); m.boru((0, 0, 0), (0, 0, 2.6), .05, 'koyu', .14, n=12); m.torna([(1e-3, 2.5), (.62, 2.5), (.72, 2.7), (.55, 2.95), (.42, 3.3), (.48, 3.9), (.92, 4.3), (1.0, 4.55), (.86, 4.8), (.4, 4.95), (1e-3, 5.0)], renk='kirmizi', n=36); return m


def agirlik():
    """Demirli mayının tekerlekli ağırlığı."""
    m = Model('agirlik'); m.kutu(0, 0, .55, 5.0, 3.0, 1.5, 'gri', .35); m.kutu(0, 0, 2.05, 3.4, 2.2, .45, 'koyu', .25); m.boru((0, -1.0, 2.9), (0, 1.0, 2.9), .55, 'gri', n=24)
    for s in (-1, 1): m.kutu(0, s * 1.05, 2.4, 1.5, .16, 1.0, 'koyu')
    for x in (-1.6, 1.6): m.boru((x, -1.75, .62), (x, -1.45, .62), .62, 'koyu', n=26); m.boru((x, -1.85, .62), (x, -1.7, .62), .22, 'gri', n=16)
    for x in (-1.9, 0, 1.9): m.boru((x, -1.58, 1.55), (x, -1.48, 1.55), .13, 'siyah', n=12)
    return m


def kaya(tohum, en=1.0, yuk=1.0):
    def yap():
        from mathutils import noise, Vector; import bmesh, bpy
        m = Model(f'kaya{tohum}'); r = np.random.default_rng(tohum)
        for x, z, q in ((0, 0, 1.0), (1.25 * en, -.15, .62), (-1.15 * en, -.2, .55)):
            b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=2, radius=1); o = Vector(r.uniform(-9, 9, 3))
            for v in b.verts: n = noise.noise(v.co * 1.1 + o) * .55 + noise.noise(v.co * 2.6 + o) * .22; v.co = v.co * (1 + n); v.co.x *= en
            V = [(v.co.x * q + x, v.co.y * q - (q < 1) * .6, v.co.z * q * yuk + z) for v in b.verts]; F = [tuple(v.index for v in f.verts) for f in b.faces]; b.free(); m.ag(V, F, 'tas')
        return m
    return yap


def tabya():
    """Boğaz kıyısındaki taş tabya: burçlar, mazgallar, toplar."""
    m = Model('tabya')
    def duvar(x0, x1, z, y0, y1, renk='tas', dis=.9):
        levha(m, [(x0, 0), (x1, 0), (x1, z), (x0, z)], y0, y1, renk); n = max(2, int((x1 - x0) / (dis * 2)))
        for i in range(n): a = x0 + (x1 - x0) * (i + .5) / n - dis / 2; levha(m, [(a, z), (a + dis, z), (a + dis, z + .75), (a, z + .75)], y0, y1, renk)
    duvar(-7, 7, 3.4, 0, 1); duvar(-3.2, 3.2, 6.0, 1.5, 3)
    for x in (-7, 7):
        m.boru((x, 0, 0), (x, 0, 4.8), 1.9, 'tas', 1.75, n=30); m.boru((x, 0, 4.8), (x, 0, 5.3), 2.1, 'tas', n=30)
        for t in np.radians(np.arange(180, 361, 45)): m.kutu(x + 1.75 * math.cos(t), 1.75 * math.sin(t), 5.3, .8, .8, .75, 'tas')
    levha(m, [(-.85, 0), (.85, 0), (.85, 1.6)] + [(.85 * math.cos(t), 1.6 + .85 * math.sin(t)) for t in np.linspace(0, np.pi, 12)][1:] , -.12, .2, 'siyah')
    for x in (-4, 4): levha(m, dd(x - .55, 1.5, x + .55, 2.3), -.08, .1, 'siyah')
    m.boru((0, 2.2, 6.2), (0, 2.2, 10.2), .1, 'koyu', n=8); return m


def duman():
    """Bacadan yana savrulan duman."""
    m = Model('duman'); r = np.random.default_rng(4)
    for i in range(17): u = i / 16; q = .62 + 1.7 * u ** .8; kure(m, (-u * 12 + r.normal(0, .15), r.uniform(-.8, .8), .25 + 4.6 * u ** .6 + r.normal(0, .30) * q), q * r.uniform(.8, 1.1), 'duman')
    return m


def patlama(e):
    """Mayın patlaması, evre e (0..1): alev açılır, duman sütunu yükselir, su iki yana savrulur."""
    def yap():
        m = Model('patlama'); r = np.random.default_rng(11); a = 1 - (1 - e) ** 2.6
        for i in range(34):  # duman topakları: önce alevin üstünde, sonra yükselip genişler
            t = r.uniform(0, 1); yon = r.uniform(-1, 1); dog = .55 * t; g = np.clip((a - dog * .8) / (1 - dog * .8 + 1e-6), 0, 1)
            if g <= .02: continue
            z = (1.1 + 7.6 * t) * (.25 + .75 * g); gen = (1.9 + 1.7 * math.sin(np.pi * min(1, t * 1.02)) + .9 * t) * (.35 + .65 * g); kure(m, (yon * gen, 2.2 + r.uniform(-.8, .8), z), (.95 + .95 * r.uniform(.5, 1) + .45 * t) * (.30 + .70 * g), 'duman', 24)
        s = min(1, .35 + a * 1.1) * (1 - .38 * max(0, e - .45) / .55)
        for renk, R, ic, n, y, o in (('alev', 5.3, 3.1, 9, .2, .0), ('sari', 3.3, 1.9, 7, -.2, .15)):
            t = np.linspace(-.10 * np.pi, 1.10 * np.pi, 2 * n + 1); q = np.where(np.arange(2 * n + 1) % 2, R, ic) * r.uniform(.82, 1.12, 2 * n + 1) * s; levha(m, [(p * math.cos(u), max(-.25, p * math.sin(u) * 1.08)) for p, u in zip(q, t)], y, y - .3, renk)
        for yon in (-1, 1):  # su
            for j, (uz, yk) in enumerate(((5.6, 4.6), (4.3, 6.2), (6.4, 2.6))):
                g = np.clip(a * 1.15 - .08 * j, .05, 1); dus = max(0, e - .5) * 2; n = 15; u = np.linspace(0, 1, n); x = 1.6 + uz * u * g; z = yk * g * np.sin(np.pi * (.08 + .74 * u)) * (1 - .55 * dus * u); k = (.62 * (1 - u) ** .7 + .07) * (1 - .4 * dus)
                P = [(yon * p, max(-.2, q + w)) for p, q, w in zip(x, z, k)] + [(yon * p, max(-.25, q - w)) for p, q, w in zip(x[::-1], z[::-1], k[::-1])]; levha(m, P[::yon], -.6 - .2 * j, -.75 - .2 * j, 'kopuk')
                for d in range(3): v = r.uniform(.75, 1.25); kure(m, (yon * (1.6 + uz * g * v), -1, max(.2, yk * g * math.sin(np.pi * min(.95, .08 + .74 * v)) + r.uniform(.2, .8) - 2.5 * dus)), r.uniform(.10, .22), 'kopuk', 12)
        return m
    return yap


EVRE = np.linspace(.10, 1.0, 12) ** 1.0
M.HEPSI.update(pano=pano, takvim=takvim, durbun=durbun, igne=igne, agirlik=agirlik, kaya1=kaya(3, 1.3, .8), kaya2=kaya(8, 1.0, 1.1), kaya3=kaya(15, 1.5, .55), tabya=tabya, duman=duman, **{f'patlama{i:02d}': patlama(float(e)) for i, e in enumerate(EVRE)})
