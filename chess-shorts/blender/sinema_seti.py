# ChessLab uzun video taş seti "sinema" (2026-12-15): ince belli, akıcı kıvrımlı, parlak seramik turnuva takımı.
# Kullanım: blender -b -P blender/sinema_seti.py -- assets/long3d/sinema.glb [onizleme.png]
# Birim: bir kare = 1. Boylar ve taban çapları FIDE turnuva takımı oranlarında:
#   şah 1.667 · vezir 1.491 · fil 1.228 · at 1.053 · kale 0.965 · piyon 0.877 (taban yarıçapı boyun ~%20'si)
# Her taşın silueti ayrı: piyon top başlı ve kısa, kale düz kuleli ve dişli, fil damla başlıklı ve yarıklı,
# vezir sekiz uçlu taçlı, şah en uzun ve haçlı, at yontulmuş at başı. Renkler three.js tarafında verilir.
import bpy, bmesh, math, sys

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else '/tmp/sinema.glb'
PREVIEW = argv[1] if len(argv) > 1 else None
SEG = 80
HEIGHT = {'p': 0.877, 'r': 0.965, 'n': 1.053, 'b': 1.228, 'q': 1.491, 'k': 1.667}

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def mat(name, color, rough):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    return m


BODY = mat('body', (0.92, 0.89, 0.84), 0.22)


def cr(pts, n=8):
    """Catmull-Rom: noktalardan geçen yumuşak eğri (gövdenin akıcı kıvrımları)."""
    P = [pts[0]] + list(pts) + [pts[-1]]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for j in range(n):
            t = j / n
            out.append(tuple(0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t
                                    + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t ** 3) for k in range(2)))
    out.append(pts[-1])
    return out


def arc(cx, cy, r, a0, a1, n=10):
    return [(max(0.0, cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n))), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def ring(r, y, h, inner):
    """Yuvarlak kenarlı yaka: dışa taşan ince disk."""
    return [(inner, y)] + arc(r - h / 2, y + h / 2, h / 2, -90, 90, 8) + [(inner, y + h)]


def base(R):
    """Turnuva tabanı: alt pah, boncuk halka ve içe kıvrılan etek."""
    return [(0, 0), (R - 0.012, 0)] + arc(R - 0.018, 0.022, 0.018, -60, 90, 6)[1:] + arc(R - 0.03, 0.058, 0.02, -90, 90, 6) + [(R - 0.05, 0.08)]


def lathe(name, pts):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    vs = [bm.verts.new((max(1e-4, r), 0, y)) for r, y in pts]
    for a, b in zip(vs, vs[1:]):
        bm.edges.new((a, b))
    bmesh.ops.spin(bm, geom=bm.verts[:] + bm.edges[:], cent=(0, 0, 0), axis=(0, 0, 1), angle=math.radians(360), steps=SEG, use_duplicate=False)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    return ob


def apply_mods(ob):
    bpy.context.view_layer.objects.active = ob
    for m in list(ob.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)


def boolean(ob, cutter, op='DIFFERENCE'):
    m = ob.modifiers.new('b', 'BOOLEAN')
    m.object = cutter
    m.operation = op
    m.solver = 'EXACT'
    apply_mods(ob)
    bpy.data.objects.remove(cutter, do_unlink=True)


def box(size, loc, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    ob = bpy.context.active_object
    ob.scale = size
    bpy.ops.object.transform_apply(scale=True, rotation=True)
    return ob


def ellipsoid(loc, scale, rot=(0, 0, 0), seg=40):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=loc, segments=seg, ring_count=seg // 2)
    ob = bpy.context.active_object
    ob.scale = scale
    ob.rotation_euler = [math.radians(a) for a in rot]
    bpy.ops.object.transform_apply(scale=True, rotation=True)
    return ob


def cone(loc, r, h, rot):
    bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=0.004, depth=h, location=loc, vertices=24, rotation=[math.radians(a) for a in rot])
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


def finish(ob, smooth_angle=40):
    ob.data.materials.clear()
    ob.data.materials.append(BODY)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.select_all(action='DESELECT')
    ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.shade_smooth()
    ob.data.use_auto_smooth = True
    ob.data.auto_smooth_angle = math.radians(smooth_angle)
    top = max(v.co.z for v in ob.data.vertices)
    print(ob.name, 'boy', round(top, 3), 'hedef', HEIGHT[ob.name])
    return ob


# --- taşlar ---------------------------------------------------------------------------------------------------
def pawn():
    R = 0.255
    p = base(R)
    p += cr([(R - 0.05, 0.08), (0.17, 0.12), (0.11, 0.2), (0.082, 0.32), (0.074, 0.42)], 8)
    p += ring(0.148, 0.43, 0.034, 0.074)
    p += [(0.078, 0.475), (0.066, 0.53), (0.066, 0.62)]
    p += arc(0, 0.737, 0.14, -62, 90, 18)
    return finish(lathe('p', p))


