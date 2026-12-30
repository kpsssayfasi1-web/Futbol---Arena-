"""Levha + hareket kareleri + tahtaya serili oklar + yazı katmanı -> video.
python birlestir.py --veri | --kare 5,12 | --video"""
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import hikaye as H

K = os.path.dirname(os.path.abspath(__file__)); C = f'{K}/cikti'; W, HH = 1920, 1080
DIZ, HAM, _ = H.konumlar(); oku = lambda f, m='RGB': np.asarray(Image.open(f).convert(m), np.float32)
RENK = {'kirmizi': (206, 40, 26), 'altin': (222, 164, 58)}


def duzlem():
    """Tahta düzlemi (kare birimi) -> ekran: 4 köşeden homografi."""
    a = []; hedef = json.load(open(f'{C}/duzlem.json'))
    for (x, y), (u, v) in zip(((-4, -4), (4, -4), (4, 4), (-4, 4)), hedef): a += [[x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]]
    a = np.array(a); m = np.append(np.linalg.solve(a[:, :8], a[:, 8]), 1).reshape(3, 3)
    return lambda p: [tuple((lambda q: (q[0] / q[2], q[1] / q[2]))(m @ (x, y, 1))) for x, y in p]


yer = lambda k: ('abcdefgh'.index(k[0]) - 3.5, int(k[1]) - 4.5)


def ok_sekli(a, b, u):
    """Dipten uca incelmeyen, başı yuvarlak ok; u: çizilme oranı."""
    (x0, y0), (x1, y1) = yer(a), yer(b); l = math.hypot(x1 - x0, y1 - y0); d = ((x1 - x0) / l, (y1 - y0) / l); n = (-d[1], d[0]); s, e = 0.40, 0.40 + (l - 0.40 - 0.30) * u; bas = min(0.40, e - s)
    q = lambda r, w: (x0 + d[0] * r + n[0] * w, y0 + d[1] * r + n[1] * w); g = 0.085
    yay = [q(s - g * math.sin(i * math.pi / 10), g * math.cos(i * math.pi / 10)) for i in range(11)]
    return [q(e - bas, g), *yay, q(e - bas, -g), q(e - bas - 0.03, -0.235), q(e, 0), q(e - bas - 0.03, 0.235)]


def isaretler(t, P, taban, bos, maske):
    """Ok ve kare işaretleri: tahtanın ışığını ve gölgesini alır, taşların altında kalır."""
    cikti = taban; isik = np.clip((taban.mean(2) + 6) / (bos.mean(2) + 6), 0.35, 1.08)[..., None]; acik = 1 - maske[..., None] / 255
    def bas(cokgen, renk, guc, kenar=None):
        nonlocal cikti; im = Image.new('L', (W * 2, HH * 2)); c = ImageDraw.Draw(im); p = [(x * 2, y * 2) for x, y in P(cokgen)]
        if kenar: ic = [(x * 2, y * 2) for x, y in P(kenar)]; c.polygon(p, fill=255); c.polygon(ic, fill=0)
        else: c.polygon(p, fill=255)
        m = np.asarray(im.resize((W, HH), Image.BOX), np.float32)
        if not kenar: g = np.asarray(Image.fromarray(np.roll(m, 4, 0).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5)), np.float32)[..., None] / 255 * acik * 0.38 * guc; cikti = cikti * (1 - g)
        a = m[..., None] / 255 * acik * guc; cikti = cikti * (1 - a) + np.array(renk, np.float32) * isik * a
    for k, r, a, b in H.ISARET:
        g = H.yumusak((t - a) / 0.3) * H.yumusak((b - t) / 0.25)
        if g > 0: x, y = yer(k); kare = lambda q: [(x - q, y - q), (x + q, y - q), (x + q, y + q), (x - q, y + q)]; bas(kare(0.47), RENK[r], g * 0.95, kare(0.40))
    for a, b, r, t0, t1 in H.OK:
        g = H.yumusak((t1 - t) / 0.25); u = 1 - (1 - H.kis((t - t0) / 0.5)) ** 3
        if t > t0 and g > 0: bas(ok_sekli(a, b, max(u, 0.12)), RENK[r], g * 0.96)
    return cikti


class Film:
    def __init__(s):
        s.P = duzlem(); s.levha = [oku(f'{C}/levha-{i}.png') for i in range(len(DIZ))]; s.bos = oku(f'{C}/levha-bos.png'); s.maske = [np.asarray(Image.open(f'{C}/maske-{i}.png').getchannel('A'), np.float32) for i in range(len(DIZ))]; s.pen = json.load(open(f'{C}/pencere.json'))

    def kare(s, f):
        t = f / H.FPS; tur, i = H.parca(t); ad = f'{C}/kare/{f:05d}.png'
        if tur == 'dur': g = isaretler(t, s.P, s.levha[i], s.bos, s.maske[i])
        elif tur == 'kamera': g = oku(ad)
        else:
            x0, y0, x1, y1 = s.pen[i]; r = oku(ad); h, w = r.shape[:2]; y0 = y1 - h; g = s.levha[i].copy(); n = 26       # pencerenin kenarı yumuşak karışır, dikiş görünmez; Blender yuvarlarken üstten satır eksiltir, alt kenar sabittir
            u = np.minimum(np.arange(w), np.arange(w)[::-1]) / n; v = np.minimum(np.arange(h), np.arange(h)[::-1]) / n; a = np.clip(np.minimum(*np.meshgrid(u, v)), 0, 1)[..., None]
            g[y0:y0 + h, x0:x0 + w] = g[y0:y0 + h, x0:x0 + w] * (1 - a) + r * a
        k = oku(f'{C}/yazi/{f:05d}.png', 'RGBA'); a = k[..., 3:] / 255; g = g * (1 - a) + k[..., :3] * a
        return np.clip(g + 0.5, 0, 255).astype(np.uint8)


def veri():
    P = duzlem(); n = int(H.SURE * H.FPS); u = lambda t: (H.GENIS['uzak'] - H.kamera(t)['uzak']) / (H.GENIS['uzak'] - H.YAKIN['uzak'])
    ham = [dict(h, rozetYer=[(p := P([yer(h['nereye'])])[0])[0] + 46, p[1] - 74]) for h in HAM]
    json.dump(dict(fps=H.FPS, kare=n, soz=H.SOZ, kart=H.KART, ham=ham, yakin=[u(i / H.FPS) for i in range(n + 1)]), open(f'{C}/veri.json', 'w'), ensure_ascii=False)


if __name__ == '__main__':
    if '--veri' in sys.argv: veri()
    elif '--kare' in sys.argv:
        F = Film(); [Image.fromarray(F.kare(round(float(t) * H.FPS))).save(f'{C}/son-{t}.png') for t in sys.argv[-1].split(',')]
    else:
        F = Film(); json.dump(dict(dur=H.SURE, events=[dict(t=h['t1'], v=1.0, heavy=0.8 if h['rozet'] == 'mat' else 0.6 if h['alma'] else 0, pan=0) for h in HAM]), open(f'{C}/olay.json', 'w')); subprocess.run([sys.executable, f'{K}/sfx.py', f'{C}/olay.json', f'{C}/ses.wav'], check=True)
        p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{HH}', '-r', str(H.FPS), '-i', '-', '-i', f'{C}/ses.wav', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', f'{C}/uzun-stil-demo.mp4'], stdin=subprocess.PIPE)
        for f in range(int(H.SURE * H.FPS)): p.stdin.write(F.kare(f).tobytes())
        p.stdin.close(); sys.exit(p.wait())
