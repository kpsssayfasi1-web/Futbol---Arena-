"""Uzun video görünümü: tahta, taşlar, ışık ve kamera (Blender Cycles, bpy)."""
import json, math, os
import bpy, numpy as np
from mathutils import Vector

KOK = os.path.dirname(os.path.abspath(__file__))
TUR = {'p': 'p', 'r': 'r', 'n': 'n', 'b': 'b', 'q': 'q', 'k': 'k'}
AT_YONU = {'w': 0.45, 'b': 2.75}          # atlar yandan görünür
FIL_YONU = {'w': -2.4, 'b': -0.7}


def srgb(h, a=1.0):
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in v) + (a,)


GORUNUM = {
    'porselen': dict(fon='#d8cdbd', acik='#d6c6a8', koyu='#234a7e', cerceve='#122a52', metal='#dfc08a',
                     beyaz='#fbf7ef', siyah='#0a0d16',
                     cikis='#1f7480', varis='#8fbcc4', kirmizi='#7a1a18', mine_kirmizi='#cf2412', mine_altin='#d9982b'),
}


def yer(kare):
    """Kare adı -> dünya konumu (a1 sol alt, beyaz -y yönünde)."""
    return 'abcdefgh'.index(kare[0]) - 3.5, int(kare[1]) - 4.5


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


def _sir_ekle(m):
    """Kare malzemesine ortadan kenara yayılan ikinci renk: 'yayilma' 0-1; ilerleyen kenarda ince açık bir sır çizgisi."""
    n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
    def hesap(islem, a, k=None):
        d = n.new('ShaderNodeMath'); d.operation = islem; d.use_clamp = islem in ('MULTIPLY_ADD', 'MULTIPLY')
        for i, v in enumerate((a, k)):
            if v is None: continue
            if isinstance(v, (int, float)): d.inputs[i].default_value = v
            else: l.new(v, d.inputs[i])
        return d.outputs[0]
    r = n.new('ShaderNodeValue'); r.name = 'yayilma'; r.outputs[0].default_value = 0
    k = n.new('ShaderNodeTexCoord'); a = n.new('ShaderNodeSeparateXYZ'); l.new(k.outputs['Object'], a.inputs[0])
    uzak = hesap('SQRT', hesap('ADD', hesap('POWER', hesap('ABSOLUTE', a.outputs[0]), 2.6), hesap('POWER', hesap('ABSOLUTE', a.outputs[1]), 2.6)))      # yuvarlaktan kareye dönen cephe
    ic = hesap('SUBTRACT', hesap('MULTIPLY', r.outputs[0], 0.68), uzak); dolu = hesap('MULTIPLY', hesap('ADD', ic, 0.0), 28.0)
    s = n.new('ShaderNodeMix'); s.name = 'sir'; s.data_type = 'RGBA'; s.inputs[6].default_value = b.inputs['Base Color'].default_value; l.new(dolu, s.inputs[0])
    cizgi = hesap('MULTIPLY', hesap('MULTIPLY', dolu, hesap('SUBTRACT', 1.0, hesap('MULTIPLY', ic, 17.0))), hesap('MULTIPLY', hesap('SUBTRACT', 1.0, r.outputs[0]), 3.0))
    c = n.new('ShaderNodeMix'); c.data_type = 'RGBA'; c.inputs[7].default_value = srgb('#f4efe2'); l.new(cizgi, c.inputs[0]); l.new(s.outputs[2], c.inputs[6]); l.new(c.outputs[2], b.inputs['Base Color'])


def _yuvarla(p, yaricap, adim=6):
    """Çokgenin köşelerini yumuşatır; yaricap: her köşe için kesilecek uzunluk."""
    c = []
    for i, (q, r) in enumerate(zip(p, yaricap)):
        a, b = p[i - 1], p[(i + 1) % len(p)]
        if r <= 0: c.append(q); continue
        def kay(o): d = math.dist(q, o); k = min(r, d * 0.48) / d; return q[0] + (o[0] - q[0]) * k, q[1] + (o[1] - q[1]) * k
        u, v = kay(a), kay(b); c += [tuple((1 - t) ** 2 * u[j] + 2 * t * (1 - t) * q[j] + t * t * v[j] for j in (0, 1)) for t in (i / adim for i in range(adim + 1))]
    return c