def rook():
    R = 0.29
    p = base(R)
    p += cr([(R - 0.05, 0.08), (0.2, 0.13), (0.168, 0.22), (0.16, 0.42), (0.168, 0.6)], 8)
    p += ring(0.205, 0.61, 0.034, 0.168)
    p += cr([(0.17, 0.644), (0.168, 0.7), (0.182, 0.8), (0.215, 0.87)], 6)
    p += [(0.232, 0.885), (0.232, 0.965), (0.165, 0.965), (0.165, 0.905), (0, 0.905)]
    ob = lathe('r', p)
    for a in (0, 60, 120):
        boolean(ob, box((0.07, 0.6, 0.12), (0, 0, 0.96), (0, 0, math.radians(a + 30))))
    return finish(ob, 50)


def bishop():
    R = 0.29
    p = base(R)
    p += cr([(R - 0.05, 0.08), (0.19, 0.125), (0.118, 0.22), (0.082, 0.42), (0.066, 0.64)], 8)
    p += ring(0.152, 0.65, 0.03, 0.066) + ring(0.13, 0.684, 0.024, 0.07)
    p += [(0.064, 0.71), (0.06, 0.735)]
    # damla biçimli başlık: altı dolgun, ucu sivri
    for i in range(1, 25):
        a = i / 24
        p.append((0.14 * math.sin(math.pi * (0.1 + 0.9 * a)) ** 0.75 * (1 - 0.25 * a), 0.735 + a * 0.39))
    p += [(0.026, 1.13)] + arc(0, 1.178, 0.048, -58, 90, 12)
    ob = lathe('b', p)
    boolean(ob, box((0.36, 0.034, 0.2), (0.075, 0, 0.98), (0, math.radians(-42), 0)))
    return finish(ob)


def queen():
    R = 0.315
    p = base(R)
    p += cr([(R - 0.05, 0.08), (0.205, 0.135), (0.13, 0.26), (0.088, 0.55), (0.074, 0.86)], 10)
    p += ring(0.168, 0.87, 0.032, 0.074) + ring(0.145, 0.908, 0.024, 0.08)
    p += [(0.075, 0.935), (0.072, 0.98)]
    p += cr([(0.072, 0.98), (0.09, 1.06), (0.135, 1.16), (0.205, 1.25)], 8)
    p += [(0.215, 1.262), (0.212, 1.3), (0.15, 1.3)]
    p += cr([(0.15, 1.3), (0.11, 1.33), (0.05, 1.37), (0.0, 1.38)], 6)
    ob = lathe('q', p)
    # sekiz uçlu taç: kenarda V oyuklar, her ucun üstünde küçük top
    for i in range(8):
        a = math.radians(i * 45 + 22.5)
        boolean(ob, ellipsoid((0.24 * math.cos(a), 0.24 * math.sin(a), 1.31), (0.06, 0.06, 0.075), seg=32))
    balls = [ellipsoid((0.2 * math.cos(math.radians(i * 45)), 0.2 * math.sin(math.radians(i * 45)), 1.305), (0.026, 0.026, 0.026), seg=20) for i in range(8)]
    neck = lathe('qn', [(0, 1.36), (0.03, 1.37), (0.026, 1.4), (0, 1.4)])
    top = ellipsoid((0, 0, 1.444), (0.047, 0.047, 0.047), seg=32)
    return finish(join([ob, neck, top] + balls, 'q'))


def king():
    R = 0.333
    p = base(R)
    p += cr([(R - 0.05, 0.08), (0.22, 0.135), (0.145, 0.27), (0.1, 0.6), (0.084, 0.95)], 10)
    p += ring(0.182, 0.96, 0.034, 0.084) + ring(0.158, 1.0, 0.026, 0.09)
    p += [(0.085, 1.03), (0.082, 1.07)]
    p += cr([(0.082, 1.07), (0.1, 1.16), (0.14, 1.27), (0.2, 1.36)], 8)
    p += [(0.208, 1.372), (0.204, 1.405)]
    p += cr([(0.204, 1.405), (0.15, 1.43), (0.08, 1.455), (0.05, 1.47), (0.0, 1.475)], 6)
    ob = lathe('k', p)
    v = box((0.066, 0.066, 0.21), (0, 0, 1.562))
    h = box((0.19, 0.066, 0.062), (0, 0, 1.585))
    boolean(v, h, 'UNION')
    bev = v.modifiers.new('bev', 'BEVEL')
    bev.width = 0.014
    bev.segments = 4
    apply_mods(v)
    return finish(join([ob, v], 'k'), 35)


