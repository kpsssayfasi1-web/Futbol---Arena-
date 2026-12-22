"""3B dünya: tahta, taşlar, mayın, ışık, izler, kameralar. apply(t) filmin t anını kurar."""
import bpy, bmesh, math, random, os
from mathutils import Vector, Quaternion, Matrix
import timeline as T
from shots import shot_at, camera_at

V = Vector
HERE = os.path.dirname(os.path.abspath(__file__))
GLB = T.CHESSLAB + '/chess-shorts/assets/long3d/sinema.glb'
RED, GREEN, BLUE, GOLD = (1, .012, .004), (.02, .62, .20), (.02, .22, 1), (1, .42, .05)

def sq(s): return V((ord(s[0]) - 97, int(s[1]) - 1, 0))
def clamp(x, a=0., b=1.): return max(a, min(b, x))
def prog(t, a, b): return clamp((t - a) / (b - a))
def ease(x): return x * x * (3 - 2 * x)
def eout(x): return 1 - (1 - x) ** 3
def lerp(a, b, x): return a + (b - a) * x
def mix(a, b, x): return tuple(lerp(p, q, x) for p, q in zip(a, b))
def link(o): bpy.context.scene.collection.objects.link(o); return o
def mesh_obj(name, bm, mats):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m in mats: me.materials.append(m)
    return link(bpy.data.objects.new(name, me))

