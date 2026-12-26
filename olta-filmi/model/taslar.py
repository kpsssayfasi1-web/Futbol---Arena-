"""Taş takımı: her taş bir mesafe alanı (SDF) olarak kurulur, ağa çevrilir, sadeleştirilir, köşelerine
normal ve gölgelenme (AO) pişirilir. Birim: bir kare = 1. Çıktı: model/taslar.bin + model/taslar.json"""
import json, sys, pathlib
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.interpolate import PchipInterpolator, splprep, splev
from scipy.ndimage import distance_transform_edt, gaussian_filter, map_coordinates
from skimage.draw import polygon2mask
from skimage.measure import marching_cubes

HERE = pathlib.Path(__file__).parent
CELL, PX = 0.0085, 0.0025
HEDEF = dict(p=5200, r=7600, n=12000, b=7600, q=11000, k=9500)

smin = lambda a, b, k: np.minimum(a, b) - np.maximum(k - np.abs(a - b), 0) ** 2 / (4 * k)
smax = lambda a, b, k: -smin(-a, -b, k)

def ayak(R):  # ortak taban: basık disk, pirinç bilezik yeri, içbükey yükseliş
    return [(0, R - .012), (.012, R), (.075, R), (.09, R - .018), (.105, R - .03), (.135, R - .03), (.15, R - .045)]

PROFIL = {
    'p': (ayak(.29), [(.20, .175), (.28, .125), (.38, .098), (.445, .10)], [(.452, .165), (.475, .172), (.498, .16)], ('kure', .625, .148)),
    'r': (ayak(.335), [(.22, .235), (.34, .20), (.50, .182), (.60, .19)], [(.61, .245), (.635, .255), (.66, .262), (.90, .275)], None),
    'n': (ayak(.335), [(.17, .27), (.20, .245), (.215, .20)], [], None),
    'b': (ayak(.325), [(.22, .20), (.36, .135), (.52, .105), (.62, .102)], [(.625, .185), (.65, .193), (.672, .18), (.68, .12), (.70, .118)], None),
    'q': (ayak(.36), [(.24, .235), (.42, .155), (.64, .118), (.80, .118)], [(.805, .205), (.83, .215), (.855, .20), (.865, .135), (.90, .14), (1.02, .172), (1.14, .245), (1.17, .25)], None),
    'k': (ayak(.375), [(.24, .25), (.42, .175), (.66, .137), (.84, .135)], [(.845, .225), (.87, .235), (.895, .22), (.905, .155), (.94, .16), (1.08, .19), (1.19, .235), (1.215, .232), (1.25, .17), (1.275, .08)], None),
}

def donel(pts, r, z, yuvarla=.006):  # profilden dönel gövdenin işaretli mesafesi
    zs = np.array([p[0] for p in pts]); rs = np.array([p[1] for p in pts])
    f = PchipInterpolator(zs, rs); Z = np.arange(-.12, 1.75, PX); Rr = np.arange(-.02, .56, PX)
    prof = np.where((Z >= 0) & (Z <= zs[-1]), f(np.clip(Z, 0, zs[-1])), -1)
    inside = Rr[:, None] < prof[None, :]
    inside[:9, :] = (Z >= 0) & (Z <= zs[-1])
    d = (distance_transform_edt(~inside) - distance_transform_edt(inside)) * PX
    d = gaussian_filter(d, yuvarla / PX)
    return map_coordinates(d, [(r - Rr[0]) / PX, (z - Z[0]) / PX], order=1, mode='nearest')

def kutu(x, y, z, c, h, rd):
    q = [np.abs(a - b) - k + rd for a, b, k in zip((x, y, z), c, h)]
    return np.sqrt(sum(np.maximum(a, 0) ** 2 for a in q)) + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - rd

AT = np.array([(-.235, .17), (-.262, .32), (-.262, .48), (-.225, .66), (-.155, .82), (-.075, .93), (-.045, 1.0), (-.018, 1.085), (.03, 1.0), (.062, .935),
               (.135, .875), (.215, .775), (.30, .665), (.352, .59), (.352, .525), (.312, .478), (.262, .478), (.225, .505), (.165, .515), (.10, .545), (.052, .565),
               (.03, .52), (.05, .44), (.105, .35), (.165, .26), (.19, .17)])