def ok_sekli(a, b, uz, pay=0.36):
    """Kuyruğu ince, başa doğru genişleyen ok; pay: hedef karenin ortasından ne kadar önce durur."""
    (x0, y0), (x1, y1) = yer(a), yer(b); l = math.dist((x0, y0), (x1, y1)); d = ((x1 - x0) / l, (y1 - y0) / l); s = 0.30; e = s + max((l - s - pay) * uz, 0.16)
    bas = min(0.34, (e - s) * 0.6); o = bas / 0.34; q = lambda r, w: (x0 + d[0] * r - d[1] * w, y0 + d[1] * r + d[0] * w); g = 0.066 * o
    return _yuvarla([q(s, 0.034), q(s, -0.034), q(e - bas * 0.90, -g), q(e - bas, -0.185 * o), q(e, 0), q(e - bas, 0.185 * o), q(e - bas * 0.90, g)], [0.03, 0.03, 0.03 * o, 0.07 * o, 0.06 * o, 0.07 * o, 0.03 * o])


def cerceve_sekli(k):
    """Karenin içine oturan, köşeleri yuvarlak ince çerçeve (dış ve iç çizgi)."""
    x, y = yer(k); c = lambda q, r: _yuvarla([(x - q, y - q), (x + q, y - q), (x + q, y + q), (x - q, y + q)], [r] * 4, 8)
    return [c(0.440, 0.12), c(0.402, 0.09)]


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


def _tas_agi(tur, meta, ham):
    d = meta[tur]; v = np.frombuffer(ham, np.float32, d['v'][1] * 8, d['v'][0]).reshape(-1, 8)
    i = np.frombuffer(ham, np.uint32, d['i'][1], d['i'][0]).astype(np.int32)
    cevir = lambda a: np.stack([a[:, 0], -a[:, 2], a[:, 1]], 1)
    g = bpy.data.meshes.new('tas-' + tur); g.vertices.add(len(v)); g.vertices.foreach_set('co', cevir(v[:, :3]).ravel())
    g.loops.add(len(i)); g.loops.foreach_set('vertex_index', i); g.polygons.add(len(i) // 3)
    g.polygons.foreach_set('loop_start', np.arange(0, len(i), 3, dtype=np.int32)); g.update(calc_edges=True); g.validate()
    g.polygons.foreach_set('use_smooth', np.ones(len(g.polygons), bool))
    g.normals_split_custom_set_from_vertices(cevir(v[:, 3:6]).tolist())
    q = g.attributes.new('aG', 'FLOAT', 'POINT'); q.data.foreach_set('value', v[:, 6].copy())
    return g


def _kutu(ad, olcu, konum, mal, pah, adim=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=konum); o = bpy.context.object; o.name = ad
    o.scale = olcu; bpy.ops.object.transform_apply(location=False, scale=True); o.data.materials.append(mal)
    b = o.modifiers.new('pah', 'BEVEL'); b.width = pah; b.segments = adim; b.limit_method = 'ANGLE'
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35)); return o


