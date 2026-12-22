"""Prosedürel modeller: bina, taş, ağaç, araba, insan, tekne. Her fonksiyon Blender mesh'i döndürür."""
import bpy, bmesh, random
from math import cos, sin, pi
from chain import THICK, WIDTH

class Builder:
    def __init__(self): self.v, self.f, self.m = [], [], []
    def quad(self, a, b, c, d, mat):
        i = len(self.v); self.v += [a, b, c, d]; self.f.append((i, i+1, i+2, i+3)); self.m.append(mat)
    def box(self, cx, cy, z, sx, sy, sz, mat, top=None):
        x0, x1, y0, y1, z1 = cx-sx/2, cx+sx/2, cy-sy/2, cy+sy/2, z+sz
        p = lambda x, y, k: (x, y, k)
        self.quad(p(x0,y0,z), p(x1,y0,z), p(x1,y0,z1), p(x0,y0,z1), mat)
        self.quad(p(x1,y0,z), p(x1,y1,z), p(x1,y1,z1), p(x1,y0,z1), mat)
        self.quad(p(x1,y1,z), p(x0,y1,z), p(x0,y1,z1), p(x1,y1,z1), mat)
        self.quad(p(x0,y1,z), p(x0,y0,z), p(x0,y0,z1), p(x0,y1,z1), mat)
        self.quad(p(x0,y0,z1), p(x1,y0,z1), p(x1,y1,z1), p(x0,y1,z1), mat if top is None else top)
    def mesh(self, name, mats, smooth=False):
        me = bpy.data.meshes.new(name); me.from_pydata(self.v, [], self.f)
        for m in mats: me.materials.append(m)
        me.polygons.foreach_set("material_index", self.m)
        if smooth: me.polygons.foreach_set("use_smooth", [True]*len(self.f))
        me.update(); return me

WALL, TRIM, GLASS, LIT, ROOF = range(5)

def _facade(b, o, u, n, width, z0, floors, fh, bay, wf, hf, rec, lit, rng):
    cols = max(2, int(width/bay)); cw = width/cols
    pt = lambda s, z, d: (o[0]+u[0]*s+n[0]*d, o[1]+u[1]*s+n[1]*d, z)
    for j in range(floors):
        za, zb = z0+j*fh, z0+(j+1)*fh; wa = za+fh*(1-hf)*0.55; wb = wa+fh*hf
        for i in range(cols):
            a, e = i*cw, (i+1)*cw; s = a+cw*(1-wf)/2; t = s+cw*wf
            b.quad(pt(a,za,0), pt(e,za,0), pt(e,wa,0), pt(a,wa,0), WALL)
            b.quad(pt(a,wb,0), pt(e,wb,0), pt(e,zb,0), pt(a,zb,0), WALL)
            b.quad(pt(a,wa,0), pt(s,wa,0), pt(s,wb,0), pt(a,wb,0), WALL)
            b.quad(pt(t,wa,0), pt(e,wa,0), pt(e,wb,0), pt(t,wb,0), WALL)
            b.quad(pt(s,wa,0), pt(t,wa,0), pt(t,wa,-rec), pt(s,wa,-rec), TRIM)
            b.quad(pt(s,wb,-rec), pt(t,wb,-rec), pt(t,wb,0), pt(s,wb,0), TRIM)
            b.quad(pt(s,wa,0), pt(s,wa,-rec), pt(s,wb,-rec), pt(s,wb,0), TRIM)
            b.quad(pt(t,wa,-rec), pt(t,wa,0), pt(t,wb,0), pt(t,wb,-rec), TRIM)
            b.quad(pt(s,wa,-rec), pt(t,wa,-rec), pt(t,wb,-rec), pt(s,wb,-rec), LIT if rng.random() < lit else GLASS)

