# ChessLab uzun video taş seti "turnuva" (2026-12-15): Blender'da kodla modellenir, GLB olarak dışa aktarılır.
# Kullanım: blender -b -P blender/turnuva_seti.py -- assets/long3d/turnuva.glb [onizleme.png]
# Birim: bir kare = 1. Boylar FIDE turnuva takımı oranlarında (renderer3d/pieces.js REAL_SIZE ile aynı):
#   şah 1.667 · vezir 1.491 · fil 1.228 · at 1.053 · kale 0.965 · piyon 0.877
# Her taş iki malzemeli tek nesnedir: "body" (gövde) ve "felt" (tabandaki keçe). Nesne adı taş harfidir (p r n b q k).
import bpy, bmesh, math, sys
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else '/tmp/turnuva.glb'
PREVIEW = argv[1] if len(argv) > 1 else None
SEG = 72

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def mat(name, color, rough):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    return m


BODY = mat('body', (0.85, 0.78, 0.62), 0.35)
FELT = mat('felt', (0.06, 0.18, 0.10), 0.95)


def arc(pts, cx, cy, r, a0, a1, n=10):
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        pts.append((max(0.0, cx + r * math.cos(a)), cy + r * math.sin(a)))


def lathe(name, pts):
    """(yarıçap, yükseklik) profilini Z ekseni çevresinde döndürür."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    vs = [bm.verts.new((max(1e-4, r), 0, y)) for r, y in pts]
    for a, b in zip(vs, vs[1:]):
        bm.edges.new((a, b))
    bmesh.ops.spin(bm, geom=bm.verts[:] + bm.edges[:], cent=(0, 0, 0), axis=(0, 0, 1), angle=math.radians(360), steps=SEG, use_duplicate=False)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    # yüzler dışa baksın (yoksa gerçek zamanlı çizimde taşın içi görünür)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    return ob


def base(r, top=0.15):
    """Turnuva tabanı: keçenin üstünde geniş halka, ince boğaz, ikinci halka."""
    p = [(0, 0.012), (r, 0.012)]
    arc(p, r - 0.03, 0.042, 0.03, -90, 90, 8)
    p.append((r - 0.045, 0.075))
    arc(p, r - 0.07, 0.098, 0.024, -90, 90, 8)
    p.append((r - 0.1, top - 0.02))
    p.append((r - 0.16, top))
    return p


def collar(p, r, y, h=0.035):
    arc(p, r - h / 2, y + h / 2, h / 2, -90, 90, 8)


def boolean(ob, cutter, op='DIFFERENCE'):
    m = ob.modifiers.new('b', 'BOOLEAN')
    m.object = cutter
    m.operation = op
    m.solver = 'EXACT'
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.modifier_apply(modifier=m.name)
    bpy.data.objects.remove(cutter, do_unlink=True)


def box(size, loc, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    ob = bpy.context.active_object
    ob.scale = size
    bpy.ops.object.transform_apply(scale=True)
    return ob


def sphere(r, loc):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=32, ring_count=16)
    return bpy.context.active_object


def join(obs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.object.join()
    ob = bpy.context.active_object
    ob.name = name
    return ob


def felt(r):
    bpy.ops.mesh.primitive_cylinder_add(radius=r * 0.96, depth=0.012, location=(0, 0, 0.006), vertices=SEG)
    ob = bpy.context.active_object
    ob.data.materials.append(FELT)
    return ob


def finish(ob, r):
    ob.data.materials.clear()
    ob.data.materials.append(BODY)
    f = felt(r)
    piece = join([ob, f], ob.name)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.shade_smooth()
    piece.data.use_auto_smooth = True
    piece.data.auto_smooth_angle = math.radians(38)
    return piece


# --- taşlar ---------------------------------------------------------------------------------------------------
def pawn():
    R = 0.25
    p = base(R)
    p += [(0.105, 0.2), (0.075, 0.42)]
    collar(p, 0.135, 0.46, 0.04)
    p += [(0.07, 0.505), (0.07, 0.53)]
    arc(p, 0, 0.66, 0.135, -60, 90, 16)
    return finish(lathe('p', p), R)


def rook():
    R = 0.289
    p = base(R)
    p += [(0.17, 0.2), (0.15, 0.6)]
    collar(p, 0.2, 0.62, 0.04)
    p += [(0.19, 0.66), (0.2, 0.93), (0.2, 0.965), (0.12, 0.965), (0.12, 0.89), (0, 0.89)]
    ob = lathe('r', p)
    for i in range(3):
        a = math.radians(i * 60)
        c = box((0.06, 0.5, 0.12), (0, 0, 0.94), (0, 0, a))
        boolean(ob, c)
    return finish(ob, R)


def bishop():
    R = 0.289
    p = base(R)
    p += [(0.13, 0.2), (0.075, 0.6)]
    collar(p, 0.15, 0.62, 0.045)
    p += [(0.07, 0.68), (0.06, 0.72)]
    # mitre: uzun yumurta
    for i in range(19):
        a = i / 18
        y = 0.72 + a * 0.4
        r = 0.13 * math.sin(math.pi * (0.12 + 0.88 * a)) ** 0.8
        p.append((r, y))
    p += [(0.03, 1.13)]
    arc(p, 0, 1.175, 0.05, -70, 90, 10)
    ob = lathe('b', p)
    c = box((0.32, 0.03, 0.16), (0.07, 0, 0.98), (0, math.radians(-40), 0))
    boolean(ob, c)
    return finish(ob, R)


def queen():
    R = 0.325
    p = base(R)
    p += [(0.15, 0.2), (0.085, 0.82)]
    collar(p, 0.17, 0.85, 0.05)
    p += [(0.08, 0.92), (0.09, 0.98), (0.19, 1.22), (0.19, 1.26), (0.1, 1.26), (0.1, 1.3)]
    arc(p, 0, 1.33, 0.1, 0, 90, 10)
    ob = lathe('q', p)
    for i in range(8):
        a = math.radians(i * 45 + 22.5)
        boolean(ob, sphere(0.06, (0.2 * math.cos(a), 0.2 * math.sin(a), 1.27)))
    top = sphere(0.055, (0, 0, 1.44))
    ob = join([ob, top], 'q')
    return finish(ob, R)


def king():
    R = 0.351
    p = base(R)
    p += [(0.16, 0.2), (0.095, 0.9)]
    collar(p, 0.18, 0.93, 0.05)
    p += [(0.09, 1.0), (0.1, 1.05), (0.175, 1.3), (0.175, 1.34), (0.06, 1.37), (0.05, 1.4), (0, 1.4)]
    ob = lathe('k', p)
    v = box((0.075, 0.075, 0.26), (0, 0, 1.53))
    h = box((0.2, 0.075, 0.07), (0, 0, 1.56))
    boolean(v, h, 'UNION')
    cross = v
    bev = cross.modifiers.new('bev', 'BEVEL')
    bev.width = 0.012
    bev.segments = 3
    bpy.context.view_layer.objects.active = cross
    bpy.ops.object.modifier_apply(modifier=bev.name)
    ob = join([ob, cross], 'k')
    return finish(ob, R)


KNIGHT = [
    (0.12, 0.00), (0.05, 0.18), (0.02, 0.38), (0.06, 0.58), (0.14, 0.74), (0.24, 0.86), (0.29, 0.97),
    (0.35, 1.00), (0.40, 0.91), (0.47, 0.87), (0.62, 0.80), (0.78, 0.68), (0.92, 0.55), (1.00, 0.46),
    (1.00, 0.38), (0.95, 0.32), (0.87, 0.33), (0.80, 0.28), (0.71, 0.30), (0.60, 0.36), (0.54, 0.30),
    (0.56, 0.16), (0.62, 0.04), (0.64, 0.00),
]


def knight():
    R = 0.289
    p = base(R)
    p += [(0.16, 0.2), (0.15, 0.24), (0, 0.24)]
    ob = lathe('n', p)
    # yandan at başı: profil oyulur, kalınlık verilir, kenarlar yuvarlatılır
    W, Hh, T = 0.52, 0.86, 0.34
    me = bpy.data.meshes.new('head')
    bm = bmesh.new()
    vs = [bm.verts.new(((x - 0.42) * W, 0, 0.2 + y * Hh)) for x, y in reversed(KNIGHT)]
    face = bm.faces.new(vs)
    ext = bmesh.ops.extrude_face_region(bm, geom=[face])
    moved = [e for e in ext['geom'] if isinstance(e, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=moved, vec=(0, T, 0))
    bmesh.ops.translate(bm, verts=bm.verts, vec=(0, -T / 2, 0))
    # yüz burna doğru incelir, boyun dolgun kalır
    for v in bm.verts:
        xn = v.co.x / W + 0.42
        k = 1.0 - 0.42 * min(1.0, max(0.0, (xn - 0.4) / 0.6))
        v.co.y *= k
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    head = bpy.data.objects.new('head', me)
    scene.collection.objects.link(head)
    bpy.context.view_layer.objects.active = head
    bev = head.modifiers.new('bev', 'BEVEL')
    bev.width = 0.07
    bev.segments = 6
    bev.limit_method = 'ANGLE'
    sub = head.modifiers.new('sub', 'SUBSURF')
    sub.levels = 1
    for m in list(head.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)
    # göz: küçük çukur, iki yanda
    for sd in (-1, 1):
        boolean(head, sphere(0.032, (0.11, sd * (T * 0.36 + 0.012), 0.2 + 0.74 * Hh)))
    # yele: boyun arkasında sıra sıra yumuşak çıkıntılar
    mane = []
    for i in range(6):
        k = i / 5
        x = (0.04 + 0.18 * k - 0.42) * W - 0.01
        z = 0.2 + (0.3 + 0.52 * k) * Hh
        s = sphere(0.045, (x, 0, z))
        s.scale = (0.8, 1.6, 1.0)
        mane.append(s)
    ob = join([ob, head] + mane, 'n')
    return finish(ob, R)


pieces = [pawn(), rook(), knight(), bishop(), queen(), king()]
for i, ob in enumerate(pieces):
    ob.location = (0, 0, 0)

bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
print('GLB yazıldı:', OUT)

if PREVIEW:
    # önizleme: taşlar yan yana, sıcak tek ışık, Cycles
    for i, ob in enumerate(pieces):
        ob.location = ((i - 2.5) * 0.85, 0, 0)
        if ob.name == 'n': ob.rotation_euler = (0, 0, math.radians(-35))
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0))
    floor = bpy.context.active_object
    floor.data.materials.append(mat('floor', (0.18, 0.11, 0.07), 0.5))
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    scene.collection.objects.link(cam)
    cam.location = (0, -7.4, 2.5)
    cam.rotation_euler = (math.radians(78), 0, 0)
    cam.data.lens = 50
    scene.camera = cam
    light = bpy.data.objects.new('key', bpy.data.lights.new('key', 'AREA'))
    light.data.energy = 400
    light.data.size = 3
    light.data.color = (1.0, 0.86, 0.68)
    light.location = (-3, -3, 5)
    light.rotation_euler = (math.radians(40), math.radians(-30), 0)
    scene.collection.objects.link(light)
    rim = bpy.data.objects.new('rim', bpy.data.lights.new('rim', 'AREA'))
    rim.data.energy = 250
    rim.data.size = 4
    rim.location = (2, 4, 3)
    rim.rotation_euler = (math.radians(-60), 0, 0)
    scene.collection.objects.link(rim)
    world = bpy.data.worlds.new('w')
    world.color = (0.01, 0.01, 0.012)
    scene.world = world
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = 160
    scene.cycles.use_denoising = False  # Ubuntu Blender'ı OpenImageDenoise'sız derlenmiş
    scene.render.resolution_x = 1600
    scene.render.resolution_y = 700
    scene.render.filepath = PREVIEW
    bpy.ops.render.render(write_still=True)
    print('Önizleme:', PREVIEW)
