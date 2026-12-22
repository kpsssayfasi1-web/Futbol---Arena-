"""python film.py <klasör> <genişlik> <yükseklik> <örnek> <k/n | t1,t2,...>: Domino filminin kareleri (EXR) ve yazı verisi."""
import sys, os, math, random
OUT, W, H, SPP, PART = sys.argv[1], *map(int, sys.argv[2:5]), sys.argv[5]
sys.argv = ["scene.py", "D", "-", str(W), str(H), str(SPP)]; os.environ["FILM"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
import scene as S, geo, chain, story, looks
sc, add, material = S.sc, S.add, S.material; rng = random.Random(11); Z0 = .15
X0 = chain.front_x(20, 1)
for o in list(S.col.objects): o.location.x += X0                      # şehir, zincirin gerçek yerine kayar

# ---------- taşlar ----------
stones = {}
for n in range(1, 30):
    h = chain.height(n); c = (-chain.THICK*h, 0, h if n == 1 else .595*h)
    a = S.burning(f"fire{n}", h, c, -.4, (.050,.017,.016), (1,.10,.012), 1.05, 3.0) if n <= 27 else S.dark_hero
    b = S.burning(f"firepip{n}", h, c, -.4, (.72,.66,.60), (1,.60,.33), 2.3, 2.0) if n <= 27 else S.dark_pip
    if looks.LOOK: a, b = looks.stone(S, f"fire{n}", n, h, c, False), looks.stone(S, f"firepip{n}", n, h, c, True)
    o = add(geo.domino(f"domino{n}", h, n % 6+1, (n*5+2) % 6+1, a, b, .02 if n < 14 else .011), (chain.front_x(n, 1), 0, Z0))
    stones[n] = (o, [m.node_tree.nodes["reach"].outputs[0] for m in (a, b)] if n <= 27 or looks.LOOK else [])
    if n > 25:
        r_ = .55+h*.0035; q = geo.Builder()
        for yy in (-.235, .235): q.box(-chain.THICK*h*.5, yy*h, h, r_*2, r_*2, r_*2, 0)
        k = add(q.mesh("beacon", [S.beacon]), (0, 0, 0)); k.parent = o

# ---------- kafe terası: ahşap zemin, para, fincan, masa ----------
wood = material("deck", (.27,.135,.065), .32, coat=.25); N, L = wood.node_tree.nodes, wood.node_tree.links; p = next(n for n in N if n.type == "BSDF_PRINCIPLED")
ge, mp, nz, cr, bp, oi, mx = [N.new(k) for k in ("ShaderNodeNewGeometry", "ShaderNodeMapping", "ShaderNodeTexNoise", "ShaderNodeValToRGB", "ShaderNodeBump", "ShaderNodeObjectInfo", "ShaderNodeVectorMath")]
mx.operation = "ADD"; L.new(ge.outputs["Position"], mx.inputs[0]); L.new(oi.outputs["Random"], mx.inputs[1]); L.new(mx.outputs[0], mp.inputs[0]); mp.inputs["Scale"].default_value = (14, 210, 60); L.new(mp.outputs[0], nz.inputs["Vector"]); nz.inputs["Scale"].default_value = 1; nz.inputs["Detail"].default_value = 12; nz.inputs["Roughness"].default_value = .66
cr.color_ramp.elements[0].position = .32; cr.color_ramp.elements[1].position = .70; cr.color_ramp.elements[0].color = (.055,.022,.010,1); cr.color_ramp.elements[1].color = (.33,.165,.078,1); L.new(nz.outputs[0], cr.inputs[0]); L.new(cr.outputs[0], p.inputs["Base Color"]); bp.inputs["Distance"].default_value = .0006; L.new(nz.outputs[0], bp.inputs["Height"]); L.new(bp.outputs[0], p.inputs["Normal"])
b = geo.Builder(); b.box(0, 0, 0, 4.6, .118, .03, 0); plank = b.mesh("plank", [wood])
for i in range(-19, 30): add(plank, (.95, .058+i*.122, Z0-.03))
gold, silver = material("gold", (.80,.52,.20), .28, metal=1, bump=.00006, bscale=900), material("silver", (.70,.70,.68), .25, metal=1, bump=.00006, bscale=900)
def lathe(name, prof, mats, seg=72):
    q = geo.Builder()
    for (r0, z0, m), (r1, z1, _) in zip(prof, prof[1:]):
        for k in range(seg):
            a0, a1 = 2*math.pi*k/seg, 2*math.pi*(k+1)/seg; c0, s0, c1, s1 = math.cos(a0), math.sin(a0), math.cos(a1), math.sin(a1)
            q.quad((r0*c0, r0*s0, z0), (r0*c1, r0*s1, z0), (r1*c1, r1*s1, z1), (r1*c0, r1*s0, z1), m)
    return q.mesh(name, mats, smooth=True)
coin = lathe("coin", [(0,0,1), (.0081,0,0), (.0114,0,0), (.0116,.0003,0), (.0116,.0020,0), (.0114,.0023,0), (.0104,.0023,0), (.0101,.0019,0), (.0082,.0019,0), (.0080,.0021,1), (.0030,.0023,1), (.00001,.0024,1)], [gold, silver])
add(coin, (.047, -.0245, Z0)); add(coin, (.062, -.034, Z0+.0022), ry=.06)
china, coffee = material("china", (.80,.77,.72), .18, coat=1), material("coffee", (.035,.014,.006), .08)
cup = lathe("cup", [(.00001,.012,0), (.024,.012,0), (.027,.016,0), (.040,.050,0), (.043,.088,0), (.0425,.090,0), (.040,.088,0), (.0385,.078,1), (.00001,.078,1)], [china, coffee]); add(cup, (.33, -.185, Z0+.004), rz=.4)
add(lathe("saucer", [(.00001,.002,0), (.045,.002,0), (.075,.013,0), (.076,.015,0), (.074,.016,0), (.045,.007,0), (.00001,.006,0)], [china]), (.33, -.185, Z0))
tor = bpy.data.meshes.new("handle"); import bmesh; bm = bmesh.new(); ring = []
for i in range(25):
    a = -math.pi/2+math.pi*i/24; cx, cz = .040+.026*math.cos(a), .052+.024*math.sin(a); ring.append([bm.verts.new((cx+.0042*math.cos(a)*math.cos(t), .0055*math.sin(t), cz+.0042*math.sin(a)*math.cos(t))) for t in [2*math.pi*j/12 for j in range(12)]])
for r0, r1 in zip(ring, ring[1:]):
    for j in range(12): bm.faces.new((r0[j], r0[(j+1) % 12], r1[(j+1) % 12], r1[j])).smooth = True
bm.to_mesh(tor); bm.free(); tor.materials.append(china); add(tor, (.33, -.185, Z0+.004), rz=.9)
iron, top = material("iron", (.025,.026,.03), .35, metal=.6), material("top", (.42,.40,.37), .22, coat=.5)
table = lathe("table", [(.22,0,0), (.22,.015,0), (.03,.03,0), (.025,.71,0), (.36,.72,1), (.375,.735,1), (.36,.75,1), (.00001,.75,1)], [iron, top])
q = geo.Builder()
for sx in (-.2, .2):
    for sy in (-.2, .2): q.box(sx, sy, 0, .022, .022, .46 if sx > 0 else .92, 0)
for z in (.62, .74, .86): q.box(-.2, 0, z, .018, .4, .05, 1)
q.box(0, 0, .45, .44, .44, .03, 1); chair = q.mesh("chair", [iron, wood])
for x, y in ((.55, 1.35), (2.05, 1.75), (3.4, 3.6), (-.6, 2.2)):
    add(table, (x, y, Z0)); add(chair, (x-.62, y+.1, Z0), rz=.15); add(chair, (x+.62, y-.05, Z0), rz=math.pi-.2)
b = geo.Builder(); b.box(0, 0, 0, .03, .03, .06, 0); bulb2 = b.mesh("bulb2", [material("fest", (1,1,1), emit=(1,.58,.26), strength=30)])
for r in range(3):
    for i in range(16): u = i/15; add(bulb2, (-1.2+u*6, 1.1+r*1.6, Z0+2.9-.45*math.sin(math.pi*((u*2) % 1)))).visible_camera = True
# otobüs
pb, pw = material("busp", (.62,.66,.68), .25, coat=1), material("busw", (.05,.09,.16), .3, coat=1); q = geo.Builder(); q.box(0, 0, .35, 12, 2.5, .95, 1); q.box(0, 0, 1.3, 11.9, 2.44, 1.15, 2); q.box(0, 0, 2.45, 12, 2.5, .55, 0)
for k in range(9): q.box(-5.95+k*1.4875, 0, 1.3, .12, 2.5, 1.15, 0)
for x in (-3.9, 3.7):
    for s in (-1, 1): q.box(x, s*1.12, 0, .95, .32, .95, 3)
for s in (-.9, .9): q.box(6.0, s, .7, .06, .35, .2, 4); q.box(-6.0, s, .8, .06, .3, .25, 5)
add(q.mesh("bus", [pb, pw, material("busg", (1,.8,.5), .2, emit=(1,.70,.42), strength=.9), iron, S.lamp, S.tail]), (14.5, -8.2, .14), rz=.06)
for x, y, r in ((3.6, 5.6, .5), (4.4, 6.3, 2.2), (5.2, 5.2, 1.2), (8.8, 5.9, .1), (17, 7.6, 1.0), (18.5, 9.4, .4), (22, 11.5, .7), (7.4, 11, 2.5)): add(rng.choice(S.people), (x, y, .14), rz=r)
for x, y in ((6.6, 9.5), (20.5, 13), (-3, 8.5)): add(rng.choice(S.trees), (x, y, .14), scale=.8)

pot = lathe("pot", [(.13,0,0), (.19,.34,0), (.215,.35,0), (.215,.41,0), (.19,.41,0), (.17,.37,1), (.00001,.37,1)], [material("terra", (.40,.15,.075), .7), iron]); add(pot, (2.15, -1.25, Z0)); add(S.trees[1], (2.15, -1.25, Z0+.25), scale=.10)
for x, y, r in ((4.6, -3.1, .3), (5.3, -3.6, .8), (6.4, -3.3, -.2), (8.0, -4.1, .1), (3.6, -3.9, 2.6), (24, -11, .2), (21, -13, -.3), (18, -12.2, .1), (28, -14, .0)): add(rng.choice(S.people), (x, y, .14), rz=r)

# ---------- kıvılcımlar ----------
sparks = []; b = geo.Builder(); b.box(0, 0, 0, 1, .6, .6, 0); sp = b.mesh("spark", [S.ember])
for n in range(1, 27):
    for i in range(16):
        o = add(sp); o.visible_diffuse = o.visible_shadow = False; h = chain.height(n); a = rng.uniform(0, 6.28)
        sparks.append((o, story.TS[n]+rng.uniform(0, .22), rng.uniform(.45, 1.0), (chain.front_x(n, 1)-chain.THICK*h, rng.uniform(-.2, .2)*h, Z0+.6*h), (rng.uniform(-.9, .5)*h, math.sin(a)*.8*h, rng.uniform(.5, 1.7)*h), rng.uniform(.007, .020)*h))
seed = add(sp); seed.visible_shadow = False                              # ilk taşı deviren kor

if looks.LOOK: looks.apply(S, bpy)

def place(t):
    ang = story.angles(t)
    for n, (o, vals) in stones.items():
        o.rotation_euler = (0, ang[n], 0)
        for v in vals: v.default_value = story.reach(n, t)
    for o, t0, life, p0, v, size in sparks:
        u = (t-t0)/life
        if 0 < u < 1: T = u*life; h = size/.013; o.location = [p0[k]+v[k]*T for k in (0, 1)]+[p0[2]+v[2]*T-.9*h*T*T]; o.scale = (size*(1-u**2),)*3; o.rotation_euler = (T*9, T*7, T*5); o.hide_render = False
        else: o.hide_render = True
    u = t/story.T0; seed.hide_render = u > 1.25; h = chain.height(1)
    if u <= 1.25: seed.location = (-chain.THICK*h*1.1-(1-min(u, 1))*.012, 0, Z0+h*1.03+(1-min(u, 1)**2)*.030); seed.scale = (.0011*(1 if u < 1 else max(.01, 5-4*u)),)*3; seed.rotation_euler = (t*9, t*6, 0)
    s, pos, aim = story.camera(t); pos, aim = Vector(pos)+Vector((0, 0, Z0)), Vector(aim)+Vector((0, 0, Z0)); S.co.location = pos; S.co.rotation_euler = (aim-pos).to_track_quat("-Z", "Y").to_euler()
    cam = S.cam; cam.clip_start = max(.0005, .05*s); cam.clip_end = 9000; cam.dof.use_dof = True; cam.dof.focus_distance = (Vector((story.APEX+1.0*s, 0, Z0+.4*s))-pos).length; cam.dof.aperture_fstop = cam.lens/1000/(2*min(.055*s, .006))

r = sc.render; r.engine = "CYCLES"; cy = sc.cycles; cy.device = "CPU"; cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .04; cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"
cy.max_bounces = 5; cy.diffuse_bounces = 2; cy.glossy_bounces = 3; cy.sample_clamp_indirect = 4; r.use_persistent_data = True
r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100; sc.view_settings.view_transform = "Standard"; r.image_settings.file_format = "OPEN_EXR"; r.image_settings.color_depth = "16"
r.threads_mode = "FIXED"; r.threads = int(os.environ.get("THREADS", 4)); os.makedirs(OUT, exist_ok=True); total = int(round(story.DUR*story.FPS))
if "/" in PART: k, n = map(int, PART.split("/")); frames = [(i, i/story.FPS) for i in range(k, total, n)]
else: frames = [(int(round(float(t)*story.FPS)), float(t)) for t in PART.split(",")]
for i, t in frames:
    f = os.path.abspath(os.path.join(OUT, f"{i:04d}.exr"))
    if os.path.exists(f): continue
    place(t); cy.seed = i; r.filepath = f+".part.exr"; bpy.ops.render.render(write_still=True); os.replace(f+".part.exr", f)
