"""Ham kareler + tahta olayları (isaret.py) + yazı katmanı -> video.
python birlestir.py --veri | --kare 5,12 | --video [--ara 43,56]   (--ara: filmin yalnız o bölümü)"""
import json, math, multiprocessing, os, subprocess, sys
import numpy as np
from PIL import Image
import hikaye as H
import isaret as I
import marka
import pencere as P
import uret as U
from sahne_renk import yer

K, C = H.K, H.CIKTI; W, HH = 1920, 1080


class Film:
    def __init__(s): s.genis = I.Duzlem(H.GENIS); s.konum = (None, None); s.durgun = (None,); s.mat = {}

    # ---- durağan tahta: sahnenin ilk levhası, üstüne her hamlenin boşalan ve dolan kareleri
    def taban(s, i, j, bos=False):
        """i. sahnede j hamleden sonraki ham katmanlar; bos: j. hamlenin taşı kalkmış hâli. Dönen diziler değiştirilmez."""
        from renk import ham_kare
        adim = 2 * j + bos; f = H.film()
        if s.konum[0] != i or s.konum[1] > adim: s.konum = (i, 0); s.ham = [q.copy() for q in ham_kare(U.levha_adi(f['sahne'][i]['diz'][0]))]
        ham = H.sahne_hamleleri(i)
        while s.konum[1] < adim:
            n = s.konum[1]; d = U.hamle_adi(ham[n // 2]); ad = 'ov'[n % 2]
            for q, k in enumerate(json.load(open(f'{d}/kutu.json'))[ad]): P.koy(s.ham, k, ham_kare(f'{d}/{ad}-{q}.exr'))
            s.konum = (i, n + 1)
        return s.ham

    def levha(s, i, j, bos=False):
        """(ham katmanlar, boyanmaya hazır ışık, ekran görüntüsü)"""
        from renk import Isik, ekrana
        if s.durgun[0] != (i, j, bos): h = tuple(q.copy() for q in s.taban(i, j, bos)); s.durgun = ((i, j, bos), h, Isik(h, s.genis), ekrana(marka.koy(h[0], h, H.GENIS)))
        return s.durgun[1:]

    def hamle_karesi(s, h, k):
        """(ham katmanlar, ekran görüntüsü): taşın penceresi boş levhanın üstünde."""
        from renk import ekrana, ham_kare
        d = U.hamle_adi(h); ham, _, g = s.levha(h['sahne'], h['sira'], True); c = [q.copy() for q in ham]; g = g.copy(); kes = [P.koy(c, kutu, ham_kare(f'{d}/{k:03d}-{q}.exr')) for q, kutu in enumerate(json.load(open(f'{d}/kutu.json'))[str(k)])]
        m = marka.koy(c[0], c, H.GENIS)
        for q in kes: g[q] = ekrana(m[q])
        return c, g

    def mat_karesi(s, h, k):
        """Çizilmiş kare ya da iki komşusundan hesaplanan ara kare; ikinci yarı birincinin aynasıdır."""
        import ara
        from renk import ham_kare
        d = U.mat_adi(h); k = min(k, H.KAMERA - k); var = json.load(open(f'{d}/anahtar.json')); ad = lambda q, z='': f'{d}/{z}{q:03d}.exr'
        if k in var: return ham_kare(ad(k))
        ara.sec(h['yakin']); uc = ara.komsu(k, var)
        if (d, uc) not in s.mat: s.mat = {(d, uc): [q for g in uc for q in (ham_kare(ad(g)), ara.derinlik(ad(g, 'z'), g))]}
        ka, za, kb, zb = s.mat[d, uc]; return ara.hesapla(k, *uc, ka, kb, za, zb, ara.derinlik(ad(k, 'z'), k))

    def tahta(s, f, bas=None):
        """Karenin yazısız görüntüsü (ekran rengi)."""
        from renk import Isik, ekrana
        t = f / H.FPS; tur, a, k = H.parca(f) if bas is None else bas
        if tur == 'kamera':
            h = s.mat_karesi(a, k); g = h[0].copy(); top = np.zeros_like(g); an = (-0.18, 0, 0.18)        # kamera kayarken işaretler de tahtayla aynı bulanıklıkta
            for q in an: d = I.Duzlem(H.kamera_k(a['yakin'], k + q)); y, r = Isik(h, d).boya(I.tahta(d, t, a['sahne'])); e = g.reshape(-1, 3).copy(); e[y] = r; top += e.reshape(g.shape) / len(an)
            return ekrana(marka.koy(top, h, H.kamera_k(a['yakin'], k)))
        if tur == 'hamle': sahne = a['sahne']; ham, g = s.hamle_karesi(a, k); isik = Isik(ham, s.genis)
        else: sahne = a; _, isik, g = s.levha(a, k); g = g.copy()
        y, r = isik.boya(I.tahta(s.genis, t, sahne)); g = g.reshape(-1, 3)
        if len(y): g[y] = ekrana(r[None])[0]
        return g.reshape(HH, W, 3)

    def goruntu(s, f):
        u = H.gecis(f)
        if u is None: return s.tahta(f)
        i = H.sahne_no(f)
        if getattr(s, 'eski', (None,))[0] != i: s.eski = (i, s.tahta(f, ('dur', i - 1, len(H.sahne_hamleleri(i - 1)))))       # eski konum bir kez hesaplanır, donuk durur
        return gecir(s.eski[1], s.tahta(f), u)

    def kare(s, f):
        g = s.goruntu(f); k = np.asarray(Image.open(f'{C}/yazi/{f:05d}.png').convert('RGBA'), np.float32); a = k[..., 3:] / 255; g = g * (1 - a) + k[..., :3] * a
        return np.clip(g + 0.5, 0, 255).astype(np.uint8)


EGIM = (np.arange(W)[None] + 0.42 * np.arange(HH)[:, None]).astype(np.float32); EGIM = (EGIM - 430) / (1560 + 0.42 * HH - 430)        # çizgi tahtanın solundan girer, sağından çıkar
PIRINC = np.array((255, 214, 140), np.float32)


def gecir(eski, yeni, u):
    """Bir konumdan ötekine: eğik, pirinç renkli ince bir ışık çizgisi tahtayı soldan sağa geçer, arkasında yeni konum kalır."""
    x = -0.06 + 1.12 * (u * u * (3 - 2 * u) * 0.6 + u * 0.4); d = EGIM - x; a = np.clip(0.5 - d / 0.010, 0, 1)[..., None]; g = yeni * a + eski * (1 - a); guc = min(1, u / 0.12, (1 - u) / 0.12)
    isik = (np.exp(-(d / 0.0028) ** 2) * 0.95 + np.exp(-np.abs(d) / 0.020) * 0.34 + np.where(d < 0, np.exp(d / 0.10), 0) * 0.10)[..., None] * guc; return g + (255 - g) * np.minimum(isik, 1) * (PIRINC / 255)


def _isci(f):
    if not hasattr(_isci, 'film'): _isci.film = Film()
    return _isci.film.kare(f).tobytes()


def rozetler(f):
    """O karede taşın üstünde duran hamle rozeti: iner inmez döner, sıradaki hamle kalkarken kaybolur. Yakın çekimde taşla birlikte büyür."""
    t = f / H.FPS; c = []; i = H.sahne_no(f); ham = H.sahne_hamleleri(i); son = H.film()['sahne'][i]['k1'] / H.FPS
    for n, h in enumerate(ham):
        a, b = h['t1'] + 0.10, ham[n + 1]['t0'] if n + 1 < len(ham) else son - 0.05
        if not a < t < b + 0.15: continue
        x, y = yer(h['nereye']); boy = H.BOY[h['sonra'][h['nereye']][1]]; k = H.kamera(t); p = I.izdusum(k, (x, y, boy * 0.86)); yan = I.izdusum(k, (x - 0.5, y, 0)), I.izdusum(k, (x + 0.5, y, 0)); br = math.dist(*yan)
        c.append(dict(ad=h['deger'], x=p[0] + 0.40 * br, y=p[1] - 0.10 * br, r=0.30 * br, don=min((t - a) / 0.38, 1), a=min(1, (t - a) / 0.08, max(0, (b + 0.15 - t) / 0.15))))
    return c


def adlar(f):
    """O karede görünen taş adları ve ekrandaki yerleri."""
    t = f / H.FPS; c = []; yon = 1 if H.TARAF == 'b' else -1; k = H.kamera(t)
    for q in H.film()['adlar']:
        a, b = q['t0'], q['t1']
        if not a < t < b: continue
        x, y = yer(q['kare']); p = I.izdusum(k, {'on': (x, y + yon * 0.44, 0), 'sag': (x - yon * 0.92, y + yon * 0.25, 0), 'ust': (x, y, H.BOY[q['tas'][1]] + 0.66)}[q['yer']]); c.append(dict(ad=q['ad'], siyah=q['siyah'], x=p[0], y=p[1], a=min(1, (t - a) / 0.30, (b - t) / 0.20)))
    return c


def izleyici_yazi(yazi, sans, siyah):
    """Motorun beyaza göre yazdığı değeri izleyiciye göre yazar: '-0.4' senin 0.4 geride olduğundur, '-M1' rakibin matı."""
    if yazi in ('1-0', '0-1'): return 'MAT'
    if yazi[0] == 'M': return yazi if (sans < 50) == siyah else '\u2212' + yazi
    d = float(yazi) * (-1 if siyah else 1)
    return f'{d:+.1f}'.replace('-', '\u2212') if round(d, 1) else '0.0'


def veri():
    f = H.film(); n = f['kare']; siyah = H.TARAF == 'b'; bar = []; sen = lambda q, t, yeni: dict(sen=round(100 - q['sans'] if siyah else q['sans'], 1), yazi=izleyici_yazi(q['yazi'], q['sans'], siyah), t=t, yeni=yeni)      # bar izleyicinin gözünden
    for i, s in enumerate(f['sahne']):
        bar.append(sen(s['deger'][0], s['k0'] / H.FPS + 0.25 if i else -1, True)); bar += [sen(q, h['t1'], False) for q, h in zip(s['deger'][1:], H.sahne_hamleleri(i))]
    ham = [dict(sahne=h['sahne'], t0=h['t0'], t1=h['t1'], tr=h['tr'], hukum=h['hukum'], deger=h['deger'], no=h['no'], tas=h['renk'] + h['tas'][1].lower()) for h in f['hamle']]; u = lambda q: H.yakinlik(q * H.FPS - H.kamera_basi(h)) if (h := H.mat_ani(q)) else 0
    json.dump(dict(fps=H.FPS, taraf=H.TARAF, kare=n, bolum=f['bolum'], sahne=[dict(t0=s['k0'] / H.FPS + (s['gecis'] / H.FPS) * 0.4, t1=s['k1'] / H.FPS) for s in f['sahne']], bar=bar, ham=ham, soz=f['soz'], kart=f['kart'], bant=f['bant'], abone=f['abone'], sonuc=f['sonuc'], ad=[adlar(q) for q in range(n)], rozet=[rozetler(q) for q in range(n)], yakin=[u(q / H.FPS) for q in range(n + 1)]), open(f'{C}/veri.json', 'w'), ensure_ascii=False)


def video(cikis, ilk, son, ses=None, isci=3):
    """Kareleri hesaplayıp yazar; ses: karışmış ses dosyası (film zamanında)."""
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{HH}', '-r', str(H.FPS), '-i', '-', *(['-ss', str(ilk / H.FPS), '-i', ses, '-c:a', 'aac', '-b:a', '256k', '-shortest'] if ses else []), '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart', cikis], stdin=subprocess.PIPE)
    with multiprocessing.Pool(isci) as h:
        for b in h.imap(_isci, range(ilk, son), chunksize=30): p.stdin.write(b)
    p.stdin.close(); return p.wait()


if __name__ == '__main__':
    arg = lambda n: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else None
    if '--veri' in sys.argv: veri()
    elif '--kare' in sys.argv:
        F = Film(); [Image.fromarray(F.kare(round(float(t) * H.FPS))).save(f'{C}/son-{t}.png') for t in arg('--kare').split(',')]
    else:
        a, b = (round(float(q) * H.FPS) for q in arg('--ara').split(',')) if arg('--ara') else (0, H.film()['kare']); ses = f'{C}/karisim.wav'; sys.exit(video(arg('--cikis') or f"{C}/{H.film()['ad']}.mp4", a, b, ses if os.path.exists(ses) else None, int(arg('--isci') or 3)))
