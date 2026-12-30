"""Ekran süsleri, tahtayla aynı malzemeden: hamle rozetleri (dönerek açılan mine madalya) ve kazanma barı. python sus.py [bar|rozet] -> sus/*.png (bir kez)"""
import math, os
import bpy
from mathutils import Vector
from sahne import KOK, GORUNUM, _malzeme, srgb

C = f'{KOK}/sus'; G = GORUNUM['porselen']; ADIM = 14
ROZET = {'iyi': ('ok', '#2f8f86'), 'harika': ('!!', '#0f93b8'), 'hata': ('??', '#c22c17'), 'mat': ('#', '#1b9159')}


def kur(en, boy, olcek):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; r = s.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = en, boy; r.film_transparent = True
    s.cycles.samples = 96; s.cycles.use_denoising = True; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; r.threads_mode = 'FIXED'; r.threads = 2; r.use_persistent_data = True
    r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; w = bpy.data.worlds.new('d'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = srgb(G['fon']); w.node_tree.nodes['Background'].inputs[1].default_value = 0.45
    c = bpy.data.cameras.new('k'); c.type = 'ORTHO'; c.ortho_scale = olcek; k = bpy.data.objects.new('k', c); k.location = (0, 0, 20); s.collection.objects.link(k); s.camera = k
    for konum, olcu, guc, renk in (((-5, 6, 8), (3, 3), 900, '#ffe9cc'), ((7, 0, 5), (1.2, 9), 330, '#eef4ff'), ((0, -7, 7), (8, 2), 220, '#f3f6ff')):
        l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = olcu; l.energy = guc; l.color = srgb(renk)[:3]; o = bpy.data.objects.new('l', l); o.location = konum; o.rotation_euler = (-Vector(konum)).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(o)
    return s


def ciz(s, ad): s.render.filepath = f'{C}/{ad}.png'; bpy.ops.render.render(write_still=True)


def egri(noktalar, mal, kal, pah, z, kapali=True, kalinlik=0.0):
    c = bpy.data.curves.new('e', 'CURVE'); c.dimensions = '2D' if kapali else '3D'; c.fill_mode = 'BOTH' if kapali else 'FULL'; c.extrude = kal if kapali else 0; c.bevel_depth = pah if kapali else kalinlik; c.bevel_resolution = 5
    e = c.splines.new('POLY'); e.points.add(len(noktalar) - 1); e.points.foreach_set('co', [v for x, y in noktalar for v in (x, y, 0, 1)]); e.use_cyclic_u = kapali; e.use_smooth = True
    o = bpy.data.objects.new('e', c); o.location.z = z; o.data.materials.append(mal); bpy.context.scene.collection.objects.link(o); return o


def hap(en, boy, n=24): r = en / 2; y = boy / 2 - r; return [(r * math.cos(a), y + r * math.sin(a)) for a in (math.pi * i / n for i in range(n + 1))] + [(r * math.cos(a), -y + r * math.sin(a)) for a in (math.pi + math.pi * i / n for i in range(n + 1))]


def yuvarlak(en, boy, r, n=10):
    c = []
    for cx, cy, b in ((en / 2 - r, boy / 2 - r, 0), (-en / 2 + r, boy / 2 - r, 90), (-en / 2 + r, -boy / 2 + r, 180), (en / 2 - r, -boy / 2 + r, 270)): c += [(cx + r * math.cos(math.radians(b + 90 * i / n)), cy + r * math.sin(math.radians(b + 90 * i / n))) for i in range(n + 1)]
    return c


def rozetler():
    for ad, (im, renk) in ROZET.items():
        s = kur(200, 200, 2.5); pir = _malzeme('p', G['metal'], 0.2, metal=1.0, benek=0.05); mine = _malzeme('m', renk, 0.3, kat=0.9, benek=0.05); por = _malzeme('w', '#ffffff', 0.3, kat=0.5); b = por.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = srgb('#fffaf0'); b.inputs['Emission Strength'].default_value = 0.55
        kok = bpy.data.objects.new('kok', None); s.collection.objects.link(kok); parca = []
        for r, h, z, m, pah in ((1.10, 0.10, 0, pir, 0.05), (0.96, 0.10, 0.045, mine, 0.02)):
            bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=r, depth=2 * h, location=(0, 0, z)); o = bpy.context.object; o.data.materials.append(m); b = o.modifiers.new('b', 'BEVEL'); b.width = pah; b.segments = 5; bpy.ops.object.shade_smooth_by_angle(angle=0.6); parca.append(o)
        if im == 'ok': o = egri([(-0.50, -0.02), (-0.14, -0.40), (0.54, 0.42)], por, 0, 0, 0.17, False, 0.125); o.data.use_fill_caps = True; parca.append(o)
        else:
            c = bpy.data.curves.new('y', 'FONT'); c.body = im; c.font = bpy.data.fonts.load(f'{KOK}/yazi/Poppins-ExtraBold.ttf'); c.size = {'!!': 1.95, '??': 1.62, '#': 2.35}[im]; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.space_character = 0.94; c.extrude = 0.05; c.bevel_depth = 0.02; c.bevel_resolution = 3
            o = bpy.data.objects.new('y', c); o.data.materials.append(por); s.collection.objects.link(o); bpy.context.view_layer.update(); k = [o.matrix_world @ Vector(q) for q in o.bound_box]; o.location = (-(min(q.x for q in k) + max(q.x for q in k)) / 2, -(min(q.y for q in k) + max(q.y for q in k)) / 2, 0.17); parca.append(o)
        for o in parca: o.parent = kok
        for i in range(ADIM):
            kok.rotation_euler.y = math.radians(-88 * (1 - i / (ADIM - 1))); ciz(s, f'rozet-{ad}-{i:02d}')


