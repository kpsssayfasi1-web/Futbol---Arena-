"""python film.py <klasör> G Y ÖRNEK k/n | t1,t2,.. | olc    Katlanan domino, evrendeki şeylerle yan yana (tek plan, döngülü).
Birim: kadraj ölçeği V = 1. Her karede her nesne 1/V ile küçülür; böylece 1 cm'den evrene kadar aynı sahne kullanılır."""
import sys, os, math, json, random
OUT, W, H, SPP, SEL = sys.argv[1], *map(int, sys.argv[2:5]), sys.argv[5]; os.makedirs(OUT, exist_ok=True)
import bpy, bmesh, geo, yapilar as Y, zaman as Z
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view as w2c
from yapilar import lin, mat
HERE = os.path.dirname(os.path.abspath(__file__)); M = os.environ.get("MODEL", os.path.join(HERE, "..", "model")); D = os.path.join(HERE, "doku")
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection
def pr(m): return next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
def obj(me, parent=None):
    o = bpy.data.objects.new(me.name if me else "bos", me); col.objects.link(o); o.parent = parent; return o
def retint(m, dark, light_):
    N, L = m.node_tree.nodes, m.node_tree.links; p = pr(m); src = p.inputs["Base Color"].links[0].from_socket; bw, r = N.new("ShaderNodeRGBToBW"), N.new("ShaderNodeValToRGB"); L.new(src, bw.inputs[0]); L.new(bw.outputs[0], r.inputs[0])
    e = r.color_ramp.elements; e[0].color, e[1].color = (*lin(dark), 1), (*lin(light_), 1); e[0].position, e[1].position = .02, .42; L.new(r.outputs[0], p.inputs["Base Color"])
