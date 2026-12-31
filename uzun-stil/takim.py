"""Taş takımı "Seçik": satrancı hiç bilmeyen bile ayırsın diye ince boyunlu, iri ve birbirinden farklı başlı taşlar. python takim.py -> model/takim.npz
Her taş: köşeler, üçgenler ve köşe başına pirinç payı (aG). Boylar piyon < kale < at < fil < vezir < şah sırasındadır; atın başı model/taslar.bin'den gelir."""
import json, math, os
import bpy
import numpy as np

KOK = os.path.dirname(os.path.abspath(__file__)); N = 96


def _nesne(v, f, ad='p'):
    m = bpy.data.meshes.new(ad); m.from_pydata([tuple(map(float, q)) for q in v], [], [tuple(map(int, q)) for q in f]); m.update(); o = bpy.data.objects.new(ad, m); bpy.context.scene.collection.objects.link(o); return o


def _ag(o):
    """Değiştiriciler uygulanmış ağ -> köşeler, üçgenler."""
    d = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(d); m = e.to_mesh(); m.calc_loop_triangles(); w = np.array(o.matrix_world); v = np.array([q.co[:] for q in m.vertices]) @ w[:3, :3].T + w[:3, 3]; f = np.array([t.vertices[:] for t in m.loop_triangles]); e.to_mesh_clear(); return v, f


def torna(p, n=N):
    """(yarıçap, yükseklik) çizgisini döndürür; ilk ve son nokta eksendeyse kapanır."""
    a = np.arange(n) * 2 * math.pi / n; v = [(r * math.cos(t), r * math.sin(t), z) for r, z in p for t in a]; f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(p) - 1) for j in range(n)]; return _nesne(v, f + [tuple(range(n))[::-1], tuple(range((len(p) - 1) * n, len(p) * n))])


def egri(p, k=8):
    """Kontrol noktalarından geçen yumuşak çizgi (Catmull-Rom, centripetal)."""
    p = [np.array(q, float) for q in p]; p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]; c = []
    for a, b, d, e in zip(p, p[1:], p[2:], p[3:]):
        t = np.cumsum([0] + [max(np.linalg.norm(y - x), 1e-6) ** 0.5 for x, y in ((a, b), (b, d), (d, e))])
        for s in np.linspace(t[1], t[2], k, endpoint=False):
            g = lambda x, y, m, n: x * (n - s) / (n - m) + y * (s - m) / (n - m); a1, a2, a3 = g(a, b, t[0], t[1]), g(b, d, t[1], t[2]), g(d, e, t[2], t[3]); c.append(g(g(a1, a2, t[0], t[2]), g(a2, a3, t[1], t[3]), t[1], t[2]))
    return [(max(float(q[0]), 0.0005), float(q[1])) for q in c + [p[-2]]]


def halka(r, z, kal, boy=None):
    boy = boy or kal; return torna([(r - kal + kal * 2 * math.cos(a) * 0.5 + kal * 0.5, z + boy * math.sin(a)) for a in np.linspace(-math.pi / 2, math.pi / 2, 13)] )


def top(r, x, y, z):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=r, location=(x, y, z)); o = bpy.context.object; bpy.context.view_layer.update(); return o


def kaide(R, boyun, zb, zt):
    """Geniş ayak, ince boyun: zb'de başlar, zt'de biter. Döner: gövde ve pirinç bilezik."""
    g = [(0.0005, 0), (R - 0.02, 0), (R, 0.02), (R, 0.075), (R - 0.018, 0.095), (R * 0.93, 0.098)] + egri([(R * 0.88, 0.125), (R * 0.84, 0.165), (R * 0.62, 0.235), (boyun * 1.22, 0.36), (boyun, zb + 0.45 * (zt - zb)), (boyun * 1.04, zt)]) + [(0.0005, zt)]
    return [(torna(g), 0), (halka(R * 0.925, 0.108, 0.018), 1)]


def tabak(r, z, kal=0.034): return torna([(0.0005, z - kal)] + [(r - kal + kal * math.cos(a), z + kal * math.sin(a)) for a in np.linspace(-math.pi / 2, math.pi / 2, 13)] + [(0.0005, z + kal)])


def piyon(): return kaide(0.285, 0.092, 0.2, 0.46) + [(tabak(0.165, 0.455, 0.030), 0), (top(0.178, 0, 0, 0.625), 0)]


