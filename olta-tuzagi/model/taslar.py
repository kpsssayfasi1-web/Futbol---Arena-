"""Stüdyo taş takımı: yivli gövde, metal bilezik, yontma at. Gerek: bpy, numpy, scipy, scikit-image
python3 model/taslar.py  → model/taslar.bin + taslar.json (three.js okur)
Birim: bir kare = 1, taban y = 0. Her köşe: konum, normal, metal (0/1), kendi gölgesi (ao)."""
import bpy, bmesh, math, json, os, sys
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter
HERE = os.path.dirname(os.path.abspath(__file__))
SEG = 100
HEIGHT = {'p': 0.80, 'r': 0.98, 'n': 1.12, 'b': 1.36, 'q': 1.49, 'k': 1.70}
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def cr(P, n=8):
    n = max(4, n * 5 // 8)
    P = [P[0]] + list(P) + [P[-1]]; out = []
    for i in range(1, len(P) - 2):
        a, b, c, d = map(np.array, P[i - 1:i + 3])
        for j in range(n):
            t = j / n; out.append(tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return out + [tuple(P[-1])]
def arc(cx, cy, r, a0, a1, n=10):
    n = max(4, n * 2 // 3) if n > 6 else 4
    return [(max(0.0, cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n))), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
def ring(r, y, h, inner): return [(inner, y)] + arc(r - h / 2, y + h / 2, h / 2, -90, 90, 8) + [(inner, y + h)]
# yivli gövde: tabanda ve boyunda metal bilezik, arada 20 yiv. (profil, metal aralıkları, yiv aralığı)
def base(R): return [(0, 0), (R - 0.008, 0)] + arc(R - 0.010, 0.010, 0.010, -90, 0, 6)[1:] + [(R, 0.050)] + arc(R - 0.012, 0.050, 0.012, 0, 90, 6)[1:] + [(R - 0.026, 0.0625), (R - 0.026, 0.084), (R - 0.034, 0.0845)]
GOLD_BASE, YIV = (0.0622, 0.0842), 20

def lathe(name, pts, seg=SEG):
    bm = bmesh.new(); vs = [bm.verts.new((max(1e-4, r), 0, y)) for r, y in pts]
    for a, b in zip(vs, vs[1:]): bm.edges.new((a, b))
    bmesh.ops.spin(bm, geom=bm.verts[:] + bm.edges[:], cent=(0, 0, 0), axis=(0, 0, 1), angle=math.tau, steps=seg, use_duplicate=False)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-4); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return obj(name, bm)
def obj(name, bm):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new(name, me); scene.collection.objects.link(ob); return ob
def boolean(ob, cutter, op='DIFFERENCE'):
    m = ob.modifiers.new('b', 'BOOLEAN'); m.object = cutter; m.operation = op; m.solver = 'EXACT'; bpy.context.view_layer.objects.active = ob; bpy.ops.object.modifier_apply(modifier='b'); bpy.data.objects.remove(cutter, do_unlink=True)
def box(size, loc, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); ob = bpy.context.active_object; ob.scale = size; bpy.ops.object.transform_apply(scale=True, rotation=True, location=True); return ob
def ball(loc, r, seg=28):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=loc, segments=seg, ring_count=seg // 2); ob = bpy.context.active_object; ob.scale = r if isinstance(r, tuple) else (r, r, r); bpy.ops.object.transform_apply(scale=True, rotation=True, location=True); return ob
def gold(ob): ob['gold'] = 1; return ob

def govde(R, ust, h):  # koni gövde: 12 ara halka, yivler için
    alt = R - 0.040; return [(alt, 0.086)] + [(ust + (alt - ust) * (1 - k / 13) ** 1.75, 0.092 + (h - 0.100) * k / 13) for k in range(14)] + [(ust - 0.004, h)]
def yivle(ob, y0, y1, derin=0.115):
    for v in ob.data.vertices:
        x, y, z = v.co; r = math.hypot(x, y)
        if r < 0.03 or z < y0 or z > y1: continue
        u = min(1, (z - y0) / 0.045, (y1 - z) / 0.035); k = 1 - derin * math.sqrt(max(0, 1 - (1 - u) ** 2)) * abs(math.sin(math.atan2(y, x) * YIV / 2)); v.co.x *= k; v.co.y *= k
    return ob
def bilezik(r, y, h, ic): return [(ic, y), (r - 0.003, y), (r, y + 0.003), (r, y + h - 0.003), (r - 0.003, y + h), (ic, y + h)]

def pawn():
    p = base(0.250) + govde(0.250, 0.092, 0.440) + bilezik(0.120, 0.445, 0.028, 0.082) + [(0.074, 0.480), (0.072, 0.518)]
    p += arc(0, 0.660, 0.142, -60, 90, 26); return [yivle(lathe('p', p), 0.095, 0.438)], [GOLD_BASE, (0.4445, 0.4735)]
def rook():
    p = base(0.298) + govde(0.298, 0.168, 0.640) + bilezik(0.196, 0.645, 0.032, 0.160) + [(0.160, 0.690), (0.166, 0.720), (0.226, 0.772), (0.236, 0.784), (0.236, 0.976), (0.230, 0.982), (0.166, 0.982), (0.160, 0.976), (0.160, 0.885), (0, 0.885)]
    ob = yivle(lathe('r', p), 0.095, 0.638)
    for a in (0, 90): boolean(ob, box((0.098, 0.7, 0.20), (0, 0, 0.99), (0, 0, math.radians(a + 45))))
    return [ob], [GOLD_BASE, (0.6445, 0.6775)]
def bishop():  # piyonla karışmaz: uzun gövde, sivri başlık, derin çapraz çentik, metal tepe
    p = base(0.296) + govde(0.296, 0.094, 0.700) + bilezik(0.150, 0.705, 0.034, 0.084) + [(0.074, 0.748), (0.072, 0.800)]
    p += cr([(0.072, 0.800), (0.142, 0.842), (0.188, 0.930), (0.180, 1.030), (0.132, 1.140), (0.076, 1.225), (0.030, 1.285)], 9) + [(0.0, 1.287)]
    ob = yivle(lathe('b', p), 0.095, 0.698); boolean(ob, box((0.46, 0.50, 0.056), (0.185, 0, 1.075), (0, math.radians(-52), 0)))
    return [ob, gold(ball((0, 0, 1.312), 0.052, 32))], [GOLD_BASE, (0.7045, 0.7395)]
def queen():
    p = base(0.318) + govde(0.318, 0.104, 0.905) + bilezik(0.150, 0.910, 0.034, 0.094) + [(0.084, 0.954), (0.083, 1.000)]
    p += cr([(0.083, 1.000), (0.106, 1.090), (0.156, 1.200), (0.232, 1.310)], 9) + [(0.236, 1.322), (0.230, 1.330), (0.196, 1.322), (0.150, 1.285), (0.080, 1.275), (0.0, 1.275)]
    ob = yivle(lathe('q', p), 0.095, 0.903)
    for i in range(8): a = math.radians(i * 45); boolean(ob, ball((0.250 * math.cos(a), 0.250 * math.sin(a), 1.345), (0.070, 0.070, 0.088), 24))
    return [ob, gold(ball((0, 0, 1.375), 0.105, 40))], [GOLD_BASE, (0.9095, 0.9445)]
def king():
    p = base(0.332) + govde(0.332, 0.112, 0.985) + bilezik(0.162, 0.990, 0.036, 0.102) + [(0.092, 1.036), (0.091, 1.085)]
    p += cr([(0.091, 1.085), (0.116, 1.180), (0.162, 1.290), (0.208, 1.385)], 9) + [(0.212, 1.396), (0.207, 1.406), (0.150, 1.424), (0.070, 1.438), (0.0, 1.440)]
    b, c = 0.030, 1.565; P = [(-b, -0.135), (b, -0.135), (b, -b), (0.108, -b), (0.108, b), (b, b), (b, 0.125), (-b, 0.125), (-b, b), (-0.108, b), (-0.108, -b), (-b, -b)]
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, -b, c + y)) for x, y in P]); r = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 2 * b, 0)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=0.006, segments=3, affect='EDGES'); return [yivle(lathe('k', p), 0.095, 0.983), gold(obj('kc', bm))], [GOLD_BASE, (0.9895, 1.0265)]