def building(name, mats, w, d, floors, kind, seed, lit):
    rng = random.Random(seed); b = Builder(); fh = 3.3 if kind != "office" else 3.9
    P = {"flat": (3.4, .46, .52, .3), "office": (2.6, .86, .80, .12), "old": (3.0, .40, .62, .4), "strip": (5.2, .94, .46, .25)}[kind]
    tiers = [(w, d, floors)]
    if floors > 16: k = int(floors*.62); tiers = [(w, d, k), (w*.76, d*.76, floors-k)]
    z = 0
    b.box(0, 0, 0, w*.985, d*.985, 4.6, GLASS if lit < .15 else LIT); b.box(0, 0, 4.2, w+.9, d+.9, .5, TRIM); z = 4.7
    for (tw, td, fl) in tiers:
        for o, u, n, L in (((-tw/2,-td/2),(1,0),(0,-1),tw), ((tw/2,-td/2),(0,1),(1,0),td), ((tw/2,td/2),(-1,0),(0,1),tw), ((-tw/2,td/2),(0,-1),(-1,0),td)):
            _facade(b, o, u, n, L, z, fl, fh, *P, lit, rng)
        if kind in ("flat", "old"):
            for j in range(0, fl, 1 if kind == "flat" else 4):       # kat silmesi / balkon
                if kind == "old": b.box(0, 0, z+j*fh-.15, tw+.5, td+.5, .3, TRIM)
                else:
                    for s in (-.28, .28):
                        b.box(tw*s, -td/2-.7, z+j*fh, tw*.2, 1.4, .18, TRIM); b.box(tw*s, -td/2-1.35, z+j*fh+.18, tw*.2, .08, .95, TRIM)
                        b.box(-tw/2-.7, td*s, z+j*fh, 1.4, td*.2, .18, TRIM); b.box(-tw/2-1.35, td*s, z+j*fh+.18, .08, td*.2, .95, TRIM)
        z += fl*fh
        b.box(0, 0, z, tw+.5, td+.5, .5, TRIM, ROOF)
        for s in (-1, 1):
            b.box(0, s*td/2, z+.5, tw+.5, .35, .9, TRIM); b.box(s*tw/2, 0, z+.5, .35, td+.5, .9, TRIM)
    tw, td, _ = tiers[-1]; z += .5
    b.box(tw*.12, td*.1, z, tw*.32, td*.3, 3.4, WALL, ROOF)
    for _ in range(7):
        s = rng.uniform(1.2, 2.8); b.box(rng.uniform(-.38,.38)*tw, rng.uniform(-.38,.38)*td, z, s, s*rng.uniform(.7,1.4), rng.uniform(.8,1.8), ROOF)
    if rng.random() < .5: b.box(tw*.12, td*.1, z+3.4, .22, .22, rng.uniform(6, 14), TRIM)
    return b.mesh(name, mats)

PIPS = {1: [(0,0)], 2: [(-1,-1),(1,1)], 3: [(-1,-1),(0,0),(1,1)], 4: [(-1,-1),(-1,1),(1,-1),(1,1)],
        5: [(-1,-1),(-1,1),(1,-1),(1,1),(0,0)], 6: [(-1,-1),(-1,0),(-1,1),(1,-1),(1,0),(1,1)]}

def domino(name, h, top, bottom, body, pip, bevel=.022):
    """Orijin ön alt kenarda; +x yönüne devrilir."""
    t, w = THICK*h, WIDTH*h; bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = ((v.co.x-.5)*t, v.co.y*w, (v.co.z+.5)*h)
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel*h, segments=5, profile=.5, affect="EDGES")
    for f in bm.faces: f.smooth = True; f.material_index = 0
    def disc(x, s, y, z, r):
        N, e = 40, .004*h; ring = lambda rr, d: [bm.verts.new((x+s*d, y+rr*cos(2*pi*k/N), z+rr*sin(2*pi*k/N))) for k in range(N)]
        a, b, c = ring(r, -e), ring(r, e*.6), ring(r*.93, e)
        for p, q in ((a, b), (b, c)):
            for k in range(N):
                f = bm.faces.new((p[k], p[(k+1)%N], q[(k+1)%N], q[k])); f.material_index = 1; f.smooth = True
        f = bm.faces.new(c); f.material_index = 1
    for x, s in ((-t, -1), (0, 1)):
        for val, zc in ((top, .73*h), (bottom, .27*h)):
            for py, pz in PIPS[val]: disc(x, s, py*.125*h, zc+pz*.125*h, .044*h)
        y0, y1, z0, z1, e = -.19*h, .19*h, .494*h, .506*h, .004*h
        vs = [bm.verts.new((x+s*e, y, z)) for y, z in ((y0,z0),(y1,z0),(y1,z1),(y0,z1))]
        f = bm.faces.new(vs); f.material_index = 1
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    me.materials.append(body); me.materials.append(pip); return me

def tree(name, trunk, leaf, seed, foam=False):
    rng = random.Random(seed); b = Builder(); H = rng.uniform(7, 10)
    b.box(0, 0, 0, .35, .35, H*.45, 0)
    blobs = [(rng.uniform(-1.3,1.3), rng.uniform(-1.3,1.3), H*rng.uniform(.48,.85), rng.uniform(1.3,2.2)) for _ in range(7)]
    for _ in range(2600 if not foam else 5200):
        x, y, z, r = rng.choice(blobs); th, c = rng.uniform(0, 2*pi), rng.uniform(-1, 1); q = r*(rng.uniform(.75, 1.05) if foam else rng.uniform(.5, 1.1)); s = (1-c*c)**.5
        p = (x+q*s*cos(th), y+q*s*sin(th), z+q*c*.85); L = rng.uniform(.14, .3)
        d = [tuple(p[k]+rng.uniform(-L, L) for k in range(3)) for _ in range(4)]; b.quad(*d, 1)
    return b.mesh(name, [trunk, leaf])