def kale():
    g = [(0.0005, 0.70), (0.235, 0.70)] + egri([(0.245, 0.715), (0.335, 0.765), (0.350, 0.80), (0.350, 0.86)], 5) + [(0.350, 0.90), (0.235, 0.90), (0.235, 0.84), (0.0005, 0.84)]; p = [q for q in kaide(0.365, 0.225, 0.2, 0.72)]; p += [(torna(g), 0), (halka(0.250, 0.700, 0.020), 1), (torna([(0.0005, 0.835), (0.232, 0.835), (0.232, 0.852), (0.0005, 0.852)]), 1)]
    for i in range(6):        # iri burçlar, aralarında geniş boşluk
        a0, a1 = math.radians(60 * i - 19), math.radians(60 * i + 19); k = 12; v = [(r * math.cos(a), r * math.sin(a), z) for z in (0.895, 1.06) for r in (0.235, 0.350) for a in np.linspace(a0, a1, k)]; q = lambda z, r, j: z * 2 * k + r * k + j; f = []
        for j in range(k - 1): f += [(q(0, 0, j), q(0, 0, j + 1), q(0, 1, j + 1), q(0, 1, j)), (q(1, 0, j), q(1, 1, j), q(1, 1, j + 1), q(1, 0, j + 1)), (q(0, 1, j), q(0, 1, j + 1), q(1, 1, j + 1), q(1, 1, j)), (q(0, 0, j), q(1, 0, j), q(1, 0, j + 1), q(0, 0, j + 1))]
        o = _nesne(v, f + [(q(0, 0, 0), q(0, 1, 0), q(1, 1, 0), q(1, 0, 0)), (q(0, 0, k - 1), q(1, 0, k - 1), q(1, 1, k - 1), q(0, 1, k - 1))]); b = o.modifiers.new('b', 'BEVEL'); b.width = 0.014; b.segments = 3; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(50); p.append((o, 0))
    return p


def fil():
    """Piskopos başlığı: sivri yumurta, önünde derin çapraz yarık; yarığın içi pirinç."""
    pr = egri([(0.105, 0.70), (0.185, 0.755), (0.232, 0.87), (0.205, 1.02), (0.115, 1.16), (0.030, 1.245)], 10); bas = torna([(0.0005, 0.70)] + pr + [(0.0005, 1.25)]); ic = torna([(0.0005, 0.72)] + [(r * 0.80, 0.97 + (z - 0.97) * 0.86) for r, z in pr] + [(0.0005, 1.20)])
    bpy.ops.mesh.primitive_cube_add(size=1); k = bpy.context.object; k.scale = (0.44, 1.0, 0.085); k.rotation_euler.y = math.radians(-48); k.location = (0.130, 0, 1.090); k.hide_render = True; b = bas.modifiers.new('y', 'BOOLEAN'); b.object = k; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'; bpy.context.view_layer.update()
    return kaide(0.330, 0.105, 0.2, 0.68) + [(tabak(0.215, 0.655, 0.030), 0), (halka(0.150, 0.700, 0.022), 1), (bas, 0), (ic, 1), (top(0.052, 0, 0, 1.275), 1)]


def vezir():
    """Açılan taç: sekiz sivri uç, her ucunda pirinç boncuk."""
    n = 192; a = np.arange(n) * 2 * math.pi / n; uc = np.abs(np.cos(4 * a)) ** 1.5; dis = [(0.125, 0.98), (0.150, 1.03), (0.190, 1.10), (0.245, 1.18), (0.300, 1.25)]; satir = [[(r, z)] * n for r, z in dis]
    satir += [[(0.300 + 0.045 * u, 1.25 + 0.115 * u) for u in uc], [(0.272 + 0.045 * u, 1.252 + 0.115 * u) for u in uc]] + [[(r, z)] * n for r, z in ((0.268, 1.225), (0.215, 1.17), (0.12, 1.15))]
    v = [(r * math.cos(t), r * math.sin(t), z) for s in satir for (r, z), t in zip(s, a)]; f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(satir) - 1) for j in range(n)] + [tuple(range(n))[::-1], tuple(range((len(satir) - 1) * n, len(satir) * n))]
    p = kaide(0.385, 0.120, 0.2, 0.96) + [(tabak(0.225, 0.930, 0.032), 0), (halka(0.160, 0.982, 0.024), 1), (_nesne(v, f), 0), (torna([(0.0005, 1.14)] + egri([(0.205, 1.165), (0.17, 1.235), (0.09, 1.285), (0.03, 1.30)], 6) + [(0.0005, 1.30)]), 0), (top(0.078, 0, 0, 1.355), 1)]
    return p + [(top(0.050, 0.335 * math.cos(i * math.pi / 4), 0.335 * math.sin(i * math.pi / 4), 1.395), 1) for i in range(8)]


