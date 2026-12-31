"""Uzun video görünümü: tahta, taşlar, ışık ve kamera (Blender Cycles, bpy)."""
import math, os
import bpy, numpy as np
from mathutils import Matrix, Vector
from sahne_renk import GORUNUM, TAKIM, srgb, yer

KOK = os.path.dirname(os.path.abspath(__file__))
TUR = {'p': 'p', 'r': 'r', 'n': 'n', 'b': 'b', 'q': 'q', 'k': 'k'}


def _malzeme(ad, renk, pur, metal=0.0, kat=0.0, sss=0.0, benek=0.0, parlak=0.5):
    m = bpy.data.materials.new(ad); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(renk); b.inputs['Roughness'].default_value = pur
    b.inputs['Metallic'].default_value = metal; b.inputs['Specular IOR Level'].default_value = parlak
    b.inputs['Coat Weight'].default_value = kat; b.inputs['Coat Roughness'].default_value = 0.045
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Scale'].default_value = 0.06
        b.inputs['Subsurface Radius'].default_value = (1.0, 0.7, 0.45)
    if benek:      # yüzeyde çok hafif pürüz farkı: malzeme plastik durmaz
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 5.5; t.inputs['Detail'].default_value = 8
        k = n.new('ShaderNodeTexCoord'); l.new(k.outputs['Object'], t.inputs['Vector'])
        r = n.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value = pur - benek; r.inputs['To Max'].default_value = pur + benek
        l.new(t.outputs['Fac'], r.inputs['Value']); l.new(r.outputs['Result'], b.inputs['Roughness'])
    return m


def _tahta_payi(m):
    """Karenin görünen payını ayrı bir kanala yazar; renk, ok ve işaretler çizimden sonra bu kanalla boyanır (isaret.py)."""
    a = m.node_tree.nodes.new('ShaderNodeOutputAOV'); a.aov_name = 'kare'; a.inputs['Value'].default_value = 1


def _tas_malzemesi(ad, renk, metal, **ozellik):
    """Gövde malzemesi; aG köşe verisi 0.5'i geçince pirinç bilezik."""
    m = _malzeme(ad, renk, **ozellik); n, l = m.node_tree.nodes, m.node_tree.links
    cikis, govde = n['Material Output'], n['Principled BSDF']
    p = n.new('ShaderNodeBsdfPrincipled'); p.inputs['Base Color'].default_value = srgb(metal)
    p.inputs['Metallic'].default_value = 1.0; p.inputs['Roughness'].default_value = 0.2
    a = n.new('ShaderNodeAttribute'); a.attribute_name = 'aG'
    e = n.new('ShaderNodeMath'); e.operation = 'GREATER_THAN'; e.inputs[1].default_value = 0.5
    k = n.new('ShaderNodeMixShader')
    l.new(a.outputs['Fac'], e.inputs[0]); l.new(e.outputs[0], k.inputs[0])
    l.new(govde.outputs[0], k.inputs[1]); l.new(p.outputs[0], k.inputs[2]); l.new(k.outputs[0], cikis.inputs['Surface'])
    return m


def _ahsap(m, damar):
    """Gövde rengine boyuna ince ağaç damarı işler."""
    n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; k = n.new('ShaderNodeTexCoord'); e = n.new('ShaderNodeMapping'); e.inputs['Scale'].default_value = (1, 1, 0.10); l.new(k.outputs['Object'], e.inputs['Vector']); t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 26; t.inputs['Detail'].default_value = 5; t.inputs['Distortion'].default_value = 0.7; l.new(e.outputs[0], t.inputs['Vector'])
    r = n.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = 0.42; r.inputs['From Max'].default_value = 0.74; r.inputs['To Max'].default_value = 0.62; l.new(t.outputs['Fac'], r.inputs['Value']); x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[6].default_value = b.inputs['Base Color'].default_value; x.inputs[7].default_value = srgb(damar); l.new(r.outputs['Result'], x.inputs[0]); l.new(x.outputs[2], b.inputs['Base Color'])