def car(name, paint, glass, lamp, tail):
    b = Builder(); b.box(0, 0, .32, 4.4, 1.8, .62, 0)
    i = len(b.v); z0, z1 = .94, 1.5
    b.v += [(-1.7,-.85,z0),(1.1,-.85,z0),(1.1,.85,z0),(-1.7,.85,z0),(-1.2,-.7,z1),(.45,-.7,z1),(.45,.7,z1),(-1.2,.7,z1)]
    for q, m in (((0,1,5,4),1),((1,2,6,5),1),((2,3,7,6),1),((3,0,4,7),1),((4,5,6,7),0)): b.f.append(tuple(i+k for k in q)); b.m.append(m)
    for s in (-.6, .6):
        b.box(2.2, s, .6, .06, .35, .16, 2); b.box(-2.2, s, .65, .06, .35, .16, 3)
        for x in (-1.35, 1.35): b.box(x, s*1.35, 0, .68, .24, .66, 1)
    return b.mesh(name, [paint, glass, lamp, tail])

def person(name, skin, top, legs, seed):
    """+x yönüne koşan, 1,75 m'lik basit insan."""
    rng = random.Random(seed); bm = bmesh.new(); k = rng.uniform(.6, 1)
    def limb(a, b_, r, m):
        from mathutils import Vector
        a, b_ = Vector(a), Vector(b_); d = b_-a
        g = bmesh.ops.create_cone(bm, segments=10, radius1=r, radius2=r*.8, depth=d.length, cap_ends=True)
        rot = d.to_track_quat("Z", "Y").to_matrix()
        for v in g["verts"]: v.co = rot @ v.co + (a+b_)/2
        for f in {f for v in g["verts"] for f in v.link_faces}: f.material_index = m; f.smooth = True
    limb((0,-.1,.9),(.35*k,-.1,.48),.09,2); limb((.35*k,-.1,.48),(.2*k,-.1,.05),.07,2)
    limb((0,.1,.9),(-.2*k,.1,.48),.09,2); limb((-.2*k,.1,.48),(-.55*k,.1,.25),.07,2)
    limb((0,0,.88),(.14,0,1.45),.19,1)
    limb((.14,-.2,1.4),(-.15,-.27,1.12),.06,1); limb((-.15,-.27,1.12),(.1,-.27,.98),.05,0)
    limb((.14,.2,1.4),(.3,.27,1.12),.06,1); limb((.3,.27,1.12),(.52,.25,1.25),.05,0)
    g = bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=.13)
    for v in g["verts"]: v.co.x += .2; v.co.z = v.co.z*1.15+1.64
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m in (skin, top, legs): me.materials.append(m)
    return me

def boat(name, hull, deck, glass):
    b = Builder(); L, W = 11, 3.2; n = 12; rows = []
    for i in range(n+1):
        s = i/n; w = W/2*(1-max(0, (s-.45)/.55)**2.2); x = (s-.5)*L; rows.append((x, w, 1.1+.5*s*s))
    for (x0,w0,z0), (x1,w1,z1) in zip(rows, rows[1:]):
        for s in (-1, 1): b.quad((x0,s*w0*.7,-.4), (x1,s*w1*.7,-.4), (x1,s*w1,z1), (x0,s*w0,z0), 0)
        b.quad((x0,-w0,z0-.1), (x1,-w1,z1-.1), (x1,w1,z1-.1), (x0,w0,z0-.1), 1)
    x, w, z = rows[0]; b.quad((x,-w*.7,-.4), (x,w*.7,-.4), (x,w,z), (x,-w,z), 0)
    b.box(-.6, 0, 1.1, 3.6, 2, 1.5, 2); b.box(-.6, 0, 2.6, 4, 2.3, .15, 0)
    return b.mesh(name, [hull, deck, glass])

