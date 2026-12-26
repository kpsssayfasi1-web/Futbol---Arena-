"""3B modelden kalem çizgisi çıkarır: python cizgi.py <iş,iş>  ->  cizgiler/<iş>.npz
Line Art görünen çizgileri verir (dış hat, kırım, kesişme); Cycles malzeme ve gölge haritasını verir (boyama bunlara göre yapılır)."""
import bpy, sys, os, math, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import modeller as M, nesneler
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view
YER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cizgiler'); os.makedirs(YER, exist_ok=True)

# ad: (model, bakış açısı, yükseklik açısı, mercek mm (0 = koşut), su kesimi z'si ya da None, duruş (yalpa, baş-kıç, dikey kayma))
ISLER = {k: (m, -90, y, 0, su, d) for k, m, y, su, d in (  # hep yandan, düz çizim; yalnız harita gemileri üstten
    ('bouvet', 'bouvet', 1.5, None, (0, 0, 0)), ('bouvet_su', 'bouvet', 1.5, 0.0, (0, 0, 0)), ('bouvet_batan', 'bouvet', 1.5, 0.0, (0, 24, -2.0)), ('ingiliz', 'ingiliz', 1.5, 0.0, (0, 0, 0)), ('kralice', 'kralice', 1.5, 0.0, (0, 0, 0)),
    ('nusret', 'nusret', 2.5, 0.0, (0, 0, 0)), ('balikci', 'balikci', 2.5, 0.0, (0, 0, 0)), ('mayin', 'mayin', 8, None, (0, 0, 0)), ('mermi', 'mermi', 0, None, (0, 65, 0)),
    ('bouvet_ust', 'bouvet', 90, None, (0, 0, 0)), ('nusret_ust', 'nusret', 90, None, (0, 0, 0)), ('kralice_ust', 'kralice', 90, None, (0, 0, 0)),
    *((k, k, y, su, (0, 0, 0)) for k, y, su in (('pano', 0, None), ('takvim', 0, None), ('durbun', 6, None), ('igne', 6, None), ('agirlik', 7, None), ('kaya1', 8, 0.0), ('kaya2', 8, 0.0), ('kaya3', 8, 0.0), ('tabya', 4, None), ('duman', 0, None), *((f'patlama{i:02d}', 0, -.2) for i in range(12)))))}