def _tas_agi(tur, takim):
    """model/takim.npz (takim.py): köşeler, üçgenler, pirinç payı."""
    v, f, p = (takim[f'{tur}_{a}'] for a in 'vfg'); g = bpy.data.meshes.new('tas-' + tur); g.vertices.add(len(v)); g.vertices.foreach_set('co', v.ravel()); g.loops.add(f.size); g.loops.foreach_set('vertex_index', f.ravel()); g.polygons.add(len(f))
    g.polygons.foreach_set('loop_start', np.arange(0, f.size, 3, dtype=np.int32)); g.update(calc_edges=True); g.validate(); g.polygons.foreach_set('use_smooth', np.ones(len(g.polygons), bool)); g.set_sharp_from_angle(angle=math.radians(38))
    q = g.attributes.new('aG', 'FLOAT', 'POINT'); q.data.foreach_set('value', p); return g


def _kutu(ad, olcu, konum, mal, pah, adim=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=konum); o = bpy.context.object; o.name = ad
    o.scale = olcu; bpy.ops.object.transform_apply(location=False, scale=True); o.data.materials.append(mal)
    b = o.modifiers.new('pah', 'BEVEL'); b.width = pah; b.segments = adim; b.limit_method = 'ANGLE'
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35)); return o


class Sahne:
    def __init__(self, gorunum='porselen', takim='porselen', taraf='b', en=1920, boy=1080, ornek=48, cekirdek=4, isik=(2700, 900, 420), dunya=0.24):
        self.isik, self.dunya = isik, dunya
        bpy.ops.wm.read_factory_settings(use_empty=True)
        self.takim = TAKIM[takim]; self.r = {**GORUNUM[gorunum], **self.takim}; self.taraf = taraf; s = self.s = bpy.context.scene
        s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = ornek
        c.use_adaptive_sampling = True; c.adaptive_threshold = 0.03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
        c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 4; c.transmission_bounces = 2; c.caustics_reflective = False
        c.sample_clamp_indirect = 4; s.render.threads_mode = 'FIXED'; s.render.threads = cekirdek; s.render.use_persistent_data = True
        s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = en, boy, 100
        s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
        v = s.view_layers[0]; v.use_pass_diffuse_color = v.use_pass_diffuse_direct = v.use_pass_diffuse_indirect = True; v.cycles.denoising_store_passes = True; a = v.aovs.add(); a.name = 'kare'; a.type = 'VALUE'
        i = s.render.image_settings; i.media_type = 'MULTI_LAYER_IMAGE'; i.file_format = 'OPEN_EXR_MULTILAYER'; i.color_depth = '16'; i.exr_codec = 'ZIP'        # ham ışık kaydedilir, renk renk.py'de çevrilir
        model = np.load(f'{KOK}/model/{self.takim["dosya"]}.npz'); self.ag = {t: _tas_agi(t, model) for t in TUR}
        r = self.r
        self.mal = {'w': _tas_malzemesi('beyaz', r['beyaz'], r['metal'], pur=0.24, kat=0.7, sss=0.25, benek=0.05),
                    'b': _tas_malzemesi('siyah', r['siyah'], r['metal'], pur=0.26, kat=0.9, benek=0.06)}
        if r.get('ahsap'):
            for k, c in (('w', '#d6ab6c'), ('b', '#4a2716')): _ahsap(self.mal[k], c)
        for k, c in (('w', r['beyaz']), ('b', '#1a2233')): self.mal['toz_' + k] = _malzeme('toz-' + k, c, 0.5)
        self._tahta(); self._isik(); self._kamera(); self.taslar, self.toz = {}, None

    def _tahta(self):
        r = self.r
        acik, koyu = _malzeme('acik', r['acik'], 0.32, kat=0.35, benek=0.08), _malzeme('koyu', r['koyu'], 0.28, kat=0.5, benek=0.08)
        cer, met = _malzeme('cerceve', r['cerceve'], 0.3, kat=0.6, benek=0.06), _malzeme('pirinc', r['metal'], 0.24, metal=1.0, benek=0.06)
        for m in (acik, koyu): _tahta_payi(m)
        self.mal['pirinc'] = met
        _kutu('govde', (9.1, 9.1, 0.5), (0, 0, -0.31), cer, 0.09, 6)
        _kutu('pirinc', (8.14, 8.14, 0.1), (0, 0, -0.098), met, 0.012)       # karelerin çevresindeki ve arasındaki ince pirinç
        self.kare = {}
        for f in 'abcdefgh':
            for q in range(1, 9):
                x, y = yer(f + str(q)); k = _kutu(f + str(q), (0.984, 0.984, 0.1), (x, y, -0.05), koyu if ('abcdefgh'.index(f) + q) % 2 else acik, 0.014, 3)
                self.kare[f + str(q)] = k
        yazi = bpy.data.fonts.load(f'{KOK}/yazi/Poppins-Bold.ttf'); don = math.pi if self.taraf == 'b' else 0; yon = 1 if self.taraf == 'b' else -1
        for i in range(8):
            for m, x, y in (('abcdefgh'[i], i - 3.5, yon * 4.31), (str(i + 1), yon * 4.31, i - 3.5)):
                c = bpy.data.curves.new('harf', 'FONT'); c.body = m; c.font = yazi; c.size = 0.24; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = 0.003
                o = bpy.data.objects.new('harf', c); o.location = (x, y, -0.058); o.rotation_euler.z = don; o.data.materials.append(met); self.s.collection.objects.link(o)

    def _isik(self):
        r = self.r; w = bpy.data.worlds.new('d'); self.s.world = w; w.use_nodes = True
        w.node_tree.nodes['Background'].inputs[0].default_value = srgb(r['fon']); w.node_tree.nodes['Background'].inputs[1].default_value = self.dunya
        zemin = _malzeme('zemin', r['fon'], 0.75, parlak=0.2); bpy.ops.mesh.primitive_plane_add(size=120, location=(0, 0, -0.56)); bpy.context.object.data.materials.append(zemin)
        y = 1 if self.taraf == 'b' else -1       # ışık izleyicinin karşı solundan gelir
        def alan(ad, konum, olcu, guc, renk):
            l = bpy.data.lights.new(ad, 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = olcu; l.energy = guc; l.color = srgb(renk)[:3]
            o = bpy.data.objects.new(ad, l); o.location = konum; o.rotation_euler = (-Vector(konum)).to_track_quat('-Z', 'Y').to_euler(); self.s.collection.objects.link(o)
        a, b, d = self.isik
        alan('ana', (y * 9.5, -y * 6.0, 9.0), (2.6, 2.6), a, '#ffe9cc')        # karşı soldan sıcak ana ışık: gölge izleyiciye doğru düşer
        alan('serit', (-y * 11, -y * 4, 5.0), (1.4, 10.0), b, '#eef4ff')       # sağdan ince şerit: taşların kenarını çizer
        alan('dolgu', (-y * 2, y * 13, 10), (9.0, 3.0), d, '#f3f6ff')

    def _kamera(self):
        c = bpy.data.cameras.new('k'); self.kam = bpy.data.objects.new('k', c); self.s.collection.objects.link(self.kam); self.s.camera = self.kam
        c.lens = 85; c.sensor_width = 36; self.bak()

    def bak(self, egim=55, uzak=39, yan=0, hedef=(0, 0, 0), kay=(-0.068, 0.030), aciklik=0.0):
        """egim: tahtaya bakış açısı (90 = tam üstten); kay: kadrajı sağa/sola kaydırır."""
        y = 1 if self.taraf == 'b' else -1; e, a = math.radians(egim), math.radians(yan); h = Vector(hedef)
        yon = Vector((math.sin(a) * math.cos(e), y * math.cos(a) * math.cos(e), math.sin(e)))
        self.kam.location = h + yon * uzak; self.kam.rotation_euler = (-yon).to_track_quat('-Z', 'Y').to_euler('XYZ', self.kam.rotation_euler)       # +180/-180 atlaması olmasın
        self.kam.data.shift_x, self.kam.data.shift_y = kay
        self.kam.data.dof.use_dof = aciklik > 0
        if aciklik: self.kam.data.dof.focus_distance = uzak; self.kam.data.dof.aperture_fstop = aciklik

    def diz(self, konum):
        """konum: {kare: 'wN'}; eski taşları kaldırır, yenileri dizer."""
        for o in self.taslar.values(): bpy.data.objects.remove(o, do_unlink=True)
        self.taslar = {k: self.tas(t, k) for k, t in konum.items()}

    def tas(self, t, kare):
        renk, tur = t[0], t[1].lower(); o = bpy.data.objects.new(t + kare, self.ag[tur]); self.s.collection.objects.link(o)
        if not self.ag[tur].materials: self.ag[tur].materials.append(None)
        o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = self.mal[renk]
        x, y = yer(kare); o.location = (x, y, 0); o.rotation_euler.z = self.takim['aci'].get(tur, (0, 0))[renk == 'b'] + (0 if self.taraf == 'b' else math.pi); return o

    def toz_kur(self, o, yon, tohum):
        """Alınan taşı toza hazırlar: yüzeyinden taneler seçilir, taşın kendi malzemesi cephe geçtikçe silinir."""
        g = o.data; n = len(g.vertices); p = np.empty(n * 3, np.float32); g.vertices.foreach_get('co', p); p = p.reshape(-1, 3); metal = np.empty(n, np.float32); g.attributes['aG'].data.foreach_get('value', metal)
        u = np.empty(len(g.loops), np.int32); g.loops.foreach_get('vertex_index', u); u = u.reshape(-1, 3); a, b, c = p[u[:, 0]], p[u[:, 1]], p[u[:, 2]]; alan = np.linalg.norm(np.cross(b - a, c - a), axis=1)
        r = np.random.default_rng(tohum); N = 15000; k = r.choice(len(u), N, p=alan / alan.sum()); q = r.random((N, 2)); q[q.sum(1) > 1] = 1 - q[q.sum(1) > 1]
        z = bpy.context.scene and Matrix.Rotation(o.rotation_euler.z, 3, 'Z'); y = (a[k] + (b[k] - a[k]) * q[:, :1] + (c[k] - a[k]) * q[:, 1:]) @ np.array(z).T
        boy = float(p[:, 2].max()); self.toz = dict(o=o, yon=np.array([*yon, 0.0]), p=y, metal=metal[u[k, 0]] > 0.5, boy=boy, kay=r.normal(size=(N, 3)), hiz=r.random(N), cap=0.0065 + 0.0095 * r.random(N) ** 2, sira=None)
        m = o.material_slots[0].material = o.material_slots[0].material.copy(); n, l = m.node_tree.nodes, m.node_tree.links; cikis = n['Material Output']; yuzey = cikis.inputs['Surface'].links[0].from_socket
        def mat(islem, *v):
            d = n.new('ShaderNodeMath'); d.operation = islem
            for i, w in enumerate(v):
                if isinstance(w, (int, float)): d.inputs[i].default_value = w
                else: l.new(w, d.inputs[i])
            return d.outputs[0]
        ko = n.new('ShaderNodeNewGeometry'); ic = n.new('ShaderNodeVectorMath'); ic.operation = 'SUBTRACT'; ic.inputs[1].default_value = o.location; l.new(ko.outputs['Position'], ic.inputs[0])
        nk = n.new('ShaderNodeVectorMath'); nk.operation = 'DOT_PRODUCT'; nk.inputs[1].default_value = (*yon, 0); l.new(ic.outputs[0], nk.inputs[0]); ay = n.new('ShaderNodeSeparateXYZ'); l.new(ic.outputs[0], ay.inputs[0])
        gu = n.new('ShaderNodeTexNoise'); gu.inputs['Scale'].default_value = 9; gu.inputs['Detail'].default_value = 5; l.new(ic.outputs[0], gu.inputs['Vector'])
        sira = mat('ADD', mat('ADD', mat('MULTIPLY', nk.outputs['Value'], 0.75), mat('MULTIPLY', ay.outputs[2], -0.42 / boy)), mat('MULTIPLY', gu.outputs[0], 0.35))
        c = n.new('ShaderNodeValue'); c.name = 'cephe'; k = n.new('ShaderNodeMixShader'); sf = n.new('ShaderNodeBsdfTransparent'); l.new(mat('LESS_THAN', sira, c.outputs[0]), k.inputs[0]); l.new(yuzey, k.inputs[1]); l.new(sf.outputs[0], k.inputs[2]); l.new(k.outputs[0], cikis.inputs['Surface'])
        q = self.toz; q['sira'] = (q['p'] @ q['yon']) * 0.75 - 0.42 * q['p'][:, 2] / boy + 0.175 + 0.05 * r.normal(size=N); q['malzeme'] = m

    TOZ_BAS, TOZ_SON = -0.62, 0.62        # cephenin taşı bütün bütün taradığı aralık

    def toz_kare(self, cephe, omur):
        """cephe: 0-1; omur(cephe payı) -> tanenin havada geçirdiği süre payı 0-1 (dizi). Taneler hamle yönüne savrulur, küçülerek kaybolur."""
        q = self.toz; e = self.TOZ_BAS + (self.TOZ_SON - self.TOZ_BAS) * cephe; q['malzeme'].node_tree.nodes['cephe'].outputs[0].default_value = e; q['o'].hide_render = cephe >= 1
        if q.get('ag'): bpy.data.objects.remove(q['ag'], do_unlink=True); q['ag'] = None
        w = omur(np.clip((q['sira'] - self.TOZ_BAS) / (self.TOZ_SON - self.TOZ_BAS), 0, 1)); s = (w > 0) & (w < 1)
        if not s.any(): return
        w = w[s][:, None]; hz = q['hiz'][s][:, None]; y = 1 - (1 - w) ** 2.2
        p = q['p'][s] + np.array(q['o'].location) + q['yon'] * y * (0.35 + 0.85 * hz) + q['kay'][s] * y * np.array([0.13, 0.13, 0.09]) + np.array([0, 0, 1]) * (0.30 * hz * y - 0.55 * w * w * (1 - hz))
        p[:, 2] = np.maximum(p[:, 2], 0.012); r = q['cap'][s][:, None] * (1 - w ** 2.5); O = np.array([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], float); U = np.array([[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]])
        N = len(p); v = (p[:, None] + O[None] * r[:, None]).reshape(-1, 3); f = (U[None] + 6 * np.arange(N)[:, None, None]).reshape(-1, 3); g = bpy.data.meshes.new('toz'); g.vertices.add(len(v)); g.vertices.foreach_set('co', v.astype(np.float32).ravel())
        g.loops.add(f.size); g.loops.foreach_set('vertex_index', f.astype(np.int32).ravel()); g.polygons.add(len(f)); g.polygons.foreach_set('loop_start', np.arange(0, f.size, 3, dtype=np.int32)); g.update(calc_edges=True)
        g.materials.append(self.mal['toz_' + q['o'].name[0]]); g.materials.append(self.mal['pirinc']); g.polygons.foreach_set('material_index', np.repeat(q['metal'][s], 8).astype(np.int32)); q['ag'] = bpy.data.objects.new('toz', g); self.s.collection.objects.link(q['ag'])

    def toz_bitir(self):
        q = getattr(self, 'toz', None)
        if q and q.get('ag'): bpy.data.objects.remove(q['ag'], do_unlink=True)
        self.toz = None

    def pencere(self, kutu):
        """kutu: (x0, y0, x1, y1) piksel ya da None; yalnız o bölge çizilir."""
        r = self.s.render; r.use_border = r.use_crop_to_border = kutu is not None
        if kutu: W, H = r.resolution_x, r.resolution_y; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = kutu[0] / W, kutu[2] / W, 1 - kutu[3] / H, 1 - kutu[1] / H

    def ciz(self, dosya):
        self.s.render.filepath = dosya; bpy.ops.render.render(write_still=True)

    def nokta(self, x, y, z=0.0):
        """Dünya noktası -> ekrandaki piksel."""
        from bpy_extras.object_utils import world_to_camera_view as w
        bpy.context.view_layer.update(); p = w(self.s, self.kam, Vector((x, y, z))); return p.x * self.s.render.resolution_x, (1 - p.y) * self.s.render.resolution_y
