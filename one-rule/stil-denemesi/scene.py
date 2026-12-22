"""python scene.py <A|B|C> <çıktı.png> <genişlik> <yükseklik> <örnek>
A: gerçekçi sinema, B: maket dünya, C: karanlık stüdyo. Geometri ve kamera üçünde aynı."""
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from mathutils import Vector
import geo, chain

STYLE, OUT, W, H, SPP = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6])
MIX = STYLE == "D"                       # D: A'nın şehri + C'nin yanan taşı, alacakaranlıkta
if MIX: STYLE = "A"
FILM = os.environ.get("FILM") == "1"             # film.py sahneyi buradan alır: zincir, kıvılcım ve render hariç
REACH = float(os.environ.get("REACH", .47))        # ateşin taşta yayıldığı yarıçap / boy
REF, FIRST_N, LAST_N, FALLING = 20, 12, 29, 25
FALL_ANGLE = math.radians(float(os.environ.get("ANG", 19)))
rng = random.Random(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; col = sc.collection

# ---------- malzemeler ----------
HAZE = {"A": ((1.0, .60, .36), .62, 1250.0), "B": None, "C": None}[STYLE]
if MIX: HAZE = ((.46, .195, .125), 1.0, 2300.0)
import looks
if looks.LOOK: HAZE = looks.HAZES[looks.LOOK]

def material(name, color, rough=.6, metal=0.0, coat=0.0, emit=None, strength=0.0, vary=0.0, bump=0.0, bscale=1.0, trans=0.0, translucent=0.0, spec=.5):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links
    p = next(n for n in N if n.type == "BSDF_PRINCIPLED"); out = next(n for n in N if n.type == "OUTPUT_MATERIAL")
    p.inputs["Base Color"].default_value = (*color, 1); p.inputs["Roughness"].default_value = rough; p.inputs["Metallic"].default_value = metal
    p.inputs["Coat Weight"].default_value = coat; p.inputs["Coat Roughness"].default_value = .06; p.inputs["Transmission Weight"].default_value = trans
    p.inputs["Specular IOR Level"].default_value = spec
    if emit: p.inputs["Emission Color"].default_value = (*emit, 1); p.inputs["Emission Strength"].default_value = strength
    if vary:                                            # nesneden nesneye renk + leke
        info, hsv, noise = N.new("ShaderNodeObjectInfo"), N.new("ShaderNodeHueSaturation"), N.new("ShaderNodeTexNoise")
        geom = N.new("ShaderNodeNewGeometry"); L.new(geom.outputs["Position"], noise.inputs["Vector"]); noise.inputs["Scale"].default_value = .11; noise.inputs["Detail"].default_value = 9
        mr = N.new("ShaderNodeMapRange"); mr.inputs["To Min"].default_value = 1-vary; mr.inputs["To Max"].default_value = 1+vary; L.new(info.outputs["Random"], mr.inputs["Value"])
        m2 = N.new("ShaderNodeMapRange"); m2.inputs["From Min"].default_value = .3; m2.inputs["From Max"].default_value = .7; m2.inputs["To Min"].default_value = 1-vary*.5; m2.inputs["To Max"].default_value = 1+vary*.3; L.new(noise.outputs[0], m2.inputs["Value"])
        mu = N.new("ShaderNodeMath"); mu.operation = "MULTIPLY"; L.new(mr.outputs[0], mu.inputs[0]); L.new(m2.outputs[0], mu.inputs[1])
        hs = N.new("ShaderNodeMapRange"); hs.inputs["To Min"].default_value = .3; hs.inputs["To Max"].default_value = 1.35; L.new(info.outputs["Random"], hs.inputs["Value"])
        hsv.inputs["Color"].default_value = (*color, 1); L.new(mu.outputs[0], hsv.inputs["Value"]); L.new(hs.outputs[0], hsv.inputs["Saturation"]); L.new(hsv.outputs[0], p.inputs["Base Color"])
    if bump:
        nz, bp, geom = N.new("ShaderNodeTexNoise"), N.new("ShaderNodeBump"), N.new("ShaderNodeNewGeometry")
        nz.inputs["Scale"].default_value = bscale; nz.inputs["Detail"].default_value = 6; bp.inputs["Strength"].default_value = 1; bp.inputs["Distance"].default_value = bump
        L.new(geom.outputs["Position"], nz.inputs["Vector"]); L.new(nz.outputs[0], bp.inputs["Height"]); L.new(bp.outputs[0], p.inputs["Normal"])
    sh = p.outputs[0]
    if translucent:
        tr, mx = N.new("ShaderNodeBsdfTranslucent"), N.new("ShaderNodeMixShader"); tr.inputs[0].default_value = (*[min(1, c*2) for c in color], 1)
        mx.inputs[0].default_value = translucent; L.new(sh, mx.inputs[1]); L.new(tr.outputs[0], mx.inputs[2]); sh = mx.outputs[0]
    if HAZE:                                            # hava perspektifi: uzaklıkla ufuk rengine karışır
        c, s, dist = HAZE; lp, cd = N.new("ShaderNodeLightPath"), N.new("ShaderNodeCameraData")
        ex = N.new("ShaderNodeMath"); ex.operation = "MULTIPLY"; ex.inputs[1].default_value = -1/dist; near = N.new("ShaderNodeMath"); near.operation = "SUBTRACT"; near.inputs[1].default_value = 420 if MIX else 260; L.new(cd.outputs["View Distance"], near.inputs[0])
        pos = N.new("ShaderNodeMath"); pos.operation = "MAXIMUM"; pos.inputs[1].default_value = 0; L.new(near.outputs[0], pos.inputs[0]); L.new(pos.outputs[0], ex.inputs[0])
        e2 = N.new("ShaderNodeMath"); e2.operation = "EXPONENT"; L.new(ex.outputs[0], e2.inputs[0])
        s1 = N.new("ShaderNodeMath"); s1.operation = "SUBTRACT"; s1.inputs[0].default_value = 1; L.new(e2.outputs[0], s1.inputs[1])
        k = N.new("ShaderNodeMath"); k.operation = "MULTIPLY"; L.new(s1.outputs[0], k.inputs[0]); L.new(lp.outputs["Is Camera Ray"], k.inputs[1])
        em, mx = N.new("ShaderNodeEmission"), N.new("ShaderNodeMixShader"); em.inputs[0].default_value = (*c, 1); em.inputs[1].default_value = s
        L.new(k.outputs[0], mx.inputs[0]); L.new(sh, mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); sh = mx.outputs[0]
    L.new(sh, out.inputs["Surface"]); return m

HERO = (1.0, .085, .012)
if STYLE == "A":
    hero = material("hero", (.86, .062, .010), .26, coat=.8, bump=.0); pip = material("pip", (.88, .84, .76), .35, coat=.5)
    walls = [material(f"w{i}", c, .82, vary=.22) for i, c in enumerate([(.56,.47,.37), (.42,.25,.17), (.50,.49,.47), (.66,.60,.51), (.29,.27,.26)])]
    trim = material("trim", (.40,.37,.34), .7, vary=.12); roof = material("roof", (.20,.19,.19), .9, vary=.2); glass = material("glass", (.025,.035,.045), .06, spec=1.0, bump=.012, bscale=.6)
    lit = material("lit", (.1,.08,.05), .2, emit=(1,.60,.27), strength=1.5)
    ground = material("ground", (.115,.112,.110), .75, vary=.25, bump=.01, bscale=3); pave = material("pave", (.38,.35,.31), .7, vary=.2, bump=.008, bscale=5)
    water = material("water", (.012,.035,.042), .05, spec=.8, bump=.16, bscale=.38); trunk = material("trunk", (.12,.08,.05), .9)
    leaf = [material(f"leaf{i}", c, .6, translucent=.35, vary=.25) for i, c in enumerate([(.07,.115,.030), (.10,.12,.028)])]
elif STYLE == "B":
    hero = material("hero", (.80, .058, .012), .30, coat=.7, bump=.02, bscale=.7); pip = material("pip", (.92,.89,.82), .4, coat=.4)
    walls = [material(f"w{i}", c, .75, bump=.05, bscale=1.4) for i, c in enumerate([(.72,.63,.49), (.58,.70,.68), (.80,.77,.70), (.74,.55,.46), (.52,.60,.70)])]
    trim = material("trim", (.86,.84,.79), .7); roof = material("roof", (.47,.45,.44), .85, bump=.05, bscale=1.5); glass = material("glass", (.10,.16,.20), .18, spec=.9)
    lit = material("lit", (.3,.2,.1), .4, emit=(1,.66,.32), strength=1.1)
    ground = material("ground", (.33,.33,.34), .9, bump=.08, bscale=2.2); pave = material("pave", (.69,.65,.57), .85, bump=.06, bscale=2)
    water = material("water", (.05,.21,.25), .07, coat=1, bump=.45, bscale=.10); trunk = material("trunk", (.25,.15,.08), .9)
    leaf = [material(f"leaf{i}", c, .95) for i, c in enumerate([(.17,.29,.075), (.30,.34,.07)])]
else:
    hero = material("hero", (.9,.07,.01), .25, emit=(1,.10,.012), strength=1.15); pip = material("pip", (1,.8,.6), .3, emit=(1,.62,.35), strength=2.2)
    walls = [material(f"w{i}", (c,c,c*1.12), .34, spec=.6) for i, c in enumerate([.016,.022,.012,.028,.018])]
    trim = material("trim", (.03,.03,.034), .28); roof = material("roof", (.012,.012,.014), .5); glass = material("glass", (.004,.004,.006), .05, spec=.9)
    lit = material("lit", (.01,.01,.01), .3, emit=(1,.55,.25), strength=.9)
    ground = material("ground", (.010,.010,.012), .16, spec=.7); pave = material("pave", (.014,.014,.016), .20, spec=.7, bump=.004, bscale=2)
    water = material("water", (.002,.002,.003), .035, spec=.9, bump=.05, bscale=.22); trunk = material("trunk", (.01,.01,.01), .6)
    leaf = [material("leaf0", (.014,.014,.017), .55)]*2
if STYLE == "C":                                       # parlayan taşın yüzleri ışığa göre farklı parlasın
    N, L = hero.node_tree.nodes, hero.node_tree.links; p = next(n for n in N if n.type == "BSDF_PRINCIPLED")
    g_, d_, r_ = N.new("ShaderNodeNewGeometry"), N.new("ShaderNodeVectorMath"), N.new("ShaderNodeMapRange"); d_.operation = "DOT_PRODUCT"; d_.inputs[1].default_value = (-.92, .10, .38)
    L.new(g_.outputs["Normal"], d_.inputs[0]); L.new(d_.outputs["Value"], r_.inputs["Value"]); r_.inputs["From Min"].default_value = -.2; r_.inputs["To Min"].default_value = .38; r_.inputs["To Max"].default_value = 1.5; L.new(r_.outputs[0], p.inputs["Emission Strength"])
if MIX:
    hero = material("hero", (.9,.07,.01), .25, emit=(1,.10,.012), strength=1.15); pip = material("pip", (1,.8,.6), .3, emit=(1,.62,.35), strength=2.4)
    lit = material("lit", (.1,.08,.05), .2, emit=(1,.58,.25), strength=1.25)
    N, L = lit.node_tree.nodes, lit.node_tree.links; p = next(n for n in N if n.type == "BSDF_PRINCIPLED")   # her pencere farklı parlasın
    g_, sn, wn_, mr_, cr_ = [N.new(k) for k in ("ShaderNodeNewGeometry", "ShaderNodeVectorMath", "ShaderNodeTexWhiteNoise", "ShaderNodeMapRange", "ShaderNodeValToRGB")]
    sn.operation = "SNAP"; sn.inputs[1].default_value = (3.1, 3.1, 3.4); L.new(g_.outputs["Position"], sn.inputs[0]); L.new(sn.outputs[0], wn_.inputs["Vector"]); L.new(wn_.outputs["Value"], mr_.inputs["Value"])
    mr_.inputs["To Min"].default_value = .10; mr_.inputs["To Max"].default_value = 1.35; L.new(mr_.outputs[0], p.inputs["Emission Strength"])
    cr_.color_ramp.elements[0].color = (1,.36,.10,1); cr_.color_ramp.elements[1].color = (1,.72,.42,1); L.new(wn_.outputs["Value"], cr_.inputs[0]); L.new(cr_.outputs[0], p.inputs["Emission Color"])

def burning(name, h, contact, reach, cold, hot, level, spill):
    """contact noktasından yayılan ateş; reach: h cinsinden yarıçap (büyükse taş tamamen yanar)."""
    m = material(name, cold, .16, coat=1); N, L = m.node_tree.nodes, m.node_tree.links; p = next(n for n in N if n.type == "BSDF_PRINCIPLED")
    def math_(op, a, b=None, c=None):
        n = N.new("ShaderNodeMath"); n.operation = op
        for k, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[k].default_value = v
            else: L.new(v, n.inputs[k])
        return n.outputs[0]
    rv = N.new("ShaderNodeValue"); rv.name = "reach"; rv.outputs[0].default_value = reach; at = lambda o: math_("ADD", rv.outputs[0], o)
    def ramp_(v, a, b, lo=0.0, hi=1.0):
        n = N.new("ShaderNodeMapRange"); n.interpolation_type = "SMOOTHSTEP"; L.new(v, n.inputs["Value"])
        for k, q in zip(("From Min", "From Max", "To Min", "To Max"), (a, b, lo, hi)):
            if isinstance(q, (int, float)): n.inputs[k].default_value = q
            else: L.new(q, n.inputs[k])
        return n.outputs[0]
    tc = N.new("ShaderNodeTexCoord"); sc_ = N.new("ShaderNodeVectorMath"); sc_.operation = "SCALE"; sc_.inputs["Scale"].default_value = 1/h; L.new(tc.outputs["Object"], sc_.inputs[0]); P = sc_.outputs[0]
    df = N.new("ShaderNodeVectorMath"); df.operation = "DISTANCE"; L.new(P, df.inputs[0]); df.inputs[1].default_value = [c/h for c in contact]
    nz = N.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 5.5; nz.inputs["Detail"].default_value = 9; nz.inputs["Roughness"].default_value = .62; L.new(P, nz.inputs["Vector"])
    big = N.new("ShaderNodeTexNoise"); big.inputs["Scale"].default_value = 2.1; big.inputs["Detail"].default_value = 3; L.new(P, big.inputs["Vector"])
    d = math_("ADD", df.outputs["Value"], math_("MULTIPLY", math_("SUBTRACT", nz.outputs[0], .5), .34))
    mask = ramp_(d, at(.012), at(-.012)); front = math_("MULTIPLY", ramp_(d, at(-.085), at(-.004)), mask)
    vo = N.new("ShaderNodeTexVoronoi"); vo.feature = "DISTANCE_TO_EDGE"; vo.inputs["Scale"].default_value = 11; wv = N.new("ShaderNodeVectorMath"); wv.operation = "ADD"; sn_ = N.new("ShaderNodeVectorMath"); sn_.operation = "SCALE"; sn_.inputs["Scale"].default_value = .16
    L.new(nz.outputs[1], sn_.inputs[0]); L.new(P, wv.inputs[0]); L.new(sn_.outputs[0], wv.inputs[1]); L.new(wv.outputs[0], vo.inputs["Vector"])
    crack = math_("MULTIPLY", ramp_(vo.outputs["Distance"], .030, .004), math_("MULTIPLY", ramp_(d, at(.26), at(0.0)), math_("SUBTRACT", 1.0, mask)))
    ge = N.new("ShaderNodeNewGeometry"); dt = N.new("ShaderNodeVectorMath"); dt.operation = "DOT_PRODUCT"; dt.inputs[1].default_value = (-.92, .10, .38); L.new(ge.outputs["Normal"], dt.inputs[0])
    face = ramp_(dt.outputs["Value"], -.35, 1.0, .42, 1.25); mott = ramp_(big.outputs[0], .30, .72, .66, 1.22)
    body = math_("MULTIPLY", math_("MULTIPLY", face, mott), level)
    glow = math_("ADD", math_("MULTIPLY", mask, math_("ADD", body, math_("MULTIPLY", front, 2.6))), math_("MULTIPLY", crack, 2.2))
    lp = N.new("ShaderNodeLightPath"); L.new(math_("MULTIPLY", glow, math_("MULTIPLY_ADD", lp.outputs["Is Diffuse Ray"], spill, 1.0)), p.inputs["Emission Strength"])
    mc = N.new("ShaderNodeMixRGB"); L.new(math_("MAXIMUM", front, math_("MULTIPLY", crack, .6)), mc.inputs[0]); mc.inputs[1].default_value = (*hot, 1); mc.inputs[2].default_value = (1, .40, .075, 1); L.new(mc.outputs[0], p.inputs["Emission Color"])
    return m

dark_hero = material("dark_hero", (.030,.030,.034), .16, coat=1) if STYLE == "C" else material("dark_hero", (.050,.017,.016), .13, coat=1) if MIX else hero
dark_pip = material("dark_pip", (.72,.66,.60) if MIX else (.42,.38,.35), .4) if STYLE == "C" or MIX else pip

def add(mesh, loc=(0,0,0), rz=0.0, scale=1.0, ry=0.0):
    o = bpy.data.objects.new(mesh.name, mesh); o.location = loc; o.rotation_euler = (0, ry, rz); o.scale = (scale,)*3 if not isinstance(scale, tuple) else scale
    col.objects.link(o); return o

def slab(name, x0, x1, y0, y1, z0, z1, mat):
    b = geo.Builder(); b.box((x0+x1)/2, (y0+y1)/2, z0, x1-x0, y1-y0, z1-z0, 0); return add(b.mesh(name, [mat]))

# ---------- zemin, nehir ----------
QUAY = -84.0
FAR = 5200 if STYLE != "B" else 760; BACK = 2600 if STYLE != "B" else 330; LEFT = -900 if STYLE != "B" else -210
slab("ground", LEFT, FAR, -60, BACK, -3, 0, ground)
slab("quay", LEFT, FAR, QUAY, -60, -3, .18, pave); slab("plaza", LEFT, FAR, -44, 44, -.5, .14, pave)
slab("quay_lip", LEFT, FAR, QUAY-.5, QUAY+.7, -3, 1.05, trim)
slab("water", LEFT, FAR, QUAY-(1500 if STYLE != "B" else 120), QUAY, -3.2, -2.2, water)
line = material("line", (.75,.72,.64) if STYLE != "C" else (.05,.05,.05), .7)
b = geo.Builder()
for x in range(-300, 720, 9): b.box(x, -52, 0, 4, .22, .03, 0)
add(b.mesh("lines", [line]))

if MIX:
    beacon = material("beacon", (1,.05,.03), emit=(1,.035,.02), strength=22)
    for m_, lo, hi in ((pave, .05, .50), (ground, .07, .60)):   # ıslak zemin
        N, L = m_.node_tree.nodes, m_.node_tree.links; p = next(n for n in N if n.type == "BSDF_PRINCIPLED"); ge = N.new("ShaderNodeNewGeometry"); nz = N.new("ShaderNodeTexNoise"); mr = N.new("ShaderNodeMapRange")
        nz.inputs["Scale"].default_value = .085; nz.inputs["Detail"].default_value = 7; L.new(ge.outputs["Position"], nz.inputs["Vector"]); mr.inputs["From Min"].default_value = .42; mr.inputs["From Max"].default_value = .62
        mr.inputs["To Min"].default_value = lo; mr.inputs["To Max"].default_value = hi; L.new(nz.outputs[0], mr.inputs["Value"]); L.new(mr.outputs[0], p.inputs["Roughness"])
# ---------- domino zinciri ----------
ang = chain.angles(FIRST_N, LAST_N, FALLING, FALL_ANGLE)
for n in range(FIRST_N, LAST_N+1) if not FILM else ():
    lit_now = n <= FALLING
    me = geo.domino(f"domino{n}", chain.height(n), n % 6+1, (n*5+2) % 6+1, hero if lit_now else dark_hero, pip if lit_now else dark_pip, .022 if STYLE == "B" else .011)
    add(me, (chain.front_x(n, REF), 0, .14), ry=ang[n])
    if MIX and lit_now:
        h_, cz = chain.height(n), .62*chain.height(n)
        if n > FIRST_N:                                # bir önceki taşın ön üst kenarının bu taştaki yeri
            hp, ap = chain.height(n-1), ang[n-1]; dx = chain.front_x(n-1, REF)+hp*math.sin(ap)-chain.front_x(n, REF); cz = dx*math.sin(ang[n])+hp*math.cos(ap)*math.cos(ang[n])
        c_ = (-chain.THICK*h_, 0, cz); reach = REACH if n == FALLING else 9
        me.materials[0] = burning(f"fire{n}", h_, c_, reach, (.050,.017,.016), (1,.10,.012), 1.05, 3.0); me.materials[1] = burning(f"firepip{n}", h_, c_, reach, (.72,.66,.60), (1,.60,.33), 2.3, 2.0)
    if MIX and n > FALLING:                            # dev taşların tepesinde uçak uyarı ışıkları
        h_ = chain.height(n); r_ = .55+h_*.0035; b = geo.Builder()
        for yy in (-.235, .235): b.box(-chain.THICK*h_*.5, yy*h_, h_, r_*2, r_*2, r_*2, 0)
        add(b.mesh("beacon", [beacon]), (chain.front_x(n, REF), 0, .14))

# ---------- şehir ----------
def corridor(x): return max(20, .25*(x+15)/1.41+(15 if x < 420 else 30))
kinds = ["flat", "old", "strip", "office"]; variants = []
prob = {"A": .045, "B": .04, "C": .06}[STYLE]
if MIX: prob = .20
for i in range(20):
    k = kinds[i % 4]; fl = [6, 7, 10, 14, 8, 5, 13, 19, 11, 8, 16, 26, 9, 6, 12, 22, 7, 9, 15, 30][i]
    w, d = rng.uniform(20, 30), rng.uniform(18, 26)
    variants.append((geo.building(f"b{i}", [walls[(i*3+i//4) % 5], trim, glass, lit, roof], w, d, fl, k, i, prob), w, d, fl))
if MIX:
    for i, (r, fl) in enumerate(((13, 25), (15, 29), (12, 21))): variants.append((geo.round_tower(f"r{i}", [walls[4], trim, glass, lit, roof], r, fl, 50+i, prob*1.3), r*2+2, r*2+2, fl))
n_b = 0; xmax = 2600 if STYLE != "B" else 740; ymax = 1500 if STYLE != "B" else 310
x = -260.0 if STYLE != "B" else -190
while x < xmax:
    y = corridor(x+15)+rng.uniform(0, 4); depth = 0
    while y < ymax:
        near = [v for v in variants if v[3] <= 11] if depth == 0 else variants
        me, w, d, fl = rng.choice(near)
        if depth > 2 and fl < 12 and rng.random() < .5: me, w, d, fl = rng.choice(variants[7::4]+variants[10::4]+(variants[20:]*3))
        if y+d < ymax: add(me, (x+w/2, y+d/2, 0), rz=rng.choice((0, math.pi)), scale=(1, 1, rng.uniform(.88, 1.15))); n_b += 1
        y += d+(1.5 if depth % 2 == 0 else 13); depth += 1
    x += 31 if int(x/31) % 4 else 46

# ---------- ağaç, araba, insan, tekne ----------
trees = [geo.tree(f"t{i}", trunk, leaf[i % 2], i, foam=STYLE == "B") for i in range(5)]
for x in range(-250, 720, 11):
    for y in (-66.5, 47 if x < 90 else None):
        if y and rng.random() < .86 and not (x > 330 and x < 420): add(rng.choice(trees), (x+rng.uniform(-1.5, 1.5), y, .1), rz=rng.uniform(0, 6), scale=rng.uniform(.8, 1.25))
for _ in range(420 if STYLE != "B" else 200):
    x = rng.uniform(-200, 1500 if STYLE != "B" else 700); y = corridor(x)+rng.uniform(28, 500); add(rng.choice(trees), (x, min(y, ymax), 0), rz=rng.uniform(0, 6), scale=rng.uniform(.8, 1.3))
paints = [(.55,.55,.56), (.03,.03,.035), (.62,.60,.55), (.05,.10,.20), (.22,.24,.25), (.60,.48,.16)]
if STYLE == "C": paints = [(.02,.02,.024)]
cg = material("cglass", (.01,.012,.015), .05); lamp = material("lamp", (1,1,1), .3, emit=(1,.85,.6), strength=9); tail = material("tail", (.5,.01,.01), .3, emit=(1,.03,.01), strength=5 if STYLE != "C" else 2)
cars = [geo.car(f"c{i}", material(f"paint{i}", c, .28, coat=.8), cg, lamp, tail) for i, c in enumerate(paints)]
for lane, rz in ((-55.5, 0), (-48.5, math.pi)):
    x = -220.0
    while x < 300: x += rng.uniform(6.5, 21); add(rng.choice(cars), (x, lane, 0), rz=rz)
if STYLE != "C": tones = [((.45,.28,.19), (.60,.58,.52), (.04,.05,.09)), ((.50,.33,.24), (.08,.18,.28), (.10,.09,.08)), ((.24,.14,.09), (.62,.42,.10), (.05,.05,.06)), ((.52,.36,.27), (.16,.24,.18), (.20,.16,.12))]
else: tones = [((.03,.03,.03),)*3]
people = [geo.person(f"p{i}", *[material(f"p{i}{k}", c, .8) for k, c in enumerate(t)], i) for i, t in enumerate(tones)]
for _ in range(190):
    x = rng.uniform(55, 330); y = rng.uniform(-81, -58); add(rng.choice(people), (x, y, .18), rz=rng.gauss(-.35, .5) if x > 100 else rng.uniform(0, 6))
for _ in range(60):
    x = rng.uniform(105, 175); add(rng.choice(people), (x, rng.uniform(-44, -34), .14), rz=rng.gauss(-1.2, .4))
hull = material("hull", (.82,.80,.75) if STYLE != "C" else (.02,.02,.024), .3, coat=.6); deck = material("deck", (.34,.19,.09) if STYLE != "C" else (.02,.02,.02), .5)
bt = geo.boat("boat", hull, deck, cg) if not MIX else geo.yacht("yacht", hull, deck, material("cabin", (1,.8,.5), .3, emit=(1,.56,.24), strength=1.7), material("rail", (.10,.11,.13), .3, metal=.6))
for x, y, r in ((62, -108, .1), (128, -104, .25), (205, -118, 3.0), (92, -138, 2.9), (150, -160, .4), (30, -125, -.2)): add(bt, (x, y, -2.1), rz=r, scale=1.05 if not MIX else .82)

# ---------- ışık ve gökyüzü ----------
world = bpy.data.worlds.new("w"); sc.world = world; world.use_nodes = True; wn, wl = world.node_tree.nodes, world.node_tree.links
bg = next(n for n in wn if n.type == "BACKGROUND")
def lamp_(kind, energy, color, direction=None, loc=(0,0,0), size=1.0):
    l = bpy.data.lights.new("l", kind); l.energy = energy; l.color = color; o = bpy.data.objects.new("l", l); col.objects.link(o); o.location = loc
    if kind == "SUN": l.angle = size
    if kind == "AREA": l.size = size
    if kind == "SPOT": l.spot_size = size; l.spot_blend = .5; l.shadow_soft_size = 14
    if direction: o.rotation_euler = Vector(direction).to_track_quat("-Z", "Y").to_euler()
    return o
if STYLE == "A":
    tc, sep, ramp = wn.new("ShaderNodeTexCoord"), wn.new("ShaderNodeSeparateXYZ"), wn.new("ShaderNodeValToRGB")
    wl.new(tc.outputs["Generated"], sep.inputs[0]); wl.new(sep.outputs["Z"], ramp.inputs[0])
    stops = [(0, (.62,.372,.223)), (.10, (.66,.42,.28)), (.26, (.47,.40,.39)), (.55, (.20,.27,.38)), (1, (.08,.14,.27))]
    e = ramp.color_ramp.elements; e[0].position, e[1].position = stops[0][0], stops[-1][0]; e[0].color, e[1].color = (*stops[0][1], 1), (*stops[-1][1], 1)
    for p_, c_ in stops[1:-1]: e.new(p_).color = (*c_, 1)
    # ince bulutlar
    mp, nz, cr, mix = wn.new("ShaderNodeMapping"), wn.new("ShaderNodeTexNoise"), wn.new("ShaderNodeValToRGB"), wn.new("ShaderNodeMixRGB")
    mp.inputs["Scale"].default_value = (1.6, 1.6, 7); wl.new(tc.outputs["Generated"], mp.inputs[0]); wl.new(mp.outputs[0], nz.inputs["Vector"]); nz.inputs["Scale"].default_value = 1.7; nz.inputs["Detail"].default_value = 10; nz.inputs["Roughness"].default_value = .58
    cr.color_ramp.elements[0].position = .47; cr.color_ramp.elements[1].position = .78; cr.color_ramp.elements[1].color = (.75,.75,.75,1); wl.new(nz.outputs[0], cr.inputs[0])
    wl.new(cr.outputs[0], mix.inputs[0]); wl.new(ramp.outputs[0], mix.inputs[1]); mix.inputs[2].default_value = (1.05,.62,.42,1); wl.new(mix.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 1.0
    if MIX:
        for el, c_ in zip(sorted(ramp.color_ramp.elements, key=lambda q: q.position), ((.70,.285,.125), (.47,.190,.135), (.150,.105,.165), (.038,.058,.135), (.010,.021,.062))): el.color = (*c_, 1)
        mix.inputs[2].default_value = (.36,.15,.145,1); cr.color_ramp.elements[1].color = (.6,.6,.6,1)
        lamp_("SUN", 2.6, (1, .44, .26), (-.80, -.16, -.15), size=.35); lamp_("SUN", .22, (.50, .62, 1), (.55, .75, -.55), size=1.2)
        bulb = material("bulb", (1,1,1), emit=(1,.66,.34), strength=60); pole = material("pole", (.03,.03,.03), .5); b = geo.Builder(); b.box(0, 0, 0, .16, .16, 7.6, 0); b.box(0, .7, 7.5, .14, 1.6, .12, 0); b.box(0, 1.3, 7.3, .7, .7, .22, 1); sl = b.mesh("street", [pole, bulb])
        for x in range(-230, 330, 19): add(sl, (x, -62.5, .1)); add(sl, (x+9, -43, .1), rz=math.pi) if x < 300 else None
        hx = Vector([float(q) for q in os.environ.get("HELI", "148,-14,171").split(",")]); target = Vector((chain.front_x(27, REF)-chain.THICK*chain.height(27), 12, 138))
        add(geo.helicopter("heli", material("helib", (.03,.035,.045), .3, coat=1), cg, beacon), hx, rz=.35, ry=.10, scale=1.25)
        beam = bpy.data.materials.new("beam"); beam.use_nodes = True; N, L = beam.node_tree.nodes, beam.node_tree.links; N.clear()
        o_, a_, t_, e_, tc_, sp_, mr_ = [N.new(k) for k in ("ShaderNodeOutputMaterial", "ShaderNodeAddShader", "ShaderNodeBsdfTransparent", "ShaderNodeEmission", "ShaderNodeTexCoord", "ShaderNodeSeparateXYZ", "ShaderNodeMapRange")]
        L.new(tc_.outputs["Object"], sp_.inputs[0]); L.new(sp_.outputs["Z"], mr_.inputs["Value"]); mr_.inputs["To Min"].default_value = .10; mr_.inputs["To Max"].default_value = .012; e_.inputs[0].default_value = (.75,.85,1,1); lw = N.new("ShaderNodeLayerWeight"); iv = N.new("ShaderNodeMath"); iv.operation = "SUBTRACT"; iv.inputs[0].default_value = 1; L.new(lw.outputs["Facing"], iv.inputs[1]); pw = N.new("ShaderNodeMath"); pw.operation = "POWER"; pw.inputs[1].default_value = 1.6; L.new(iv.outputs[0], pw.inputs[0]); ml = N.new("ShaderNodeMath"); ml.operation = "MULTIPLY"; L.new(pw.outputs[0], ml.inputs[0]); L.new(mr_.outputs[0], ml.inputs[1]); L.new(ml.outputs[0], e_.inputs[1]); L.new(t_.outputs[0], a_.inputs[0]); L.new(e_.outputs[0], a_.inputs[1]); L.new(a_.outputs[0], o_.inputs["Surface"])
        dv = target-hx; b = geo.Builder(); n_ = 48
        for k in range(n_):
            a0, a1 = 2*math.pi*k/n_, 2*math.pi*(k+1)/n_; b.quad((.006*math.cos(a0), .006*math.sin(a0), 0), (.006*math.cos(a1), .006*math.sin(a1), 0), (.12*math.cos(a1), .12*math.sin(a1), 1), (.12*math.cos(a0), .12*math.sin(a0), 1), 0)
        o = add(b.mesh("beam", [beam]), hx+Vector((0, 0, -1.8)), scale=dv.length); o.rotation_euler = dv.to_track_quat("Z", "Y").to_euler(); o.visible_shadow = False; o.visible_glossy = False
        sl_ = lamp_("SPOT", 2.6e6, (.80,.88,1), dv, hx+dv.normalized()*3, math.radians(14)); sl_.data.shadow_soft_size = .3; sl_.data.spot_blend = .25
        ember = material("ember", (1,.3,.05), emit=(1,.24,.035), strength=6)
        for i in range(330 if not FILM else 0):
            t_ = rng.random(); h_ = rng.uniform(1, 82)*t_**.6; b = geo.Builder(); q = rng.uniform(.12, .42); b.box(0, 0, 0, q, q, q*rng.uniform(1, 3.2), 0)
            o = add(b.mesh("e", [ember]), (58+h_*.42+rng.gauss(0, 17), rng.uniform(-46, 24), h_+rng.uniform(0, 24)), rz=rng.uniform(0, 3), ry=rng.gauss(.5, .5)); o.visible_diffuse = False; o.visible_shadow = False
    else: lamp_("SUN", 6.2, (1, .66, .38), (.90, .27, -.30), size=.012)
elif STYLE == "B":
    bg.inputs[0].default_value = (.60,.62,.66,1); bg.inputs[1].default_value = .30
    lamp_("SUN", 2.3, (1, .88, .72), (.80, .36, -.62), size=.10); lamp_("AREA", 1.1e6, (1,.93,.84), (.1,.2,-1), (60, -260, 620), 420)
    wood = material("wood", (.36,.20,.10), .45, coat=.3, bump=.5, bscale=.05); slab("table", -3000, 3000, -3000, 3000, -34, -30, wood)
    edge = material("edge", (.60,.42,.25), .5, bump=.1, bscale=.2)
    slab("base", LEFT-6, FAR+6, QUAY-126, BACK+6, -29, -3.3, edge)
    wallm = material("wallm", (.20,.17,.15), .9); slab("wall", 1900, 1910, -3000, 3000, -30, 2600, wallm); slab("wall2", -3000, 1900, 1500, 1510, -30, 2600, wallm)
    for i in range(16):
        g = material(f"bok{i}", (1,.7,.4), emit=(1, rng.uniform(.50,.75), rng.uniform(.22,.45)), strength=rng.uniform(5, 14)); r = rng.uniform(9, 20); q = rng.uniform(150, 1000); slab(f"bk{i}", 1880, 1884, rng.uniform(300, 1400), 0, 0, 0, g).location = (0, 0, 0)
        o = col.objects[-1]; bpy.data.objects.remove(o); bm = geo.Builder(); bm.box(0, 0, 0, r, r, r, 0); add(bm.mesh(f"bk{i}", [g]), (rng.uniform(150, 1700), 1440, q)); col.objects[-1].visible_shadow = False; col.objects[-1].visible_diffuse = False
else:
    bg.inputs[0].default_value = (.10,.14,.24,1); bg.inputs[1].default_value = .012
    lamp_("SPOT", 3.4e7, (.86,.92,1), (.10, .28, -1), (165, -130, 640), math.radians(50)); lamp_("AREA", 1.7e6, (.45,.60,1), (-.75, -.45, -.3), (900, 420, 420), 260)

if STYLE == "A" and not FILM:                          # devrilen taşın dibinde toz, havada kaçan kuşlar
    dust = bpy.data.materials.new("dust"); dust.use_nodes = True; N, L = dust.node_tree.nodes, dust.node_tree.links; N.clear()
    o_, v_, tc_, ln, nz_, mr_, mu_ = [N.new(k) for k in ("ShaderNodeOutputMaterial", "ShaderNodeVolumePrincipled", "ShaderNodeTexCoord", "ShaderNodeVectorMath", "ShaderNodeTexNoise", "ShaderNodeMapRange", "ShaderNodeMath")]
    ln.operation = "LENGTH"; L.new(tc_.outputs["Object"], ln.inputs[0]); L.new(tc_.outputs["Object"], nz_.inputs["Vector"]); nz_.inputs["Scale"].default_value = 3.2; nz_.inputs["Detail"].default_value = 7
    mr_.inputs["From Min"].default_value = 1; mr_.inputs["From Max"].default_value = .25; mr_.inputs["To Max"].default_value = 1; L.new(ln.outputs["Value"], mr_.inputs["Value"])
    s_ = N.new("ShaderNodeMapRange"); s_.inputs["From Min"].default_value = .44; s_.inputs["From Max"].default_value = .68; s_.inputs["To Max"].default_value = .42; L.new(nz_.outputs[0], s_.inputs["Value"])
    mu_.operation = "MULTIPLY"; L.new(mr_.outputs[0], mu_.inputs[0]); L.new(s_.outputs[0], mu_.inputs[1]); L.new(mu_.outputs[0], v_.inputs["Density"]); v_.inputs["Color"].default_value = (.80,.66,.52,1); L.new(v_.outputs[0], o_.inputs["Volume"])
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1); puff = bpy.data.meshes.new("puff"); bm.to_mesh(puff); bm.free(); puff.materials.append(dust)
    for x, y, sx, sy, sz in ((66, -2, 48, 42, 17), (100, -8, 30, 36, 10), (22, -3, 34, 28, 11), *([(50, 40, 62, 26, 46)] if MIX else [])): add(puff, (x, y, 1), rz=x, scale=(sx, sy, sz))
if STYLE == "A":
    ink = material("ink", (.05,.045,.045), .8)
    for i in range(46):
        a_ = rng.uniform(.25, 1); b = geo.Builder(); f_ = rng.uniform(-.5, .7)
        for s_ in (-1, 1): b.quad((.25,0,0), (-.25,0,0), (-.35,s_*1.0,f_), (.05,s_*1.1,f_), 0)
        b.quad((.7,0,0), (0,.14,0), (-.8,0,0), (0,-.14,0), 0)
        add(b.mesh("bird", [ink]), (rng.gauss(84, 24), rng.uniform(-80, -20), min(rng.gauss(92, 11), 108)) if not MIX else (rng.gauss(16, 17), rng.uniform(10, 70), rng.gauss(121, 8)), rz=rng.gauss(2.2, .5), scale=1.7*a_+.8)

# ---------- kamera ----------
cam = bpy.data.cameras.new("cam"); co = bpy.data.objects.new("cam", cam); col.objects.link(co); sc.camera = co
E = lambda k, d: [float(s) for s in os.environ.get(k, d).split(",")]
co.location = E("CAM", "26,-268,70" if STYLE != "B" else "14,-330,118"); aim = Vector(E("AIM", "172,0,72" if STYLE != "B" else "168,0,52")); co.rotation_euler = (aim-co.location).to_track_quat("-Z", "Y").to_euler()
cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36; cam.angle_y = math.radians(E("FOV", ("74" if MIX else "72") if STYLE != "B" else "66")[0]); cam.clip_end = 20000
if STYLE == "B": cam.dof.use_dof = True; cam.dof.focus_distance = (Vector((105, -20, 45))-co.location).length; cam.dof.aperture_fstop = cam.lens/1000/7.0; cam.dof.aperture_blades = 7

# ---------- render ----------
if not FILM:
    sc.render.engine = "CYCLES"; cy = sc.cycles; cy.device = "CPU"; cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .02
    cy.use_denoising = True; cy.denoiser = "OPENIMAGEDENOISE"; cy.max_bounces = 6; cy.diffuse_bounces = 3; cy.glossy_bounces = 4; cy.sample_clamp_indirect = 6
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = W, H, 100
    sc.view_settings.view_transform = "Standard"; sc.render.image_settings.file_format = "OPEN_EXR"; sc.render.image_settings.color_depth = "16"
    if os.environ.get("THREADS"): sc.render.threads_mode = "FIXED"; sc.render.threads = int(os.environ["THREADS"])
    sc.render.filepath = os.path.abspath(OUT); print("bina", n_b, "nesne", len(col.objects)); bpy.ops.render.render(write_still=True)