# ---- at: yandan görünüş eğrisi + kalınlık haritası + oyma ayrıntılar (yele, göz, burun, ağız, çene)
def knight():
    R = 0.298
    foot = lathe('nf', base(R) + [(0.246, 0.086), (0.240, 0.092), (0.232, 0.150), (0.232, 0.176)] + bilezik(0.244, 0.180, 0.032, 0.226) + [(0.0, 0.2125)])
    sil = np.array(cr([(-0.175, 0.19), (0.17, 0.19), (0.2, 0.27), (0.195, 0.36), (0.15, 0.45), (0.098, 0.53), (0.075, 0.6), (0.085, 0.645), (0.14, 0.655), (0.2, 0.632), (0.262, 0.598), (0.305, 0.586), (0.335, 0.6),
        (0.343, 0.632), (0.352, 0.652), (0.362, 0.69), (0.345, 0.732), (0.29, 0.785), (0.225, 0.855), (0.165, 0.935), (0.115, 0.985), (0.06, 1.015), (-0.01, 1.02), (-0.085, 0.985), (-0.16, 0.9), (-0.212, 0.78), (-0.236, 0.64), (-0.235, 0.48), (-0.215, 0.33), (-0.175, 0.19)], 10))
    h = 0.0055; X = np.arange(-0.32, 0.44, h); Y = np.arange(0.15, 1.2, h); Z = np.arange(-0.24, 0.24 + h / 2, h); gx, gy = np.meshgrid(X, Y, indexing='ij'); q = np.stack([gx, gy], -1)
    a, b = sil[:-1], sil[1:]; ab = b - a; L2 = (ab ** 2).sum(1) + 1e-12; best = np.full(gx.shape, 9.0); par = np.zeros(gx.shape); cum = np.concatenate([[0], np.cumsum(np.sqrt(L2))]); inside = np.zeros(gx.shape, bool)
    for i in range(len(a)):
        t = np.clip(((q - a[i]) @ ab[i]) / L2[i], 0, 1); d = np.linalg.norm(q - (a[i] + t[..., None] * ab[i]), axis=-1); m = d < best; best[m] = d[m]; par[m] = (cum[i] + t * math.sqrt(L2[i]))[m]
        c = (a[i, 1] > gy) != (b[i, 1] > gy); xs = (b[i, 0] - a[i, 0]) * (gy - a[i, 1]) / (b[i, 1] - a[i, 1] + 1e-12) + a[i, 0]; inside ^= c & (gx < xs)
    d = np.where(inside, best, -best); S = lambda v, lo, hi: (lambda t: t * t * (3 - 2 * t))(np.clip((v - lo) / (hi - lo), 0, 1)); G = lambda x, y, r: np.exp(-((gx - x) ** 2 + (gy - y) ** 2) / r ** 2)
    def seg(P, w):  # eğri boyunca oyuk/sırt
        P = np.array(cr(P, 8)); m = np.full(gx.shape, 9.0)
        for u, v in zip(P[:-1], P[1:]): e = v - u; t = np.clip(((q - u) @ e) / (e @ e + 1e-12), 0, 1); m = np.minimum(m, np.linalg.norm(q - (u + t[..., None] * e), axis=-1))
        return np.exp(-(m / w) ** 2)
    # kalınlık: boyun aşağıda geniş, yanak dolgun, burun ince
    head = S(gx + 0.55 * (gy - 0.75), -0.02, 0.10) * S(gy, 0.52, 0.62)
    T = 0.196 - 0.085 * S(gy, 0.22, 0.86); T = T * (1 - head) + head * (0.112 - 0.042 * S(gx, 0.12, 0.34)); T = gaussian_filter(T, 3)
    T += 0.030 * G(0.055, 0.735, 0.085) + 0.012 * G(0.31, 0.655, 0.05) + 0.014 * G(0.0, 0.4, 0.13)          # yanak, dudak, göğüs kası
    crest = S(par, cum[-1] * 0.585, cum[-1] * 0.62) * (1 - S(par, cum[-1] * 0.93, cum[-1] * 0.965)); mw = 0.105; mane = crest * (1 - S(best, mw * 0.82, mw)) * inside
    lock = 0.5 + 0.5 * np.cos((par + best * 0.95) * math.tau / 0.071); lock = lock ** 0.6
    T += mane * (0.010 + 0.024 * lock) - 0.018 * crest * np.exp(-((best - mw) / 0.013) ** 2); d2 = d - 0.013 * crest * (1 - lock) * np.exp(-np.clip(best, 0, 1) / 0.03)
    T -= 0.017 * seg([(0.085, 0.66), (0.035, 0.655), (-0.02, 0.69), (-0.045, 0.76), (-0.02, 0.83)], 0.013)                     # çene hattı
    T -= 0.016 * seg([(0.36, 0.642), (0.31, 0.64), (0.262, 0.655), (0.235, 0.662)], 0.0085)                                      # ağız
    T -= 0.020 * seg([(0.312, 0.70), (0.328, 0.694), (0.334, 0.678)], 0.011) - 0.010 * seg([(0.295, 0.71), (0.322, 0.718), (0.345, 0.7)], 0.011)  # burun deliği
    T -= 0.012 * seg([(0.255, 0.75), (0.19, 0.775), (0.135, 0.8)], 0.016)                                                       # yüz kemiği
    T -= 0.022 * G(0.142, 0.862, 0.036); T += 0.027 * G(0.143, 0.858, 0.017) + 0.013 * seg([(0.095, 0.862), (0.125, 0.895), (0.172, 0.888), (0.19, 0.868)], 0.010)  # göz çukuru, göz, kaş
    T -= 0.012 * seg([(0.075, 0.6), (0.02, 0.5), (0.03, 0.38), (0.09, 0.28)], 0.017)                                             # boyun kası
    Rr = 0.105 - 0.03 * head; F = (Z[None, None, :] / np.maximum(T, 0.02)[..., None]) ** 2 + (1 - np.minimum(d2 / Rr, 1))[..., None] ** 2 - 1; F = np.where(d2[..., None] < -0.05, 3, F); F *= 0.07
    gz = Z[None, None, :]; x3, y3 = gx[..., None], gy[..., None]
    for s in (-1, 1):  # kulaklar: öne bakan, içi oyuk
        cx, cy, cz = 0.062, 1.045, s * 0.052; ca, sa = math.cos(0.30), math.sin(0.30); u, v, w = (x3 - cx) * ca + (y3 - cy) * sa, -(x3 - cx) * sa + (y3 - cy) * ca, gz - cz - s * 0.16 * (y3 - cy); tap = 1 - 0.55 * np.clip((v + 0.03) / 0.11, 0, 1)
        E = (np.sqrt((u / (0.036 * tap)) ** 2 + (v / 0.088) ** 2 + (w / (0.026 * tap)) ** 2) - 1) * 0.026; K = (np.sqrt(((u - 0.034) / 0.02) ** 2 + ((v - 0.012) / 0.05) ** 2 + (w / 0.011) ** 2) - 1) * 0.011; E = np.maximum(E, -K)
        k = 0.014; hh = np.clip(0.5 + 0.5 * (F - E) / k, 0, 1); F = F * (1 - hh) + E * hh - k * hh * (1 - hh)
    F[:, 0, :] = 1; V, f, _, _ = marching_cubes(gaussian_filter(F, 0.6), 0, spacing=(h, h, h)); V += [X[0], Y[0], Z[0]]
    me = bpy.data.meshes.new('n'); me.from_pydata([(x, -z, y) for x, y, z in V], [], [tuple(t) for t in f]); ob = bpy.data.objects.new('n', me); scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob; m = ob.modifiers.new('s', 'SMOOTH'); m.factor = 0.4; m.iterations = 3; bpy.ops.object.modifier_apply(modifier='s'); m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, 13000 / len(f)); bpy.ops.object.modifier_apply(modifier='d')
    ob['smooth'] = 1; return [ob, foot], [GOLD_BASE, (0.1795, 0.2125)]

