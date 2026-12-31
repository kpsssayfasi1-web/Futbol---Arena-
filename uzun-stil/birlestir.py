"""Ham kareler + tahta olayları (isaret.py) + yazı katmanı -> video.
python birlestir.py --veri | --kare 5,12 | --video"""
import functools, json, math, multiprocessing, os, subprocess, sys
import numpy as np
from PIL import Image
import hikaye as H
import isaret as I
import marka
from sahne_renk import yer

K = os.path.dirname(os.path.abspath(__file__)); C = f'{K}/cikti'; W, HH = 1920, 1080
MAT_YERI = 5.1, -0.56, (150, 1098)      # dev yazı: tahtanın ortasından uzaklığı, tabanı, iki kelimenin ekrandaki sol ucu (şah ile vezir aralarında kalır); perspektif sağdakini büyüttüğü için MAT katmanda küçük yazılır
DIZ, HAM, _ = H.konumlar(); BOY = dict(P=0.88, N=1.42, B=1.40, R=1.14, Q=1.55, K=2.05)


class Film:
    def __init__(s): s.pen = json.load(open(f'{C}/pencere.json')); s.durgun = (None,); s.genis = I.Duzlem(H.GENIS)

    def levha(s, i):
        from renk import Isik, ekrana, ham_kare
        if s.durgun[0] != i: h = ham_kare(f'{C}/levha-{i}.exr'); s.durgun = (i, h, Isik(h, s.genis), ekrana(marka.koy(h[0], h, H.GENIS)))
        return s.durgun[1:]

    def pencere(s, i, ad):
        """Çizilen pencereyi durağan levhanın ham ışığına koyar; kenarı yumuşak karışır, dikiş görünmez. Blender yuvarlarken üstten satır eksiltir, alt kenar sabittir."""
        from renk import ham_kare
        x0, _, _, y1 = s.pen[i]; r = ham_kare(ad); h, w = r[2].shape; y0 = y1 - h; n = 26; kes = (slice(y0, y1), slice(x0, x0 + w))
        u = np.minimum(np.arange(w) + (n if x0 == 0 else 0), np.arange(w)[::-1] + (n if x0 + w == W else 0)) / n; v = np.minimum(np.arange(h) + (n if y0 == 0 else 0), np.arange(h)[::-1] + (n if y1 == HH else 0)) / n
        a = np.clip(np.minimum(*np.meshgrid(u, v)), 0, 1).astype(np.float32); c = []
        for g, q in zip(s.levha(i)[0], r): g = g.copy(); m = a[..., None] if g.ndim == 3 else a; g[kes] = g[kes] * (1 - m) + q * m; c.append(g)
        c[0] = marka.koy(c[0], c, H.GENIS); return tuple(c), kes

    def dev_yazi(s, g, masa, f):
        """Tahtanın arkasında duran yazı: yalnız boş masanın göründüğü yere, masanın ışığı ve gölgesiyle basılır; taşlar önünde kalır."""
        ad = f'{C}/yazi/arka-{f:05d}.png'
        if H.MAT_STILI != 'dev' or not H.MAT_YAZISI[0] <= f / H.FPS <= H.MAT_YAZISI[1]: return g
        k = np.asarray(Image.open(ad).convert('RGBA'), np.float32); a = k[..., 3:] / 255 * masa[..., None]; isik = np.clip(g.mean(-1, keepdims=True) / 196, 0.35, 1.12); return g * (1 - a) + k[..., :3] * isik * a

    def tahta(s, f):
        from renk import Isik, ekrana, ham_kare
        t = f / H.FPS; tur, i = H.parca(t); ad = f'{C}/kare/{f:05d}.exr'
        if tur == 'kamera':
            h = ham_kare(ad); g = h[0].copy(); a = [t + q / H.FPS for q in ((-0.18, 0, 0.18) if H.kamera(t - 0.01) != H.kamera(t + 0.01) else (0,))]; top = np.zeros_like(g)        # kamera kayarken işaretler de tahtayla aynı bulanıklıkta
            for q in a: d = I.Duzlem(H.kamera(q)); y, r = Isik(h, d).boya(I.tahta(d, t)); k = g.reshape(-1, 3).copy(); k[y] = r; top += k.reshape(g.shape) / len(a)
            return s.dev_yazi(ekrana(marka.koy(top, h, H.kamera(t))), h[4], f)
        if tur == 'hamle': h, kes = s.pencere(i, ad); g = s.levha(i)[2].copy(); g[kes] = ekrana(h[0][kes]); isik = Isik(h, s.genis)
        else: _, isik, g = s.levha(i); g = g.copy()
        y, r = isik.boya(I.tahta(s.genis, t)); g = g.reshape(-1, 3)
        if len(y): g[y] = ekrana(r[None])[0]
        return g.reshape(HH, W, 3)

    def kare(s, f):
        g = s.tahta(f); k = np.asarray(Image.open(f'{C}/yazi/{f:05d}.png').convert('RGBA'), np.float32); a = k[..., 3:] / 255; g = g * (1 - a) + k[..., :3] * a
        return np.clip(g + 0.5, 0, 255).astype(np.uint8)


