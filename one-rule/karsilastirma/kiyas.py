"""python kiyas.py <heykel|dogal|uzay> <çıktı.exr> <G> <Y> <örnek>: katlanan domino, gerçek boydaki şeylerle yan yana."""
import sys, os, math, json
MODE, OUT, W, H, SPP = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6])
import bpy, geo
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view as w2c
M = os.environ.get("MODEL", "model")          # model_indir.py ile inen klasör
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection; labels = []
def lin(x): return tuple((c/12.92 if c <= .04045 else ((c+.055)/1.055)**2.4) for c in (int(x[i:i+2], 16)/255 for i in (0, 2, 4)))
def mat(name, hexa, rough=.5, metal=0, coat=0, emit=0, sss=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; p = m.node_tree.nodes["Principled BSDF"]
    for k, v in (("Base Color", (*lin(hexa), 1)), ("Roughness", rough), ("Metallic", metal), ("Coat Weight", coat), ("Emission Color", (*lin(hexa), 1)), ("Emission Strength", emit), ("Subsurface Weight", sss)): p.inputs[k].default_value = v
    if sss: p.inputs["Subsurface Radius"].default_value = (.05, .04, .03)
    return m
def obj(me, loc=(0,0,0), rz=0):
    o = bpy.data.objects.new(me.name, me); o.location = loc; o.rotation_euler = (0, 0, math.radians(rz)); col.objects.link(o); return o
def light(kind, energy, color, loc, aim, size=1.0):
    l = bpy.data.lights.new("l", kind); l.energy = energy; l.color = lin(color); o = bpy.data.objects.new("l", l); col.objects.link(o); o.location = loc
    if kind == "SUN": l.angle = size
    else: l.size = size
    o.rotation_euler = (Vector(aim)-Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o
def marble(scale):
    m = mat("marble", "F3EFE8", .28, coat=.3, sss=.05); N, L = m.node_tree.nodes, m.node_tree.links; p = N["Principled BSDF"]
    g, s, n, a, b, r, mx = [N.new(k) for k in ("ShaderNodeNewGeometry", "ShaderNodeVectorMath", "ShaderNodeTexNoise", "ShaderNodeMath", "ShaderNodeMath", "ShaderNodeMapRange", "ShaderNodeMixRGB")]
    s.operation = "SCALE"; s.inputs["Scale"].default_value = scale; L.new(g.outputs["Position"], s.inputs[0]); L.new(s.outputs[0], n.inputs["Vector"]); n.inputs["Scale"].default_value = 1.3; n.inputs["Detail"].default_value = 9
    a.operation = "SUBTRACT"; a.inputs[1].default_value = .5; b.operation = "ABSOLUTE"; L.new(n.outputs[0], a.inputs[0]); L.new(a.outputs[0], b.inputs[0]); L.new(b.outputs[0], r.inputs[0])
    for k, v in (("From Min", .022), ("From Max", 0), ("To Max", .6)): r.inputs[k].default_value = v
    mx.inputs[1].default_value = (*lin("F3EFE8"), 1); mx.inputs[2].default_value = (*lin("9A9698"), 1); L.new(r.outputs[0], mx.inputs[0]); L.new(mx.outputs[0], p.inputs["Base Color"]); return m
def model(name, height, loc, rz, label, tint=None):
    """Poly Haven modeli; tint=(koyu, açık) verilirse dokunun koyuluğu bu iki renge çevrilir."""
    old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f"{M}/ph/{name}/{name}.gltf"); new = [o for o in bpy.data.objects if o not in old and o.type == "MESH"]; bpy.context.view_layer.update()
    P = [o.matrix_world @ Vector(c) for o in new for c in o.bound_box]; lo, hi = [min(p[k] for p in P) for k in range(3)], [max(p[k] for p in P) for k in range(3)]; s = height/(hi[2]-lo[2])
    T = Matrix.Translation(loc) @ Matrix.Rotation(math.radians(rz), 4, "Z") @ Matrix.Scale(s, 4) @ Matrix.Translation((-(lo[0]+hi[0])/2, -(lo[1]+hi[1])/2, -lo[2]))
    for o in new:
        o.parent = None; o.matrix_world = T @ o.matrix_world if o.parent is None else T
        if MODE == "heykel": m = marble(2.2/height); src = o.data.materials[0]; keep_normal(src, m); o.data.materials.clear(); o.data.materials.append(m)
        elif tint: retint(o.data.materials[0], *tint)
    labels.append((label, (loc[0], loc[1], loc[2]+height)))
def keep_normal(src, dst):
    im = next((n.image for n in src.node_tree.nodes if n.type == "TEX_IMAGE" and "nor" in n.image.name.lower()), None)
    if im:
        N, L = dst.node_tree.nodes, dst.node_tree.links; t, nm = N.new("ShaderNodeTexImage"), N.new("ShaderNodeNormalMap"); t.image = im; L.new(t.outputs[0], nm.inputs["Color"]); L.new(nm.outputs[0], N["Principled BSDF"].inputs["Normal"])
def retint(m, dark, light_):
    N, L = m.node_tree.nodes, m.node_tree.links; p = next(n for n in N if n.type == "BSDF_PRINCIPLED"); src = p.inputs["Base Color"].links[0].from_socket
    bw, r = N.new("ShaderNodeRGBToBW"), N.new("ShaderNodeValToRGB"); L.new(src, bw.inputs[0]); L.new(bw.outputs[0], r.inputs[0]); e = r.color_ramp.elements; e[0].color, e[1].color = (*lin(dark), 1), (*lin(light_), 1); e[0].position, e[1].position = .02, .42; L.new(r.outputs[0], p.inputs["Base Color"])
def domino(h, loc, rz):
    gold = mat("gold", "EBA51F", .20, metal=1); return obj(geo.domino("domino", h, 5, 3, gold, mat("pip", "140A03", .85), .016), loc, rz)
world = bpy.data.worlds.new("w"); sc.world = world; world.use_nodes = True; wn, wl = world.node_tree.nodes, world.node_tree.links; bg = wn["Background"]
cam = bpy.data.cameras.new("c"); co = bpy.data.objects.new("c", cam); col.objects.link(co); sc.camera = co; cam.sensor_fit = "VERTICAL"
def shoot(loc, aim, fov): co.location = loc; co.rotation_euler = (Vector(aim)-Vector(loc)).to_track_quat("-Z", "Y").to_euler(); cam.angle_y = math.radians(fov); cam.clip_end = 5000
if MODE == "uzay":                                       # 1 birim = 1000 km
    big = domino(10.737, (-4.6, 1.2, -5.4), 62); labels.append(("*", (-4.6, 0, 5.4)))
    def ball(r, loc, m, rx=0, rz=0):
        import bmesh; bm = bmesh.new(); bm.loops.layers.uv.new("uv"); bmesh.ops.create_uvsphere(bm, u_segments=192, v_segments=96, radius=r, calc_uvs=True); me = bpy.data.meshes.new("ball"); bm.to_mesh(me); bm.free()
        for f in me.polygons: f.use_smooth = True
        me.materials.append(m); o = obj(me, loc, rz); o.rotation_euler = (math.radians(rx), 0, math.radians(rz)); return o
    I = f"{M}/globe/package/example/img/"
    e = mat("earth", "FFFFFF", .5); N, L = e.node_tree.nodes, e.node_tree.links; p = N["Principled BSDF"]
    t, w, c = [N.new("ShaderNodeTexImage") for _ in range(3)]; t.image = bpy.data.images.load(I+"earth-blue-marble.jpg"); w.image = bpy.data.images.load(I+"earth-water.png"); c.image = bpy.data.images.load(f"{M}/globe/package/example/clouds/clouds.png")
    mx = N.new("ShaderNodeMixRGB"); L.new(c.outputs["Alpha"], mx.inputs[0]); L.new(t.outputs[0], mx.inputs[1]); mx.inputs[2].default_value = (.95, .97, 1, 1); ga = N.new("ShaderNodeHueSaturation"); ga.inputs["Value"].default_value = 1.35; ga.inputs["Saturation"].default_value = 1.1; L.new(mx.outputs[0], ga.inputs["Color"])
    fr, m2 = N.new("ShaderNodeLayerWeight"), N.new("ShaderNodeMixRGB"); fr.inputs[0].default_value = .22; L.new(fr.outputs["Facing"], m2.inputs[0]); L.new(ga.outputs[0], m2.inputs[1]); m2.inputs[2].default_value = (*lin("7FC4FF"), 1); L.new(m2.outputs[0], p.inputs["Base Color"])
    ball(6.378, (5.0, 0, 0), e, rx=12, rz=float(os.environ.get("ROT", 200))); labels.append(("EARTH|12,756 km", (5.0, 0, 6.378)))
    g = mat("moon", "B9B4AC", .95); N, L = g.node_tree.nodes, g.node_tree.links; p = N["Principled BSDF"]; tc = N.new("ShaderNodeTexCoord"); n1, v1, v2, r1, b1, b2 = [N.new(k) for k in ("ShaderNodeTexNoise", "ShaderNodeTexVoronoi", "ShaderNodeTexVoronoi", "ShaderNodeValToRGB", "ShaderNodeBump", "ShaderNodeBump")]
    n1.inputs["Scale"].default_value = 1.1; n1.inputs["Detail"].default_value = 8; v1.inputs["Scale"].default_value = 3.2; v2.inputs["Scale"].default_value = 9
    for q in (n1, v1, v2): L.new(tc.outputs["Object"], q.inputs["Vector"])
    r1.color_ramp.elements[0].position, r1.color_ramp.elements[1].position = .42, .58; r1.color_ramp.elements[0].color, r1.color_ramp.elements[1].color = (*lin("77736F"), 1), (*lin("CFCAC2"), 1); L.new(n1.outputs[0], r1.inputs[0]); L.new(r1.outputs[0], p.inputs["Base Color"])
    b1.inputs["Distance"].default_value = .10; b2.inputs["Distance"].default_value = .05; L.new(v1.outputs[0], b1.inputs["Height"]); L.new(v2.outputs[0], b2.inputs["Height"]); L.new(b1.outputs[0], b2.inputs["Normal"]); L.new(b2.outputs[0], p.inputs["Normal"])
    ball(1.737, (-1.6, -6.5, -9.0), g); labels.append(("MOON|3,475 km", (-1.6, -6.5, -7.26)))
    v, r = wn.new("ShaderNodeTexVoronoi"), wn.new("ShaderNodeValToRGB"); tc = wn.new("ShaderNodeTexCoord"); wl.new(tc.outputs["Generated"], v.inputs["Vector"]); v.inputs["Scale"].default_value = 170; r.color_ramp.elements[0].color = (1.6, 1.7, 2, 1); r.color_ramp.elements[1].color = (*lin("070B1C"), 1); r.color_ramp.elements[1].position = .055; wl.new(v.outputs["Distance"], r.inputs[0]); wl.new(r.outputs[0], bg.inputs[0])
    light("SUN", 4.2, "FFF6E8", (-30, -40, 22), (0, 0, 0), .01); light("AREA", 9000, "3C66E0", (30, 14, -8), (0, 0, 0), 26); light("AREA", 7000, "FFE9C4", (-32, -26, 14), (-4, 0, 0), 22); light("AREA", 9000, "FFD9A0", (6, -45, -30), (-4, 0, 0), 20); shoot((-.2, -62, 1.5), (.1, 0, 1.6), 38)
else:
    heykel = MODE == "heykel"; base = "2F6BFF" if heykel else "BFE3F5"; floor = mat("floor", "2A62F2" if heykel else "E9D9BF", .55 if heykel else .6)
    b = geo.Builder(); R, D = 6.0, 7.0; b.quad((-60, -60, 0), (60, -60, 0), (60, D, 0), (-60, D, 0), 0)
    for k in range(24):
        a0, a1 = math.pi/2*k/24, math.pi/2*(k+1)/24; q = lambda a: (D+R*math.sin(a), R-R*math.cos(a)); (y0, z0), (y1, z1) = q(a0), q(a1); b.quad((-60, y0, z0), (60, y0, z0), (60, y1, z1), (-60, y1, z1), 0)
    b.quad((-60, D+R, R), (60, D+R, R), (60, D+R, 60), (-60, D+R, 60), 0); obj(b.mesh("floor", [floor], smooth=True))
    domino(2.56, (-1.05, .3, 0), 66)
    model("carved_wooden_elephant", 3.55, (1.40, .9, 0), 134, "ELEPHANT|3.3 m", ("3B3A3E", "A9A6A6"))
    model("concrete_cat_statue", .46, (-2.35, -.5, 0), 30, "CAT|46 cm", ("6B3413", "F2A65A")); model("street_rat", .085, (.15, -2.8, 0), -62, "RAT|8 cm")
    bg.inputs[0].default_value = (*lin("CFE0FF" if heykel else "F3F7FB"), 1); bg.inputs[1].default_value = .55 if heykel else .7
    light("AREA", 1050 if heykel else 1000, "FFF2DE", (-7, -7, 9), (0, 0, 1.4), 8); light("AREA", 420, "FFFFFF", (7, -6, 4), (0, 0, 1.4), 5); light("AREA", 260, "FFE2B0", (-6, -3, 2.0), (-1, 0, 1.3), 5); shoot((-.05, -13.5, 2.3), (-.02, 0, 2.0), 46)
r = sc.render; r.engine = "CYCLES"; cy = sc.cycles; cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .02; cy.use_denoising = True; cy.max_bounces = 7; cy.sample_clamp_indirect = 6
r.resolution_x, r.resolution_y = W, H; r.threads_mode = "FIXED"; r.threads = int(os.environ.get("THREADS", 4)); sc.view_settings.view_transform = "Standard"; r.image_settings.file_format = "OPEN_EXR"; r.filepath = os.path.abspath(OUT); bpy.context.view_layer.update()
json.dump([(t, *w2c(sc, co, Vector(p))[:2]) for t, p in labels], open(OUT+".json", "w")); bpy.ops.render.render(write_still=True)
