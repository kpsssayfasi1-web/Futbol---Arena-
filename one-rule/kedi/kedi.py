"""Tüylü yavru kedi: ayrı ayrı oynayan parçalar (gövde, baş, göz, kapak, kulak, pati, kuyruk). Yüzü -Y yönüne bakar, boyu yaklaşık 1."""
import bpy, bmesh, math, random, numpy as np
from mathutils import Vector, Matrix, noise
def lin(x): return tuple((c/12.92 if c <= .04045 else ((c+.055)/1.055)**2.4) for c in (int(x[i:i+2], 16)/255 for i in (0, 2, 4)))
def mix(a, b, t): t = max(0, min(1, t)); return tuple(p+(q-p)*t for p, q in zip(a, b))
def sm(a, b, x): x = max(0, min(1, (x-a)/(b-a))); return x*x*(3-2*x)
ORANGE, STRIPE, CREAM, DEEP = lin("E8893A"), lin("B4531A"), lin("FFFBF3"), lin("D9762C")
def bsdf(m): return next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
def mat(name, hexa, rough=.5, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True; p = bsdf(m); p.inputs["Base Color"].default_value = (*lin(hexa), 1); p.inputs["Roughness"].default_value = rough
    for k, v in kw.items(): p.inputs[k.replace("_", " ")].default_value = v
    return m
class Kedi:
    def __init__(s, col, fur=1.0):
        s.col, s.fur, s.rng = col, fur, random.Random(2); s.o = {}; s._mats(); s._face(); s._build()
    def _mats(s):
        s.lid = mat("kapak", "D9803A", .8)
    def _pair(s, name, color, w):
        """Parçanın deri ve tüy malzemesi; renkler yön -> doku olarak hesaplanır."""
        h = w//2; px = np.ones((h, w, 4), np.float32)
        for j in range(h):
            th = math.pi*(j+.5)/h; z, q = -math.cos(th), math.sin(th)
            for i in range(w): a = 2*math.pi*(i+.5)/w; px[j, i, :3] = color(Vector((q*math.cos(a), q*math.sin(a), z)))
        im = bpy.data.images.new(name, w, h, float_buffer=True, is_data=True); im.pixels.foreach_set(px.ravel()); im.pack()
        skin = mat("deri", "E8893A", .8); N, L = skin.node_tree.nodes, skin.node_tree.links; a = N.new("ShaderNodeTexImage"); a.image = im; L.new(a.outputs[0], bsdf(skin).inputs["Base Color"])
        s.hair = bpy.data.materials.new("tuy"); s.hair.use_nodes = True; N, L = s.hair.node_tree.nodes, s.hair.node_tree.links; N.clear(); o = N.new("ShaderNodeOutputMaterial"); h = N.new("ShaderNodeBsdfHairPrincipled"); h.parametrization = "COLOR"; a = N.new("ShaderNodeTexImage"); a.image = im
        hi = N.new("ShaderNodeHairInfo"); v = N.new("ShaderNodeHueSaturation"); r = N.new("ShaderNodeMapRange"); r.inputs["To Min"].default_value, r.inputs["To Max"].default_value = .82, 1.18; L.new(hi.outputs["Random"], r.inputs[0]); L.new(r.outputs[0], v.inputs["Value"]); L.new(a.outputs["Color"], v.inputs["Color"]); L.new(v.outputs[0], h.inputs["Color"])
        for k, q in (("Roughness", .42), ("Radial Roughness", .55), ("Coat", .0)):
            if k in h.inputs: h.inputs[k].default_value = q
        L.new(h.outputs[0], o.inputs[0]); return skin, s.hair
    def _face(s):
        s.pink = mat("pembe", "F29A94", .38, Subsurface_Weight=.4); s.lip = mat("agiz", "6B2F22", .6); s.whisk = mat("biyik", "FFFFFF", .3)
        e = mat("goz", "1E7F5A", .05, Coat_Weight=1.0, Coat_Roughness=.0); N, L = e.node_tree.nodes, e.node_tree.links; tc, sx, ac, rp = [N.new(k) for k in ("ShaderNodeTexCoord", "ShaderNodeVectorMath", "ShaderNodeMath", "ShaderNodeValToRGB")]
        sx.operation = "DOT_PRODUCT"; nn = N.new("ShaderNodeVectorMath"); nn.operation = "NORMALIZE"; L.new(tc.outputs["Object"], nn.inputs[0]); L.new(nn.outputs[0], sx.inputs[0]); sx.inputs[1].default_value = (0, -1, 0); ac.operation = "ARCCOSINE"; L.new(sx.outputs["Value"], ac.inputs[0]); dv = N.new("ShaderNodeMath"); dv.operation = "DIVIDE"; dv.inputs[1].default_value = 1.5; L.new(ac.outputs[0], dv.inputs[0]); L.new(dv.outputs[0], rp.inputs[0])
        E = rp.color_ramp.elements; E[0].position, E[0].color = 0, (.002, .002, .003, 1); E[1].position, E[1].color = 1, (.9, .88, .84, 1)
        for p, c in ((.44, (.002, .002, .003, 1)), (.475, (*lin("0B4A3A"), 1)), (.62, (*lin("2FA377"), 1)), (.76, (*lin("A6DC7E"), 1)), (.82, (*lin("06201A"), 1)), (.87, (.75, .72, .68, 1))): q = E.new(p); q.color = c
        L.new(rp.outputs[0], bsdf(e).inputs["Base Color"]); s.eye = e; s.pupil = rp
    def empty(s, name, parent=None, loc=(0, 0, 0)): o = bpy.data.objects.new(name, None); s.col.objects.link(o); o.parent = parent; o.location = loc; s.o[name] = o; return o
    def blob(s, name, parent, loc, r, color, n=48, length=.06, count=2500, comb=(0, .5, -.6), dens=None, warp=None, rot=(0, 0, 0)):
        """Elipsoit gövde parçası; color(p) -> doğrusal renk, dens(p) -> tüy sıklığı 0..1 (p birim küredeki yön)."""
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=n, v_segments=n//2, radius=1); D = [v.co.copy() for v in bm.verts]
        for v in bm.verts: p = v.co.copy(); q = Vector((p.x*r[0], p.y*r[1], p.z*r[2])); v.co = warp(p, q) if warp else q
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); uv = me.uv_layers.new(name="uv")
        for f in me.polygons:
            f.use_smooth = True; c = sum((D[v] for v in f.vertices), Vector()); ac = math.atan2(c.y, c.x)/(2*math.pi) % 1
            for li in f.loop_indices:
                p = D[me.loops[li].vertex_index]; u = math.atan2(p.y, p.x)/(2*math.pi) % 1 if math.hypot(p.x, p.y) > 1e-4 else ac; u += round(ac-u); uv.data[li].uv = (u, 1-math.acos(max(-1, min(1, p.z)))/math.pi)
        a, b = s._pair(name, color, 320 if n > 60 else 192 if n > 50 else 64); me.materials.append(a); me.materials.append(b); o = bpy.data.objects.new(name, me); s.col.objects.link(o); o.parent = parent; o.location = loc; o.rotation_euler = rot; s.o[name] = o
        if length and s.fur:
            g = o.vertex_groups.new(name="d")
            for i, p in enumerate(D): g.add([i], 1 if dens is None else max(0, min(1, dens(p))), "REPLACE")
            m = o.modifiers.new("tuy", "PARTICLE_SYSTEM"); ps = m.particle_system; ps.vertex_group_density = "d"; ps.vertex_group_length = "d"; ps.seed = s.rng.randrange(999); q = ps.settings; q.type = "HAIR"; q.count = int(count*s.fur); q.hair_step = 4; q.hair_length = length; q.use_advanced_hair = True
            q.emit_from = "FACE"; q.distribution = "RAND"; q.use_modifier_stack = False; q.normal_factor = .012; q.object_align_factor = [c*.014 for c in comb]; q.factor_random = .0035; q.child_type = "INTERPOLATED"; q.rendered_child_count = 14; q.child_percent = 0; q.clump_factor = .35; q.clump_shape = -.3; q.roughness_1 = .006; q.roughness_1_size = .25; q.roughness_endpoint = .012; q.child_length = 1; q.child_length_threshold = .3; q.render_step = 4; q.display_step = 2
            q.material = 2; q.root_radius = .9; q.tip_radius = .08; q.radius_scale = .0019; q.shape = .1
        return o
    def _build(s):
        root = s.empty("kok"); body = s.empty("govde", root, (0, 0, .30)); head = s.empty("bas", body, (0, -.10, .30)); I = s.rng
        def cb(p):
            w = .5+.5*math.sin(p.y*13+2.2*noise.noise(p*2)); c = mix(ORANGE, STRIPE, sm(.62, .85, w)*sm(-.1, .5, p.z)*.9); return mix(c, CREAM, sm(.15, .55, -p.y*.75-p.z*.55-abs(p.x)*.55))
        s.blob("govdem", body, (0, .03, 0), (.265, .30, .27), cb, 56, .085, 4200, (0, .35, -.8))
        def ch(p):
            f = -p.y; a = abs(p.x); st = max(sm(.55, .85, math.cos(p.x*26))*sm(.38, .62, p.z)*sm(-.5, .2, f+.4), sm(.6, .9, math.sin(p.z*20+a*6))*sm(.72, .86, a)*sm(-.45, -.1, p.z+.35)); c = mix(ORANGE, STRIPE, st*.9); mz = sm(.42, .16, math.hypot(p.x*.9, (p.z+.42)*1.05))*sm(.2, .5, f); ch_ = sm(-.45, -.75, p.z); bl = sm(.085, .03, a)*sm(.55, .1, p.z)*sm(.3, .7, f)*sm(-.6, -.2, p.z+.2); return mix(c, CREAM, max(mz, ch_*.9, bl*.8))
        EX, EZ = .150, -.035
        def dh(p):
            q = Vector((p.x*.36, 0, p.z*.315)); d = 1.0
            if p.y < 0:
                for sx in (-1, 1): d = min(d, sm(.080, .106, math.hypot(q.x-sx*EX, (q.z-EZ))))
                d = min(d, .28+.72*sm(.06, .16, math.hypot(q.x, q.z+.115)))
            return d
        def wh(p, q):
            if p.y < 0: q.y -= .035*sm(.55, 0, math.hypot(p.x, (p.z+.40)*1.1))                 # burun-ağız çıkıntısı
            q.x *= 1+.07*sm(.1, -.5, p.z); return q
        s.blob("basm", head, (0, 0, 0), (.36, .305, .315), ch, 72, .062, 6500, (0, .65, -.12), dh, wh)
        for sx, n in ((-1, "L"), (1, "R")):
            s.blob("yanak"+n, head, (sx*.045, -.292, -.128), (.066, .050, .050), lambda p: CREAM, 24, .026, 700, (sx*.5, .2, -.5))
            pv = s.empty("goz"+n, head, (sx*EX, -.198, EZ)); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=.108); me = bpy.data.meshes.new("goz"); bm.to_mesh(me); bm.free(); [setattr(f, "use_smooth", True) for f in me.polygons]; me.materials.append(s.eye); e = bpy.data.objects.new("gozk"+n, me); s.col.objects.link(e); e.parent = pv; e.rotation_euler = (0, 0, math.radians(sx*13)); s.o["gozk"+n] = e
            for up in (1, -1):                                                                  # göz kapağı: dönen yarım küre
                bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=20, radius=.1135); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z*up < -.001], context="VERTS"); me = bpy.data.meshes.new("kapak"); bm.to_mesh(me); bm.free(); [setattr(f, "use_smooth", True) for f in me.polygons]; me.materials.append(s.lid); k = bpy.data.objects.new(f"kapak{n}{'u' if up > 0 else 'a'}", me); s.col.objects.link(k); k.parent = pv; s.o[k.name.split(".")[0]] = k
            ear = s.empty("kulak"+n, head, (sx*.205, .015, .205)); ear.rotation_euler = (math.radians(-8), math.radians(sx*27), 0)
            def we(p, q, sx=sx): t = (p.z+1)/2; w = (1-t)**.62*1.12; return Vector((p.x*.128*w, p.y*.050*w-.025*(1-(p.x*w)**2)*(1 if p.y < 0 else 0)*-1, t*.235))
            s.blob("kulakm"+n, ear, (0, 0, 0), (1, 1, 1), lambda p: mix(DEEP, ORANGE, .4) if p.y > -.1 else lin("F3B7A6"), 32, .042, 1500, (0, .5, .5), lambda p: .15+.85*sm(-.35, .1, p.y) if abs(p.x) < .8 else 1, we)
        me = bpy.data.meshes.new("burun"); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=16, radius=1)
        for v in bm.verts: w = .62+.38*max(-1, min(1, v.co.z*1.4)); v.co = Vector((v.co.x*.036*w, v.co.y*.020, v.co.z*.022))
        bm.to_mesh(me); bm.free(); [setattr(f, "use_smooth", True) for f in me.polygons]; me.materials.append(s.pink); b = bpy.data.objects.new("burun", me); s.col.objects.link(b); b.parent = head; b.location = (0, -.345, -.088); s.o["burun"] = b
        s.mouth = s.blob("agizi", head, (0, -.318, -.172), (.030, .022, .020), lambda p: lin("7A2C2C"), 20, 0, 0); s.mouth.data.materials[0] = s.lip
        for sx in (-1, 1):
            for k in range(4):
                c = bpy.data.curves.new("b", "CURVE"); c.dimensions = "3D"; c.bevel_depth = .0011; sp = c.splines.new("BEZIER"); sp.bezier_points.add(1); a, z = sp.bezier_points; a.co = (sx*.075, -.325, -.120-.013*k); z.co = (sx*(.33+.02*(k % 2)), -.30+.02*k, -.075-.047*k); a.handle_left = a.co; a.handle_right = a.co+Vector((sx*.10, -.03, .02)); z.handle_left = z.co+Vector((-sx*.08, -.02, .02)); z.handle_right = z.co; z.radius = .15; c.materials.append(s.whisk); o = bpy.data.objects.new("b", c); s.col.objects.link(o); o.parent = head
        paw = lambda p: mix(ORANGE, CREAM, sm(.0, -.45, p.z)) if abs(math.sin(p.z*9)) < .8 else mix(DEEP, CREAM, sm(.0, -.45, p.z))
        for sx, n in ((-1, "L"), (1, "R")):
            f = s.empty("on"+n, body, (sx*.115, -.175, -.06)); s.blob("onm"+n, f, (0, 0, -.10), (.070, .072, .145), paw, 28, .036, 1100, (0, .1, -.6)); s.blob("onp"+n, f, (0, -.030, -.205), (.080, .095, .056), lambda p: CREAM, 28, .030, 900, (0, .6, -.1))
            h = s.empty("ark"+n, body, (sx*.175, .13, -.10)); s.blob("arkm"+n, h, (0, 0, -.02), (.115, .150, .150), cb, 28, .060, 1200, (0, .2, -.7)); s.blob("arkp"+n, h, (sx*.015, -.10, -.150), (.075, .125, .052), lambda p: CREAM, 28, .030, 900, (0, .6, -.1))
        par, loc = body, (0, .27, -.04); N_ = 9; s.tail = []
        for k in range(N_):
            t = s.empty(f"kuyruk{k}", par, loc); r = .058*(1-.35*k/N_); tip = k >= N_-2; s.blob(f"kuyrukm{k}", t, (0, .033, 0), (r, .056, r), (lambda p, c=CREAM if tip else (STRIPE if k % 3 == 1 else ORANGE): c), 20, .058, 520, (0, 1.2, 0)); s.tail.append(t); par, loc = t, (0, .066, 0)
        s.pose()
    def pose(s, x=0, y=0, z=0, yon=0, squash=0, egil=0, govde_y=0, bas=(0, 0, 0), bak=(0, 0), kirp=0, kapak=.0, kulak=(0, 0), kuyruk=(0, 0), on=((0, 0), (0, 0)), agiz=0, pupil=.44, bas_z=0, olcek=1):
        """Açılar derece. bas=(aşağı eğme, yana yatma, dönme); bak=(sağa, yukarı); on=((ileri, kaldır) sol, sağ)."""
        R = math.radians; o = s.o; k = 1-squash; o["kok"].location = (x, y, z); o["kok"].rotation_euler = (0, 0, R(yon)); o["kok"].scale = (olcek*(1+squash*.55), olcek*(1+squash*.55), olcek*k)
        o["govde"].rotation_euler = (R(egil), 0, 0); o["govde"].location = (0, govde_y, .30); o["bas"].rotation_euler = (R(bas[0]), R(bas[1]), R(bas[2])); o["bas"].location = (0, -.10, .30+bas_z)
        for n, sx in (("L", -1), ("R", 1)):
            o["gozk"+n].rotation_euler = (R(-bak[1]), 0, R(sx*4+bak[0])); c = max(kirp, kapak); o[f"kapak{n}u"].rotation_euler = (R(-78+c*88), 0, 0); o[f"kapak{n}a"].rotation_euler = (R(82-c*72), 0, 0)
            a = kulak[0 if n == "L" else 1]; o["kulak"+n].rotation_euler = (R(-8-a*.9), R(sx*(27+a*1.0)), R(-sx*a*.3))
            p = on[0 if n == "L" else 1]; o["on"+n].rotation_euler = (R(-p[0]), 0, 0); o["on"+n].location = (sx*.115, -.175, -.06+p[1])
        for i, t in enumerate(s.tail): t.rotation_euler = (R(4+kuyruk[0]*(.6+.12*i)), 0, R(kuyruk[1]*(.4+.16*i)))
        s.o["agizi"].scale = (1, 1, .12+agiz*1.5)
        E = s.pupil.color_ramp.elements; E[1].position = pupil; E[2].position = pupil+.035