class Sahne:
    def __init__(self, gorunum='porselen', taraf='b', en=1920, boy=1080, ornek=48, cekirdek=4, isik=(2700, 900, 420), dunya=0.24):
        self.isik, self.dunya = isik, dunya
        bpy.ops.wm.read_factory_settings(use_empty=True)
        self.r = GORUNUM[gorunum]; self.taraf = taraf; s = self.s = bpy.context.scene
        s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = ornek
        c.use_adaptive_sampling = True; c.adaptive_threshold = 0.03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
        c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 4; c.transmission_bounces = 2; c.caustics_reflective = False
        c.sample_clamp_indirect = 4; s.render.threads_mode = 'FIXED'; s.render.threads = cekirdek; s.render.use_persistent_data = True
        s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = en, boy, 100
        s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
        s.render.image_settings.file_format = 'PNG'
        self.meta = json.load(open(f'{KOK}/model/taslar.json')); self.ham = open(f'{KOK}/model/taslar.bin', 'rb').read()
        self.ag = {t: _tas_agi(t, self.meta, self.ham) for t in TUR}
        r = self.r
        self.mal = {'w': _tas_malzemesi('beyaz', r['beyaz'], r['metal'], pur=0.24, kat=0.7, sss=0.25, benek=0.05),
                    'b': _tas_malzemesi('siyah', r['siyah'], r['metal'], pur=0.26, kat=0.9, benek=0.06)}
        for k in ('kirmizi', 'altin'): self.mal['mine_' + k] = _malzeme('mine-' + k, r['mine_' + k], 0.42, kat=0.25, benek=0.05)
        self._tahta(); self._isik(); self._kamera(); self.taslar, self.isaretler = {}, []

    def _tahta(self):
        r = self.r
        acik, koyu = _malzeme('acik', r['acik'], 0.32, kat=0.35, benek=0.08), _malzeme('koyu', r['koyu'], 0.28, kat=0.5, benek=0.08)
        cer, met = _malzeme('cerceve', r['cerceve'], 0.3, kat=0.6, benek=0.06), _malzeme('pirinc', r['metal'], 0.24, metal=1.0, benek=0.06)
        for m in (acik, koyu): _sir_ekle(m)
        self.mal['pirinc'] = met
        _kutu('govde', (9.1, 9.1, 0.5), (0, 0, -0.31), cer, 0.09, 6)
        _kutu('pirinc', (8.14, 8.14, 0.1), (0, 0, -0.098), met, 0.012)       # karelerin çevresindeki ve arasındaki ince pirinç
        self.kare = {}
        for f in 'abcdefgh':
            for q in range(1, 9):
                x, y = yer(f + str(q)); k = _kutu(f + str(q), (0.984, 0.984, 0.1), (x, y, -0.05), (koyu if ('abcdefgh'.index(f) + q) % 2 else acik).copy(), 0.014, 3)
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
        x, y = yer(kare); o.location = (x, y, 0); o.rotation_euler.z = {'n': AT_YONU, 'b': FIL_YONU}.get(tur, {}).get(renk, 0); return o

    def boya(self, renkler):
        """renkler: {kare: ('cikis'|'varis'|'kirmizi', yayılma 0-1)}; adı geçmeyen kare kendi rengine döner."""
        for k, o in self.kare.items():
            n = o.data.materials[0].node_tree.nodes; tur, r = renkler.get(k, ('cikis', 0))
            n['yayilma'].outputs[0].default_value = r; n['sir'].inputs[7].default_value = srgb(self.r[tur])

    def isaret(self, durum):
        """Tahtaya kakılmış mine ok ve çerçeveler (hikaye.isaretler); altlarında ince pirinç kenar."""
        for o in self.isaretler: c = o.data; bpy.data.objects.remove(o, do_unlink=True); bpy.data.curves.remove(c)
        self.isaretler = []
        for q in durum:
            sekil = [ok_sekli(q[1], q[2], q[4], q[5])] if q[0] == 'ok' else cerceve_sekli(q[1]); renk, cik = q[-2] if q[0] == 'cerceve' else q[3], q[-1]
            for mal, tasma, kal, pah in ((self.mal['pirinc'], 0.027, 0.010, 0.006), (self.mal['mine_' + renk], 0.0, 0.022, 0.012)):
                c = bpy.data.curves.new('isaret', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = kal; c.bevel_depth = pah; c.bevel_resolution = 3; c.offset = tasma - pah
                for p in sekil:
                    e = c.splines.new('POLY'); e.points.add(len(p) - 1); e.points.foreach_set('co', [v for x, y in p for v in (x, y, 0, 1)]); e.use_cyclic_u = True
                o = bpy.data.objects.new('isaret', c); o.location.z = -0.05 * (1 - cik); o.hide_render = cik < 0.02; o.data.materials.append(mal); self.s.collection.objects.link(o); self.isaretler.append(o)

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