def _isci(f):
    if not hasattr(_isci, 'film'): _isci.film = Film()
    return _isci.film.kare(f).tobytes()


def rozetler(f):
    """O karede taşın üstünde duran hamle rozeti: iner inmez döner, sıradaki hamle kalkarken kaybolur. Yakın çekimde taşla birlikte büyür."""
    t = f / H.FPS; c = []
    for i, h in enumerate(HAM):
        a, b = h['t1'] + 0.10, HAM[i + 1]['t0'] if i + 1 < len(HAM) else 1e9
        if not a < t < b + 0.15: continue
        x, y = yer(h['nereye']); boy = BOY[DIZ[i + 1][h['nereye']][1]]; k = H.kamera(t); p, q = I.izdusum(k, (x, y, boy * 0.86)), I.izdusum(k, (x, y, 0)); yan = I.izdusum(k, (x - 0.5, y, 0)), I.izdusum(k, (x + 0.5, y, 0)); br = math.dist(*yan)
        c.append(dict(ad=h['deger'], x=p[0] + 0.40 * br, y=p[1] - 0.10 * br, r=0.30 * br, don=min((t - a) / 0.38, 1), a=min(1, (t - a) / 0.08, max(0, (b + 0.15 - t) / 0.15))))
    return c


def adlar(f):
    """O karede görünen taş adları ve ekrandaki yerleri."""
    t = f / H.FPS; c = []; yon = 1 if H.TARAF == 'b' else -1; k = H.kamera(t)
    for kare, ad, siyah, yeri, a, b in H.AD:
        if not a < t < b: continue
        x, y = yer(kare); boy = BOY[next(d[kare][1] for d in reversed(DIZ) if kare in d and (d[kare][0] == 'b') == siyah)]; p = I.izdusum(k, {'on': (x, y + yon * 0.44, 0), 'sag': (x - yon * 0.92, y + yon * 0.25, 0), 'ust': (x, y, boy + 0.66)}[yeri]); c.append(dict(ad=ad, siyah=siyah, x=p[0], y=p[1], a=min(1, (t - a) / 0.30, (b - t) / 0.20)))
    return c


def mat_duzlemi(f):
    """Dev yazının durduğu dikey yüzey (tahtanın arkası): her kelimenin sol alt köşesi ile 1/100 birimlik yatay ve dikey adımların ekran karşılığı."""
    yon = 1 if H.TARAF == 'b' else -1; k = H.kamera(f / H.FPS); c = []
    for x in _mat_solu(): p = _arka(k, x); c.append([p.tolist(), ((_arka(k, x - yon * 3) - p) / 300).tolist(), ((p - _arka(k, x, 2)) / 200).tolist()])
    return c