def knight():
    """Yontulmuş at başı: ilkel parçalar birleşip voksel yeniden örülür ve yumuşatılır (tek, akıcı yüzey)."""
    R = 0.29
    p = base(R)
    p += cr([(R - 0.05, 0.08), (0.2, 0.12), (0.17, 0.17), (0.165, 0.22)], 6)
    p += ring(0.2, 0.22, 0.03, 0.15) + [(0.15, 0.27), (0, 0.27)]
    ped = lathe('ped', p)
    parts = []

    def sweep(pts, n=26):
        """(x, z, kalınlık-x, kalınlık-y) noktaları boyunca üst üste binen elipsoitler: kesintisiz, akıcı bir tüp."""
        for i in range(n + 1):
            u = i / n * (len(pts) - 1)
            j = min(int(u), len(pts) - 2)
            f = u - j
            a, b = pts[j], pts[j + 1]
            x, z, rx, ry = [a[k] + (b[k] - a[k]) * f for k in range(4)]
            parts.append(ellipsoid((x, 0, z), (rx, ry, rx * 1.15), seg=28))

    # boyun: göğüsten yukarı, öne doğru kavis
    sweep([(-0.02, 0.3, 0.19, 0.145), (-0.06, 0.45, 0.16, 0.13), (-0.05, 0.6, 0.135, 0.115), (0.0, 0.74, 0.12, 0.105), (0.04, 0.84, 0.11, 0.1)])
    # baş: alından burna, aşağı ve öne
    sweep([(0.04, 0.86, 0.1, 0.098), (0.11, 0.79, 0.092, 0.09), (0.18, 0.71, 0.08, 0.082), (0.245, 0.64, 0.07, 0.074), (0.27, 0.6, 0.06, 0.066)], 20)
    # çene ve ağız altı
    sweep([(0.03, 0.7, 0.085, 0.095), (0.12, 0.66, 0.07, 0.08), (0.22, 0.6, 0.06, 0.068)], 14)
    # yele: boynun arkasında ince sırt
    sweep([(-0.16, 0.36, 0.05, 0.045), (-0.17, 0.5, 0.055, 0.05), (-0.13, 0.66, 0.055, 0.05), (-0.07, 0.8, 0.05, 0.045), (-0.02, 0.9, 0.04, 0.04)], 22)
    parts += [cone((-0.01, 0.045, 0.97), 0.036, 0.13, (-12, -18, 0)), cone((-0.01, -0.045, 0.97), 0.036, 0.13, (12, -18, 0))]
    head = join([ped] + parts, 'n')
    rm = head.modifiers.new('rm', 'REMESH')
    rm.mode = 'VOXEL'
    rm.voxel_size = 0.0085
    sm = head.modifiers.new('sm', 'SMOOTH')
    sm.factor = 0.6
    sm.iterations = 6
    dc = head.modifiers.new('dc', 'DECIMATE')
    dc.ratio = 0.22
    apply_mods(head)
    # burun delikleri: önde iki küçük çukur
    for sd in (-1, 1):
        boolean(head, ellipsoid((0.325, sd * 0.03, 0.6), (0.02, 0.018, 0.026), seg=20))
    ob = finish(head, 60)
    # boyu FIDE oranına getir (taban sabit kalır)
    top = max(v.co.z for v in ob.data.vertices)
    s = HEIGHT['n'] / top
    for v in ob.data.vertices:
        v.co.z *= s
    return ob


pieces = [pawn(), rook(), knight(), bishop(), queen(), king()]
for ob in pieces:
    ob.location = (0, 0, 0)
    print(ob.name, 'üçgen', sum(len(f.vertices) - 2 for f in ob.data.polygons))

bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
print('GLB yazıldı:', OUT)

if PREVIEW:
    for i, ob in enumerate(pieces):
        ob.location = ((i - 2.5) * 0.85, 0, 0)
        if ob.name == 'n':
            ob.rotation_euler = (0, 0, math.radians(-25))
    # renkli önizleme: önde inci beyazı, arkada derin petrol mavisi takım (uzun videonun "bordo" görünümü)
    BODY.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.92, 0.89, 0.83, 1)
    BODY.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = 1.0
    dark = mat('dark', (0.006, 0.045, 0.065), 0.2)
    dark.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value = 1.0
    for i, ob in enumerate(pieces):
        cp = ob.copy()
        cp.data = ob.data.copy()
        cp.data.materials.clear()
        cp.data.materials.append(dark)
        cp.location = ((i - 2.5) * 0.85 + 0.42, 1.1, 0)
        if ob.name == 'n':
            cp.rotation_euler = (0, 0, math.radians(200))
        scene.collection.objects.link(cp)
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0))
    bpy.context.active_object.data.materials.append(mat('floor', (0.25, 0.03, 0.06), 0.45))
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    scene.collection.objects.link(cam)
    cam.location = (0, -7.6, 2.6)
    cam.rotation_euler = (math.radians(78), 0, 0)
    cam.data.lens = 50
    scene.camera = cam
    for nm, en, loc, rot in (('key', 500, (-3, -3, 5), (40, -30, 0)), ('rim', 350, (2, 4, 3), (-60, 0, 0))):
        L = bpy.data.objects.new(nm, bpy.data.lights.new(nm, 'AREA'))
        L.data.energy = en
        L.data.size = 3
        L.location = loc
        L.rotation_euler = [math.radians(a) for a in rot]
        scene.collection.objects.link(L)
    world = bpy.data.worlds.new('w')
    world.color = (0.02, 0.02, 0.025)
    scene.world = world
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = int(argv[2]) if len(argv) > 2 else 48
    scene.cycles.use_denoising = False
    scene.render.resolution_x = 1600
    scene.render.resolution_y = 700
    scene.render.filepath = PREVIEW
    bpy.ops.render.render(write_still=True)
    print('Önizleme:', PREVIEW)