def fit(new, rz, height, root):
    """Nesneleri tabanı z=0, merkezi x=0 olacak şekilde gerçek boya getirir; en/boy oranını döndürür."""
    bpy.context.view_layer.update(); R = Matrix.Rotation(math.radians(rz), 4, "Z"); P = [R @ o.matrix_world @ v.co for o in new for v in (o.data.vertices[i] for i in range(0, len(o.data.vertices), max(1, len(o.data.vertices)//20000)))]
    lo, hi = [min(p[k] for p in P) for k in range(3)], [max(p[k] for p in P) for k in range(3)]; s = height/(hi[2]-lo[2]); T = Matrix.Scale(s, 4) @ Matrix.Translation((-(lo[0]+hi[0])/2, -(lo[1]+hi[1])/2, -lo[2])) @ R
    for o in new: mw = T @ o.matrix_world; o.parent = root; o.matrix_parent_inverse = Matrix(); o.matrix_basis = mw
    return (hi[0]-lo[0])/(hi[2]-lo[2])
def drop_parts(o, zmax):
    """Dünya z'si tamamen zmax altında kalan kopuk parçaları (heykel kaidesi) siler."""
    bm = bmesh.new(); bm.from_mesh(o.data); seen, kill = set(), []; mw = o.matrix_world
    for v in bm.verts:
        if v in seen: continue
        st, part = [v], []; seen.add(v)
        while st:
            a = st.pop(); part.append(a)
            for e in a.link_edges:
                q = e.other_vert(a)
                if q not in seen: seen.add(q); st.append(q)
        if max((mw @ q.co).z for q in part) < zmax: kill += part
    bmesh.ops.delete(bm, geom=kill, context="VERTS"); bm.to_mesh(o.data); bm.free()
def ph(name, rz, tint=None, base=None):
    old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f"{M}/ph/{name}/{name}.gltf"); new = [o for o in bpy.data.objects if o not in old and o.type == "MESH"]; root = obj(None)
    for o in new:
        w = o.matrix_world.copy(); o.parent = None; o.matrix_world = w
        if tint: retint(o.data.materials[0], *tint)
        if base: bpy.context.view_layer.update(); drop_parts(o, base)
    return root, fit(new, rz, 1, root)
def own(me, rz, sx=1): root = obj(None); o = obj(me); o.scale = (sx, sx, 1); return root, fit([o], rz, 1, root)
def ball(m, rx=0, rz=0, seg=128):
    bm = bmesh.new(); bm.loops.layers.uv.new("uv"); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg//2, radius=.5, calc_uvs=True); me = bpy.data.meshes.new("ball"); bm.to_mesh(me); bm.free()
    for f in me.polygons: f.use_smooth = True
    me.materials.append(m); root = obj(None); o = obj(me, root); o.location = (0, 0, .5); o.rotation_euler = (math.radians(rx), 0, math.radians(rz)); return root, 1.0, o
def tex(m, f, noncolor=False):
    t = m.node_tree.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(f); t.image.colorspace_settings.name = "Non-Color" if noncolor else "sRGB"; return t
def planet(name, f, bump=0, emit=0, atmo=None, clouds=None):
    m = mat(name, "FFFFFF", .75); N, L = m.node_tree.nodes, m.node_tree.links; p = pr(m); t = tex(m, f); c = t.outputs[0]
    if clouds: k = tex(m, clouds, True); x = N.new("ShaderNodeMixRGB"); L.new(k.outputs[0], x.inputs[0]); L.new(c, x.inputs[1]); x.inputs[2].default_value = (.96, .98, 1, 1); c = x.outputs[0]
    if atmo: fr, x = N.new("ShaderNodeLayerWeight"), N.new("ShaderNodeMixRGB"); fr.inputs[0].default_value = .22; L.new(fr.outputs["Facing"], x.inputs[0]); L.new(c, x.inputs[1]); x.inputs[2].default_value = (*lin(atmo), 1); c = x.outputs[0]
    L.new(c, p.inputs["Base Color"])
    if bump: b = N.new("ShaderNodeBump"); b.inputs["Distance"].default_value = bump; L.new(t.outputs[0], b.inputs["Height"]); L.new(b.outputs[0], p.inputs["Normal"])
    if emit: L.new(c, p.inputs["Emission Color"]); p.inputs["Emission Strength"].default_value = emit; p.inputs["Base Color"].links and L.remove(p.inputs["Base Color"].links[0]); p.inputs["Base Color"].default_value = (0, 0, 0, 1)
    return m
def cosmos():
    """Evren küresi = ilk karedeki bilye: cam içinde kozmik ağ."""
    m = mat("cosmos", "050818", .08); N, L = m.node_tree.nodes, m.node_tree.links; p = pr(m); p.inputs["Coat Weight"].default_value = 1; p.inputs["Coat Roughness"].default_value = .02; tc = N.new("ShaderNodeTexCoord")
    def web(scale, warp, w):
        nz = N.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = scale*.6; nz.inputs["Detail"].default_value = 8; L.new(tc.outputs["Object"], nz.inputs["Vector"]); wa = N.new("ShaderNodeVectorMath"); wa.operation = "MULTIPLY_ADD"; L.new(nz.outputs["Color"], wa.inputs[0]); wa.inputs[1].default_value = (warp,)*3; L.new(tc.outputs["Object"], wa.inputs[2])
        v = N.new("ShaderNodeTexVoronoi"); v.feature = "DISTANCE_TO_EDGE"; v.inputs["Scale"].default_value = scale; L.new(wa.outputs[0], v.inputs["Vector"]); d = N.new("ShaderNodeTexNoise"); d.inputs["Scale"].default_value = scale*1.3; d.inputs["Detail"].default_value = 4; L.new(tc.outputs["Object"], d.inputs["Vector"])
        r = N.new("ShaderNodeValToRGB"); e = r.color_ramp.elements; e[0].position, e[1].position = 0, w; e[0].color, e[1].color = (1.0, .66, .34, 1), (.006, .010, .05, 1); q = e.new(w*.16); q.color = (.42, .12, .44, 1); q = e.new(w*.5); q.color = (.05, .06, .30, 1); L.new(v.outputs[0], r.inputs[0])
        k = N.new("ShaderNodeMapRange"); k.inputs["From Min"].default_value, k.inputs["From Max"].default_value = .38, .66; L.new(d.outputs[0], k.inputs[0]); m2 = N.new("ShaderNodeMixRGB"); m2.inputs[1].default_value = (.006, .010, .05, 1); L.new(k.outputs[0], m2.inputs[0]); L.new(r.outputs[0], m2.inputs[2]); return m2.outputs[0]
    aw = N.new("ShaderNodeMixRGB"); aw.blend_type = "ADD"; aw.inputs[0].default_value = .8; L.new(web(5, .34, .16), aw.inputs[1]); L.new(web(12, .16, .15), aw.inputs[2])
    s = N.new("ShaderNodeTexVoronoi"); s.inputs["Scale"].default_value = 46; L.new(tc.outputs["Object"], s.inputs["Vector"]); r2 = N.new("ShaderNodeValToRGB"); r2.color_ramp.elements[0].color = (1, .95, .85, 1); r2.color_ramp.elements[1].color = (0, 0, 0, 1); r2.color_ramp.elements[1].position = .16; L.new(s.outputs["Distance"], r2.inputs[0])
    a = N.new("ShaderNodeMixRGB"); a.blend_type = "ADD"; a.inputs[0].default_value = 1; L.new(aw.outputs[0], a.inputs[1]); L.new(r2.outputs[0], a.inputs[2]); L.new(a.outputs[0], p.inputs["Emission Color"]); p.inputs["Emission Strength"].default_value = 1.3; return m
def galaxy_mat(k=2.2):
    m = bpy.data.materials.new("galaxy"); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); t = N.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(f"{HERE}/galaksi.png", check_existing=True); e, tr, mx, o = [N.new(q) for q in ("ShaderNodeEmission", "ShaderNodeBsdfTransparent", "ShaderNodeMixShader", "ShaderNodeOutputMaterial")]
    e.inputs[1].default_value = k; L.new(t.outputs[0], e.inputs[0]); L.new(t.outputs[1], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(e.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], o.inputs[0]); return m
def plane(m, name="plane"):
    me = bpy.data.meshes.new(name); me.from_pydata([(-.5, -.5, 0), (.5, -.5, 0), (.5, .5, 0), (-.5, .5, 0)], [], [(0, 1, 2, 3)]); u = me.uv_layers.new(); [setattr(u.data[i], "uv", c) for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; me.materials.append(m); return me

R, spin = {}, {}
gm = galaxy_mat(); gr = obj(None); gp = obj(plane(gm), gr); gp.scale = (1.16,)*3; gp.location = (0, 0, .5); gp.rotation_euler = (math.radians(58), math.radians(14), 0)
c_, _, spin["universe"] = ball(cosmos(), 0, 20, 160); R["marble"] = R["universe"] = (c_, 1.0)
R["mouse"] = ph("street_rat", 28); R["apple"] = ph("food_apple_01", 0); R["cat"] = ph("concrete_cat_statue", 30, ("6B3413", "F2A65A")); R["chair"] = ph("plastic_monobloc_chair_01", 32)
R["elephant"] = ph("carved_wooden_elephant", 134, ("3B3A3E", "A9A6A6")); R["whale"] = ph("bronze_whale_statue", float(os.environ.get("WRZ", 90)), ("1B2E3E", "8FA9B8"), .52); R["ship"] = ph("dutch_ship_large_01", 68); R["tree"] = ph("jacaranda_tree", 0)
R["pyramid"] = own(Y.pyramid(), 33); R["eiffel"] = own(Y.eiffel(), 27); R["burj"] = own(Y.burj(), 15); R["everest"] = own(Y.everest(), 0, .74)
for n, f, k in (("moon", "moon", dict(bump=.006)), ("earth", "earth_daymap", dict(atmo="7FC4FF", clouds=f"{D}/earth_clouds.jpg")), ("jupiter", "jupiter", {}), ("sun", "sun", dict(emit=2.6))): a, b, spin[n] = ball(planet(n, f"{D}/{f}.jpg", **k), dict(earth=14, jupiter=6).get(n, 0), dict(earth=150, moon=180).get(n, 0)); R[n] = (a, b)
R["galaxy"] = (gr, 1.0)
gold = mat("gold", "EBA51F", .20, metal=1); dom = obj(None); DOMW = fit([obj(geo.domino("domino", 1.0, 5, 3, gold, mat("pip", "140A03", .85), .016))], 64, 1, dom)
if SEL == "olc": json.dump({k: round(v[1], 3) for k, v in R.items()} | {"domino": round(DOMW, 3)}, open(f"{HERE}/olc.json", "w")); sys.exit()

# stüdyo zemini (uzaya çıkarken aşağı düşer) ve yıldızlı dünya
b = geo.Builder(); RR, DD = 5.0, 6.0; b.quad((-40, -40, 0), (40, -40, 0), (40, DD, 0), (-40, DD, 0), 0)
for k in range(24):
    a0, a1 = math.pi/2*k/24, math.pi/2*(k+1)/24; q = lambda a: (DD+RR*math.sin(a), RR-RR*math.cos(a)); (y0, z0), (y1, z1) = q(a0), q(a1); b.quad((-40, y0, z0), (40, y0, z0), (40, y1, z1), (-40, y1, z1), 0)
b.quad((-40, DD+RR, RR), (40, DD+RR, RR), (40, DD+RR, 12), (-40, DD+RR, 12), 0); floor = obj(b.mesh("floor", [mat("floor", "E9D9BF", .6)], smooth=True))
world = bpy.data.worlds.new("w"); sc.world = world; world.use_nodes = True; wn, wl = world.node_tree.nodes, world.node_tree.links; bg = wn["Background"]; tc = wn.new("ShaderNodeTexCoord"); mx = wn.new("ShaderNodeMixRGB"); mx.inputs[1].default_value = (*(c*.7 for c in lin("F3F7FB")), 1)
def stars(scale, size, lum):
    v, r = wn.new("ShaderNodeTexVoronoi"), wn.new("ShaderNodeValToRGB"); wl.new(tc.outputs["Generated"], v.inputs["Vector"]); v.inputs["Scale"].default_value = scale; e = r.color_ramp.elements; e[0].color, e[1].color = (*lum, 1), (0, 0, 0, 1); e[1].position = size; wl.new(v.outputs["Distance"], r.inputs[0]); return r.outputs[0]
nb, nr = wn.new("ShaderNodeTexNoise"), wn.new("ShaderNodeValToRGB"); wl.new(tc.outputs["Generated"], nb.inputs["Vector"]); nb.inputs["Scale"].default_value = 3.0; nb.inputs["Detail"].default_value = 7; e = nr.color_ramp.elements; e[0].position, e[1].position = .40, .78; e[0].color, e[1].color = (*lin("060A1C"), 1), (*lin("33307A"), 1); wl.new(nb.outputs[0], nr.inputs[0]); acc = nr.outputs[0]
for s in (stars(150, .06, (1.7, 1.8, 2.1)), stars(60, .035, (3.2, 2.9, 2.4))): a = wn.new("ShaderNodeMixRGB"); a.blend_type = "ADD"; a.inputs[0].default_value = 1; wl.new(acc, a.inputs[1]); wl.new(s, a.inputs[2]); acc = a.outputs[0]
wl.new(acc, mx.inputs[2]); wl.new(mx.outputs[0], bg.inputs[0])
def light(kind, energy, color, loc, aim, size):
    l = bpy.data.lights.new("l", kind); l.color = lin(color); l.energy = energy; o = obj(None); bpy.data.objects.remove(o); o = bpy.data.objects.new("l", l); col.objects.link(o); o.location = loc
    if kind == "SUN": l.angle = size
    else: l.size = size
    o.rotation_euler = (Vector(aim)-Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return l, energy
A = (0, 0, .7); studio = [light("AREA", 290, "FFF2DE", (-3.6, -3.6, 5), A, 4), light("AREA", 115, "FFFFFF", (3.8, -3.2, 2.2), A, 2.8), light("AREA", 75, "FFE2B0", (-3.2, -1.8, 1.2), A, 2.6)]
deep = [light("SUN", 3.6, "FFF6E8", (-30, -40, 22), (0, 0, 0), .01), light("AREA", 150, "3C66E0", (4.6, 2.4, .2), A, 4), light("AREA", 130, "FFE9C4", (-3.6, -4.5, 2.4), A, 3.2), light("AREA", 110, "FFD9A0", (1.2, -5, -2.4), A, 3), light("AREA", 210, "FFE7BE", (-5.5, -7.5, -1.6), (.4, 0, .4), 7)]
rng = random.Random(8); dust, gals = [], []; sm = mat("star", "FFF4DC", emit=9)
bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1); st = bpy.data.meshes.new("st"); bm.to_mesh(st); bm.free(); st.materials.append(sm); gq = plane(galaxy_mat(1.5), "g")
for i in range(260): dust.append((obj(st), rng.uniform(0, 2*math.pi), rng.uniform(.8, 7), rng.random(), rng.uniform(.004, .013)))
for i in range(70): o = obj(gq); o.rotation_euler = [rng.uniform(-1.2, 1.2) for _ in range(3)]; gals.append((o, rng.uniform(0, 2*math.pi), rng.uniform(1.4, 7), rng.random(), rng.uniform(.14, .42)))
cam = bpy.data.cameras.new("c"); co = obj(None); bpy.data.objects.remove(co); co = bpy.data.objects.new("c", cam); col.objects.link(co); sc.camera = co; cam.sensor_fit = "VERTICAL"; cam.angle_y = math.radians(34); cam.clip_end = 200
co.location = (0, -7.0, 1.25); co.rotation_euler = (Vector((0, 0, .90))-co.location).to_track_quat("-Z", "Y").to_euler()

def place(root, s, x, z=0, sq=0): root.scale = (s*(1+sq*.5), s*(1+sq*.5), s*(1-sq)); root.location = (x, 0, z)
def show(root, on):
    for o in root.children_recursive: o.hide_render = not on
def pose(t):
    V, c = Z.view(t); h = Z.height(t); S = Z.space(t); lv = math.log2(V/Z.FIRST); labels = []
    n = max(0, Z.bisect.bisect_right(Z.TIMES, t)-1); dt = t-Z.T[n]; sq = .10*math.exp(-dt*14)*math.sin(dt*38) if n and n <= 37 else 0; place(dom, h/V, Z.DW*h/V/2-c, 0, sq)
    done = set()
    for i, (nn, name, lab, HH, w, hold, kind) in enumerate(Z.ITEMS):
        root = R[name][0]; vis, dx, dz = Z.entry(kind, name, t); s = HH/V; on = vis and .012 < s < 40
        if name == "universe" and not on: continue
        if name == "marble" and Z.ARR["universe"]-.3 <= t: continue
        a = t-Z.ARR[name]; q = .12*math.exp(-max(0, a)*11)*math.cos(a*30) if kind == "d" and 0 < a < .5 else 0
        show(root, on)
        if on: place(root, s, (Z.X[name])/V-c+dx, dz, q)
        nxt = Z.T[Z.ITEMS[i+1][0]]-.02 if i+1 < len(Z.ITEMS) else Z.T_LOOP
        if lab and a > -.02 and t < nxt+.12: labels.append((lab, Z.X[name]/V-c, HH/V, round(min(1, max(0, (a+.02)/.10))*min(1, max(0, (nxt+.12-t)/.12))*(1 if s > .10 else 0), 3)))
    for k, r in (("earth", 9), ("moon", 3), ("jupiter", 16), ("sun", 5)): spin[k].rotation_euler[2] = math.radians({"earth": 150, "moon": 180}.get(k, 0)+r*(t-Z.ARR[k]))
    gp.rotation_euler[2] = .10*(t-Z.ARR["galaxy"])
    floor.location = (0, 0, -15*Z.floor_drop(t)); floor.hide_render = Z.floor_drop(t) > .99; mx.inputs[0].default_value = S
    for l, e in studio: l.energy = e*(1-S)
    for l, e in deep: l.energy = e*S
    for grp, lo, hi, rate in ((dust, 26, 80, .16), (gals, 76, 99, .16)):
        f = Z.clamp((lv-lo)/2)*Z.clamp((hi-lv)/3)*S*(1-Z.clamp((t-Z.T_LOOP)/.12))
        for o, ang, y, ph_, size in grp:
            u = (ph_-lv*rate/5) % 1; rr = 9*2**(-5*(1-u)); o.hide_render = f <= 0; o.location = (rr*math.cos(ang), y, .8+rr*math.sin(ang)); g = size*f*min(1, u*5)*min(1, (1-u)*8)*(.35+.65*u); o.scale = (g,)*3
    bpy.context.view_layer.update(); n_ = n if t < Z.T_LOOP else 0
    return dict(n=n_, dt=round(dt if t < Z.T_LOOP else t-Z.T_LOOP, 3), S=round(S, 3), labels=[(l, *w2c(sc, co, Vector((x, 0, z)))[:2], a) for l, x, z, a in labels])

r = sc.render; r.engine = "CYCLES"; cy = sc.cycles; cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03; cy.use_denoising = True; cy.max_bounces = 5; cy.transparent_max_bounces = 24; cy.sample_clamp_indirect = 5; r.use_persistent_data = True
r.resolution_x, r.resolution_y = W, H; r.threads_mode = "FIXED"; r.threads = int(os.environ.get("THREADS", 1)); sc.view_settings.view_transform = "Standard"; r.image_settings.file_format = "OPEN_EXR"
if "/" in SEL: k, m = map(int, SEL.split("/")); T = [i/Z.FPS for i in range(round(Z.DUR*Z.FPS))][k::m]
else: T = [float(x) for x in SEL.split(",")]
for t in T:
    f = os.path.abspath(f"{OUT}/{round(t*Z.FPS):04d}.exr")
    if os.path.exists(f): continue
    j = pose(t); json.dump(j, open(f+".json", "w")); r.filepath = f+".part.exr"; bpy.ops.render.render(write_still=True); os.replace(f+".part.exr", f)