def _arka(k, x, boy=0): return np.array(I.izdusum(k, (x, (-1 if H.TARAF == 'b' else 1) * MAT_YERI[0], MAT_YERI[1] + boy)))


@functools.lru_cache(maxsize=1)
def _mat_solu():
    """Kelimelerin sol ucunun tahtadaki karşılığı: yakın çekimin ortasında istenen ekran sütununa denk gelir."""
    k = H.kamera(17.3); x = np.linspace(-8, 8, 1601); e = np.array([_arka(k, q)[0] for q in x]); return [float(x[np.argmin(np.abs(e - px))]) for px in MAT_YERI[2]]


def izleyici_yazi(yazi, sans, siyah):
    """Motorun beyaza göre yazdığı değeri izleyiciye göre yazar: '-0.4' senin 0.4 geride olduğundur, '-M1' rakibin matı."""
    if yazi in ('1-0', '0-1'): return yazi
    if yazi[0] == 'M': return yazi if (sans < 50) == siyah else '\u2212' + yazi
    d = float(yazi) * (-1 if siyah else 1)
    return f'{d:+.1f}'.replace('-', '\u2212') if round(d, 1) else '0.0'


def veri():
    n = int(H.SURE * H.FPS); u = lambda t: (H.GENIS['uzak'] - H.kamera(t)['uzak']) / (H.GENIS['uzak'] - H.YAKIN['uzak'])
    D = json.load(open(f'{K}/deger.json')); siyah = H.TARAF == 'b'; sen = lambda q: dict(sen=100 - q['sans'] if siyah else q['sans'], yazi=izleyici_yazi(q['yazi'], q['sans'], siyah), hukum=q.get('hukum', ''), deger=H.HUKUM.get(q.get('hukum'), ''))      # bar izleyicinin gözünden
    json.dump(dict(fps=H.FPS, taraf=H.TARAF, baslik=H.BASLIK, mat=H.MAT_YAZISI, mat_stil=H.MAT_STILI, mat_duz=[mat_duzlemi(f) for f in range(n + 1)], ad=[adlar(f) for f in range(n)], bar=[dict(sen(D['ilk']), t=-1)] + [dict(sen(q), t=h['t1']) for q, h in zip(D['hamle'], HAM)], kare=n, soz=H.SOZ, ham=[dict(h, hukum=q.get('hukum', ''), tas=h['renk'] + DIZ[i][h['nereden']][1].lower()) for i, (h, q) in enumerate(zip(HAM, D['hamle']))], rozet=[rozetler(f) for f in range(n)], yakin=[u(i / H.FPS) for i in range(n + 1)]), open(f'{C}/veri.json', 'w'), ensure_ascii=False)


if __name__ == '__main__':
    if '--veri' in sys.argv: veri()
    elif '--kare' in sys.argv:
        F = Film(); [Image.fromarray(F.kare(round(float(t) * H.FPS))).save(f'{C}/son-{t}.png') for t in sys.argv[-1].split(',')]
    else:
        json.dump(dict(dur=H.SURE, events=[dict(t=h['t1'], v=1.0, heavy=0.8 if h['deger'] == 'mat' else 0.6 if h['alma'] else 0, pan=0) for h in HAM]), open(f'{C}/olay.json', 'w')); subprocess.run([sys.executable, f'{K}/sfx.py', f'{C}/olay.json', f'{C}/ses.wav'], check=True)
        p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{HH}', '-r', str(H.FPS), '-i', '-', '-i', f'{C}/ses.wav', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', f'{C}/uzun-stil-demo.mp4'], stdin=subprocess.PIPE)
        with multiprocessing.Pool(3) as h:
            for b in h.imap(_isci, range(int(H.SURE * H.FPS)), chunksize=13): p.stdin.write(b)
        p.stdin.close(); sys.exit(p.wait())
