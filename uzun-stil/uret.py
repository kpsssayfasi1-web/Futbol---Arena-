"""Cycles kareleri: python uret.py levha|kareler|derinlik [--isci i/n] [--cekirdek k] [--yalniz t1,t2] [--takim ad] [--diz 1,2]. Var olan kare yeniden çizilmez."""
import json, math, os, sys, time
import hikaye as H
import numpy as np
from sahne import Sahne, yer

arg = lambda n, d: sys.argv[sys.argv.index('--' + n) + 1] if '--' + n in sys.argv else d
TAKIM = arg('takim', H.TAKIM); C = H.cikti(TAKIM); W, HH = 1920, 1080
DIZ, HAM, _ = H.konumlar()


def pencere_kutusu(s, i):
    """Hamlenin iki karesi, taş boyu, gölge ve savrulan toz payıyla."""
    h = HAM[i]; dx, dy, _ = yon(h); k = [yer(h['nereden']), yer(h['nereye'])] + ([(yer(h['nereye'])[0] + dx * 1.2, yer(h['nereye'])[1] + dy * 1.2)] if h['alma'] else [])
    p = [s.nokta(x + a, y + b, z) for x, y in k for a in (-1.0, 1.0) for b in (-0.8, 1.2) for z in (0, 1.6)] + [s.nokta(x + a, y, 2.8) for x, y in k[:2] for a in (-0.5, 0.5)]
    x, y = [q[0] for q in p], [q[1] for q in p]; return max(0, int(min(x))), max(0, int(min(y))), min(W, int(max(x))), min(HH, int(max(y)))


def yon(h):
    (x0, y0), (x1, y1) = yer(h['nereden']), yer(h['nereye']); l = math.hypot(x1 - x0, y1 - y0); return (x1 - x0) / l, (y1 - y0) / l, l


def durus(o, h, t):
    (x0, y0), (dx, dy, l) = yer(h['nereden']), yon(h); yol, z = H.tas_yeri(h, t); o.location = (x0 + dx * l * yol, y0 + dy * l * yol, z)


def tozla(s, h, t):
    """Tane, cephe kendi yerinden geçince kopar; kopuş anı cephe eğrisinin tersinden bulunur."""
    b = [h['t0'] + (h['t1'] + H.YERLES - h['t0']) * i / 400 for i in range(401)]; c = [H.toz(h, q)[0] for q in b]
    s.toz_kare(H.toz(h, t)[0], lambda pay: (t - np.interp(pay, c, b)) / H.TOZ_SURE)


def bulanik(s, nesneler, f, koy):
    """Kısa pozlama: önceki ve sonraki yarım karenin konumu da verilir."""
    for d in (-1, 0, 1):
        koy((f + d) / H.FPS)
        for o in nesneler: o.keyframe_insert('location', frame=f + d); o.keyframe_insert('rotation_euler', frame=f + d)
    s.s.render.use_motion_blur = True; s.s.render.motion_blur_shutter = 0.45; s.s.frame_set(f)


def temizle(nesneler):
    for o in nesneler: o.animation_data_clear()


def levhalar(s):
    s.bak(**H.GENIS); json.dump([s.nokta(x, y) for x, y in ((-4, -4), (4, -4), (4, 4), (-4, 4))], open(f'{C}/duzlem.json', 'w'))
    json.dump([pencere_kutusu(s, i) for i in range(len(HAM))], open(f'{C}/pencere.json', 'w'))
    is_, n = map(int, arg('isci', '0/1').split('/')); sec = [int(q) for q in arg('diz', '').split(',') if q] or range(len(DIZ))
    for i in list(sec)[is_::n]:
        ad = f'{C}/levha-{i}.exr'
        if os.path.exists(ad): continue
        s.diz(DIZ[i]); t = time.time(); s.ciz(ad + '.exr'); os.replace(ad + '.exr', ad); print(ad[-12:], round(time.time() - t), 'sn', flush=True)