def at(x, y, z):  # y: bakış yönü, x: kalınlık
    tck, _ = splprep(np.vstack([AT, AT[:1]]).T, s=.00012, per=1); u = np.linspace(0, 1, 900); Y, Zp = splev(u, tck)
    y0, z0, p = -.42, .05, .0025; ny, nz = int(.95 / p), int(1.2 / p)
    m = polygon2mask((ny, nz), np.c_[(np.array(Y) - y0) / p, (np.array(Zp) - z0) / p]); d = distance_transform_edt(m) * p; dis = distance_transform_edt(~m) * p
    gy = y0 + np.arange(ny) * p; gz = z0 + np.arange(nz) * p; G, H = np.meshgrid(gy, gz, indexing='ij')
    ust = np.clip((H - .45) / .35, 0, 1); kal = .185 * (1 - ust) + .118 * ust                                   # gövde kalın, baş ince
    kal = kal - .035 * np.clip((G - .16) / .18, 0, 1) * (H > .4)
    D = .15 * (1 - ust) + .10 * ust; k = np.clip(d / D, 0, 1); h = kal * np.sqrt(np.clip(1 - (1 - k) ** 2, 0, 1))
    bk = lambda a, b, s: np.exp(-((G - a) ** 2 + (H - b) ** 2) / s ** 2)
    h += .030 * bk(.075, .665, .085)                                                                             # çene kası
    h -= .020 * bk(.20, .615, .05) + .022 * bk(.318, .572, .016)                                                 # yanak çukuru, burun deliği
    h -= .024 * np.exp(-((H - (.50 + .32 * (G - .22))) / .008) ** 2) * (G > .225) * (d < .10)                      # ağız
    h -= .026 * bk(.115, .80, .034); h += .030 * bk(.118, .797, .017)                                            # göz çukuru ve göz
    yele = np.clip(1 - (G - (-.262 + .27 * np.clip((H - .42) / .5, 0, 1) ** 1.35)) / .125, 0, 1) * (H > .30) * (H < .97)     # yele: taranmış dilimler
    dil = np.abs(np.sin((H * 1.0 + G * .95) * 30)) ** .55; h += np.where(yele > 0, .022 * np.minimum(1, yele * 3) * (dil - .35), 0) * (d > .004)
    h = gaussian_filter(np.where(m, np.maximum(h, 0), -dis), 1.5)
    hh = map_coordinates(h, [(y - y0) / p, (z - z0) / p], order=1, mode='nearest'); f = (np.abs(x) - hh) * .72
    kulak = np.maximum(np.abs(x) - .02 - .10 * np.clip(z - 1.0, 0, 1), 1.0 - z)                                   # iki kulağın arası
    return smax(f, -kulak, .012)

def alan(t, x, y, z):
    R, govde, bas, ek = PROFIL[t]; r = np.hypot(x, y); f = donel(R + govde + bas, r, z)
    if t == 'p': f = smin(f, np.sqrt(r ** 2 + (z - ek[1]) ** 2) - ek[2], .02)
    if t == 'r':
        f = smax(f, -np.maximum(r - .185, .80 - z), .012)
        for a in (0, np.pi / 3, 2 * np.pi / 3):
            c, s = np.cos(a), np.sin(a); f = smax(f, -np.maximum(np.abs(c * x + s * y) - .047, .795 - z), .012)
    if t == 'n': f = smin(f, at(x, y, z), .035)
    if t == 'b':  # mitra: sivri damla, derin eğik yarık, tepe topu
        zz = z - .885; w = np.where(zz > 0, 1 - .52 * np.clip(zz / .27, 0, 1) ** 1.3, 1); e = np.sqrt((r / (.158 * w)) ** 2 + (zz / np.where(zz > 0, .285, .20)) ** 2); f = smin(f, (e - 1) * .135, .02)
        c, s = np.cos(.62), np.sin(.62); yy, zc = y - .10, z - 1.0; f = smax(f, -np.maximum(np.abs(c * zc - s * yy) - .021, -(s * zc + c * yy) - .075), .008)
        f = smin(f, np.sqrt(r ** 2 + (z - 1.195) ** 2) - .043, .015)
    if t == 'q':  # açılan taç, dokuz diş, iç kubbe ve inci
        f = smax(f, -np.maximum(r - .195, 1.07 - z), .012); th = np.arctan2(y, x); n = 9
        dis = r * 0 + (z - (1.10 + .072 * np.abs(np.cos(th * n / 2)) ** .8)); f = smax(f, np.where(r > .15, dis * .7, -9), .01)
        for i in range(n):
            a = 2 * np.pi * i / n; f = smin(f, np.sqrt((x - .232 * np.cos(a)) ** 2 + (y - .232 * np.sin(a)) ** 2 + (z - 1.188) ** 2) - .031, .012)
        f = smin(f, np.sqrt(r ** 2 + ((z - 1.06) * .95) ** 2) - .165, .02); f = smin(f, np.sqrt(r ** 2 + (z - 1.268) ** 2) - .056, .015)
    if t == 'k':  # kubbe ve uçları açılan haç
        g = lambda u: .034 + .030 * np.clip(np.abs(u) / .11, 0, 1) ** 2
        dik = kutu(x, y, z, (0, 0, 1.40), (.2, .036, .135), .012); dik = smax(dik, np.abs(x) - g(z - 1.42), .01)
        yat = kutu(x, y, z, (0, 0, 1.425), (.112, .036, .2), .012); yat = smax(yat, np.abs(z - 1.425) - g(x), .01)
        f = smin(f, smin(dik, yat, .01), .02)
    return f

