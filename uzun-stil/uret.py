"""Cycles kareleri: python uret.py [--isler] [--sahne 1,3] [--ilk 2,3] [--ornek n --yuzde p]. Var olan kare yeniden çizilmez; yarıda kalırsa kaldığı yerden sürer.

Her şey içeriğine göre saklanır (cikti/c/<anahtar>): aynı konum, aynı hamle ve aynı mat bir kez çizilir.
  levha   bir sahnenin ilk konumu, tam kare
  hamle   o: taşsız tahta, NNN: o karede değişen yerler, v: hamleden sonrası (maske, pencereler, çizimler; bkz. pencere.py)
  mat     yakın çekimin ilk yarısı (ikinci yarı aynası); bütün kareler çizilir"""
import hashlib, json, math, os, sys, time
import numpy as np
import hikaye as H, pencere as P
from sahne_renk import yer

C = f'{H.CIKTI}/c'; SURUM = 3
arg = lambda n, d: sys.argv[sys.argv.index('--' + n) + 1] if '--' + n in sys.argv else d
anahtar = lambda *v: hashlib.sha1(json.dumps([SURUM, *v], sort_keys=True).encode()).hexdigest()[:14]
levha_adi = lambda diz: f'{C}/levha-{anahtar(diz)}.exr'
hamle_adi = lambda h: f"{C}/hamle-{anahtar(h['once'], h['san'], h['n'], h['kuyruk'])}"
mat_adi = lambda h: f"{C}/mat-{anahtar(h['sonra'], h['yakin'])}"
YARI = H.KAMERA // 2


def yon(h):
    (x0, y0), (x1, y1) = yer(h['nereden']), yer(h['nereye']); l = math.hypot(x1 - x0, y1 - y0); return (x1 - x0) / l, (y1 - y0) / l, l


def konum(h, t): (x0, y0), (dx, dy, l) = yer(h['nereden']), yon(h); yol, z = H.tas_yeri(h, t); return x0 + dx * l * yol, y0 + dy * l * yol, z


def bulanik(s, nesneler, f, koy):
    """Kısa pozlama: önceki ve sonraki yarım karenin konumu da verilir."""
    for d in (-1, 0, 1):
        koy(f + d)
        for o in nesneler: o.keyframe_insert('location', frame=f + d); o.keyframe_insert('rotation_euler', frame=f + d)
    s.s.render.use_motion_blur = True; s.s.render.motion_blur_shutter = 0.45; s.s.frame_set(f)


def temizle(s, nesneler):
    for o in nesneler: o.animation_data_clear()
    s.s.render.use_motion_blur = False


def ornek(s, n): s.s.cycles.samples = int(arg('ornek', n))


def parcali(s, yol, kutular):
    """Pencereleri tek tek çizer: yol-0.exr, yol-1.exr."""
    for i, k in enumerate(kutular): s.pencere(k); s.ciz(f'{yol}-{i}.exr')
    s.pencere(None)


def levha(s, diz):
    ad = levha_adi(diz)
    if os.path.exists(ad): return
    ornek(s, 40); s.pencere(None); s.bak(**H.GENIS); s.diz(diz); s.ciz(ad + '.exr'); os.replace(ad + '.exr', ad)


def olc(s):
    """Sahnenin 1/5 boyda bütün çizimi: yalnız neyin değiştiğini bulmak için."""
    import OpenEXR
    r = s.s.render; n, y = s.s.cycles.samples, r.resolution_percentage; s.s.cycles.samples, r.resolution_percentage = 8, 100 // P.KUCUK; s.pencere(None); ad = f'{C}/olcum-{os.getpid()}.exr'; s.ciz(ad); s.s.cycles.samples, r.resolution_percentage = n, y
    p = {q.name().split('.', 1)[1]: q for q in OpenEXR.File(ad).parts}['Combined'].channels; return (next(iter(p.values())).pixels if len(p) == 1 else np.stack([k.pixels for k in p.values()], -1))[..., :3].astype(np.float32)


def yama(s, d, k, bos):
    """O anki sahnenin taşsız tahtadan (bos: küçük çizim) farklı yerlerini tam kalitede çizer: k.npy maske, k.json pencereler, k-i.exr."""
    if os.path.exists(f'{d}/{k}.json'): return
    m = P.maske(olc(s), bos); L = P.kutular(m); np.save(f'{d}/{k}.npy', np.packbits(m, axis=1)); parcali(s, f'{d}/{k}', L); json.dump(L, open(f'{d}/{k}.json', 'w'))


