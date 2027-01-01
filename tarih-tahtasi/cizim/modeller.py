"""Gemilerin 3B modelleri (metre; pruva +x, iskele +y, su kesimi z=0). Çizgiler bu modellerden çıkarılır (cizgi.py).
Sadeleştirilmiş ama oranları gerçeğe yakın: Bouvet ~118 m, Formidable sınıfı ~132 m, Queen Elizabeth ~196 m, Nusret ~40 m."""
import bpy, math, numpy as np
from mathutils import Matrix

RENK = dict(gri=(.60, .64, .70), koyu=(.40, .43, .50), pas=(.70, .42, .28), ahsap=(.80, .62, .40), kirmizi=(.85, .13, .16), beyaz=(.95, .95, .95), siyah=(.08, .08, .10), cam=(.75, .82, .90), sari=(.95, .75, .2))


def mal(ad):
    m = bpy.data.materials.get(ad) or bpy.data.materials.new(ad); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*RENK[ad], 1); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1; m.pass_index = list(RENK).index(ad) + 1; return m


class Model:
    def __init__(s, ad): s.ad, s.k = ad, bpy.data.collections.new(ad); bpy.context.scene.collection.children.link(s.k); s.n = 0

    def ag(s, V, F, renk, ad='p'):
        s.n += 1; me = bpy.data.meshes.new(f'{ad}{s.n}'); me.from_pydata([tuple(map(float, v)) for v in V], [], [tuple(map(int, f)) for f in F]); me.validate(); me.update()
        import bmesh; b = bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-4); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free()
        o = bpy.data.objects.new(me.name, me); me.materials.append(mal(renk)); s.k.objects.link(o); return o

    def prizma(s, P, z0, z1, renk='gri', ust=1.0, kay=0.0):
        """Taban çokgeni P (x, y); üstte ust oranında daralır, kay kadar kayar."""
        P = np.asarray(P, float); n = len(P); c = P.mean(0); Q = c + (P - c) * ust + (kay, 0); V = [(*p, z0) for p in P] + [(*q, z1) for q in Q]
        return s.ag(V, [tuple(range(n)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], renk)

    def kutu(s, x, y, z, a, b, c, renk='gri', yuv=0.0, ust=1.0, kay=0.0):
        """Merkezi (x, y), tabanı z; a x b x c. yuv: köşe yuvarlağı."""
        if yuv: r = min(yuv, a / 2 - .01, b / 2 - .01); P = [(x + sx * (a / 2 - r) + r * math.cos(t), y + sy * (b / 2 - r) + r * math.sin(t)) for sx, sy, t0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for t in np.radians(np.linspace(t0, t0 + 90, 6))]
        else: P = [(x + a / 2, y + b / 2), (x - a / 2, y + b / 2), (x - a / 2, y - b / 2), (x + a / 2, y - b / 2)]
        return s.prizma(P, z, z + c, renk, ust, kay)

    def boru(s, p, q, r, renk='gri', r2=None, n=20, ucu=True):
        p, q = np.asarray(p, float), np.asarray(q, float); d = q - p; L = np.linalg.norm(d); d /= L; a = np.cross(d, (0, 0, 1) if abs(d[2]) < .9 else (1, 0, 0)); a /= np.linalg.norm(a); b = np.cross(d, a); r2 = r if r2 is None else r2
        u = np.linspace(0, 2 * np.pi, n, endpoint=False); V = [p + r * (np.cos(t) * a + np.sin(t) * b) for t in u] + [q + r2 * (np.cos(t) * a + np.sin(t) * b) for t in u]
        F = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + ([tuple(range(n)), tuple(range(n, 2 * n))] if ucu else []); return s.ag(V, F, renk)

    def torna(s, prof, yer=(0, 0, 0), eksen='z', renk='gri', n=28):
        """(yarıçap, yükseklik) profilini döndürür."""
        V, F = [], []; u = np.linspace(0, 2 * np.pi, n, endpoint=False)
        for r, h in prof:
            for t in u: c = (r * math.cos(t), r * math.sin(t), h); V.append(tuple(np.add(yer, c if eksen == 'z' else (c[2], c[0], c[1]))))
        for j in range(len(prof) - 1): F += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
        return s.ag(V, F, renk)

    def govde(s, boy, en, borda, cekim, tumsek=0.0, mahmuz=0.0, arka=.30, on=.42, kaldir=0.0, basamak=None, alt='pas', ust='gri', kick=0.0, dik=.05):
        """Tekne: kesitlerden örülür. borda: güverte yüksekliği; tumsek: yukarıda daralma; mahmuz: su altında öne uzama; basamak=(x, dz): kıçta alçalan güverte."""
        N = 61; X = np.linspace(-1, 1, N); zs = [-cekim, -cekim * .85, -cekim * .45, 0.0, borda * .35, borda * .7, borda]; R = []
        for x in X:
            f = (1 - (max(0, (x - (1 - 2 * on)) / (2 * on))) ** 2.1) if x > 0 else (1 - (max(0, (-x - (1 - 2 * arka)) / (2 * arka))) ** 2.8); f = max(f, 0) ** .82; row = []
            for j, z in enumerate(zs):
                d = z / borda if z > 0 else 0; a = -z / cekim if z < 0 else 0
                g = f * (1 - tumsek * d ** 1.3) * (1 - .10 * a ** 2 - (.55 if j == 0 else 0)); bas = max(0, x) ** 8; kic = max(0, -x) ** 6
                px = x * boy / 2 + bas * (mahmuz * math.exp(-((z + cekim * .35) / (cekim * .55)) ** 2) + dik * max(0, z) * 1.6) + kic * (a * cekim * .9 - max(0, z) * .25)
                h = z + (kaldir * max(0, x) ** 2.2 * d if z > 0 else 0)
                if basamak and x * boy / 2 < basamak[0] and z > 0: h = z * (1 - basamak[1] / borda)
                row.append((px, max(g, .004) * en / 2, h))
            R.append(row)
        m = len(zs)
        def orgu(j0, j1, renk):
            V, F = [], []; w = j1 - j0 + 1
            for y in (1, -1):
                o = len(V); V += [(p[0], y * p[1], p[2]) for r in R for p in r[j0:j1 + 1]]; F += [(o + i * w + j, o + (i + 1) * w + j, o + (i + 1) * w + j + 1, o + i * w + j + 1) for i in range(N - 1) for j in range(w - 1)]
            q = N * w; F += [(i * w, (i + 1) * w, q + (i + 1) * w, q + i * w) for i in range(N - 1)] + [(i * w + w - 1, (i + 1) * w + w - 1, q + (i + 1) * w + w - 1, q + i * w + w - 1) for i in range(N - 1)]
            F += [(j, j + 1, q + j + 1, q + j) for j in range(w - 1)] + [((N - 1) * w + j, (N - 1) * w + j + 1, q + (N - 1) * w + j + 1, q + (N - 1) * w + j) for j in range(w - 1)]; return s.ag(V, F, renk, 'govde')
        orgu(0, 3, alt); orgu(3, m - 1, ust); s.R = R; s.boy, s.en, s.borda = boy, en, borda; return s

    def bordo(s, x, z):
        """Teknenin x'teki yarı genişliği (z yüksekliğinde)."""
        i = min(range(len(s.R)), key=lambda i: abs(s.R[i][3][0] - x)); r = s.R[i]; return float(np.interp(z, [p[2] for p in r], [p[1] for p in r]))

    def guverte(s, x):
        i = min(range(len(s.R)), key=lambda i: abs(s.R[i][-1][0] - x)); return s.R[i][-1][2]

    def lumboz(s, xs, z, r=.42):
        for x in xs:
            for y in (1, -1): b = s.bordo(x, z); s.boru((x, y * (b - .25), z), (x, y * (b + .12), z), r, 'siyah', n=10)

    def taret(s, x, y, z, r, yuk, top, cap=.5, yon=0, cift=True, egim=4, kaide=1.6, uzun=1.25):
        a = math.radians(yon); c, d = math.cos(a), math.sin(a); s.boru((x, y, z), (x, y, z + kaide), r * .92, 'gri', n=28); z += kaide
        P = [(-r * uzun, -r * .62), (-r * uzun, r * .62), (-r * .5, r * .95), (r * .55, r * .9), (r, r * .45), (r, -r * .45), (r * .55, -r * .9), (-r * .5, -r * .95)]; s.prizma([(x + p * c - q * d, y + p * d + q * c) for p, q in P], z, z + yuk, 'gri', .9)
        for o in ((-r * .36, r * .36) if cift else (0,)):
            e = math.radians(egim); p = np.array([x + r * .8 * c - o * d, y + r * .8 * d + o * c, z + yuk * .52]); q = p + np.array([c * math.cos(e), d * math.cos(e), math.sin(e)]) * top; s.boru(p, p + (q - p) * .4, cap * 1.35, 'koyu', cap * 1.1, n=14); s.boru(p + (q - p) * .4, q, cap, 'koyu', cap * .72, n=14)

    def kasamat(s, x, z, yon, top=5, cap=.22):
        for y in (1, -1): b = s.bordo(x, z); a = math.radians(yon); s.boru((x, y * (b - 1.4), z - 1.0), (x, y * (b - 1.4), z + 1.0), 2.0, 'gri', n=18); s.boru((x, y * (b - .2), z), (x + top * math.cos(a), y * (b - .2 + top * math.sin(a)), z + .3), cap, 'koyu', cap * .8, n=10)

    def baca(s, x, z, yuk, r, y=0, basik=.8, egim=0):
        P = [(x + r * math.cos(t), y + r * basik * math.sin(t)) for t in np.linspace(0, 2 * np.pi, 28, endpoint=False)]; s.prizma(P, z, z + yuk, 'gri', 1.0, egim)
        for h, k in ((.0, 1.12), (.80, 1.05), (.94, 1.10)): Q = [(x + egim * h + (a - x) * k, y + (b - y) * k) for a, b in P]; s.prizma(Q, z + yuk * h, z + yuk * (h + .055), 'koyu')
        Q = [(x + egim + (a - x) * .86, y + (b - y) * .86) for a, b in P]; s.prizma(Q, z + yuk, z + yuk + .15, 'siyah')

    def direk(s, x, z, tepe, r=.55, savas=True, seren=8, y=0):
        s.boru((x, y, z), (x, y, z + (tepe - z) * .62), r, 'gri', r * .8, n=12); s.boru((x, y, z + (tepe - z) * .6), (x, y, tepe), r * .42, 'gri', r * .25, n=8)
        if savas:
            for h, k in ((.42, 2.5), (.60, 2.0)): zz = z + (tepe - z) * h; s.boru((x, y, zz - .9), (x, y, zz), r * 1.4, 'gri', r * k * 1.35, n=18); s.boru((x, y, zz), (x, y, zz + 1.5), r * k * 1.35, 'gri', n=18)
        if seren: zz = z + (tepe - z) * .80; s.boru((x, y - seren / 2, zz), (x, y + seren / 2, zz), .16, 'koyu', n=6)

    def filika(s, x, y, z, boy=8, en=2.2, renk='ahsap'):
        u = np.linspace(-1, 1, 13); V, F = [], []
        for t in u: g = max(0, 1 - abs(t) ** 2.6) ** .7; V += [(x + t * boy / 2, y - en / 2 * g, z + 1.0 + .35 * t * t), (x + t * boy / 2, y - en * .30 * g, z + .15 + .3 * t * t), (x + t * boy / 2, y + en * .30 * g, z + .15 + .3 * t * t), (x + t * boy / 2, y + en / 2 * g, z + 1.0 + .35 * t * t)]
        for i in range(12): F += [(i * 4 + j, i * 4 + j + 1, i * 4 + j + 5, i * 4 + j + 4) for j in range(3)] + [(i * 4 + 3, i * 4, i * 4 + 4, i * 4 + 7)]
        s.ag(V, F, renk)

    def bayrak(s, x, z, tur, en=6, y=0, yon=-1):
        """Bayrak: ince levhalar; dalga verir."""
        b = en * .66; dal = lambda u: .35 * math.sin(u * 5) * u
        def levha(P, renk, e): V = [(x + yon * p * en, y + dal(p) + e * k, z + q * b) for k in (-1, 1) for p, q in P]; n = len(P); s.ag(V, [tuple(range(n)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], renk)
        def dik(p0, p1, q0, q1, renk, e, n=8):
            for i in range(n): a, c = p0 + (p1 - p0) * i / n, p0 + (p1 - p0) * (i + 1) / n; levha([(a, q0), (c, q0), (c, q1), (a, q1)], renk, e)
        return dik


def bouvet():
    m = Model('bouvet').govde(118, 21.4, 7.2, 8.4, tumsek=.26, mahmuz=4.6, arka=.26, on=.36, basamak=(-33, 2.6), kick=1); g = 7.2
    m.lumboz(np.arange(-26, 48, 5.2), 2.6); m.lumboz(np.arange(-26, 48, 5.2), 5.0, .34)
    m.taret(41, 0, g, 4.1, 3.0, 11.5, .62, 0, False, 5, 2.4); m.taret(-45, 0, g - 2.6, 4.1, 3.0, 11.5, .62, 180, False, 5, 2.4)
    m.kutu(3, 0, g, 60, 12.5, 2.6, 'gri', 3); m.kutu(24, 0, g + 2.6, 15, 9.5, 3.0, 'gri', 2.5); m.kutu(25, 0, g + 5.6, 9, 7.5, 2.8, 'gri', 2); m.kutu(26.5, 0, g + 8.4, 6.5, 9.5, .5, 'koyu'); m.kutu(26.5, 0, g + 8.9, 4, 4, 2.2, 'gri', 1.2)
    m.kutu(-21, 0, g + 2.6, 11, 8.5, 2.8, 'gri', 2)
    for y in (1, -1): m.taret(3, y * 8.6, 4.4, 3.2, 2.7, 10, .5, 90 * y - 55 * y, False, 4, 2.0)
    for x, a in ((30, 40), (15, 60), (-12, 120), (-26, 140)):
        for y in (1, -1): m.taret(x, y * 7.6, g, 1.9, 1.9, 5.2, .26, a * y, False, 5, .8)
    m.baca(10, g + 2.6, 13.5, 2.3); m.baca(-2, g + 2.6, 13.5, 2.3); m.direk(20.5, g + 5.6, 38, 1.05, seren=11); m.direk(-20, g + 5.4, 34, 1.0, seren=10)
    for x in (4.5, -10): [m.filika(x, y * 5.0, g + 3.6, 8.5) for y in (1, -1)]
    for x in (13.5, 6.5, -5.5): [m.torna([(.42, 0), (.42, 2.2), (.85, 3.0), (.95, 3.5), (.3, 3.4)], (x, y * 3.8, g + 2.6), renk='gri', n=12) for y in (1, -1)]
    m.boru((-57, 0, g - 2.6), (-59, 0, g + 5.5), .16, 'koyu', n=6); return m


def ingiliz():
    m = Model('ingiliz').govde(132, 22.9, 7.4, 8.0, tumsek=.05, mahmuz=3.2, arka=.27, on=.34, kaldir=.8); g = 7.4
    m.lumboz(np.arange(-52, 56, 5.4), 5.6, .36)
    for x, a in ((34, 25), (18, 70), (6, 90), (-6, 90), (-18, 110), (-34, 155)): m.kasamat(x, 3.7, a, 6.2, .3)
    m.taret(40, 0, g, 5.2, 3.0, 11, .62, 0, True, 3, 2.0); m.taret(-40, 0, g, 5.2, 3.0, 11, .62, 180, True, 3, 2.0)
    m.kutu(0, 0, g, 58, 16, 2.4, 'gri', 3); m.kutu(23, 0, g + 2.4, 12, 9, 3.0, 'gri', 2.4); m.kutu(24, 0, g + 5.4, 7, 12.5, .5, 'koyu'); m.kutu(24, 0, g + 5.9, 4.6, 4.6, 2.4, 'gri', 1.4); m.kutu(-23, 0, g + 2.4, 10, 8, 2.8, 'gri', 2); m.kutu(-23, 0, g + 5.2, 6, 11, .5, 'koyu')
    m.baca(8, g + 2.4, 14.5, 2.5, basik=1.15); m.baca(-6, g + 2.4, 14.5, 2.5, basik=1.15); m.direk(18.5, g + 5.4, 42, .85, seren=13); m.direk(-20, g + 5.2, 40, .85, seren=12)
    for x in (1, -13, 13): [m.filika(x, y * 6.3, g + 3.0, 9.5) for y in (1, -1)]
    for x in (13, 3, -1, -11): [m.torna([(.5, 0), (.5, 2.4), (1.0, 3.3), (1.1, 3.9), (.3, 3.8)], (x, y * 3.6, g + 2.4), n=12) for y in (1, -1)]
    m.boru((-64, 0, g), (-66, 0, g + 7.5), .16, 'koyu', n=6); return m


def kralice():
    m = Model('kralice').govde(196, 27.6, 7.6, 9.0, tumsek=.04, mahmuz=1.4, arka=.28, on=.36, kaldir=2.6, dik=.10); g = 7.6
    m.lumboz(np.arange(-86, 86, 6), 5.4, .36)
    for x, a in ((44, 30), (34, 45), (24, 70), (14, 90), (4, 110), (-6, 130)): m.kasamat(x, 5.4, a, 6.0, .28)
    m.taret(64, 0, g + .9, 6.2, 3.6, 14, .78, 0, True, 3, 1.4); m.taret(47, 0, g + .3, 6.2, 3.6, 14, .78, 0, True, 3, 5.6); m.taret(-46, 0, g, 6.2, 3.6, 14, .78, 180, True, 3, 5.4); m.taret(-64, 0, g, 6.2, 3.6, 14, .78, 180, True, 3, 1.3)
    m.kutu(0, 0, g, 76, 18, 2.8, 'gri', 4); m.kutu(30, 0, g + 2.8, 14, 12, 4.0, 'gri', 3); m.kutu(30, 0, g + 6.8, 9, 9, 3.4, 'gri', 2.4); m.kutu(31, 0, g + 10.2, 8, 14, .6, 'koyu'); m.kutu(31, 0, g + 10.8, 5, 6, 2.6, 'gri', 1.6)
    m.kutu(-24, 0, g + 2.8, 15, 10, 3.6, 'gri', 2.4); m.kutu(-24, 0, g + 6.4, 8, 8, 2.4, 'gri', 2)
    m.baca(13, g + 2.8, 17, 3.0, basik=1.1); m.baca(-4, g + 2.8, 17, 2.8, basik=1.1)
    for q in ((23.5, 0), (17.5, 3.6), (17.5, -3.6)): m.boru((*q, g + 2.8), (22.6, 0, 40), .75, 'gri', .55, n=12)
    m.kutu(22.6, 0, 33.5, 5.6, 6.4, 2.6, 'gri', 1.6); m.kutu(22.6, 0, 39, 4.2, 4.6, 2.2, 'gri', 1.2); m.boru((22.6, 0, 41), (22.6, 0, 56), .32, 'koyu', .2, n=8); m.boru((22.6, -6.5, 47), (22.6, 6.5, 47), .18, 'koyu', n=6); m.direk(-20, g + 6.4, 50, .75, False, 12); m.kutu(-20, 0, 29, 4, 4.4, 2, 'gri', 1.2)
    for x in (6, -11): [m.filika(x, y * 7.2, g + 3.2, 11, 2.8) for y in (1, -1)]
    m.boru((-95, 0, g), (-97.5, 0, g + 9), .2, 'koyu', n=6); return m


def nusret():
    m = Model('nusret').govde(40.2, 7.5, 2.5, 2.6, tumsek=0, mahmuz=0, arka=.22, on=.40, kaldir=1.5, dik=.10); g = 2.5
    m.lumboz(np.arange(-14, 15, 3.4), 1.35, .24)
    m.kutu(4.6, 0, g - .1, 12.5, 4.6, 2.3, 'beyaz', .5); m.kutu(8.0, 0, g + 2.2, 4.4, 4.2, 2.3, 'beyaz', .5); m.kutu(8.0, 0, g + 4.5, 5.2, 5.4, .22, 'ahsap')
    for y in (-1.25, 0, 1.25): m.kutu(10.2, y, g + 3.2, .12, .85, .85, 'cam')
    for x in (6.7, 8.1, 9.5): [m.kutu(x, y * 2.1, g + 3.2, .8, .12, .85, 'cam') for y in (1, -1)]
    for x in (0, 1.8, 3.6): [m.boru((x, y * 2.25, g + 1.2), (x, y * 2.36, g + 1.2), .28, 'siyah', n=12) for y in (1, -1)]
    m.baca(2.6, g + 2.2, 6.6, .95, basik=1); m.direk(13.2, g + .5, 17.5, .20, False, 4.2); m.direk(-6.4, g, 13.5, .18, False, 0); m.boru((-6.4, 0, g + 2.2), (-12.2, 0, g + 5.4), .10, 'ahsap', n=6)
    [m.filika(-.7, y * 1.35, g + 2.2, 4.2, 1.4) for y in (1, -1)]
    m.boru((16, 0, g + 1.0), (16, 0, g + 1.9), .5, 'gri', n=14); m.kutu(16, 0, g + 1.8, 1.1, 1.0, .8, 'gri'); m.boru((16.4, 0, g + 2.3), (18.7, 0, g + 2.7), .16, 'koyu', n=8)
    for y in (1.6, -1.6): m.kutu(-11.4, y - .42, g, 14, .10, .14, 'koyu'); m.kutu(-11.4, y + .42, g, 14, .10, .14, 'koyu')
    for y in (1.6, -1.6):
        for i in range(6): _mayin(m, -5.6 - i * 2.15, y, g + .15, .78)
    m.boru((-19.4, 0, g), (-20.6, 0, g + 5.2), .10, 'koyu', n=6); return m


def _mayin(m, x, y, z, r, horn=True):
    m.kutu(x, y, z, r * 1.7, r * 1.5, r * .75, 'koyu'); m.torna([(r * math.sin(t) + 1e-3, -r * math.cos(t)) for t in np.linspace(0, np.pi, 13)], (x, y, z + r * 1.45), renk='kirmizi', n=20)
    for a in range(5): t = a * 2 * np.pi / 5 + .3; c = np.array([math.cos(t) * .62, math.sin(t) * .62, .78]); o = np.array([x, y, z + r * 1.45]); m.boru(o + c * r * .9, o + c * r * 1.22, r * .11, 'koyu', n=8)


def mayin():
    m = Model('mayin'); r = 1.0; m.torna([(r * math.sin(t) + 1e-3, -r * math.cos(t)) for t in np.linspace(0, np.pi, 25)], renk='kirmizi', n=48); m.boru((0, 0, -.045), (0, 0, .045), 1.03, 'koyu', n=48)
    for el, n, f in ((52, 5, .2), (90, 1, 0), (8, 6, .5)):
        for a in range(n): t = a * 2 * np.pi / n + f; e = math.radians(el); c = np.array([math.cos(t) * math.cos(e), math.sin(t) * math.cos(e), math.sin(e)]); m.boru(c * .95, c * 1.10, .13, 'koyu', n=16); m.boru(c * 1.08, c * 1.30, .075, 'gri', n=14)
    m.boru((0, 0, -1.12), (0, 0, -.94), .26, 'koyu', n=20); return m


def balikci():
    m = Model('balikci').govde(35, 6.8, 2.0, 2.8, tumsek=0, arka=.24, on=.40, kaldir=1.9, dik=.12, ust='koyu'); g = 2.0
    m.kutu(-3.5, 0, g - .1, 11, 4.2, 2.1, 'ahsap', .4); m.kutu(.4, 0, g + 2, 3.2, 3.6, 2.4, 'ahsap', .3); m.kutu(.4, 0, g + 4.4, 3.9, 4.3, .2, 'gri')
    for y in (-1.05, 0, 1.05): m.kutu(2.02, y, g + 3.1, .1, .75, .8, 'cam')
    for x in (-.4, 1.0): [m.kutu(x, y * 1.82, g + 3.1, .8, .1, .8, 'cam') for y in (1, -1)]
    m.baca(-3.6, g + 2, 5.2, .85, basik=1); m.direk(10, g + .4, 14, .2, False, 0); m.direk(-11.5, g, 11.5, .18, False, 0); m.boru((10, 0, g + 2.4), (4, 0, g + 8.2), .1, 'ahsap', n=6); m.filika(-7.2, 0, g + 2.0, 3.4, 1.4); m.kutu(6.2, 0, g, 1.8, 2.6, 1.2, 'gri', .4)
    for y in (1, -1): m.boru((-8.5, y * 3.1, g), (-9.6, y * 3.1, g + 2.2), .11, 'koyu', n=8); m.boru((-10.7, y * 3.1, g), (-9.6, y * 3.1, g + 2.2), .11, 'koyu', n=8)
    return m


def mermi():
    m = Model('mermi'); m.torna([(1e-3, 0), (.96, 0), (.96, .22), (1.05, .30), (1.05, .62), (.97, .70), (.97, 3.0), (.95, 3.6), (.86, 4.3), (.68, 5.0), (.42, 5.6), (.16, 5.95), (1e-3, 6.0)], renk='koyu', n=48); m.torna([(1.06, .34), (1.09, .38), (1.09, .54), (1.06, .58)], renk='sari', n=48); return m


HEPSI = dict(bouvet=bouvet, ingiliz=ingiliz, kralice=kralice, nusret=nusret, mayin=mayin, balikci=balikci, mermi=mermi)