def sah():
    """En uzun taş: kapalı taç ve büyük pirinç haç."""
    tac = torna([(0.0005, 1.08)] + egri([(0.135, 1.08), (0.165, 1.15), (0.225, 1.27), (0.262, 1.36)], 6) + [(0.262, 1.385)] + egri([(0.240, 1.40), (0.19, 1.45), (0.10, 1.485), (0.04, 1.495)], 6) + [(0.0005, 1.495)])
    u, en, dip = 0.235, 0.088, 0.036        # haç kolu: boyu, ucunun ve dibinin yarı eni; kollar arasında derin boşluk
    s = [(-en, -u), (en, -u), (dip, -dip), (u, -en), (u, en), (dip, dip), (en, u), (-en, u), (-dip, dip), (-u, en), (-u, -en), (-dip, -dip)]; c = bpy.data.curves.new('h', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = 0.026; c.bevel_depth = 0.012; c.bevel_resolution = 3
    e = c.splines.new('POLY'); e.points.add(len(s) - 1); e.points.foreach_set('co', [w for x, y in s for w in (x, y, 0, 1)]); e.use_cyclic_u = True; o = bpy.data.objects.new('h', c); bpy.context.scene.collection.objects.link(o); o.rotation_euler.x = math.pi / 2 + 0.38; o.location = (0, -0.075, 1.725)        # yüzü yukarıdan bakan izleyiciye dönük
    bpy.context.view_layer.update()
    return kaide(0.400, 0.130, 0.2, 1.06) + [(tabak(0.245, 1.025, 0.034), 0), (halka(0.172, 1.082, 0.026), 1), (tac, 0), (halka(0.262, 1.372, 0.024), 1), (o, 1)]


def at():
    """Hazır at başı büyütülür, iri kaideye oturur; gözü pirinçtir."""
    d = json.load(open(f'{KOK}/model/taslar.json'))['n']; h = open(f'{KOK}/model/taslar.bin', 'rb').read(); v = np.frombuffer(h, np.float32, d['v'][1] * 8, d['v'][0]).reshape(-1, 8)[:, :3]; i = np.frombuffer(h, np.uint32, d['i'][1], d['i'][0]).reshape(-1, 3); k, t = np.unique(np.round(v, 4), axis=0, return_inverse=True); f = t.ravel()[i]; f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]]]); _, l = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(k),) * 2)); b = l == l[np.argmax(k[:, 1])]; yeni = np.cumsum(b) - 1; q = k[b]; q = np.stack([q[:, 0] - 0.03, -q[:, 2], q[:, 1] - 0.18], 1) * 1.20 + (0, 0, 0.215)
    g = [(0.0005, 0), (0.345, 0), (0.365, 0.02), (0.365, 0.075), (0.347, 0.095), (0.34, 0.098)] + egri([(0.325, 0.125), (0.31, 0.165), (0.275, 0.205), (0.258, 0.235), (0.245, 0.258)], 6) + [(0.0005, 0.262)]; return [(torna(g), 0), (halka(0.340, 0.108, 0.018), 1), (halka(0.268, 0.232, 0.018), 1), (_nesne(q, yeni[f[b[f[:, 0]]]]), 0)]


TAKIM = dict(p=piyon, n=at, b=fil, r=kale, q=vezir, k=sah)


def uret(takim=TAKIM, dosya='takim'):
    c = {}
    for ad, yap in takim.items():
        bpy.ops.wm.read_factory_settings(use_empty=True); V, F, G, n = [], [], [], 0; parca = yap(); bpy.context.view_layer.update()
        for o, pirinc in parca: v, f = _ag(o); V.append(v); F.append(f + n); G.append(np.full(len(v), pirinc, np.float32)); n += len(v)
        c[ad + '_v'], c[ad + '_f'], c[ad + '_g'] = np.concatenate(V).astype(np.float32), np.concatenate(F).astype(np.int32), np.concatenate(G); print(ad, n, 'köşe, boy', round(float(c[ad + '_v'][:, 2].max()), 2), 'en', round(float(np.hypot(*c[ad + '_v'][:, :2].T).max()), 2))
    np.savez_compressed(f'{KOK}/model/{dosya}.npz', **c)


if __name__ == '__main__': uret()