def hamle(s, h):
    """Taban: hareket eden (ve alınan) taşın olmadığı tahta. o: taban, hamleden önceki tahtaya göre; NNN: o kare, v: hamleden sonrası, ikisi de tabana göre."""
    d = hamle_adi(h)
    if os.path.exists(f'{d}/tamam'): return
    os.makedirs(d, exist_ok=True); s.pencere(None); s.bak(**H.GENIS); son = h['n'] + h['kuyruk']; s.diz(h['once']); o = s.taslar[h['nereden']]; kurban = s.taslar[h['nereye']] if h['alma'] else None
    ornek(s, 40); once = olc(s); o.hide_render = True
    if kurban: kurban.hide_render = True
    bos = olc(s); yama(s, d, 'o', once); o.hide_render = False; ornek(s, 16); yeni = None
    if kurban: kurban.hide_render = False; s.toz_kur(kurban, yon(h)[:2], int(anahtar(h['san']), 16) % 9999)
    b = [h['t0'] + (h['t1'] + H.YERLES - h['t0']) * i / 400 for i in range(401)]; c = [H.toz(h, q)[0] for q in b]
    for k in range(1, son):
        if os.path.exists(f'{d}/{k:03d}.json'): continue
        an = h['t0'] + k / H.FPS
        if kurban: s.toz_kare(H.toz(h, an)[0], lambda pay: (an - np.interp(pay, c, b)) / H.toz_sure(h))
        if k >= h['n'] and h['terfi']:
            if yeni is None: o.hide_render = True; yeni = s.tas(h['sonra'][h['nereye']], h['nereye'])
            yeni.scale = (H.dogus(k - h['n']),) * 3
        bulanik(s, [o], k, lambda q: setattr(o, 'location', konum(h, h['t0'] + q / H.FPS))); yama(s, d, f'{k:03d}', bos); temizle(s, [o])
    s.toz_bitir()
    if yeni: import bpy; bpy.data.objects.remove(yeni, do_unlink=True)
    ornek(s, 40); s.diz(h['sonra']); yama(s, d, 'v', bos); open(f'{d}/tamam', 'w').close()


def yama_oku(d, k):
    """(pencereler, çizimleri, örtü): pencere.koy'un girdisi."""
    from renk import ham_kare
    L = json.load(open(f'{d}/{k}.json')); return L, [ham_kare(f'{d}/{k}-{i}.exr') for i in range(len(L))], P.ortu(np.unpackbits(np.load(f'{d}/{k}.npy'), axis=1, count=P.W // P.KUCUK).astype(bool))


def mat(s, h):
    """Gidişin bütün kareleri. --ara: yavaş kayan karelerin bir kısmı çizilmez, ara.py hesaplar (daha hızlı; kenarlarda küçük fark, yalnız deneme için)."""
    import ara
    d = mat_adi(h)
    if os.path.exists(f'{d}/tamam'): return
    os.makedirs(d, exist_ok=True); ara.sec(h['yakin']); cizilen = ara.anahtarlar(1, YARI) if '--ara' in sys.argv else list(range(1, YARI + 1)); json.dump(cizilen, open(f'{d}/anahtar.json', 'w')); s.pencere(None); s.diz(h['sonra']); ornek(s, 16)
    for k in cizilen:
        ad = f'{d}/{k:03d}.exr'
        if os.path.exists(ad): continue
        bulanik(s, [s.kam], k, lambda q: s.bak(**H.kamera_k(h['yakin'], q))); s.bak(**H.kamera_k(h['yakin'], k)); s.ciz(ad + '.exr'); temizle(s, [s.kam]); os.replace(ad + '.exr', ad)
    with s.derinlik_kipi():
        for k in range(1, YARI + 1):
            ad = f'{d}/z{k:03d}.exr'
            if os.path.exists(ad) or (k in cizilen and not {k - 1, k + 1} - set(cizilen)): continue
            s.bak(**{**H.kamera_k(h['yakin'], k), 'aciklik': 0}); s.ciz(ad + '.exr'); os.replace(ad + '.exr', ad)
    open(f'{d}/tamam', 'w').close()


def isler():
    """Filmin çizim işleri, sırayla ve tekrarsız: (ad, işlev, veri)."""
    f = H.film(); oncelik = [int(q) for q in arg('ilk', '').split(',') if q]; yalniz = [int(q) for q in arg('sahne', '').split(',') if q]; no = [i for i in oncelik + [i for i in range(len(f['sahne'])) if i not in oncelik] if not yalniz or i in yalniz]; c, var = [], set()
    for i in no:
        L = [(levha_adi(f['sahne'][i]['diz'][0]), levha, f['sahne'][i]['diz'][0])]
        for h in H.sahne_hamleleri(i): L += [(hamle_adi(h), hamle, h)] + ([(mat_adi(h), mat, h)] if h['mat'] else [])
        for ad, g, v in L:
            if ad not in var: var.add(ad); c.append((ad, g, v, i))
    return c


if __name__ == '__main__':
    L = isler(); biten = lambda ad: os.path.exists(ad) if ad.endswith('.exr') else os.path.exists(ad + '/tamam')
    if '--isler' in sys.argv:
        for g in (levha, hamle, mat): q = [a for a, b, *_ in L if b is g]; print(g.__name__, sum(map(biten, q)), '/', len(q))
        sys.exit()
    os.makedirs(C, exist_ok=True); from sahne import Sahne
    s = Sahne(ornek=16, cekirdek=int(arg('cekirdek', 4))); s.s.render.resolution_percentage = int(arg('yuzde', 100))
    for n, (ad, g, v, i) in enumerate(L):
        if biten(ad): continue
        b = time.time(); g(s, v); print(f"{n + 1}/{len(L)} {g.__name__} sahne {i} {v.get('san', '') if g is not levha else ''} {time.time() - b:.0f} sn", flush=True)