def round_tower(name, mats, r, floors, seed, lit):
    """Yuvarlak kule: 20 kenarlı cephe, ışıklı taç, anten."""
    rng = random.Random(seed); b = Builder(); n, fh = 20, 3.9; z = 4.7; H = floors*fh
    P = [(r*cos(2*pi*k/n), r*sin(2*pi*k/n)) for k in range(n)]
    for k in range(n):
        p, q = P[k], P[(k+1) % n]; L = ((q[0]-p[0])**2+(q[1]-p[1])**2)**.5; u = ((q[0]-p[0])/L, (q[1]-p[1])/L); m = (u[1], -u[0])
        b.quad((*p, 0), (*q, 0), (*q, z), (*p, z), LIT); _facade(b, p, u, m, L, z, floors, fh, 2.6, .84, .78, .15, lit, rng)
        for rr, z0, z1, mt in ((1.03, z+H, z+H+1.4, TRIM), (.86, z+H+1.4, z+H+4.2, LIT), (.9, z+H+4.2, z+H+5, TRIM)):
            b.quad((p[0]*rr, p[1]*rr, z0), (q[0]*rr, q[1]*rr, z0), (q[0]*rr, q[1]*rr, z1), (p[0]*rr, p[1]*rr, z1), mt)
            b.quad((0, 0, z1), (p[0]*rr, p[1]*rr, z1), (q[0]*rr, q[1]*rr, z1), (0, 0, z1), ROOF)
    b.box(0, 0, z+H+5, .5, .5, 15, TRIM); return b.mesh(name, mats)

def yacht(name, hull, deck, glow, trim):
    """Işıklı kamaralı, korkuluklu gezi teknesi (~17 m)."""
    b = Builder(); L, W, n = 17, 4.4, 18; rows = []
    for i in range(n+1):
        s = i/n; w = W/2*(1-max(0, (s-.5)/.5)**2.4)*(.9+.1*min(1, s*6)); rows.append(((s-.5)*L, max(w, .04), 1.25+.75*s**2.2))
    for (x0,w0,z0), (x1,w1,z1) in zip(rows, rows[1:]):
        for s in (-1, 1):
            b.quad((x0,s*w0*.72,-.5), (x1,s*w1*.6,-.5), (x1,s*w1,z1-.28), (x0,s*w0,z0-.28), 0); b.quad((x0,s*w0*1.02,z0-.28), (x1,s*w1*1.02,z1-.28), (x1,s*w1*1.02,z1), (x0,s*w0*1.02,z0), 3)
            b.quad((x0,s*w0*.93,z0+.85), (x1,s*w1*.93,z1+.85), (x1,s*w1*.93,z1+.93), (x0,s*w0*.93,z0+.93), 3); b.box(x0, s*w0*.93, z0, .06, .06, .9, 3)
        b.quad((x0,-w0,z0-.06), (x1,-w1,z1-.06), (x1,w1,z1-.06), (x0,w0,z0-.06), 1)
    x, w, z = rows[0]; b.quad((x,-w*.72,-.5), (x,w*.72,-.5), (x,w,z), (x,-w,z), 0)
    b.box(-1.6, 0, 1.2, 8.2, 3.1, .55, 0); b.box(-1.6, 0, 1.75, 8.0, 2.95, 1.05, 2); b.box(-1.7, 0, 2.8, 9, 3.5, .18, 0)
    for k in range(6): b.box(-5.5+k*1.58, 0, 1.75, .16, 3.02, 1.05, 0)
    b.box(-.6, 0, 2.98, 3.2, 2.3, .4, 0); b.box(-.6, 0, 3.38, 3.0, 2.1, .7, 2); b.box(-.7, 0, 4.08, 3.8, 2.6, .14, 0); b.box(-1.6, 0, 4.2, .1, .1, 2.4, 3)
    return b.mesh(name, [hull, deck, glow, trim])

def helicopter(name, body, glass, red):
    bm = bmesh.new()
    def ell(c, s, m):
        g = bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, radius=1)
        for v in g["verts"]: v.co = (v.co.x*s[0]+c[0], v.co.y*s[1]+c[1], v.co.z*s[2]+c[2])
        for f in {f for v in g["verts"] for f in v.link_faces}: f.material_index = m; f.smooth = True
    ell((0,0,0), (2.6,1.15,1.25), 0); ell((1.25,0,.12), (1.55,1.0,1.0), 1); ell((-4.6,0,.45), (3.6,.26,.3), 0); ell((-7.9,0,1.3), (.5,.08,1.2), 0); ell((0,0,1.6), (.3,.3,.5), 0)
    ell((0,0,2.05), (6.2,.17,.035), 0); ell((0,0,2.05), (.17,6.2,.035), 0); ell((-8,.25,1.4), (.9,.03,.12), 0); ell((-8,0,2.6), (.2,.2,.2), 2); ell((0,0,-1.35), (.2,.2,.2), 2)
    for s in (-1, 1): ell((.2,s*1.0,-1.8), (2.2,.08,.08), 0)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m in (body, glass, red): me.materials.append(m)
    return me