def bar():
    """Piksel ölçüsü: 1 birim = 100 piksel. Taban, iki dolu boru (porselen, siyah lake) ve kesim halkası ayrı ayrı."""
    en, boy = 104, 536; al = lambda: kur(en, boy, max(en, boy) / 100)
    s = al(); lak = _malzeme('l', G['cerceve'], 0.3, kat=0.7, benek=0.05); pir = _malzeme('p', G['metal'], 0.22, metal=1.0, benek=0.05); koyu = _malzeme('k', '#0b1730', 0.5)
    egri(yuvarlak(0.92, 5.24, 0.30), pir, 0.08, 0.03, 0.0); egri(yuvarlak(0.85, 5.17, 0.27), lak, 0.08, 0.03, 0.03); egri(hap(0.54, 4.74), pir, 0.02, 0.02, 0.12); egri(hap(0.49, 4.69), koyu, 0.01, 0.0, 0.151)
    for i in (1, 2, 3):
        for x in (-0.345, 0.345): egri(yuvarlak(0.085 if i == 2 else 0.055, 0.022, 0.01, 3), pir, 0.01, 0.004, 0.15).location.xy = (x, -2.3 + 4.6 * i / 4)
    ciz(s, 'bar-taban')
    for ad, m in (('beyaz', dict(renk=G['beyaz'], pur=0.24, kat=0.7, sss=0.2)), ('siyah', dict(renk=G['siyah'], pur=0.2, kat=0.9))):
        s = al(); mal = _malzeme(ad, m.pop('renk'), m.pop('pur'), **m); bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=96, radius=0.22, rotation=(math.pi / 2, 0, 0)); o = bpy.context.object; bpy.ops.object.transform_apply(rotation=True); bpy.ops.object.shade_smooth(); o.data.materials.append(mal); o.location.z = 0.2
        for q in o.data.vertices: q.co.y += 2.08 if q.co.y > 0.003 else -2.08
        if ad == 'beyaz': b = mal.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = srgb('#fff6e8'); b.inputs['Emission Strength'].default_value = 0.12
        ciz(s, f'bar-{ad}')
    s = kur(104, 60, 1.04); pir = _malzeme('p', G['metal'], 0.18, metal=1.0, benek=0.04)
    for y, r, k in ((0, 0.235, 0.036), (0.052, 0.228, 0.018), (-0.052, 0.228, 0.018)): bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=k, major_segments=96, minor_segments=24, location=(0, y, 0.2), rotation=(math.pi / 2, 0, 0)); bpy.context.object.data.materials.append(pir); bpy.ops.object.shade_smooth()
    ciz(s, 'bar-halka')


if __name__ == '__main__':
    import sys; os.makedirs(C, exist_ok=True)
    if 'rozet' not in sys.argv: bar()
    if 'bar' not in sys.argv: rozetler()
