"""Kendi modellediğimiz karşılaştırma nesneleri: piramit, Eyfel, Burç Halife, Everest, galaksi dokusu, evren küresi. Yükseklikleri 1'e ölçeklenir."""
import math, random, numpy as np
import bpy
from mathutils import Vector, noise
from geo import Builder
def lin(x): return tuple((c/12.92 if c <= .04045 else ((c+.055)/1.055)**2.4) for c in (int(x[i:i+2], 16)/255 for i in (0, 2, 4)))
def mat(name, hexa, rough=.6, metal=0, emit=0, noise_=0, scale=8, bump=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; p = next(n for n in N if n.type == "BSDF_PRINCIPLED")
    for k, v in (("Base Color", (*lin(hexa), 1)), ("Roughness", rough), ("Metallic", metal), ("Emission Color", (*lin(hexa), 1)), ("Emission Strength", emit)): p.inputs[k].default_value = v
    if noise_ or bump:
        tc, nz = N.new("ShaderNodeTexCoord"), N.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = scale; nz.inputs["Detail"].default_value = 8; L.new(tc.outputs["Object"], nz.inputs["Vector"])
        if noise_:
            r = N.new("ShaderNodeValToRGB"); c = lin(hexa); r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = .3, .7; r.color_ramp.elements[0].color = (*[q*(1-noise_) for q in c], 1); r.color_ramp.elements[1].color = (*[min(1, q*(1+noise_)) for q in c], 1); L.new(nz.outputs[0], r.inputs[0]); L.new(r.outputs[0], p.inputs["Base Color"])
        if bump: b = N.new("ShaderNodeBump"); b.inputs["Distance"].default_value = bump; L.new(nz.outputs[0], b.inputs["Height"]); L.new(b.outputs[0], p.inputs["Normal"])
    return m
def strut(b, p, q, r, m=0):
    p, q = Vector(p), Vector(q); d = (q-p).normalized(); u = d.cross(Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((1, 0, 0))).normalized()*r; v = d.cross(u).normalized()*r
    A, B = [p+u+v, p-u+v, p-u-v, p+u-v], [q+u+v, q-u+v, q-u-v, q+u-v]
    for k in range(4): b.quad(tuple(A[k]), tuple(A[(k+1) % 4]), tuple(B[(k+1) % 4]), tuple(B[k]), m)

def pyramid():
    b = Builder(); rng = random.Random(3); n, W = 74, 230.3/138.5
    for i in range(n): w = W*(1-i/n); j = rng.uniform(-.003, .003); b.box(j, -j, i/n, w, w, 1/n*.995, 0)
    m = mat("stone", "D3AC74", .95, noise_=.22, scale=26, bump=.004); return b.mesh("pyramid", [m])

def eiffel():
    H = 330; b = Builder(); prof = [(0, 62.5, 13), (30, 47, 11.5), (57, 35.5, 9.5), (85, 26, 7.6), (115, 19, 6), (150, 13.2, 13.2), (190, 9.2, 9.2), (235, 6.4, 6.4), (276, 4.8, 4.8)]
    def at(z):
        for (z0, a0, w0), (z1, a1, w1) in zip(prof, prof[1:]):
            if z <= z1: u = (z-z0)/(z1-z0); return a0+(a1-a0)*u, w0+(w1-w0)*u
        return prof[-1][1:]
    lv = [i*115/14 for i in range(15)]; up = [115+i*161/26 for i in range(27)]
    for sx in (-1, 1):
        for sy in (-1, 1):
            C = lambda z: [(sx*(at(z)[0]-dx*2*at(z)[1]*.95), sy*(at(z)[0]-dy*2*at(z)[1]*.95), z) for dx, dy in ((0, 0), (1, 0), (1, 1), (0, 1))]
            for z0, z1 in zip(lv, lv[1:]):
                P, Q = C(z0), C(z1)
                for k in range(4): strut(b, P[k], Q[k], 1.25); strut(b, P[k], Q[(k+1) % 4], .55); strut(b, P[(k+1) % 4], Q[k], .55); strut(b, Q[k], Q[(k+1) % 4], .6)
    S = lambda z: [(sx*at(z)[0], sy*at(z)[0], z) for sx, sy in ((1, 1), (-1, 1), (-1, -1), (1, -1))]
    for z0, z1 in zip(up, up[1:]):
        P, Q = S(z0), S(z1)
        for k in range(4): strut(b, P[k], Q[k], 1.15); strut(b, P[k], Q[(k+1) % 4], .5); strut(b, P[(k+1) % 4], Q[k], .5); strut(b, Q[k], Q[(k+1) % 4], .5)
    for z, w, h in ((55, 78, 5), (60, 72, 3), (113, 44, 4.5), (118, 40, 3), (274, 14, 4), (279, 11, 6), (285, 7, 8)): b.box(0, 0, z, w, w, h, 0)
    for k in range(4):
        for i in range(16):                             # ayaklar arasındaki kemer
            a0, a1 = math.pi*i/16, math.pi*(i+1)/16; f = lambda a, r: (r*math.cos(a), -50.0, 12+r*.95*math.sin(a)); R = lambda p: (p[0]*math.cos(k*math.pi/2)-p[1]*math.sin(k*math.pi/2), p[0]*math.sin(k*math.pi/2)+p[1]*math.cos(k*math.pi/2), p[2])
            strut(b, R(f(a0, 37)), R(f(a1, 37)), .9); strut(b, R(f(a0, 41)), R(f(a1, 41)), .9); strut(b, R(f(a0, 37)), R(f(a1, 41)), .4)
    b.box(0, 0, 293, 1.6, 1.6, H-293, 0); b.v = [(x/H, y/H, z/H) for x, y, z in b.v]; return b.mesh("eiffel", [mat("iron", "8A6242", .5, metal=.35)])

def burj():
    H = 828; b = Builder(); steps = []
    def tube(cx, cy, r, z1, seg=18, z0=0.0):
        fl = max(1, int((z1-z0)/11))
        for i in range(fl):
            za, zb = z0+(z1-z0)*i/fl, z0+(z1-z0)*(i+1)/fl; zm = za+(zb-za)*.80
            for k in range(seg):
                a, c = 2*math.pi*k/seg, 2*math.pi*(k+1)/seg; p, q = (cx+r*math.cos(a), cy+r*math.sin(a)), (cx+r*math.cos(c), cy+r*math.sin(c)); b.quad((*p, za), (*q, za), (*q, zm), (*p, zm), 0); b.quad((*p, zm), (*q, zm), (*q, zb), (*p, zb), 1)
        for k in range(seg): a, c = 2*math.pi*k/seg, 2*math.pi*(k+1)/seg; b.quad((cx, cy, z1), (cx+r*math.cos(a), cy+r*math.sin(a), z1), (cx+r*math.cos(c), cy+r*math.sin(c), z1), (cx, cy, z1), 1)
    order = [(w, d) for d in (4, 3, 2, 1) for w in range(3)]; z = 95
    for w, d in order: a = math.radians(90+120*w+30); tube(d*13.5*math.cos(a), d*13.5*math.sin(a), 11.5-d*.6, z); z += 41
    tube(0, 0, 12.5, 600); tube(0, 0, 8.5, 660, z0=600); tube(0, 0, 5.2, 720, z0=660); tube(0, 0, 2.7, 775, z0=720); tube(0, 0, 1.2, H, z0=775)
    b.v = [(x/H, y/H, q/H) for x, y, q in b.v]; return b.mesh("burj", [mat("bglass", "6F9DBB", .2, metal=.75), mat("bsteel", "D9DEE2", .3, metal=.6)])

def everest(n=260):
    """Yüksekliği 1 olan karlı dağ; taban ayak izi yaklaşık 2.3."""
    R = 1.15; X = np.linspace(-R, R, n); V = []; Z = np.zeros((n, n))
    for i, x in enumerate(X):
        for j, y in enumerate(X):
            r = math.hypot(x, y); a = math.atan2(y, x); rid = .5+.5*math.cos(3*a+.7); p = Vector((x*1.5+3, y*1.5+1, 0)); f = 0; amp, fr = 1, 1.6
            for _ in range(7): q = 1-abs(noise.noise(p*fr)*1.6); f += amp*q*q; amp *= .5; fr *= 2.07
            base = max(0, 1-(r/(R*(.72+.26*rid)))); Z[i, j] = base**1.25*(.62+.24*f)
    Z /= Z.max()
    for i in range(n):
        for j in range(n): V.append((X[i], X[j], float(Z[i, j])))
    F = [(i*n+j, (i+1)*n+j, (i+1)*n+j+1, i*n+j+1) for i in range(n-1) for j in range(n-1) if max(Z[i, j], Z[i+1, j], Z[i, j+1], Z[i+1, j+1]) > .004]
    me = bpy.data.meshes.new("everest"); me.from_pydata(V, [], F); m = mat("rocksnow", "5E5A5C", .85, bump=.01, scale=30); N, L = m.node_tree.nodes, m.node_tree.links; p = next(q for q in N if q.type == "BSDF_PRINCIPLED")
    g, s, tc, nz = [N.new(k) for k in ("ShaderNodeNewGeometry", "ShaderNodeSeparateXYZ", "ShaderNodeTexCoord", "ShaderNodeTexNoise")]; L.new(g.outputs["True Normal"], s.inputs[0]); L.new(tc.outputs["Object"], nz.inputs["Vector"]); nz.inputs["Scale"].default_value = 9; nz.inputs["Detail"].default_value = 8
    s2 = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Object"], s2.inputs[0])
    def M(op, a, b_, c=None):
        q = N.new("ShaderNodeMath"); q.operation = op
        for k, v in enumerate((a, b_, c)):
            if v is None: continue
            if isinstance(v, (int, float)): q.inputs[k].default_value = v
            else: L.new(v, q.inputs[k])
        return q.outputs[0]
    t = M("ADD", M("ADD", M("MULTIPLY", s.outputs["Z"], 1.1), M("MULTIPLY", s2.outputs["Z"], .75)), M("MULTIPLY", nz.outputs[0], .7)); r = N.new("ShaderNodeValToRGB"); e = r.color_ramp.elements; r.color_ramp.interpolation = "EASE"; e[0].position, e[1].position = .555, .63
    sc_ = M("MULTIPLY", t, .5); e[0].color, e[1].color = (*lin("474B55"), 1), (*lin("F7FAFF"), 1); L.new(sc_, r.inputs[0]); L.new(r.outputs[0], p.inputs["Base Color"]); me.materials.append(m); me.update(); return me

def galaxy_image(path, n=1400):
    """Çubuklu sarmal galaksi (RGBA, saydam zemin)."""
    from PIL import Image
    rng = np.random.default_rng(4); y, x = np.mgrid[-1:1:n*1j, -1:1:n*1j]; r = np.hypot(x, y)+1e-6; a = np.arctan2(y, x)
    def fbm(seed, o=6):
        g = np.random.default_rng(seed); s = np.zeros((n, n))
        import cv2
        for k in range(o): m = 6*2**k; s += cv2.resize(g.random((m, m)).astype(np.float32), (n, n), interpolation=cv2.INTER_CUBIC)*.55**k
        return (s-s.min())/(s.max()-s.min())
    f, f2 = fbm(1), fbm(2); ph = a-3.6*np.log(r+.06)+f*1.6; arm = (.5+.5*np.cos(2*ph))**3+.45*(.5+.5*np.cos(4*ph+1))**4; disk = np.exp(-r/.34)*(r < 1)*np.clip((1-r)/.25, 0, 1)
    bar = np.exp(-((x*np.cos(.5)+y*np.sin(.5))/.16)**2-((-x*np.sin(.5)+y*np.cos(.5))/.055)**2); core = np.exp(-(r/.085)**1.3)*1.6+bar*1.1; dust = np.clip(1-1.1*(.5+.5*np.cos(2*ph+.9))**6*f2, .15, 1)
    L = (disk*(.22+1.9*arm*(.4+f2))*dust); st = (rng.random((n, n)) > .9965)*rng.random((n, n))*disk*3.2; hii = np.clip((fbm(5, 7)-.60)/.22, 0, 1)**1.5*arm*disk*1.5
    c = np.stack([L*.72+core*1.0+st+hii*.95, L*.80+core*.80+st+hii*.30, L*1.18+core*.52+st*1.1+hii*.55], -1); al = np.clip(c.max(-1)*2.4, 0, 1); rgb = np.clip(1-np.exp(-1.9*c), 0, 1)
    Image.fromarray((np.dstack([rgb, al])*255).astype(np.uint8)).save(path)