def cilek(col, h=1.0):
    """Çilek: gövde, çekirdek çukurları ve yapraklar; boyu h, tabanı z=0."""
    root = bpy.data.objects.new("cilek", None); col.objects.link(root); n, m = 96, 64; V, F = [], []
    prof = lambda t: .46*math.sin(math.pi*min(1, t**.62))**.72*(1-.10*t) if 0 < t < 1 else 0
    P = [(i, 2.399963*i) for i in range(150)]; S = [((k+.8)/len(P)*.90+.05, (a % (2*math.pi))) for k, a in P]
    for j in range(m+1):
        t = j/m; r = .43*((math.sin(math.pi*t**1.12)**.60)*(.90+.10*t) if 0 < t < 1 else 0)
        for i in range(n):
            a = 2*math.pi*i/n; w = 1+.03*noise.noise(Vector((math.cos(a)*1.4, math.sin(a)*1.4, t*2))); V.append((r*w*math.cos(a), r*w*math.sin(a), t*.86))
    F = [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(m) for i in range(n)]; me = bpy.data.meshes.new("cilekm"); me.from_pydata(V, [], F); red = mat("cilek", "D3121A", .22, Subsurface_Weight=.35, Coat_Weight=.6, Coat_Roughness=.12); bsdf(red).inputs["Subsurface Radius"].default_value = (.06, .015, .01); me.materials.append(red); [setattr(f, "use_smooth", True) for f in me.polygons]; o = bpy.data.objects.new("cilekm", me); col.objects.link(o); o.parent = root
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=8, radius=1); sd = bpy.data.meshes.new("cek"); bm.to_mesh(sd); bm.free(); sd.materials.append(mat("cekirdek", "F2C75B", .35)); [setattr(f, "use_smooth", True) for f in sd.polygons]
    me.update(); from mathutils.bvhtree import BVHTree; bv = BVHTree.FromPolygons([Vector(v) for v in V], F)
    for t, a in S:
        c = Vector((0, 0, t*.86)); d = Vector((math.cos(a), math.sin(a), 0)); hit = bv.ray_cast(c+d*2, -d)
        if hit[0] is None: continue
        q = bpy.data.objects.new("c", sd); col.objects.link(q); q.parent = root; q.location = hit[0]-hit[1]*.002; q.rotation_euler = hit[1].to_track_quat("Z", "Y").to_euler(); q.scale = (.011, .017, .006)
    g = mat("yaprak", "4E9A32", .5, Subsurface_Weight=.2)
    for k in range(9):
        a = 2*math.pi*k/9+.2; L_ = .30+.05*math.sin(k*5); v, f = [], []
        for i in range(9):
            t = i/8; w = .062*math.sin(math.pi*min(1, t*.94+.06))**.8; r = .03+L_*t; z = .86+.055*math.sin(t*2.4)-.13*t*t
            for sgn, dz in ((-1, .012), (0, 0), (1, .012)): v.append((r*math.cos(a)-sgn*w*math.sin(a), r*math.sin(a)+sgn*w*math.cos(a), z+dz))
        for i in range(8):
            for j in (0, 1): f.append((i*3+j, i*3+j+1, i*3+j+4, i*3+j+3))
        ml = bpy.data.meshes.new("y"); ml.from_pydata(v, [], f); ml.materials.append(g); [setattr(p, "use_smooth", True) for p in ml.polygons]; q = bpy.data.objects.new("y", ml); col.objects.link(q); q.parent = root; md = q.modifiers.new("s", "SOLIDIFY"); md.thickness = .008
    c = bpy.data.curves.new("sap", "CURVE"); c.dimensions = "3D"; c.bevel_depth = .017; sp = c.splines.new("POLY"); sp.points.add(3); [setattr(sp.points[i], "co", (*p, 1)) for i, p in enumerate(((0, 0, .85), (.01, 0, .92), (.035, 0, .98), (.075, 0, 1.02)))]; c.materials.append(g); q = bpy.data.objects.new("sap", c); col.objects.link(q); q.parent = root; root.scale = (h,)*3; return root