def cikar(ad, PX=1500):
    model, az, yuk, mercek, su, (yalpa, bas, kay) = ISLER[ad]; bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; m = M.HEPSI[model](); obj = list(m.k.objects)
    T = Matrix.Translation((0, 0, kay)) @ Matrix.Rotation(math.radians(bas), 4, 'Y') @ Matrix.Rotation(math.radians(yalpa), 4, 'X')
    for o in obj: o.data.transform(T)
    if su is not None:  # su altı kesilir
        import bmesh
        for o in obj:
            b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=(0, 0, su), plane_no=(0, 0, 1), clear_inner=True); b.to_mesh(o.data); b.free()
    P = np.array([v.co[:] for o in obj for v in o.data.vertices]); lo, hi = P.min(0), P.max(0); c = Vector((lo + hi) / 2); R = float(np.linalg.norm(hi - lo)); a, e = math.radians(az), math.radians(yuk); d = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e)))
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); S.collection.objects.link(co); S.camera = co; cam.clip_end = R * 20; cam.clip_start = R * .02
    if mercek: cam.lens = mercek; uz = R * mercek / 36 * 1.12
    else: cam.type = 'ORTHO'; cam.ortho_scale = R * 1.04; uz = R * 2
    co.location = c + d * uz; co.rotation_euler = (Matrix.Rotation(0, 4, 'Z') @ (-d).to_track_quat('-Z', 'Y').to_matrix().to_4x4()).to_euler(); S.render.resolution_x = PX; S.render.resolution_y = PX; bpy.context.view_layer.update()
    cik = {}
    yumak = ad.startswith(('patlama', 'duman'))  # dumanda yalnız topakların görünen kenarı çizilir
    for tur, kw in dict(dis=dict(use_contour=True), ic=dict(use_crease=not yumak, use_intersection=not yumak, use_material=not yumak)).items():
        g = bpy.data.grease_pencils.new(tur); gm = bpy.data.materials.new('gp'); bpy.data.materials.create_gpencil_data(gm); g.materials.append(gm); l = g.layers.new('L'); l.frames.new(1); go = bpy.data.objects.new(tur, g); S.collection.objects.link(go)
        q = go.modifiers.new('la', 'LINEART'); q.source_type = 'COLLECTION'; q.source_collection = m.k; q.target_layer = 'L'; q.target_material = gm
        for k in ('use_contour', 'use_loose', 'use_crease', 'use_material', 'use_edge_mark', 'use_intersection'): setattr(q, k, kw.get(k, False))
        q.crease_threshold = math.radians(142); q.chaining_image_threshold = .004; q.split_angle = math.radians(38); q.smooth_tolerance = 0; q.use_cache = False
        dg = bpy.context.evaluated_depsgraph_get(); ev = go.evaluated_get(dg); D = [st for la in ev.data.layers for fr in la.frames for st in fr.drawing.strokes]; L = []
        for st in D:
            X = [world_to_camera_view(S, co, go.matrix_world @ Vector(p.position)) for p in st.points]
            if len(X) > 1: L.append(np.array([(p.x * PX, (1 - p.y) * PX) for p in X], np.float32))
        cik[tur] = L; bpy.data.objects.remove(go)
    # malzeme ve gölge haritası
    S.render.engine = 'CYCLES'; cy = S.cycles; cy.samples = 10; S.render.threads_mode = "FIXED"; S.render.threads = 1; cy.use_denoising = True; cy.pixel_filter_type = 'BOX'; S.view_settings.view_transform = 'Standard'; w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.30, .30, .30, 1)
    l = bpy.data.lights.new('g', 'SUN'); l.energy = 2.1; l.angle = .02; o = bpy.data.objects.new('g', l); sag = Vector((-math.sin(a), math.cos(a), 0)); o.rotation_euler = (-(d * .55 - sag * .75 + Vector((0, 0, 1.0)))).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o)
    S.render.film_transparent = True; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; bpy.context.view_layer.material_override = None
    kil = bpy.data.materials.new('kil'); kil.use_nodes = True; kil.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.8, .8, .8, 1); kil.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1; kil.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = 0
    yol = os.path.join(YER, ad); bpy.context.view_layer.material_override = kil; S.render.filepath = yol + '-g.png'; bpy.ops.render.render(write_still=True); bpy.context.view_layer.material_override = None
    cy.samples = 1; cy.use_denoising = False; w.node_tree.nodes['Background'].inputs[1].default_value = 0; o.hide_render = True  # düz malzeme numarası
    for mt in bpy.data.materials:
        if mt.pass_index: nt = mt.node_tree; nt.nodes.clear(); em = nt.nodes.new('ShaderNodeEmission'); v = mt.pass_index / 20; em.inputs[0].default_value = (v, v, v, 1); ou = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0], ou.inputs[0])
    S.view_settings.view_transform = 'Raw'; S.render.filepath = yol + '-m.png'; bpy.ops.render.render(write_still=True)
    m_px = np.linalg.norm(np.array(world_to_camera_view(S, co, c + Vector((1, 0, 0))).xy if mercek == 0 else (0, 0))) * 0; bosl = lambda q: (np.concatenate(q) if q else np.zeros((0, 2)), np.array([len(x) for x in q], int))
    w2 = [tuple(world_to_camera_view(S, co, T @ Vector(p)).xy) for p in ((0, 0, 0), (1, 0, 0), (0, 0, 1))]; np.savez_compressed(yol + '.npz', dis=bosl(cik['dis'])[0], disn=bosl(cik['dis'])[1], ic=bosl(cik['ic'])[0], icn=bosl(cik['ic'])[1], px=PX, bol=20, nokta=np.array([(x * PX, (1 - y) * PX) for x, y in w2])); print('CIKTI', ad, len(cik['dis']), len(cik['ic']))


for q in sys.argv[1].split(','): cikar(q)