# ---------------------------------------------------------------- malzemeler
def principled(name, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    for a, v in k.items(): b.inputs[a.replace('_', ' ')].default_value = (*v, 1) if isinstance(v, tuple) and len(v) == 3 else v
    return m, b, m.node_tree
def nd(nt, typ, **k):
    n = nt.nodes.new('ShaderNode' + typ)
    for a, v in k.items(): setattr(n, a, v)
    return n
def ramp(nt, stops):
    r = nd(nt, 'ValToRGB'); e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for q, (p, c) in zip(e, stops): q.position = p; q.color = (*c, 1)
    return r
def out_of(nt): return next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
def banded(name, base, rough, coat, band=True):
    """Lake taş gövdesi; tabanda ince altın bilezik."""
    m, b, nt = principled(name, Base_Color=base, Roughness=rough, Coat_Weight=coat, Coat_Roughness=.04)
    L = nt.links
    tc = nd(nt, 'TexCoord')
    if not band: return m
    sx = nd(nt, 'SeparateXYZ'); L.new(tc.outputs['Object'], sx.inputs[0])
    a = nd(nt, 'Math', operation='COMPARE'); a.inputs[1].default_value = .098; a.inputs[2].default_value = .02; L.new(sx.outputs['Z'], a.inputs[0])
    g = nd(nt, 'BsdfPrincipled'); g.inputs['Base Color'].default_value = (.95, .58, .22, 1); g.inputs['Metallic'].default_value = 1; g.inputs['Roughness'].default_value = .2
    mx = nd(nt, 'MixShader'); L.new(a.outputs[0], mx.inputs[0]); L.new(b.outputs[0], mx.inputs[1]); L.new(g.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out_of(nt).inputs[0])
    return m
def wood(name, c0, c1, c2, rough):
    m, b, nt = principled(name, Coat_Weight=.55, Coat_Roughness=.09); L = nt.links
    tc = nd(nt, 'TexCoord'); oi = nd(nt, 'ObjectInfo'); cb = nd(nt, 'CombineXYZ')
    r7 = nd(nt, 'Math', operation='MULTIPLY'); r7.inputs[1].default_value = 57; L.new(oi.outputs['Random'], r7.inputs[0])
    for i in range(3): L.new(r7.outputs[0], cb.inputs[i])
    mp = nd(nt, 'Mapping'); mp.inputs['Scale'].default_value = (9, .8, 1.2); L.new(tc.outputs['Object'], mp.inputs[0])
    ad = nd(nt, 'VectorMath', operation='ADD'); L.new(mp.outputs[0], ad.inputs[0]); L.new(cb.outputs[0], ad.inputs[1])
    n1 = nd(nt, 'TexNoise'); n1.inputs['Scale'].default_value = 1.3; n1.inputs['Detail'].default_value = 3; n1.inputs['Distortion'].default_value = .7; L.new(ad.outputs[0], n1.inputs['Vector'])
    r = ramp(nt, [(.30, c0), (.5, c1), (.72, c2)]); L.new(n1.outputs[0], r.inputs[0])
    hs = nd(nt, 'HueSaturation'); mr = nd(nt, 'MapRange'); mr.inputs[3].default_value = .86; mr.inputs[4].default_value = 1.14
    L.new(oi.outputs['Random'], mr.inputs[0]); L.new(mr.outputs[0], hs.inputs['Value']); L.new(r.outputs[0], hs.inputs['Color']); L.new(hs.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough
    return m
def glow(name, col=None, strength=1., objcolor=False, sample=False):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    e = nd(nt, 'Emission'); e.name = 'E'; o = nd(nt, 'OutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0]); e.inputs[1].default_value = strength
    if objcolor:
        oi = nd(nt, 'ObjectInfo'); ml = nd(nt, 'Math', operation='MULTIPLY'); ml.inputs[1].default_value = strength
        nt.links.new(oi.outputs['Color'], e.inputs[0]); nt.links.new(oi.outputs['Alpha'], ml.inputs[0]); nt.links.new(ml.outputs[0], e.inputs[1])
    else: e.inputs[0].default_value = (*col, 1)
    m.cycles.emission_sampling = 'FRONT' if sample else 'NONE'
    return m

def area(name, loc, target, size, color, size_y=None, spread=None):
    l = bpy.data.lights.new(name, 'AREA'); l.color = color; l.size = size
    if size_y: l.shape = 'RECTANGLE'; l.size_y = size_y
    if spread: l.spread = spread
    o = link(bpy.data.objects.new(name, l)); o.location = loc; o.rotation_euler = (V(target) - V(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def point(name, color, r, loc=(0, 0, 0)):
    l = bpy.data.lights.new(name, 'POINT'); l.color = color; l.shadow_soft_size = r; l.energy = 0; o = link(bpy.data.objects.new(name, l)); o.location = loc; return o

def box(name, lo, hi, mat, bev=0, origin=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); c = V(origin or (0, 0, 0))
    for v in bm.verts: v.co = V([lerp(lo[i], hi[i], v.co[i] + .5) for i in range(3)]) - c
    if bev: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bev, segments=2, affect='EDGES')
    o = mesh_obj(name, bm, [mat]); o.location = c; return o

def text3d(s, font, mat, size, loc, face, depth=.05, align='CENTER', bevel=.006):
    c = bpy.data.curves.new(s, 'FONT'); c.body = s; c.font = font; c.size = size; c.extrude = depth; c.bevel_depth = bevel; c.align_x = align; c.align_y = 'CENTER'; c.materials.append(mat)
    o = link(bpy.data.objects.new('yazi_' + s, c)); o.location = loc; o.rotation_euler = (math.pi / 2 if face != 'up' else 0, 0, {'-y': 0, '+y': math.pi, 'up': 0}[face]); return o

# ---------------------------------------------------------------- kırık üretimi
def fracture(me, n, mats, rnd):
    src = bmesh.new(); src.from_mesh(me); bmesh.ops.remove_doubles(src, verts=src.verts, dist=1e-4)
    vs = [v.co.copy() for v in src.verts]; seeds = [rnd.choice(vs) * rnd.uniform(.35, .95) if rnd.random() < .7 else rnd.choice(vs).copy() for _ in range(n)]
    for s, o in zip(seeds, rnd.sample(vs, n)): s.z = o.z
    out = []
    for s0 in seeds:
        bm = src.copy()
        for s1 in sorted((s for s in seeds if s is not s0), key=lambda s: (s - s0).length)[:14]:
            if not bm.verts: break
            if (s1 - s0).length < 1e-4: continue
            r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(s0 + s1) / 2, plane_no=(s1 - s0).normalized(), clear_outer=True)
            ed = [x for x in r['geom_cut'] if isinstance(x, bmesh.types.BMEdge) and x.is_valid]
            if ed:
                try:
                    for x in bmesh.ops.triangle_fill(bm, edges=ed, use_beauty=True)['geom']:
                        if isinstance(x, bmesh.types.BMFace): x.material_index = 1; x.smooth = False
                except Exception: pass
        if len(bm.verts) < 6: bm.free(); continue
        c = sum((v.co for v in bm.verts), V()) / len(bm.verts)
        for v in bm.verts: v.co -= c
        m2 = bpy.data.meshes.new('kirik'); bm.to_mesh(m2); bm.free()
        for m in mats: m2.materials.append(m)
        out.append((m2, c))
    src.free(); return out

# ---------------------------------------------------------------- hikâye durumu
def mine_level(t):
    """Mayının ışığı: 0 kapalı, 1 kurulu. (kare çökmesi, ışık)"""
    d, u = T.seg(t)
    beat = .82 + .18 * math.sin(t * 5.2) + .22 * math.exp(-((t * 1.15) % 1) * 5)
    if d == 'bas': a = ease(prog(u, 2.52, 2.66)); return a, a * beat + 1.2 * a * math.exp(-max(0, u - 2.6) * 3)
    if d == 'c1': return 0, 0
    if d == 'kacan':
        on = ease(prog(u, 25.46, 25.6)); off = ease(prog(u, 37.6, 37.75)); on2 = ease(prog(u, 40.76, 40.9))
        s = on - off + on2; l = on * beat * lerp(1, .35, off - on2)
        if u > 40.8 and u < T.BOOM: l = 1.1 + .9 * (math.sin((u - 40.8) ** 2.2 * 5) > 0)
        if u >= T.BOOM: s = 0; l = 9 * math.exp(-(u - T.BOOM) * 2.4) + .5 * math.exp(-(u - T.BOOM) * .5)
        return s, l
    on = 1 - ease(prog(u, 54.62, 54.76)); l = on * beat + (1 - on) * .6 * math.exp(-max(0, u - 54.7) * .75) * (t < 57.6)
    l += 1.0 * math.exp(-((t - 69.85) / .16) ** 2) + .7 * math.exp(-((t - 70.6) / .13) ** 2)
    return on, l
def wave(t, x, y):
    d, u = T.seg(t)
    if d != 'kacan' or u < T.BOOM: return 0.
    r = math.hypot(x - 3, y - 1); q = (u - T.BOOM) * 4.4 - r
    if q < 0: return 0.
    return .34 * math.exp(-r * .20) * math.exp(-q * 1.05) * math.sin(q * 3.3)
def cold(t): return ease(prog(t, T.COLD[0], T.COLD[0] + .5)) * (1 - ease(prog(t, T.COLD[1] - .1, T.COLD[1] + .7)))

HL = [  # (kare, renk, başla, bit)
    ('b7', GOLD, 4.35, 5.5), ('e5', GOLD, 14.35, 18.3), ('h5', GREEN, 16.75, 18.3), ('e5', RED, 21.98, 23.2),
    ('c4', BLUE, 26.35, 27.4), ('g4', RED, 31.55, 32.6), ('g8', GOLD, 33.75, 34.5), ('c4', GOLD, 35.9, 37.4), ('d2', RED, 36.35, 37.5),
    ('d3', RED, 39.75, 40.2), ('b2', GOLD, 39.65, 40.9), ('g8', GOLD, 42.4, 43.2), ('a4', RED, 51.55, 52.3), ('e2', GREEN, 55.4, 56.2),
    ('g6', RED, 60.45, 60.95), ('e6', RED, 61.1, 61.7), ('a3', RED, 61.75, 62.5), ('e7', GREEN, 63.6, 66.2), ('b7', RED, 63.9, 66.2)]
ARC = [  # (nereden, nereye, renk, çizim başı, sonu, sönme, tepe yüksekliği)
    ('g6', 'e5', RED, 14.0, 14.75, 18.2, 1.35), ('e5', 'c4', BLUE, 25.85, 26.35, 27.4, 1.3), ('c4', 'd2', RED, 26.45, 26.9, 27.4, 1.25),
    ('e5', 'g4', RED, 31.35, 31.85, 32.6, 1.35), ('c4', 'd2', RED, 36.25, 36.6, 37.45, 1.15), ('b2', 'd3', RED, 39.68, 39.95, 40.25, 1.1)]
LANE = [('h5', 'e5', GREEN, 16.9, 17.5, 18.25), ('g4', 'g8', BLUE, 32.8, 33.1, 34.0), ('e7', 'b7', RED, 63.75, 64.1, 66.2)]
HERO = {('kacan', 'Nxe5'): .42, ('kacan', 'Nxc4+'): .5}     # ağır çekimde kırılma

def build(preview=False):
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; rnd = random.Random(11)
    bpy.ops.import_scene.gltf(filepath=GLB)
    mesh = {o.name: o.data for o in bpy.data.objects if o.type == 'MESH'}
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    ivory = banded('fildisi', (.80, .66, .47), .24, .5); ebony = banded('abanoz', (.012, .0105, .0105), .20, .9)
    ivin = principled('fildisi_ic', Base_Color=(.86, .70, .48), Roughness=.6)[0]
    ebin = principled('abanoz_ic', Base_Color=(.03, .02, .018), Roughness=.5)[0]
    maple = wood('akcaagac', (.60, .40, .22), (.70, .49, .29), (.78, .58, .37), .30)
    walnut = wood('ceviz', (.085, .036, .016), (.135, .060, .027), (.20, .095, .045), .28)
    brass = principled('pirinc', Base_Color=(.86, .50, .19), Metallic=1., Roughness=.27)[0]
    lacq = banded('lake', (.010, .009, .010), .22, .8, band=False)
    # --- tahta: 64 bağımsız kare
    tiles = {}
    for x in range(8):
        for y in range(8):
            o = box(f'k{x}{y}', (x - .489, y - .489, -.12), (x + .489, y + .489, 0), maple if (x + y) % 2 else walnut, .007, (x, y, 0))
            o.rotation_mode = 'XYZ'; tiles[x, y] = o
    lat = [box('dz', (i - .511, -.52, -.05), (i - .489, 7.52, -.006), brass) for i in range(9)] + [box('dy', (-.52, i - .511, -.05), (7.52, i - .489, -.006), brass) for i in range(9)]
    under = box('alt', (-.52, -.52, -.40), (7.52, 7.52, -.30), lacq)
    for a in ((-1.12, -.53, -1.12, 8.12), (7.53, 8.12, -1.12, 8.12), (-.53, 7.53, -1.12, -.53), (-.53, 7.53, 7.53, 8.12)): box('cer', (a[0], a[2], -.55), (a[1], a[3], .035), lacq, .025)
    for a in ((-.60, -.575, -.60, 7.60), (7.575, 7.60, -.60, 7.60), (-.6, 7.6, -.6, -.575), (-.6, 7.6, 7.575, 7.6)): box('filet', (a[0], a[2], .02), (a[1], a[3], .040), brass)
    fnt = bpy.data.fonts.load(f'{HERE}/fonts/Barlow600.ttf'); anton = bpy.data.fonts.load(f'{HERE}/fonts/Anton.ttf')
    for i in range(8):
        text3d('abcdefgh'[i], fnt, brass, .30, (i, -.83, .036), 'up', .002, bevel=0); text3d(str(i + 1), fnt, brass, .30, (-.84, i, .036), 'up', .002, bevel=0)
    box('kaide', (.4, .4, -1.6), (6.6, 6.6, -.55), lacq, .05)
    # --- zemin ve sahne mimarisi
    floor, b, nt = principled('zemin', Base_Color=(.006, .006, .008), Roughness=.16)
    n = nd(nt, 'TexNoise'); n.inputs['Scale'].default_value = .9; n.inputs['Detail'].default_value = 2
    mr = nd(nt, 'MapRange'); mr.inputs[1].default_value = .3; mr.inputs[2].default_value = .7; mr.inputs[3].default_value = .10; mr.inputs[4].default_value = .30
    tc = nd(nt, 'TexCoord'); nt.links.new(tc.outputs['Object'], n.inputs['Vector']); nt.links.new(n.outputs[0], mr.inputs[0]); nt.links.new(mr.outputs[0], b.inputs['Roughness'])
    cd = nd(nt, 'CameraData'); mp = nd(nt, 'MapRange', interpolation_type='SMOOTHSTEP'); mp.inputs[1].default_value = 12; mp.inputs[2].default_value = 60
    fog = nd(nt, 'Emission'); fog.name = 'fog'; mx = nd(nt, 'MixShader')
    nt.links.new(cd.outputs['View Distance'], mp.inputs[0]); nt.links.new(mp.outputs[0], mx.inputs[0]); nt.links.new(b.outputs[0], mx.inputs[1]); nt.links.new(fog.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out_of(nt).inputs[0])
    box('zemin', (-120, -120, -1.7), (127, 127, -1.6), floor)
    fin = glow('serit', objcolor=True, strength=1.); nt = fin.node_tree; ml_ = next(n for n in nt.nodes if n.type == 'MATH')
    tc = nd(nt, 'TexCoord'); sx = nd(nt, 'SeparateXYZ'); rg = ramp(nt, [(0, (0, 0, 0)), (.12, (.9, .9, .9)), (.38, (.5, .5, .5)), (1, (0, 0, 0))]); m2 = nd(nt, 'Math', operation='MULTIPLY')
    nt.links.new(tc.outputs['Generated'], sx.inputs[0]); nt.links.new(sx.outputs['Z'], rg.inputs[0]); nt.links.new(rg.outputs[0], m2.inputs[1]); nt.links.new(ml_.outputs[0], m2.inputs[0]); nt.links.new(m2.outputs[0], nt.nodes['E'].inputs[1])
    fins = []
    for i in range(132):
        a = i / 132 * 2 * math.pi + rnd.uniform(-.01, .01); r = 21 + 6.5 * (i % 3) + rnd.uniform(-1.2, 1.2); h = rnd.uniform(5, 15); w = rnd.choice([.025, .04, .04, .08])
        o = box('serit', (-w, -.04, -1.6), (w, .04, h), fin); o.location = (3.5 + r * math.cos(a), 3.5 + r * math.sin(a), 0); o.rotation_euler.z = a + math.pi / 2
        o.visible_diffuse = False; fins.append((o, rnd.uniform(.35, 1.6), rnd.random()))
    bok = ball0 = bmesh.new(); bmesh.ops.create_icosphere(ball0, subdivisions=2, radius=1); bme = bpy.data.meshes.new('bokeh'); ball0.to_mesh(bme); ball0.free(); bme.materials.append(glow('bokeh', objcolor=True, strength=2.2))
    for i in range(150):
        a = rnd.uniform(0, 6.283); r = rnd.uniform(24, 46); o = link(bpy.data.objects.new('bokeh', bme)); q = rnd.uniform(.05, .13); o.scale = (q, q, q)
        o.location = (3.5 + r * math.cos(a), 3.5 + r * math.sin(a), rnd.choice([rnd.uniform(-1, 2.5), rnd.uniform(-1, 9)])); o.visible_diffuse = False; fins.append((o, rnd.uniform(.4, 1.6), rnd.random()))
    # --- büyük yazılar
    tm = principled('yazi', Base_Color=(.95, .62, .28), Metallic=1., Roughness=.24)[0]
    TX = [(text3d('2014', anton, tm, 5.6, (3.5, 11.5, 2.4), '-y', .18, bevel=.03), 5.44, 8.98),
          (text3d('CARLSEN', anton, tm, 1.34, (2.62, -4.2, 2.42), '+y', .10, bevel=.015), 8.97, 10.72),
          (text3d('ANAND', anton, tm, 1.62, (1.32, 10.6, 2.25), '-y', .10, bevel=.015), 10.72, 13.1),
          (text3d('1–0', anton, tm, 2.7, (5.5, -4.6, 2.75), '+y', .14, bevel=.02), 66.19, 72)]
    # --- taşlar
    import chess
    bd = chess.Board(T.FEN); P = {}
    for s, pc in bd.piece_map().items():
        nm = chess.square_name(s); w = pc.color; me = mesh[pc.symbol().lower()].copy(); me.materials.clear(); me.materials.append(ivory if w else ebony)
        o = link(bpy.data.objects.new(f'tas_{nm}', me)); rz = 0
        if pc.symbol() == 'n': rz = math.radians(215)
        if pc.symbol() in 'bB': rz = math.radians(-40 if w else 140)
        o.rotation_mode = 'QUATERNION'; P[nm] = dict(o=o, rz=rz, w=w, k=pc.symbol().lower(), sh=None)
    # --- kırıklar: dallarda alınan her taş için
    frac = {}
    for d, ms in T.DAL.items():
        for m in ms:
            if not m['cap'] or P[m['cap']]['sh']: continue
            p = P[m['cap']]; key = (p['k'], p['w'])
            if key not in frac: frac[key] = fracture(mesh[p['k']], 14 if preview else {'p': 60, 'n': 80, 'r': 64, 'b': 50}[p['k']], [ivory if p['w'] else ebony, ivin if p['w'] else ebin], rnd)
            p['sh'] = []
            for me, c in frac[key]:
                o = link(bpy.data.objects.new('kirik', me)); o.rotation_mode = 'QUATERNION'; o.hide_render = True
                rad = V((c.x, c.y, 0)); rad = rad.normalized() if rad.length > .01 else V((1, 0, 0))
                p['sh'].append((o, c, rad, rnd.uniform(.5, 1.6), rnd.uniform(.3, 1.0), rnd.uniform(.5, 2.6), V((rnd.gauss(0, 1), rnd.gauss(0, 1), rnd.gauss(0, 1))).normalized(), rnd.uniform(1.5, 8), rnd.uniform(.75, 1.25)))
    # --- mayın
    core = box('mayin', (-.485, -.485, -.02), (.485, .485, 0), glow('mayin', RED, 1., sample=False)); core.location = (3, 1, -.205)
    mm = core.active_material.node_tree.nodes['E']
    ml = point('mayin_isik', (1, .045, .01), .32, (3, 1, .10)); bl = point('patlama', (1, .32, .10), .5, (3, 1, .9))
    # --- izler
    fx = glow('iz', objcolor=True, strength=1.25); hls = []
    for s, col, a, b_ in HL:
        bm = bmesh.new()
        for (x0, x1, y0, y1) in ((-.485, .485, -.485, -.425), (-.485, .485, .425, .485), (-.485, -.425, -.425, .425), (.425, .485, -.425, .425)):
            vs = [bm.verts.new((x, y, 0)) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]; bm.faces.new(vs)
        o = mesh_obj('kare', bm, [fx]); o.location = sq(s) + V((0, 0, .004)); hls.append((o, col, a, b_, s))
    def tube(pts, r):
        c = bpy.data.curves.new('iz', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 3; c.use_fill_caps = True; c.bevel_factor_mapping_end = 'SPLINE'
        sp = c.splines.new('POLY'); sp.points.add(len(pts) - 1)
        for q, p in zip(sp.points, pts): q.co = (*p, 1)
        c.materials.append(fx); return link(bpy.data.objects.new('iz', c))
    def cone():
        bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=.12, radius2=0, depth=.28); o = mesh_obj('uc', bm, [fx]); o.rotation_mode = 'QUATERNION'; return o
    arcs = []
    for a, b_, col, t0, t1, t2, h in ARC:
        p0, p1 = sq(a) + V((0, 0, .9)), sq(b_) + V((0, 0, .30 if b_ not in ('d2', 'd3') else 1.55)); z0 = .95 if a in ('g6', 'e5', 'c4', 'b2') else .3
        if b_ == 'd2' and t0 < 27: p1.z = 1.75
        p0.z = z0; h2 = max(p0.z, p1.z) + h * .55
        pts = [p0.lerp(p1, i / 48) for i in range(49)]
        for i, p in enumerate(pts): x = i / 48; p.z = (1 - x) ** 2 * p0.z + 2 * x * (1 - x) * (2 * h2 - (p0.z + p1.z) / 2) + x * x * p1.z
        arcs.append((tube(pts[:-3], .032), cone(), pts, col, t0, t1, t2))
    lanes = []
    for a, b_, col, t0, t1, t2 in LANE:
        p0, p1 = sq(a), sq(b_); D = (p1 - p0).normalized(); N = V((-D.y, D.x, 0)); L = (p1 - p0).length; items = []
        k = int(L / .25)
        for i in range(1, k):
            q = i * .25; bm = bmesh.new()
            for sgn in (1,):
                pp = [(-.05, 0), (-.13, .20), (-.05, .20), (.07, 0), (-.05, -.20), (-.13, -.20)]; bm.faces.new([bm.verts.new(D * x + N * y) for x, y in pp])
            o = mesh_obj('ok', bm, [fx]); o.location = p0 + D * q + V((0, 0, .006)); items.append((o, q / L))
        lanes.append((items, col, t0, t1, t2))
    # --- şok halkası, kıvılcım, toz
    bm = bmesh.new(); vo = []
    for i in range(96): a = i / 96 * 2 * math.pi; vo.append([bm.verts.new((r * math.cos(a), r * math.sin(a), 0)) for r in (.93, 1)])
    for i in range(96): bm.faces.new([vo[i][0], vo[i][1], vo[(i + 1) % 96][1], vo[(i + 1) % 96][0]])
    shock = mesh_obj('sok', bm, [fx])
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1); ball = bpy.data.meshes.new('kiv'); bm.to_mesh(ball); bm.free(); ball.materials.append(glow('kiv', objcolor=True, strength=9))
    sparks = []
    for i in range(40 if preview else 240):
        a = rnd.uniform(0, 6.283); e = rnd.uniform(.25, 1.5); v = rnd.uniform(1.2, 6.5)
        sparks.append((link(bpy.data.objects.new('kiv', ball)), V((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))) * v, rnd.uniform(.5, 2.4), rnd.uniform(.006, .017)))
    dust = ball.copy(); dust.materials.clear(); dust.materials.append(glow('toz', objcolor=True, strength=.8)); motes = []
    for i in range(110):
        o = link(bpy.data.objects.new('toz', dust)); r = rnd.uniform(.003, .008); o.scale = (r, r, r); motes.append((o, V((rnd.uniform(-2, 9), rnd.uniform(-2, 9), rnd.uniform(.3, 4))), rnd.random() * 6.28))
    # --- ışık
    key = area('ana', (-3.5, -1.0, 8.5), (3.5, 3.5, 0), 3.0, (1, .80, .58)); rim = area('kontur', (8.5, 14, 7), (3.5, 3.5, .3), 7, (.55, .72, 1), 2)
    rim2 = area('kontur2', (13, -2, 4.5), (3.5, 3, .4), 2.2, (1, .72, .45), 5); top = area('tepe', (3.5, 3.5, 11), (3.5, 3.5, 0), 6, (1, .93, .85))
    back = area('arka', (3.5, -11, 6), (3.5, 2, .5), 6, (1, .82, .62), 2)
    txl = area('yazi_isik', (3.5, 5, 7.5), (3.5, 11.5, 2.2), 6, (1, .8, .55), 1.5); txl2 = area('yazi_isik2', (3.9, 0.8, 6.5), (4.0, -4.5, 2.4), 6, (1, .8, .55), 1.5)
    spb = area('siyah_sah', (-3.0, 5.2, 4.5), (1, 6, .9), 1.2, (1, .86, .7), spread=.7)
    ml.visible_glossy = bl.visible_glossy = back.visible_glossy = False
    col = bpy.data.collections.new('taslar')                        # kontur ışıkları yalnızca taşları aydınlatır, tahtayı parlatmaz
    for p in P.values():
        col.objects.link(p['o'])
        for x in p['sh'] or (): col.objects.link(x[0])
    for l in (rim, rim2): l.light_linking.receiver_collection = col
    dis = bpy.data.collections.new('zemin_haric'); dis.objects.link(bpy.data.objects['zemin']); dis.collection_objects[0].light_linking.link_state = 'EXCLUDE'
    for l in (key, top, back): l.light_linking.receiver_collection = dis      # zeminde lamba lekesi olmasın
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; bg = next(q for q in w.node_tree.nodes if q.type == 'BACKGROUND')
    wt = w.node_tree; tc = nd(wt, 'TexCoord'); sx = nd(wt, 'SeparateXYZ'); wr = ramp(wt, [(0, (1, 1, 1)), (.10, (.62, .62, .62)), (.30, (.16, .16, .16)), (.7, (.04, .04, .04))]); wm = nd(wt, 'Mix', data_type='RGBA', blend_type='MULTIPLY'); wm.inputs[0].default_value = 1
    wt.links.new(tc.outputs['Generated'], sx.inputs[0]); wt.links.new(sx.outputs['Z'], wr.inputs[0]); wcol = next(i for i in wm.inputs if i.type == 'RGBA' and i.enabled); wcol2 = [i for i in wm.inputs if i.type == 'RGBA' and i.enabled][1]
    wt.links.new(wr.outputs[0], wcol2); wt.links.new(next(q for q in wm.outputs if q.type == 'RGBA' and q.enabled), bg.inputs[0])
    S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'
    cam = bpy.data.cameras.new('kam'); cam.sensor_fit = 'VERTICAL'; cam.lens_unit = 'FOV'; cam.dof.use_dof = True; cam.dof.aperture_blades = 7; cam.clip_start = .02; cam.clip_end = 400
    camo = link(bpy.data.objects.new('kam', cam)); camo.rotation_mode = 'QUATERNION'; S.camera = camo

    def tile_z(x, y, t, sink):
        i, j = round(x), round(y); z = wave(t, i, j)
        if (i, j) == (3, 1): z -= .075 * sink
        return z
    def pieces(t):
        d, u = T.seg(t); ms = T.DAL[d]; sink, _ = mine_level(t); st = {}
        for k, p in P.items(): st[k] = dict(pos=sq(k), rot=Quaternion((0, 0, 1), p['rz']), cap=None, air=0.)
        for m in ms:
            if u <= m['t0']: break
            q = st[m['pid']]; a, b_ = sq(m['f']), sq(m['t']); D = b_ - a; dt = m['t1'] - m['t0']; x = prog(u, m['t0'], m['t1'])
            e = x * x * x * (x * (6 * x - 15) + 10) if m['kind'] == 'n' or dt > .9 else ease(x)
            if m['kind'] == 'n': h = 1.15 if dt > .3 else .6
            elif m['kind'] == 'k': h = .22 if dt > .3 else .1
            else: h = .06
            if m['kind'] == 'p' and m['cap']: h = .5 if dt > .3 else .25
            q['pos'] = a.lerp(b_, e) + V((0, 0, h * math.sin(math.pi * e) ** (.8 if m['kind'] == 'n' else .7) if 0 < e < 1 else 0)); q['air'] = math.sin(math.pi * e)
            if 0 < x < 1 and dt > .3:
                ax = V((0, 0, 1)).cross(D.normalized()); tilt = {'n': .34, 'k': .05, 'r': .07}.get(m['kind'], .08) * math.sin(2 * math.pi * e) * (1 if m['kind'] == 'n' else -1)
                q['rot'] = Quaternion(ax, tilt) @ Quaternion((0, 0, 1), P[m['pid']]['rz'])
            if m['cap']:
                th = m['t0'] + dt * (.80 if m['kind'] == 'n' else .62)
                if u > th: st[m['cap']]['cap'] = (u - th, D.normalized(), HERO.get((d, m['san']), .8 if dt > .3 else 1.3), sq(m['t']))
        for q in st.values():
            if q['cap'] is None: q['pos'] = q['pos'] + V((0, 0, tile_z(q['pos'].x, q['pos'].y, t, sink) * (1 - q['air'] ** .5 if q['air'] > 0 else 1)))
        return st

    def apply(t):
        sink, light = mine_level(t); c = cold(t); st = pieces(t); nm = shot_at(t)[0]; u = T.seg(t)[1]; dn = T.seg(t)[0]
        for (x, y), o in tiles.items():
            o.location.z = wave(t, x, y) - (.075 * sink if (x, y) == (3, 1) else 0); g = (wave(t, x + .5, y) - wave(t, x - .5, y)) if o.location.z and dn == 'kacan' and u > T.BOOM else 0
            o.rotation_euler = (0, -g * .5, 0); s = 1 - .055 * min(1, max(sink, min(1, light))) if (x, y) == (3, 1) else 1; o.scale = (s, s, 1)
        for k, p in P.items():
            q = st[k]; o = p['o']; o.location = q['pos']; o.rotation_quaternion = q['rot']; o.hide_render = q['cap'] is not None
            for (ob, co, rad, vr, vd, vz, ax, spin, life) in (p['sh'] or ()):
                ob.hide_render = q['cap'] is None
                if q['cap'] is None: continue
                age, D, slow, base = q['cap']; a = age * slow; sc = 1 - ease(prog(a, .30 * life, .85 * life))
                if sc <= .02: ob.hide_render = True; continue
                pos = base + Quaternion((0, 0, 1), p['rz']) @ co + (rad * vr + D * vd * 1.6) * a * 1.3 + V((0, 0, vz * a * (.35 + co.z) - 2.6 * a * a)); pos.z = max(.03, pos.z)
                ob.location = pos; ob.scale = (sc, sc, sc); ob.rotation_quaternion = Quaternion(ax, spin * a) @ Quaternion((0, 0, 1), p['rz'])
        mm.inputs[1].default_value = 4.2 * light; core.hide_render = light < .01; ml.data.energy = (lerp(70, 30, ease(prog(t, 50.0, 50.9))) if nm == 'anandhata' else 30) * min(light, 2.); core.location.z = -.205
        ex = (u - T.BOOM) if dn == 'kacan' and u >= T.BOOM else None
        bl.data.energy = 0 if ex is None else 520 * math.exp(-ex * 5) + 60 * math.exp(-ex * 1.3)
        shock.hide_render = ex is None or ex > 1.9
        if not shock.hide_render: r = .3 + 8.2 * eout(ex / 1.9) ** 1.1; shock.scale = (r, r, 1); shock.location = (3, 1, .012 + .30 * math.exp(-ex * 2)); shock.color = (1, .22, .05, 1.8 * (1 - ex / 1.9) ** 1.5)
        for o, v, life, r in sparks:
            o.hide_render = ex is None or ex > life
            if o.hide_render: continue
            s = (1 - math.exp(-1.5 * ex)) / 1.5; o.location = V((3, 1, .1)) + v * s + V((0, 0, -1.1 * ex * ex)); f = 1 - ex / life
            if o.location.z < .02: o.hide_render = True
            o.scale = (r * f,) * 3; o.color = (1, .25 + .3 * f, .05 + .12 * f, .4 + f)
        for o, col, a, b_, s in hls:
            k = prog(t, a, a + .16) * (1 - prog(t, b_ - .18, b_)); o.hide_render = k <= 0; o.scale = (1 + .35 * (1 - eout(prog(t, a, a + .3))),) * 2 + (1,)
            o.color = (*col, k * (.95 + .25 * math.sin((t - a) * 6))); o.location.z = .004 + wave(t, *sq(s)[:2]) - (.075 * sink if s == 'd2' else 0)
        for o, cn, pts, col, a, b_, z in arcs:
            k = 1 - prog(t, z - .22, z); vis = a < t < z; o.hide_render = cn.hide_render = not vis
            if not vis: continue
            e = clamp(ease(prog(t, a, b_)), .03, 1); o.data.bevel_factor_end = e; o.data.bevel_depth = .034 * k + .0005; o.color = cn.color = (*col, 1.0 * (.9 + .15 * math.sin(t * 9)))
            i = min(47, int(e * 46)); D = (pts[i + 1] - pts[i]).normalized(); cn.location = pts[i + 1]; cn.rotation_quaternion = D.to_track_quat('Z', 'Y'); cn.scale = (k,) * 3
        for items, col, a, b_, z in lanes:
            for o, x in items:
                k = prog(t, a + (b_ - a) * x, a + (b_ - a) * x + .1) * (1 - prog(t, z - .2, z)); o.hide_render = k <= 0
                o.color = (*col, k * (.45 + .9 * max(0, math.sin((t * 1.5 - x * 1.6) * 2 * math.pi)) ** 2))
        warm, icy = (1, .50, .20), (.10, .36, 1); fc = mix(warm, icy, c)
        for o, st_, ph in fins: o.color = (*fc, st_ * (.9 + .1 * math.sin(t * .8 + ph * 6)) * (.55 if t < 5.45 else 1))
        for o, p, ph in motes: o.location = p + V((.2 * math.sin(t * .35 + ph), .2 * math.cos(t * .3 + ph), .15 * math.sin(t * .42 + 2 * ph))); o.color = (*mix((1, .7, .42), (.5, .75, 1), c), 1)
        lapse = T.OYUN[3][0] <= t < T.LAPSE_END; hook = nm in ('kanca', 'gormuyor'); sw = prog(t, 57.6, 62.7)
        dead = ease(prog(t, 65.0, 65.9)); aft = 0 if ex is None else ease(prog(ex, 0, .4)) * (1 - ease(prog(t, 46.3, 47)))
        dim = lerp(1, .74, hook) * (1 - .35 * aft)
        kx = -3.5 + (13 * ease(sw) if nm == 'zaman' else 0); key.location = (kx, -1.0, 8.5); key.rotation_euler = (V((3.5, 3.5, 0)) - key.location).to_track_quat('-Z', 'Y').to_euler()
        key.data.energy = 1050 * dim * lerp(1, .85, c); key.data.color = mix((1, .86, .68), (.50, .72, 1), c)
        rim.data.energy = 900 * lerp(1, .8, hook); rim.data.color = mix((.62, .76, 1), (.35, .62, 1), c); rim2.data.energy = 330 * dim; rim2.data.color = mix((1, .70, .42), (.45, .65, 1), c)
        top.data.energy = 330 * dim; top.data.color = mix((1, .93, .85), (.72, .86, 1), c); back.data.energy = 300 * dim; back.data.color = mix((1, .82, .62), (.55, .75, 1), c)
        spb.data.energy = (150 if nm == 'anand' else 90 if t < T.COLD[0] or t >= 47.75 else 45) * (1 - dead)
        if nm == 'final': key.data.energy *= 1 - .7 * dead; top.data.energy *= 1 - .8 * dead
        for o, a, b_ in TX: o.hide_render = not a <= t < b_
        TX[3][0].location.z = 2.75 - 7 * prog(t, 68.55, 69.3) ** 2      # skor yazısı sahnenin arkasına iner
        txl.data.energy = 700 if nm in ('soci', 'carlsen', 'anand') else 0; txl2.data.energy = 600 if nm in ('carlsen', 'kazanan') else 0; txl.data.color = txl2.data.color = (1, .8, .55)
        nt = floor.node_tree; fogn = nt.nodes['fog']
        fogc = mix((.040, .026, .018), (.007, .022, .050), c); fogc = tuple(v * (.6 if t < 5.45 else 1) for v in fogc); wcol.default_value = (*fogc, 1); fogn.inputs[0].default_value = (*fogc, 1)
        pos, tgt, fov, fs, roll, foc = camera_at(t, st)
        q = (V(tgt) - V(pos)).to_track_quat('-Z', 'Y'); shake = 0
        if ex is not None: shake = .09 * math.exp(-ex * 3.2)
        for t0, amp in ((2.56, .018), (31.0, .02), (35.9, .012), (55.0, .008)): 
            if 0 < t - t0 < 1: shake += amp * math.exp(-(t - t0) * 9)
        sv = V((math.sin(t * 71), math.sin(t * 57 + 1), math.sin(t * 63 + 2))) * shake
        hand = V((math.sin(t * .9), math.sin(t * 1.1 + 2), math.sin(t * .8 + 4))) * .006 * min(4, (V(tgt) - V(pos)).length) / 3
        camo.location = V(pos) + sv + hand; camo.rotation_quaternion = q @ Quaternion((0, 0, 1), roll); cam.angle = math.radians(fov)
        cam.dof.focus_distance = max(.05, (V(foc) - V(pos)).dot(q @ V((0, 0, -1)))); cam.dof.aperture_fstop = fs
    movers = [p['o'] for p in P.values()] + [camo] + [s[0] for s in sparks] + [tiles[k] for k in tiles] + [x[0] for p in P.values() for x in (p['sh'] or ())]
    return S, apply, movers, shot_at