def kamera_kareleri():
    """Kameranın kaydığı bütün kareler ve bunlardan gerçekten çizilecek olanlar; ötekiler ara.py'de hesaplanır."""
    import ara
    t = [f for f in range(int(H.SURE * H.FPS)) if H.parca(f / H.FPS)[0] == 'kamera']; return t, ara.anahtarlar(t[0], t[-1]) if t else []


def derinlikler(s):
    """Ara karesi hesaplanacak bölümlerin keskin derinliği: tek örnek, ışık ve bulanıklık yok."""
    c, r, v = s.s.cycles, s.s.render, s.s.view_layers[0]; c.samples = 1; c.use_denoising = c.use_adaptive_sampling = v.cycles.denoising_store_passes = r.use_motion_blur = False; c.max_bounces = 0; c.pixel_filter_type = 'BOX'; c.filter_width = 0.01
    v.use_pass_z = True; v.use_pass_diffuse_color = v.use_pass_diffuse_direct = v.use_pass_diffuse_indirect = False; import bpy; v.material_override = bpy.data.materials.new('duz')
    hepsi, cizilen = kamera_kareleri(); kurulu = None
    for f in hepsi:
        ad = f'{C}/kare/z{f:05d}.exr'
        if os.path.exists(ad) or (f in cizilen and not {f - 1, f + 1} & set(hepsi) - set(cizilen)): continue
        i = H.parca(f / H.FPS)[1]
        if kurulu != i: s.diz(DIZ[i]); kurulu = i
        s.bak(**{**H.kamera(f / H.FPS), 'aciklik': 0}); s.ciz(ad + '.exr'); os.replace(ad + '.exr', ad)


def kareler(s, liste):
    kurulu = None
    for f in liste:
        t = f / H.FPS; tur, i = H.parca(t); ad = f'{C}/kare/{f:05d}.exr'
        if tur == 'dur' or os.path.exists(ad): continue
        b = time.time()
        if kurulu != (tur, i):
            s.toz_bitir(); s.pencere(None); s.bak(**H.GENIS); s.diz(DIZ[i]); kurulu = (tur, i)
            if tur == 'hamle' and HAM[i]['alma']: s.toz_kur(s.taslar[HAM[i]['nereye']], yon(HAM[i])[:2], i)
        if tur == 'hamle':
            h = HAM[i]; o = s.taslar[h['nereden']]; s.pencere(pencere_kutusu(s, i)); bulanik(s, [o], f, lambda z: durus(o, h, z))
            if s.toz: tozla(s, h, t)
            s.ciz(ad + '.exr'); temizle([o])
        else:
            bulanik(s, [s.kam], f, lambda z: s.bak(**H.kamera(z))); s.bak(**H.kamera(t)); s.ciz(ad + '.exr'); temizle([s.kam])
        os.replace(ad + '.exr', ad); print(f, tur, round(time.time() - b, 1), 'sn', flush=True)


if __name__ == '__main__':
    os.makedirs(f'{C}/kare', exist_ok=True)
    k = int(arg('cekirdek', 4)); y = arg('yalniz', None); an = [round(float(q) * H.FPS) for q in y.split(',')] if y else None
    kur = lambda ornek: (lambda s: (setattr(s.s.render, 'resolution_percentage', int(arg('yuzde', 100))), s)[1])(Sahne(takim=TAKIM, ornek=int(arg('ornek', ornek)), cekirdek=k))      # --yuzde 40: hızlı deneme
    if sys.argv[1] == 'levha': levhalar(kur(40))
    elif sys.argv[1] == 'derinlik': derinlikler(kur(1))
    else:
        i, n = map(int, arg('isci', '0/1').split('/'))
        atla = set.difference(*map(set, kamera_kareleri())); kareler(kur(16), [f for f in an or range(int(H.SURE * H.FPS)) if H.parca(f / H.FPS)[0] != 'dur' and (an or f not in atla)][i::n])
