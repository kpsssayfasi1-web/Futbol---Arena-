"""Seçenek taş takımları. python takimlar.py [klasik|figur|siluet ...] -> model/takim-<ad>.npz (parçalar takim.py'deki gibi: nesne ve pirinç payı)
klasik: turnuva masasındaki tornalı takım. figur: her taş adının kendisi (sur kulesi, fil başı, omuzlu nefer). siluet: satranç uygulamalarındaki simgeler, dolgun ve ayakta."""
import math, sys
import bpy
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt, gaussian_filter, map_coordinates
import takim as T
from takim import _nesne, egri, halka, kaide, tabak, top, torna


# ---- klasik ----
def _ayak(R, h=0.30):
    """Turnuva takımının iki basamaklı geniş ayağı; h yüksekliğinde biter."""
    return [(0.0005, 0), (R - 0.02, 0), (R, 0.02), (R, 0.085), (R - 0.022, 0.108), (R - 0.045, 0.112), (R - 0.045, 0.125)] + egri([(R - 0.050, 0.130), (R - 0.040, 0.165), (R - 0.075, 0.205), (R - 0.125, 0.222), (R - 0.135, h - 0.05)], 6)


def _govde(R, *nokta, tepe): return torna(_ayak(R) + egri(nokta, 10) + [(0.0005, tepe)])


def k_piyon(): return [(_govde(0.300, (0.165, 0.262), (0.120, 0.36), (0.098, 0.47), (0.105, 0.53), tepe=0.53), 0), (tabak(0.182, 0.545, 0.028), 0), (top(0.172, 0, 0, 0.715), 0)]


def k_kale():
    p = [(_govde(0.370, (0.245, 0.27), (0.215, 0.42), (0.205, 0.58), (0.225, 0.70), tepe=0.71), 0), (tabak(0.270, 0.715, 0.026), 0)]; return p + _burc(0.312, 0.205, 0.735, 0.90, 1.05, 6)


def _burc(R, ic, z0, z1, z2, n, bosluk=0.36):
    """Kale başı: çanak ve aralarında geniş boşluk olan n burç."""
    p = [(torna([(0.0005, z0)] + egri([(R * 0.80, z0), (R * 0.90, z0 + 0.04), (R, z0 + 0.10)], 5) + [(R, z1), (ic, z1), (ic, z1 - 0.07), (0.0005, z1 - 0.07)]), 0)]; yari = 180 / n * (1 - bosluk)
    for i in range(n):
        a = np.radians(np.linspace(360 / n * i - yari, 360 / n * i + yari, 12)); k = len(a); v = [(r * math.cos(q), r * math.sin(q), z) for z in (z1 - 0.004, z2) for r in (ic, R) for q in a]; g = lambda z, r, j: z * 2 * k + r * k + j; f = [(g(0, 0, 0), g(0, 1, 0), g(1, 1, 0), g(1, 0, 0)), (g(0, 0, k - 1), g(1, 0, k - 1), g(1, 1, k - 1), g(0, 1, k - 1))]
        for j in range(k - 1): f += [(g(0, 0, j), g(0, 0, j + 1), g(0, 1, j + 1), g(0, 1, j)), (g(1, 0, j), g(1, 1, j), g(1, 1, j + 1), g(1, 0, j + 1)), (g(0, 1, j), g(0, 1, j + 1), g(1, 1, j + 1), g(1, 1, j)), (g(0, 0, j), g(1, 0, j), g(1, 0, j + 1), g(0, 0, j + 1))]
        o = _nesne(v, f); b = o.modifiers.new('b', 'BEVEL'); b.width = 0.016; b.segments = 3; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(50); p.append((o, 0))
    return p