DIRS = []
for i in range(48): z = 1 - (i + 0.5) / 48; r = math.sqrt(1 - z * z); DIRS.append(Vector((r * math.cos(i * 2.399963), r * math.sin(i * 2.399963), z)))
def ao_of(bvh, p, n):
    t = n.orthogonal().normalized(); b = n.cross(t); hit = 0.0
    for dv in DIRS:
        w = (t * dv.x + b * dv.y + n * dv.z); r = bvh.ray_cast(p + n * 0.004, w, 0.5); hit += (1 - r[3] / 0.5) if r[0] is not None else 0
    return max(0.0, 1 - hit / len(DIRS) * 1.25)
def export(obs, bands, buf, angle=38):
    dg = bpy.context.evaluated_depsgraph_get(); trees = [BVHTree.FromObject(o, dg) for o in obs]; verts, idx, key = [], [], {}
    for o in obs:
        me = o.data; me.shade_smooth() if o.get('smooth') else me.set_sharp_from_angle(angle=math.radians(angle)); 
        if not o.get('smooth'): [setattr(p, 'use_smooth', True) for p in me.polygons]
        me.calc_loop_triangles(); cn = me.corner_normals; cache = {}
        for tr in me.loop_triangles:
            for l in tr.loops:
                vi = me.loops[l].vertex_index; n = cn[l].vector; k = (o.name, vi, round(n.x, 2), round(n.y, 2), round(n.z, 2))
                if k not in key:
                    c = me.vertices[vi].co
                    if vi not in cache: nn = me.vertices[vi].normal; cache[vi] = min(ao_of(t, c, Vector(nn)) for t in trees)
                    g = 1.0 if o.get('gold') or (not o.get('smooth') and any(a - 5e-4 <= c.z <= b + 5e-4 for a, b in bands) and math.hypot(c.x, c.y) > 0.1) else 0.0
                    key[k] = len(verts); verts.append((c.x, c.z, -c.y, n.x, n.z, -n.y, g, cache[vi]))
                idx.append(key[k])
    v = np.array(verts, np.float32); i = np.array(idx, np.uint32); off = sum(len(b) for b in buf); buf.append(v.tobytes()); buf.append(i.tobytes()); return {'v': [off, len(v)], 'i': [off + v.nbytes, len(i)], 'top': round(float(v[:, 1].max()), 3)}