def uret(t):
    H = dict(p=.82, r=.95, n=1.13, b=1.28, q=1.37, k=1.57)[t]; R = PROFIL[t][0][2][1] + .04
    gx = np.arange(-R, R, CELL); gz = np.arange(-.03, H, CELL); X, Y, Z = np.meshgrid(gx, gx, gz, indexing='ij')
    F = alan(t, X, Y, Z).astype(np.float32); V, T, _, _ = marching_cubes(F, 0); T = T[:, ::-1]; V = V * CELL + [gx[0], gx[0], gz[0]]
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); me = bpy.data.meshes.new(t); me.from_pydata(V.tolist(), [], T.tolist()); ob = bpy.data.objects.new(t, me); bpy.context.scene.collection.objects.link(ob)
    md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = HEDEF[t] / len(T); ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); ev.calc_loop_triangles()
    V = np.array([v.co for v in ev.vertices]); T = np.array([p.vertices for p in ev.loop_triangles], dtype=np.uint32)
    at_ = lambda A, P: map_coordinates(A, ((P - [gx[0], gx[0], gz[0]]) / CELL).reshape(-1, 3).T, order=1, mode='constant', cval=.5).reshape(P.shape[:-1])
    G = np.stack(np.gradient(gaussian_filter(F, .8)), -1); N = np.stack([at_(G[..., i], V) for i in range(3)], -1); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
    a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; fn = np.cross(b - a, c - a)
    if (fn * (N[T[:, 0]] + N[T[:, 1]] + N[T[:, 2]])).sum() < 0: T = T[:, ::-1].copy()
    rng = np.random.default_rng(3); S = rng.normal(size=(96, 3)); S /= np.linalg.norm(S, axis=1, keepdims=True); acik = np.zeros(len(V)); top = np.zeros(len(V))
    for s in S:
        cs = N @ s; d = np.where(cs[:, None] < 0, -s, s); cs = np.abs(cs); vis = np.ones(len(V))
        for k in (.02, .04, .07, .11, .16, .22, .30, .40):
            P = V + N * .008 + d * k; vis = np.minimum(vis, np.clip(at_(F, P) / (k * .35) + .15, 0, 1)); vis = np.where(P[:, 2] < 0, np.minimum(vis, .25), vis)
        acik += vis * cs; top += cs
    ao = np.clip(acik / top, 0, 1)
    return t, V.astype('<f4'), N.astype('<f4'), ao.astype('<f4'), T.astype('<u4')

if __name__ == '__main__':
    secim = sys.argv[1] if len(sys.argv) > 1 else 'prnbqk'; meta, blob = {}, b''
    with ProcessPoolExecutor(4) as ex: sonuc = list(ex.map(uret, secim))
    for t, V, N, A, T in sonuc:
        meta[t] = dict(v=len(V), t=len(T), off=len(blob), h=float(V[:, 2].max())); blob += np.c_[V, N, A].astype('<f4').tobytes() + T.tobytes(); print(t, meta[t])
    (HERE / 'taslar.bin').write_bytes(blob); (HERE / 'taslar.json').write_text(json.dumps(meta))