def k_fil():
    pr = egri([(0.095, 0.83), (0.165, 0.875), (0.208, 0.97), (0.190, 1.09), (0.110, 1.215), (0.034, 1.285)], 10); bas = torna([(0.0005, 0.83)] + pr + [(0.0005, 1.29)])
    bpy.ops.mesh.primitive_cube_add(size=1); k = bpy.context.object; k.scale = (0.40, 1.0, 0.075); k.rotation_euler.y = math.radians(-52); k.location = (0.125, 0, 1.150); b = bas.modifiers.new('y', 'BOOLEAN'); b.object = k; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'; bpy.context.view_layer.update()
    return [(_govde(0.345, (0.205, 0.26), (0.140, 0.40), (0.100, 0.58), (0.100, 0.74), tepe=0.75), 0), (tabak(0.205, 0.745, 0.026), 0), (tabak(0.150, 0.805, 0.024), 0), (bas, 0), (top(0.050, 0, 0, 1.315), 0)]


def k_vezir():
    n = 192; a = np.arange(n) * 2 * math.pi / n; uc = np.abs(np.cos(4.5 * a)) ** 0.8; kat = [[(r, z)] * n for r, z in egri([(0.120, 1.11), (0.135, 1.18), (0.180, 1.29), (0.262, 1.41)], 6)]; kat += [[(0.262 + 0.018 * u, 1.41 + 0.075 * u) for u in uc], [(0.232 + 0.018 * u, 1.41 + 0.075 * u) for u in uc]] + [[(r, z)] * n for r, z in ((0.225, 1.385), (0.15, 1.36))]
    v = [(r * math.cos(t), r * math.sin(t), z) for s in kat for (r, z), t in zip(s, a)]; m = len(kat); f = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(m - 1) for j in range(n)] + [tuple(range(n))[::-1], tuple(range((m - 1) * n, m * n))]
    return [(_govde(0.400, (0.250, 0.26), (0.175, 0.44), (0.122, 0.68), (0.112, 0.98), tepe=1.0), 0), (tabak(0.235, 0.985, 0.028), 0), (tabak(0.175, 1.050, 0.026), 0), (tabak(0.145, 1.098, 0.020), 0), (_nesne(v, f), 0), (torna([(0.0005, 1.35)] + egri([(0.200, 1.37), (0.165, 1.44), (0.09, 1.485), (0.03, 1.50)], 6) + [(0.0005, 1.50)]), 0), (top(0.062, 0, 0, 1.545), 0)]