def joined(obs, voxel):
    bm = bmesh.new()
    for o in obs: bm.from_mesh(o.data)
    ob = obj('j', bm); bpy.context.view_layer.objects.active = ob; m = ob.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; bpy.ops.object.modifier_apply(modifier='r'); return ob
def lod(obs, tris, buf):  # gölge ve yansıma için hafif gövde
    ob = joined(obs, 0.02); n = len(ob.data.polygons) * 2; m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, tris / n); bpy.ops.object.modifier_apply(modifier='d'); ob['smooth'] = 1; r = export([ob], [], buf); bpy.data.objects.remove(ob, do_unlink=True); return r
def shards(obs, count, seed, hi, buf):
    """Voronoi kırıkları: gövde, tohum noktaları arasındaki düzlemlerle kesilir. Köşe: konum (kendi merkezine göre), normal, pirinç, iç yüz."""
    from mathutils.kdtree import KDTree
    ob = joined(obs, 0.016); m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, 9000 / (2 * len(ob.data.polygons))); bpy.context.view_layer.objects.active = ob; bpy.ops.object.modifier_apply(modifier='d')
    src = bmesh.new(); src.from_mesh(ob.data); rnd = np.random.default_rng(seed); co = np.array([v.co for v in src.verts]); pts = co[rnd.choice(len(co), count, replace=False)] * [0.55, 0.55, 1] ; kd = KDTree(len(hi))
    for i, v in enumerate(hi): kd.insert((v[0], -v[2], v[1]), i)
    kd.balance(); out = []
    for i in range(count):
        bm = src.copy(); a = Vector(pts[i])
        for j in np.argsort(((pts - pts[i]) ** 2).sum(1))[1:]:
            b = Vector(pts[j]); geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
            if not bm.verts: break
            r = bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(a + b) / 2, plane_no=(b - a).normalized(), clear_outer=True); e = [x for x in r['geom_cut'] if isinstance(x, bmesh.types.BMEdge)]
            if e:
                f = bmesh.ops.triangle_fill(bm, edges=e, use_beauty=True)
                for x in f['geom']:
                    if isinstance(x, bmesh.types.BMFace): x.material_index = 1
        if len(bm.faces) < 8: bm.free(); continue
        bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.normal_update(); c = sum((v.co for v in bm.verts), Vector()) / len(bm.verts); vs = []
        for f in bm.faces:
            inner = f.material_index == 1
            for v in f.verts:
                n, g = f.normal, 0.0
                if not inner: _, k, dist = kd.find(v.co); h = hi[k]; n = Vector((h[3], -h[5], h[4])); g = float(h[6]); n = n if n.dot(f.normal) > 0 else f.normal
                p = v.co - c; vs.append((p.x, p.z, -p.y, n.x, n.z, -n.y, g, 1.0 if inner else 0.0))
        bm.free(); v = np.array(vs, np.float32); off = sum(len(b) for b in buf); buf.append(v.tobytes()); out.append({'v': [off, len(v)], 'c': [round(c.x, 4), round(c.z, 4), round(-c.y, 4)]})
    bpy.data.objects.remove(ob, do_unlink=True); return out

if __name__ == '__main__':
    buf, meta = [], {}
    for k, fn in dict(p=pawn, r=rook, n=knight, b=bishop, q=queen, k=king).items():
        obs, bands = fn(); meta[k] = export(obs, bands, buf); meta[k]['lo'] = lod(obs, dict(p=1000, r=1500, n=1800, b=1400, q=1900, k=1800)[k], buf)
        if k in 'npq': m = meta[k]; hi = np.frombuffer(b''.join(buf), np.float32, m['v'][1] * 8, m['v'][0]).reshape(-1, 8); m['kirik'] = shards(obs, dict(n=34, p=14, q=26)[k], 7, hi, buf)
        print(k, meta[k]['v'][1], meta[k]['i'][1] // 3, 'lo', meta[k]['lo']['i'][1] // 3, 'kırık', len(meta[k].get('kirik', [])), sum(q['v'][1] for q in meta[k].get('kirik', [])) // 3)
    open(os.path.join(HERE, 'taslar.bin'), 'wb').write(b''.join(buf)); json.dump(meta, open(os.path.join(HERE, 'taslar.json'), 'w'))
    if '--blend' in sys.argv: bpy.ops.wm.save_as_mainfile(filepath=sys.argv[-1])
