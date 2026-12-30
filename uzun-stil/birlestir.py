"""Levha + hareket kareleri + kakma oklar + yazı katmanı -> video.
python birlestir.py --veri | --kare 5,12 | --video"""
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image
import hikaye as H

K = os.path.dirname(os.path.abspath(__file__)); C = f'{K}/cikti'; W, HH = 1920, 1080
DIZ, HAM, _ = H.konumlar(); oku = lambda f, m='RGB': np.asarray(Image.open(f).convert(m), np.float32)


def duzlem():
    """Tahta düzlemi (kare birimi) -> ekran: 4 köşeden homografi."""
    a = []; hedef = json.load(open(f'{C}/duzlem.json'))
    for (x, y), (u, v) in zip(((-4, -4), (4, -4), (4, 4), (-4, 4)), hedef): a += [[x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]]
    a = np.array(a); m = np.append(np.linalg.solve(a[:, :8], a[:, 8]), 1).reshape(3, 3)
    return lambda p: [tuple((lambda q: (q[0] / q[2], q[1] / q[2]))(m @ (x, y, 1))) for x, y in p]


yer = lambda k: ('abcdefgh'.index(k[0]) - 3.5, int(k[1]) - 4.5)


class Film:
    def __init__(s):
        s.levha = [oku(f'{C}/levha-{i}.png') for i in range(len(DIZ))]; s.pen = json.load(open(f'{C}/pencere.json')); s.isaret = json.load(open(f'{C}/isaret.json')); s.son = (None, None)

    def yerlestir(s, i, ad, kutu):
        """Çizilen pencereyi durağan levhaya koyar; kenarı yumuşak karışır, dikiş görünmez. Blender yuvarlarken üstten satır eksiltir, alt kenar sabittir."""
        x0, _, _, y1 = kutu; r = oku(ad); h, w = r.shape[:2]; y0 = y1 - h; g = s.levha[i].copy(); n = 26
        u = np.minimum(np.arange(w) + (n if x0 == 0 else 0), np.arange(w)[::-1] + (n if x0 + w == W else 0)) / n; v = np.minimum(np.arange(h) + (n if y0 == 0 else 0), np.arange(h)[::-1] + (n if y1 == HH else 0)) / n
        a = np.clip(np.minimum(*np.meshgrid(u, v)), 0, 1)[..., None]; g[y0:y1, x0:x0 + w] = g[y0:y1, x0:x0 + w] * (1 - a) + r * a; return g

    def kare(s, f):
        t = f / H.FPS; tur, i = H.parca(t); ad = f'{C}/kare/{f:05d}.png'; d = H.isaretler(t) if tur == 'dur' else ()
        if tur == 'kamera': g = oku(ad)
        elif tur == 'hamle': g = s.yerlestir(i, ad, s.pen[i])
        elif d:
            q = H.isaret_adi(i, d)
            if s.son[0] != q: s.son = (q, s.yerlestir(i, f'{C}/isaret/{q}.png', s.isaret[q]))
            g = s.son[1]
        else: g = s.levha[i]
        k = oku(f'{C}/yazi/{f:05d}.png', 'RGBA'); a = k[..., 3:] / 255; g = g * (1 - a) + k[..., :3] * a
        return np.clip(g + 0.5, 0, 255).astype(np.uint8)


def izleyici_yazi(yazi, sans, siyah):
    """Motorun beyaza göre yazdığı değeri izleyiciye göre yazar: '-0.4' senin 0.4 geride olduğundur, '-M1' rakibin matı."""
    if yazi in ('1-0', '0-1'): return yazi
    if yazi[0] == 'M': return yazi if (sans < 50) == siyah else '\u2212' + yazi
    d = float(yazi) * (-1 if siyah else 1)
    return f'{d:+.1f}'.replace('-', '\u2212') if round(d, 1) else '0.0'


def veri():
    P = duzlem(); n = int(H.SURE * H.FPS); u = lambda t: (H.GENIS['uzak'] - H.kamera(t)['uzak']) / (H.GENIS['uzak'] - H.YAKIN['uzak'])
    ham = [dict(h, rozetYer=[(p := P([yer(h['nereye'])])[0])[0] + 46, p[1] - 74]) for h in HAM]
    D = json.load(open(f'{K}/deger.json')); siyah = H.TARAF == 'b'; sen = lambda q: dict(sen=100 - q['sans'] if siyah else q['sans'], yazi=izleyici_yazi(q['yazi'], q['sans'], siyah), hukum=q.get('hukum', ''))      # bar izleyicinin gözünden
    json.dump(dict(fps=H.FPS, taraf=H.TARAF, bar=[dict(sen(D['ilk']), t=-1)] + [dict(sen(q), t=h['t1']) for q, h in zip(D['hamle'], HAM)], kare=n, soz=H.SOZ, kart=H.KART, ham=ham, yakin=[u(i / H.FPS) for i in range(n + 1)]), open(f'{C}/veri.json', 'w'), ensure_ascii=False)


if __name__ == '__main__':
    if '--veri' in sys.argv: veri()
    elif '--kare' in sys.argv:
        F = Film(); [Image.fromarray(F.kare(round(float(t) * H.FPS))).save(f'{C}/son-{t}.png') for t in sys.argv[-1].split(',')]
    else:
        F = Film(); json.dump(dict(dur=H.SURE, events=[dict(t=h['t1'], v=1.0, heavy=0.8 if h['rozet'] == 'mat' else 0.6 if h['alma'] else 0, pan=0) for h in HAM]), open(f'{C}/olay.json', 'w')); subprocess.run([sys.executable, f'{K}/sfx.py', f'{C}/olay.json', f'{C}/ses.wav'], check=True)
        p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{HH}', '-r', str(H.FPS), '-i', '-', '-i', f'{C}/ses.wav', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', f'{C}/uzun-stil-demo.mp4'], stdin=subprocess.PIPE)
        for f in range(int(H.SURE * H.FPS)): p.stdin.write(F.kare(f).tobytes())
        p.stdin.close(); sys.exit(p.wait())
