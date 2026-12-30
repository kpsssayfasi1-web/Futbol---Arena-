"""Cycles kareleri: python uret.py levha|kareler [--isci i/n] [--cekirdek k] [--yalniz t1,t2]. Var olan kare yeniden çizilmez."""
import json, math, os, sys, time
import hikaye as H
from sahne import Sahne, yer, AT_YONU, FIL_YONU
from mathutils import Matrix

C = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cikti'); W, HH = 1920, 1080
arg = lambda n, d: sys.argv[sys.argv.index('--' + n) + 1] if '--' + n in sys.argv else d
DIZ, HAM, _ = H.konumlar()


def pencere_kutusu(s, i):
    """Hamlenin değdiği bütün kareler (önceki hamlenin sönen kareleri dahil), taş boyu ve gölge payıyla."""
    h = HAM[i]; k = [h['nereden'], h['nereye']] + ([HAM[i - 1]['nereden'], HAM[i - 1]['nereye']] if i else [])
    p = [s.nokta(yer(q)[0] + a, yer(q)[1] + b, z) for q in k for a in (-1.0, 1.0) for b in (-0.8, 1.2) for z in (0, 1.6)] + [s.nokta(*yer(q), 2.5) for q in k[:2]]
    x, y = [q[0] for q in p], [q[1] for q in p]; return max(0, int(min(x))), max(0, int(min(y))), min(W, int(max(x))), min(HH, int(max(y)))


def durus(o, h, t):
    (x0, y0), (x1, y1) = yer(h['nereden']), yer(h['nereye']); yol, z, e = H.tas_yeri(h, t); l = math.hypot(x1 - x0, y1 - y0); dx, dy = (x1 - x0) / l, (y1 - y0) / l
    yaw = {'n': AT_YONU, 'b': FIL_YONU}.get(o.name[1].lower(), {}).get(o.name[0], 0)
    o.location = (x0 + (x1 - x0) * yol, y0 + (y1 - y0) * yol, z); o.rotation_euler = (Matrix.Rotation(e, 3, (-dy, dx, 0)) @ Matrix.Rotation(yaw, 3, 'Z')).to_euler('XYZ')


def bulanik(s, nesneler, f, koy):
    """Kısa pozlama: önceki ve sonraki yarım karenin konumu da verilir."""
    for d in (-1, 0, 1):
        koy((f + d) / H.FPS)
        for o in nesneler: o.keyframe_insert('location', frame=f + d); o.keyframe_insert('rotation_euler', frame=f + d)
    s.s.render.use_motion_blur = True; s.s.render.motion_blur_shutter = 0.35; s.s.frame_set(f)


def temizle(nesneler):
    for o in nesneler: o.animation_data_clear()


def levhalar(s):
    s.bak(**H.GENIS); json.dump([s.nokta(x, y) for x, y in ((-4, -4), (4, -4), (4, 4), (-4, 4))], open(f'{C}/duzlem.json', 'w'))
    json.dump([pencere_kutusu(s, i) for i in range(len(HAM))], open(f'{C}/pencere.json', 'w'))
    anlar = [0] + [h['t1'] + 1.0 for h in HAM]; is_ = int(arg('isci', '0/1').split('/')[0]); n = int(arg('isci', '0/1').split('/')[1])
    for i in range(len(DIZ) + 1):
        if i % n != is_: continue
        bos = i == len(DIZ); s.diz({} if bos else DIZ[i]); s.boya({} if bos else H.kare_rengi(anlar[i]))
        ad = f'{C}/levha-{"bos" if bos else i}.png'
        if not os.path.exists(ad): t = time.time(); s.ciz(ad); print(ad[-12:], round(time.time() - t), 'sn', flush=True)
        if not bos: s.maske(f'{C}/maske-{i}.png')


def kareler(s, liste):
    kurulu = None
    for f in liste:
        t = f / H.FPS; tur, i = H.parca(t); ad = f'{C}/kare/{f:05d}.png'
        if tur == 'dur' or os.path.exists(ad): continue
        b = time.time()
        if kurulu != (tur, i): s.pencere(None); s.bak(**H.GENIS); s.diz(DIZ[i]); kurulu = (tur, i)
        s.boya(H.kare_rengi(t))
        if tur == 'hamle':
            h = HAM[i]; o = s.taslar[h['nereden']]; al = s.taslar.get(h['nereye']); s.pencere(pencere_kutusu(s, i)); bulanik(s, [o], f, lambda z: durus(o, h, z))
            if al: al.location.z = -1.75 * H.alinan_inis(h, t); al.hide_render = H.alinan_inis(h, t) > 0.99
            s.ciz(ad + '.png'); temizle([o])
        else:
            bulanik(s, [s.kam], f, lambda z: s.bak(**H.kamera(z))); s.kam.data.shift_x, s.kam.data.shift_y = H.kamera(t)['kay']; s.ciz(ad + '.png'); temizle([s.kam])
        os.replace(ad + '.png', ad); print(f, tur, round(time.time() - b, 1), 'sn', flush=True)


if __name__ == '__main__':
    os.makedirs(f'{C}/kare', exist_ok=True); k = int(arg('cekirdek', 4))
    if sys.argv[1] == 'levha': levhalar(Sahne(ornek=int(arg('ornek', 40)), cekirdek=k))
    else:
        i, n = map(int, arg('isci', '0/1').split('/')); y = arg('yalniz', None); tum = [round(float(q) * H.FPS) for q in y.split(',')] if y else range(int(H.SURE * H.FPS))
        kareler(Sahne(ornek=int(arg('ornek', 16)), cekirdek=k), [f for f in tum if H.parca(f / H.FPS)[0] != 'dur'][i::n])
