"""Tahtanın sağ çerçevesine kakılmış pirinç CHESSLAB. Yazı düzdür; ışığı, gölgesi ve önündeki taşlar ham kareden gelir."""
import functools, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
import hikaye as H, isaret as I
from sahne_renk import srgb

Z, ORTA, BOY, HARF, ARA, KAT = -0.06, 4.31, 3.6, 0.300, 0.085, 220      # çerçeve üst yüzü; ortası; yazı alanı; punto; harf arası; piksel/birim
PIRINC = np.array(srgb('#e6b75f')[:3], np.float32)


@functools.lru_cache(maxsize=1)
def yazi():
    """Yazı dokusu: satır çerçevenin eni, sütun boyu; değer 0-1."""
    g = Image.new('L', (int(BOY * KAT), int(0.48 * KAT)), 0); d = ImageDraw.Draw(g); f = ImageFont.truetype(f'{os.path.dirname(os.path.abspath(__file__))}/yazi/Poppins-Bold.ttf', round(HARF * KAT)); en = [d.textlength(h, f) for h in 'CHESSLAB']; top = sum(en) + 7 * ARA * KAT; x = (g.width - top) / 2; kal = 0.34 * KAT
    for h, w in zip('CHESSLAB', en): d.text((x, g.height / 2), h, 255, f, anchor='lm'); x += w + ARA * KAT
    for s in (-1, 1): m = g.width / 2 + s * (top / 2 + kal); d.line([(m - 0.09 * KAT * 1, g.height / 2), (m + 0.09 * KAT, g.height / 2)], 255, round(0.016 * KAT))
    b = np.asarray(g, np.float32) / 255; return np.roll(b, round(g.height / 2 - np.average(np.arange(g.height), weights=b.sum(1))), 0)


def koy(g, ham, kamera):
    """g: doğrusal ışıkta kare (yerinde değil, yenisi döner)."""
    y = 1 if H.TARAF == 'b' else -1; m = I.kamera_matrisi(kamera); m = np.stack([m[:, 0], m[:, 1], m[:, 2] * Z + m[:, 3]], 1); k = np.array([[-y * (ORTA + a), b, 1] for a in (-0.24, 0.24) for b in (-BOY / 2, BOY / 2)]) @ m.T
    if (k[:, 2] <= 0).any(): return g
    k = k[:, :2] / k[:, 2:]; x0, y0 = np.maximum(np.floor(k.min(0)).astype(int), 0); x1, y1 = np.minimum(np.ceil(k.max(0)).astype(int), (I.W, I.HH))
    if x1 - x0 < 2 or y1 - y0 < 2: return g
    n = 3; sx, sy = np.meshgrid(x0 + (np.arange((x1 - x0) * n) + 0.5) / n, y0 + (np.arange((y1 - y0) * n) + 0.5) / n); q = np.linalg.inv(m); w = q[2, 0] * sx + q[2, 1] * sy + q[2, 2]; u, v = (q[0, 0] * sx + q[0, 1] * sy + q[0, 2]) / w, (q[1, 0] * sx + q[1, 1] * sy + q[1, 2]) / w
    d = yazi(); sat, sut = (-y * u - ORTA + 0.24) * KAT, (BOY / 2 - y * v) * KAT; a = ndimage.map_coordinates(d, [sat, sut], order=1, cval=0).reshape(y1 - y0, n, x1 - x0, n).mean((1, 3))[..., None]
    kes = (slice(y0, y1), slice(x0, x1)); isik, pay = ham[3][kes][..., :3], ham[3][kes][..., 3:]; a = a * pay; c = g.copy(); c[kes] = g[kes] * (1 - a) + a * (isik * PIRINC + 0.5 * np.maximum(g[kes] - isik * CER, 0)); return c


from renk import CERCEVE as CER  # noqa: E402
