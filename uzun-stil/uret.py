"""Cycles kareleri: python uret.py levha|isaret|kareler [--isci i/n] [--cekirdek k] [--yalniz t1,t2]. Var olan kare yeniden çizilmez."""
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
    p = [s.nokta(yer(q)[0] + a, yer(q)[1] + b, z) for q in k for a in (-1.0, 1.0) for b in (-0.8, 1.2) for z in (0, 1.6)] + [s.nokta(yer(q)[0] + a, yer(q)[1], 2.8) for q in k[:2] for a in (-0.5, 0.5)]
    x, y = [q[0] for q in p], [q[1] for q in p]; return max(0, int(min(x))), max(0, int(min(y))), min(W, int(max(x))), min(HH, int(max(y)))


def yon(h):
    (x0, y0), (x1, y1) = yer(h['nereden']), yer(h['nereye']); l = math.hypot(x1 - x0, y1 - y0); return (x1 - x0) / l, (y1 - y0) / l, l


def bakis(o): return {'n': AT_YONU, 'b': FIL_YONU}.get(o.name[1].lower(), {}).get(o.name[0], 0)


def durus(o, h, t):
    """Oynayan taş: baştan tutulmuş gibi sallanır (eğim merkezi taşın başı)."""
    (x0, y0), (dx, dy, l) = yer(h['nereden']), yon(h); yol, z, e, don = H.tas_yeri(h, t); geri = 0.8 * math.sin(e)
    o.location = (x0 + dx * (l * yol - geri), y0 + dy * (l * yol - geri), z)
    o.rotation_euler = (Matrix.Rotation(e, 3, (-dy, dx, 0)) @ Matrix.Rotation(bakis(o) + don, 3, 'Z')).to_euler('XYZ', o.rotation_euler)


def durus_alinan(o, h, t):
    """Alınan taş: hareket yönünde itilir, uzak kenarı üstünde devrilir ve tahtaya batar."""
    (x, y), (dx, dy, _) = yer(h['nereye']), yon(h); dev, it, bat = H.alinan(h, t); e = 1.05 * dev; r = 0.28; ileri = it + r - r * math.cos(e)
    o.location = (x + dx * ileri, y + dy * ileri, r * math.sin(e) - bat); o.rotation_euler = (Matrix.Rotation(e, 3, (-dy, dx, 0)) @ Matrix.Rotation(bakis(o), 3, 'Z')).to_euler('XYZ', o.rotation_euler)


def bulanik(s, nesneler, f, koy):
    """Kısa pozlama: önceki ve sonraki yarım karenin konumu da verilir."""
    for d in (-1, 0, 1):
        koy((f + d) / H.FPS)
        for o in nesneler: o.keyframe_insert('location', frame=f + d); o.keyframe_insert('rotation_euler', frame=f + d)
    s.s.render.use_motion_blur = True; s.s.render.motion_blur_shutter = 0.45; s.s.frame_set(f)


def temizle(nesneler):
    for o in nesneler: o.animation_data_clear()


def isaret_plani(s):
    """Bütün farklı işaret durumları bir kez çizilir: {ad: (diziliş, durum, pencere)}."""
    c = {}
    for f in range(int(H.SURE * H.FPS)):
        t = f / H.FPS; tur, i = H.parca(t); d = H.isaretler(t)
        if tur != 'dur' or not d: continue
        k = [y for q in d for y in q[1:3 if q[0] == 'ok' else 2]]; p = [s.nokta(yer(q)[0] + a, yer(q)[1] + b, z) for q in k for a in (-0.7, 0.7) for b in (-0.7, 0.7) for z in (0, 1.2)]
        x, y = [q[0] for q in p], [q[1] for q in p]; c[H.isaret_adi(i, d)] = (i, d, (max(0, int(min(x))), max(0, int(min(y))), min(W, int(max(x))), min(HH, int(max(y)))))
    return c


def levhalar(s):
    s.bak(**H.GENIS); json.dump([s.nokta(x, y) for x, y in ((-4, -4), (4, -4), (4, 4), (-4, 4))], open(f'{C}/duzlem.json', 'w'))
    json.dump([pencere_kutusu(s, i) for i in range(len(HAM))], open(f'{C}/pencere.json', 'w')); json.dump({k: v[2] for k, v in isaret_plani(s).items()}, open(f'{C}/isaret.json', 'w'))
    is_, n = map(int, arg('isci', '0/1').split('/'))
    for i in range(is_, len(DIZ), n):
        ad = f'{C}/levha-{i}.png'
        if os.path.exists(ad): continue
        s.diz(DIZ[i]); s.boya(H.kare_rengi(H.durgun_an(i))); t = time.time(); s.ciz(ad); print(ad[-12:], round(time.time() - t), 'sn', flush=True)


def isaretler(s, yalniz=None):
    is_, n = map(int, arg('isci', '0/1').split('/')); s.bak(**H.GENIS); kurulu = None
    for ad, (i, d, kutu) in list(isaret_plani(s).items())[is_::n]:
        yol = f'{C}/isaret/{ad}.png'
        if os.path.exists(yol) or (yalniz and ad not in yalniz): continue
        b = time.time()
        if kurulu != i: s.diz(DIZ[i]); s.boya(H.kare_rengi(H.durgun_an(i))); kurulu = i
        s.isaret(d); s.pencere(kutu); s.ciz(yol + '.png'); os.replace(yol + '.png', yol); print(ad, 'isaret', round(time.time() - b, 1), 'sn', flush=True)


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
            if al: al.hide_render = H.alinan(h, t)[2] > 1.7; bulanik(s, [al], f, lambda z: durus_alinan(al, h, z))
            s.ciz(ad + '.png'); temizle([o] + ([al] if al else []))
        else:
            bulanik(s, [s.kam], f, lambda z: s.bak(**H.kamera(z))); s.bak(**H.kamera(t)); s.ciz(ad + '.png'); temizle([s.kam])
        os.replace(ad + '.png', ad); print(f, tur, round(time.time() - b, 1), 'sn', flush=True)


if __name__ == '__main__':
    for d in ('kare', 'isaret'): os.makedirs(f'{C}/{d}', exist_ok=True)
    k = int(arg('cekirdek', 4)); y = arg('yalniz', None); an = [round(float(q) * H.FPS) for q in y.split(',')] if y else None
    kur = lambda ornek: (lambda s: (setattr(s.s.render, 'resolution_percentage', int(arg('yuzde', 100))), s)[1])(Sahne(ornek=int(arg('ornek', ornek)), cekirdek=k))      # --yuzde 40: hızlı deneme
    if sys.argv[1] == 'levha': levhalar(kur(40))
    elif sys.argv[1] == 'isaret': isaretler(kur(28), an and {H.isaret_adi(H.parca(f / H.FPS)[1], H.isaretler(f / H.FPS)) for f in an})
    else:
        i, n = map(int, arg('isci', '0/1').split('/'))
        kareler(kur(16), [f for f in an or range(int(H.SURE * H.FPS)) if H.parca(f / H.FPS)[0] != 'dur'][i::n])
