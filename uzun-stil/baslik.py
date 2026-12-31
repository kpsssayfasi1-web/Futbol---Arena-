"""ŞAH MAT masanın üstünde: tahtanın arkasında, pirinç kaidelerin üstünde duran gerçek harfler. Yalnız harfler ve gölgeleri çizilir, taşların arkasında kalan yer boş
bırakılır; birlestir.py ham kareye ekler. python baslik.py [--isci i/n] [--yalniz t1,t2] [--ornek k]  ->  cikti/baslik/NNNNN.exr"""
import math, os
import bpy
import numpy as np
import hikaye as H, isaret as I
from sahne import KOK, Sahne, _kutu, _malzeme
from sahne_renk import GORUNUM
from uret import C, DIZ, arg, bulanik, temizle

MASA = -0.56
SIRA = [('ŞAH', 84, 328, 1.27), ('MAT', 80, 514, 1.12)]        # yazı, sol alt köşesinin ekrandaki yeri (harfler ayaktayken), harf büyüklüğü
KAIDE, CENGEL = 0.13, 0.42        # kaide boyu ve Ş çengelinin kısalma payı (harf büyüklüğüne oran): çengel kaidenin önüne sığar
YATIK = 74        # harfin son açısı: masa ismi gibi hafif geriye yatar, yüzü ışık alır
BAS, SON = H.MAT_YAZISI[0], H.MAT_YAZISI[1] + 0.30


def masa(k, px, py):
    """Ekran noktasının masadaki karşılığı."""
    m = I.kamera_matrisi(k); m = np.linalg.inv(np.stack([m[:, 0], m[:, 1], m[:, 2] * MASA + m[:, 3]], 1)); q = m @ np.array([px, py, 1.0]); return q[0] / q[2], q[1] / q[2]


def _harf(h, f, lak):
    c = bpy.data.curves.new('h', 'FONT'); c.body = h; c.font = f; c.size = 1.0; o = bpy.data.objects.new('h', c); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update()
    c.extrude = 0.060; c.bevel_depth = 0.016; c.bevel_resolution = 4; c.offset = -0.012; bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.convert(target='MESH'); o = bpy.context.object
    for v in o.data.vertices:
        if v.co.y < -0.02: v.co.y = -0.02 + (v.co.y + 0.02) * CENGEL
    x = min(v.co.x for v in o.data.vertices)
    for v in o.data.vertices: v.co.x -= x
    o.data.materials.append(lak); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(32)); return o, max(v.co.x for v in o.data.vertices)


def kur(ornek, cekirdek):
    """Harfler tahtanın arka kenarına paralel durur, izleyiciye bakar."""
    s = Sahne(ornek=ornek, cekirdek=cekirdek); s.diz(DIZ[-1]); s.s.render.film_transparent = True; k = H.kamera(17.25); zemin = next(o for o in s.s.objects if o.type == 'MESH' and max(o.dimensions) > 100)
    for o in s.s.collection.all_objects:
        if o.type in ('MESH', 'FONT') and o != zemin: o.is_holdout = True
    zemin.is_shadow_catcher = True; y = -1 if H.TARAF == 'b' else 1; lak = _malzeme('harf', GORUNUM['porselen']['siyah'], 0.26, kat=0.9, benek=0.03); f = bpy.data.fonts.load(f'{KOK}/yazi/Poppins-Bold.ttf'); s.sira = []
    for yazi, px, py, boy in SIRA:
        x0, y0 = masa(k, px, py); x, harf = 0.0, []
        for h in yazi:
            o, en = _harf(h, f, lak); o.scale = (boy,) * 3; o.rotation_mode = 'XYZ'; harf.append((o, (x0 + y * x * boy, y0, MASA + KAIDE * boy))); x += en + 0.055
        en = (x - 0.055 + 0.10) * boy; kaide = _kutu('kaide', (en, 0.16 * boy, KAIDE * boy), (x0 + y * (en / 2 - 0.05 * boy), y0, MASA + KAIDE * boy / 2), s.mal['pirinc'], 0.012 * boy, 4); s.sira.append((harf, kaide, x0 - y * 0.05 * boy, en, boy))
    s.don = math.pi if y < 0 else 0; s.yon = y; return s


def durus(s, t):
    """Kaide soldan sağa uzar, harfler arkaya yatık hâlden sırayla ayağa kalkar; sonunda aynı yolla geri yatarlar."""
    a, b = H.MAT_YAZISI
    for m, (harf, kaide, x0, en, boy) in enumerate(s.sira):
        u = min(H.yumusak((t - a - 0.12 * m) / 0.40), H.yumusak((b + 0.27 - t) / 0.20)); kaide.scale.x = max(u, 0.001); kaide.location.x = x0 + s.yon * en * u / 2; kaide.hide_render = u < 0.01
        for n, (o, (x, y, z)) in enumerate(harf):
            q = min(H.yumusak((t - a - 0.14 - 0.12 * m - 0.09 * n) / 0.46), H.yumusak((b + 0.16 - 0.03 * (2 - n) - t) / 0.32)); o.rotation_euler = (math.radians(YATIK * q), 0, s.don); o.location = (x, y, z - (1 - q) * KAIDE * boy); o.hide_render = q <= 0.01


if __name__ == '__main__':
    os.makedirs(f'{C}/baslik', exist_ok=True); s = kur(int(arg('ornek', 28)), int(arg('cekirdek', 2))); y = arg('yalniz', None); i, n = map(int, arg('isci', '0/1').split('/')); nesne = [s.kam] + [o for q in s.sira for o in [q[1]] + [h[0] for h in q[0]]]
    for f in ([round(float(q) * H.FPS) for q in y.split(',')] if y else range(math.ceil(BAS * H.FPS), int(SON * H.FPS) + 1))[i::n]:
        ad = f'{C}/baslik/{f:05d}.exr'; t = f / H.FPS
        if os.path.exists(ad) and not y: continue
        def koy(z): s.bak(**dict(H.kamera(z), aciklik=0)); durus(s, z)
        s.pencere(H.BASLIK_PENCERE); bulanik(s, nesne, f, koy); koy(t); s.ciz(ad + '.exr'); temizle(nesne); os.replace(ad + '.exr', ad); print(f, flush=True)