def hac(z, u, en, dip, kal=0.030, yat=0.30, y=-0.05):
    s = [(-en, -u), (en, -u), (dip, -dip), (u, -en), (u, en), (dip, dip), (en, u), (-en, u), (-dip, dip), (-u, en), (-u, -en), (-dip, -dip)]; c = bpy.data.curves.new('h', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = kal; c.bevel_depth = 0.014; c.bevel_resolution = 3
    e = c.splines.new('POLY'); e.points.add(len(s) - 1); e.points.foreach_set('co', [w for q in s for w in (*q, 0, 1)]); e.use_cyclic_u = True; o = bpy.data.objects.new('h', c); bpy.context.scene.collection.objects.link(o); o.rotation_euler.x = math.pi / 2 + yat; o.location = (0, y, z); bpy.context.view_layer.update(); return o


def k_sah():
    tac = torna([(0.0005, 1.17)] + egri([(0.130, 1.17), (0.150, 1.25), (0.200, 1.38), (0.252, 1.48)], 6) + [(0.252, 1.505)] + egri([(0.235, 1.52), (0.18, 1.565), (0.09, 1.60), (0.04, 1.605)], 6) + [(0.0005, 1.605)])
    return [(_govde(0.415, (0.265, 0.26), (0.190, 0.46), (0.135, 0.72), (0.122, 1.05), tepe=1.06), 0), (tabak(0.250, 1.045, 0.030), 0), (tabak(0.190, 1.112, 0.028), 0), (tabak(0.155, 1.162, 0.020), 0), (tac, 0), (hac(1.775, 0.180, 0.070, 0.030), 0)]


def k_at(): p = T.at(); return [(p[0][0], 0), (p[3][0], 0), (tabak(0.268, 0.245, 0.024), 0)]


# ---- figur: işaretli uzaklık alanından yontulan parçalar ----
ADIM = 0.0095


def yont(alan, kutu, puruz=0.0):
    """alan(x, y, z) < 0 olan hacmin yüzeyi."""
    from skimage.measure import marching_cubes
    (x0, x1), (y0, y1), (z0, z1) = kutu; e = [np.arange(a, b + ADIM, ADIM, dtype=np.float32) for a, b in kutu]; d = alan(*np.meshgrid(*e, indexing='ij', sparse=True)); v, f, _, _ = marching_cubes(np.asarray(d, np.float32), 0.0, spacing=(ADIM,) * 3); return _nesne(v + (x0, y0, z0), f[:, ::-1])


def ys(m, r): return lambda x, y, z: (lambda k0, k1: k0 * (k0 - 1) / np.maximum(k1, 1e-6))(np.sqrt(((x - m[0]) / r[0]) ** 2 + ((y - m[1]) / r[1]) ** 2 + ((z - m[2]) / r[2]) ** 2), np.sqrt(((x - m[0]) / r[0] ** 2) ** 2 + ((y - m[1]) / r[1] ** 2) ** 2 + ((z - m[2]) / r[2] ** 2) ** 2))


def don(alan, m, eksen, aci):
    """Alanı m çevresinde döndürür (eksen: 0 x, 1 y, 2 z)."""
    c, s = math.cos(aci), math.sin(aci); i, j = [(1, 2), (2, 0), (0, 1)][eksen]
    def g(*p):
        q = [p[k] - m[k] for k in range(3)]; a, b = q[i] * c + q[j] * s, -q[i] * s + q[j] * c; q[i], q[j] = a, b; return alan(*(q[k] + m[k] for k in range(3)))
    return g


def boru(nokta, cap):
    """Noktalardan geçen, çapı değişen boru."""
    p = np.array(egri3(nokta)); r = np.interp(np.linspace(0, 1, len(p)), np.linspace(0, 1, len(cap)), cap)
    def g(x, y, z):
        d = 9.0
        for a, b, ra, rb in zip(p, p[1:], r, r[1:]): u = b - a; h = np.clip(((x - a[0]) * u[0] + (y - a[1]) * u[1] + (z - a[2]) * u[2]) / (u @ u), 0, 1); d = np.minimum(d, np.sqrt((x - a[0] - u[0] * h) ** 2 + (y - a[1] - u[1] * h) ** 2 + (z - a[2] - u[2] * h) ** 2) - (ra + (rb - ra) * h))
        return d
    return g


def egri3(p, k=5):
    p = [np.array(q, float) for q in p]; p = [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]; return [0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(p, p[1:], p[2:], p[3:]) for t in np.linspace(0, 1, k, endpoint=False)] + [p[-2]]


def kat(k, *alan):
    """Parçaları k yumuşaklığıyla kaynatır."""
    def g(x, y, z):
        d = alan[0](x, y, z)
        for a in alan[1:]: e = a(x, y, z); h = np.maximum(k - np.abs(d - e), 0) / k; d = np.minimum(d, e) - h * h * k / 4
        return d
    return g


def _alcak(R, ust=0.245): return [(torna([(0.0005, 0), (R - 0.02, 0), (R, 0.02), (R, 0.075), (R - 0.018, 0.095), (R * 0.93, 0.098)] + egri([(R * 0.88, 0.125), (R * 0.85, 0.165), (R * 0.75, 0.205), (R * 0.71, ust)], 6) + [(0.0005, ust + 0.004)]), 0), (halka(R * 0.925, 0.108, 0.018), 1)]


def f_piyon():
    """Küçük nefer: omuzlar ve yuvarlak baş."""
    g = kat(0.05, ys((0, 0, 0.25), (0.235, 0.165, 0.235)), ys((0, 0, 0.47), (0.075, 0.075, 0.12))); return _alcak(0.285, 0.21) + [(yont(g, ((-0.3, 0.3), (-0.25, 0.25), (0.18, 0.62))), 0), (halka(0.098, 0.500, 0.016), 1), (top(0.172, 0, 0, 0.655), 0)]


def f_kale():
    """Sur kulesi: taş sıraları, kemerli kapı, mazgal, iri burçlar."""
    g = [(0.262, 0.20)]
    for i, z in enumerate((0.33, 0.455, 0.58, 0.705)): r = 0.262 - 0.016 * (i + 1); g += [(r + 0.012, z - 0.012), (r - 0.012, z - 0.006), (r - 0.012, z + 0.006), (r + 0.010, z + 0.012)]
    g += egri([(0.205, 0.78), (0.215, 0.82), (0.30, 0.875), (0.335, 0.92)], 5); p = _alcak(0.365, 0.21) + [(torna([(0.0005, 0.19)] + g + [(0.0005, 0.925)]), 0)] + _burc(0.345, 0.232, 0.86, 1.0, 1.185, 6, 0.40) + [(torna([(0.0005, 0.93), (0.231, 0.93), (0.231, 0.942), (0.0005, 0.942)]), 1)]
    kemer = lambda en, dip, boy: lambda x, y, z: np.maximum(np.maximum(np.where(z < boy, np.abs(x) - en, np.sqrt(x * x + (z - boy) ** 2) - en), dip - z), np.abs(np.sqrt(x * x + y * y) - 0.245) - 0.016) + np.where(y > 0, 0, 1.0)
    p.append((yont(kemer(0.088, 0.225, 0.42), ((-0.16, 0.16), (0.1, 0.34), (0.2, 0.56))), 1)); p.append((yont(lambda x, y, z: np.maximum(np.maximum(np.where(z < 0.70, np.abs(x) - 0.028, np.sqrt(x * x + (z - 0.70) ** 2) - 0.028), 0.60 - z), np.abs(np.sqrt(x * x + y * y) - 0.205) - 0.018) + np.where(y > 0, 0, 1.0), ((-0.06, 0.06), (0.1, 0.3), (0.56, 0.76))), 1)); return p


def f_fil():
    """Gerçek fil başı: geniş kulaklar, aşağı inip kıvrılan hortum, pirinç dişler."""
    kul = [don(don(ys((s * 0.325, -0.040, 0.900), (0.200, 0.048, 0.300)), (s * 0.14, 0, 0.9), 2, s * 0.20), (s * 0.14, 0, 0.9), 1, s * 0.12) for s in (-1, 1)]
    bas = kat(0.10, ys((0, -0.03, 0.42), (0.225, 0.215, 0.34)), ys((0, 0.02, 0.90), (0.235, 0.245, 0.285)), ys((-0.085, 0.0, 1.105), (0.130, 0.150, 0.125)), ys((0.085, 0.0, 1.105), (0.130, 0.150, 0.125)), boru([(0, 0.17, 0.92), (0, 0.285, 0.78), (0, 0.330, 0.60), (0, 0.330, 0.42), (0, 0.395, 0.315), (0, 0.475, 0.355)], (0.125, 0.105, 0.085, 0.070, 0.058, 0.050)))
    hep = kat(0.035, bas, *kul); b = (yont(hep, ((-0.52, 0.52), (-0.30, 0.56), (0.20, 1.27))), 0); dis = [(yont(boru([(s * 0.125, 0.19, 0.735), (s * 0.165, 0.310, 0.655), (s * 0.168, 0.420, 0.665), (s * 0.145, 0.485, 0.755)], (0.042, 0.038, 0.028, 0.010)), ((min(s * 0.05, s * 0.24), max(s * 0.05, s * 0.24)), (0.12, 0.55), (0.58, 0.82))), 1) for s in (-1, 1)]
    return _alcak(0.350, 0.225) + [b] + dis + [(top(0.030, s * 0.178, 0.178, 0.955), 1) for s in (-1, 1)]


FIGUR = dict(p=f_piyon, n=T.at, b=f_fil, r=f_kale, q=T.vezir, k=T.sah)


# ---- siluet: uygulamalardaki simgeler, yastık gibi dolgun ----
PX, KX, KZ = 400, 0.62, 2.0          # birim başına piksel; tuvalin yarı eni ve boyu


def _tuval(): g = Image.new('L', (int(2 * KX * PX), int(KZ * PX))); return g, ImageDraw.Draw(g)


def _n(p): return [((x + KX) * PX, (KZ - z) * PX) for x, z in p]


def _yuvar(d, x, z, r, r2=None): d.ellipse([(x - r + KX) * PX, (KZ - z - (r2 or r)) * PX, (x + r + KX) * PX, (KZ - z + (r2 or r)) * PX], 255)


def yastik(g, kal=0.148, pah=0.085, yumusat=3.0, z0=0.12, ileri=0.0):
    """Siyah beyaz çizimi kenarı yuvarlak, dolgun bir levhaya çevirir; ayağın üstünde izleyiciye doğru hafif yatar."""
    a = gaussian_filter(np.asarray(g, np.float32) / 255, yumusat) > 0.5; d = (distance_transform_edt(a) - distance_transform_edt(~a)) / PX
    def alan(x, y, z):
        e = map_coordinates(d, [np.broadcast_to((KZ - z) * PX, np.broadcast_shapes(x.shape, z.shape)), np.broadcast_to((x + KX) * PX, np.broadcast_shapes(x.shape, z.shape))], order=1, mode='nearest'); u = np.clip(e / pah, 0, 1); k = kal * np.sqrt(np.maximum(1 - (1 - u) ** 2, 0)); return np.where(e > 0, np.abs(y - ileri) - k, np.sqrt(e * e + (y - ileri) ** 2))
    zz = np.where(a.any(1))[0]; o = yont(alan, ((-KX + 0.02, KX - 0.02), (ileri - kal - 0.03, ileri + kal + 0.03), (z0 - 0.02, KZ - zz[0] / PX + 0.04))); return o


def _dik(R, *parca):
    """Levhayı yuvarlak ayağa oturtur ve geriye yatırır."""
    for o, _ in parca: o.rotation_euler.x = 0.30; o.location = (0, 0.035, 0.0); bpy.context.view_layer.update()
    return [(torna([(0.0005, 0), (R - 0.02, 0), (R, 0.02), (R, 0.090), (R - 0.018, 0.112), (R * 0.90, 0.118)] + egri([(R * 0.84, 0.150), (R * 0.70, 0.178), (0.10, 0.190)], 5) + [(0.0005, 0.190)]), 0), (halka(R * 0.925, 0.126, 0.018), 1)] + list(parca)


def _etek(d, ust, z1, alt, z0=0.12):
    """Simgelerin ortak eteği: dibi geniş, üstü dar."""
    p = [(x, z) for x, z in egri([(alt, z0), (alt * 0.97, z0 + 0.09), ((alt + ust) / 2 * 0.90, z0 + 0.40 * (z1 - z0)), (ust, z1)], 8)]; d.polygon(_n(p + [(-x, z) for x, z in p[::-1]]), 255)


def s_piyon():
    g, d = _tuval(); _etek(d, 0.085, 0.60, 0.235); _yuvar(d, 0, 0.60, 0.150, 0.045); _yuvar(d, 0, 0.775, 0.180); return _dik(0.300, (yastik(g), 0))


def s_kale():
    g, d = _tuval(); d.polygon(_n([(-0.275, 0.12), (0.275, 0.12), (0.275, 0.26), (0.205, 0.33), (0.205, 0.80), (0.315, 0.90), (0.315, 1.16), (0.185, 1.16), (0.185, 1.04), (0.070, 1.04), (0.070, 1.16), (-0.070, 1.16), (-0.070, 1.04), (-0.185, 1.04), (-0.185, 1.16), (-0.315, 1.16), (-0.315, 0.90), (-0.205, 0.80), (-0.205, 0.33), (-0.275, 0.26)]), 255); c, e = _tuval()
    for z in (0.33, 0.80): e.rectangle([(-0.200 + KX) * PX, (KZ - z - 0.024) * PX, (0.200 + KX) * PX, (KZ - z + 0.024) * PX], 255)
    return _dik(0.345, (yastik(g, pah=0.070), 0), (yastik(c, 0.164, 0.022, 1.5), 1))


def s_fil():
    g, d = _tuval(); _etek(d, 0.120, 0.58, 0.265); _yuvar(d, 0, 0.60, 0.205, 0.050); p = egri([(0.105, 0.62), (0.225, 0.73), (0.255, 0.87), (0.195, 1.03), (0.085, 1.17), (0.0, 1.24)], 10); d.polygon(_n(p + [(-x, z) for x, z in p[::-1]]), 255); c, e = _tuval()
    e.rectangle([(-0.030 + KX) * PX, (KZ - 1.045) * PX, (0.030 + KX) * PX, (KZ - 0.745) * PX], 255); e.rectangle([(-0.115 + KX) * PX, (KZ - 0.935) * PX, (0.115 + KX) * PX, (KZ - 0.875) * PX], 255); t, u = _tuval(); _yuvar(u, 0, 1.285, 0.068); return _dik(0.325, (yastik(g), 0), (yastik(c, 0.164, 0.028, 1.5), 1), (yastik(t, 0.068, 0.068, 1.0), 1))


def s_vezir():
    g, d = _tuval(); _etek(d, 0.225, 0.66, 0.300); uc = [(-0.385, 1.19), (-0.200, 1.33), (0.0, 1.38), (0.200, 1.33), (0.385, 1.19)]; dip = [(-0.225, 0.90), (-0.080, 0.93), (0.080, 0.93), (0.225, 0.90)]; s = [(-0.265, 0.62)]
    for i, q in enumerate(uc): s += [q] + ([dip[i]] if i < 4 else [])
    d.polygon(_n(s + [(0.265, 0.62)]), 255); c, e = _tuval(); e.rectangle([(-0.245 + KX) * PX, (KZ - 0.685) * PX, (0.245 + KX) * PX, (KZ - 0.630) * PX], 255); t, u = _tuval()
    for x, z in uc: _yuvar(u, x * 1.02, z + 0.045, 0.074)
    return _dik(0.375, (yastik(g, pah=0.070), 0), (yastik(c, 0.164, 0.026, 1.5), 1), (yastik(t, 0.078, 0.070, 1.0), 1))


def s_sah():
    g, d = _tuval(); _etek(d, 0.215, 0.66, 0.310); d.polygon(_n([(-0.245, 0.62), (0.245, 0.62), (0.330, 0.86), (0.0, 1.16), (-0.330, 0.86)]), 255)
    for s in (-1, 1): _yuvar(d, s * 0.225, 0.985, 0.205, 0.185)
    _yuvar(d, 0, 1.08, 0.115, 0.190); c, e = _tuval(); e.rectangle([(-0.235 + KX) * PX, (KZ - 0.685) * PX, (0.235 + KX) * PX, (KZ - 0.630) * PX], 255); t, u = _tuval(); u.rectangle([(-0.066 + KX) * PX, (KZ - 1.72) * PX, (0.066 + KX) * PX, (KZ - 1.20) * PX], 255); u.rectangle([(-0.195 + KX) * PX, (KZ - 1.585) * PX, (0.195 + KX) * PX, (KZ - 1.455) * PX], 255)
    return _dik(0.390, (yastik(g, pah=0.090), 0), (yastik(c, 0.164, 0.026, 1.5), 1), (yastik(t, 0.080, 0.050, 2.0), 1))


GOZ, YELE = (0.055, 1.015), [(-0.075, 1.11), (-0.185, 0.96), (-0.245, 0.78), (-0.250, 0.56)]          # atın gözü ve yele çizgisi


def s_at():
    """Atın yandan görünüşü: hazır at başının izdüşümü dolgun levhaya çevrilir."""
    v, f = T._ag(T.at()[3][0]); g, d = _tuval(); k = 1.06
    for q in v[f][:, :, [0, 2]]: d.polygon(_n([(x * k, 0.12 + (z - 0.20) * k) for x, z in q]), 255)
    _etek(d, 0.20, 0.34, 0.275); c, e = _tuval(); _yuvar(e, *GOZ, 0.036); [_yuvar(e, x, z, 0.021) for x, z in egri(YELE, 60)]; return _dik(0.345, (yastik(g, pah=0.075), 0), (yastik(c, 0.166, 0.014, 1.0), 1))


TAKIMLAR = dict(klasik=dict(p=k_piyon, n=k_at, b=k_fil, r=k_kale, q=k_vezir, k=k_sah), figur=FIGUR, siluet=dict(p=s_piyon, n=s_at, b=s_fil, r=s_kale, q=s_vezir, k=s_sah))


if __name__ == '__main__':
    for ad in sys.argv[1:] or TAKIMLAR: T.uret(TAKIMLAR[ad], f'takim-{ad}')
