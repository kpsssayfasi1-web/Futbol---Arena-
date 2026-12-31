"""Ham kare (EXR) okuma ve ekrana çevirme. Tahtanın rengi çizimden sonra değiştirilebilir: her karede tahtadan gelen yayınık ışık ayrı tutulur."""
import functools, glob, sys
import numpy as np
import OpenEXR
import PyOpenColorIO as ocio
import pyoidn
from scipy import ndimage
from sahne_renk import GORUNUM, srgb

CERCEVE, MASA = (np.array(srgb(GORUNUM['porselen'][a])[:3], np.float32) for a in ('cerceve', 'fon'))


def ham_kare(yol):
    """EXR -> (görüntü, tahtanın yayınık ışığı, tahta payı 0-1, çerçevenin ışığı ve payı, boş masanın payı); hepsi doğrusal ışık. Işık, görüntü gibi gürültüden arındırılır."""
    p = {q.name().split('.', 1)[1]: next(iter(q.channels.values())).pixels if len(q.channels) == 1 else np.stack([k.pixels for k in q.channels.values()], -1) for q in OpenEXR.File(yol).parts}
    al = lambda ad: np.ascontiguousarray(p[ad][..., :3], np.float32)
    renk = al('Diffuse Color'); isik = al('Diffuse Direct') + al('Diffuse Indirect')
    isik = pyoidn.denoise(isik, albedo=np.clip(renk, 0, 1), normal=al('Denoising Normal'), hdr=True)
    cer = np.clip(1.5 - 60 * np.abs(renk - CERCEVE).max(-1, keepdims=True), 0, 1)
    return al('Combined'), np.asarray(renk * isik, np.float32), np.clip(np.asarray(p['kare'], np.float32), 0, 1), np.concatenate([isik, cer], -1).astype(np.float32), (np.clip(1.6 - 12 * np.abs(renk - MASA).max(-1), 0, 1) * np.clip((0.825 - renk[..., 2] / np.maximum(renk[..., 0], 1e-3)) / 0.05, 0, 1)).astype(np.float32)


@functools.lru_cache(maxsize=1)
def _cevirici():
    c = ocio.Config.CreateFromFile(glob.glob(f'{sys.prefix}/lib/python3*/site-packages/bpy/*/datafiles/colormanagement/config.ocio')[0])
    d = ocio.DisplayViewTransform(src='Linear Rec.709', display='sRGB', view='AgX', looksBypass=True)
    v = ocio.LegacyViewingPipeline(); v.setDisplayViewTransform(d); v.setLooksOverrideEnabled(True); v.setLooksOverride('AgX - Medium High Contrast')
    return v.getProcessor(c, c.getCurrentContext()).getDefaultCPUProcessor()


def ekrana(g):
    """Doğrusal ışık -> ekran rengi 0-255 (Blender'ın AgX, Medium High Contrast görünümü)."""
    a = np.array(g, np.float32, order='C'); _cevirici().apply(ocio.PackedImageDesc(a, a.shape[1], a.shape[0], 3)); return np.clip(a, 0, 1) * 255


class Isik:
    """Ham kareyi boyanmaya hazırlar. Tahtanın her pikselinde: gelen ışık, parlama ve tahtanın görünme payı. Kareler arasındaki pirinç çizgide ışık komşudan alınır, ok bölünmez."""
    def __init__(s, ham, d):
        g, yayinik, pay = ham[:3]; s.g = g; s.d = d; y, x = np.divmod(d.yer, g.shape[1]); s.kutu = k = (slice(y.min(), y.max() + 1), slice(x.min(), x.max() + 1)); s.ic = (y - y.min(), x - x.min())
        kare = np.ones((*pay[k].shape, 3), np.float32); kare[s.ic] = d.kare; icerde = np.zeros(pay[k].shape, np.float32); icerde[s.ic] = 1; p = pay[k] * icerde; uz = np.minimum(np.abs(d.u - np.round(d.u)), np.abs(d.v - np.round(d.v))); ara = np.zeros(p.shape, bool); ara[s.ic] = uz < 0.018 + 1.2 * d.px; saf = ((p > 0.9) & ~ara).astype(np.float32); i = yayinik[k] / kare
        bul = lambda a, r: ndimage.uniform_filter(a, (r, r, 0) if a.ndim == 3 else r); say = np.maximum(bul(saf, 25), 1e-3)[..., None]; oran = bul(i * saf[..., None], 25) / say; i = i[..., 2:] * oran / np.maximum(oran[..., 2:], 1e-4)      # koyu karede kırmızı ışık ölçülemeyecek kadar az: rengi komşudan
        say = bul(saf, 7)[..., None]; yakin = lambda a: np.where(say > 0.12, bul(a * saf[..., None], 7) / np.maximum(say, 1e-3), bul(a * saf[..., None], 17) / np.maximum(bul(saf, 17)[..., None], 1e-3)); dolgu = lambda a: np.where(saf[..., None] > 0, a, yakin(a)); isik = dolgu(i); parlama = g[k] - p[..., None] * i * kare; parlama = np.where(saf[..., None] > 0, bul(parlama * saf[..., None], 5) / np.maximum(bul(saf, 5)[..., None], 1e-3), yakin(parlama)); parlama = np.maximum(parlama, 0)
        cizgi = np.zeros(p.shape, bool); cizgi[s.ic] = uz < 0.012 + 1.6 * d.px; ust = np.where(cizgi, ndimage.grey_closing(p, 5), p)
        s.isik, s.parlama, s.pay, s.ust = isik[s.ic], parlama[s.ic], p[s.ic][:, None], ust[s.ic][:, None]; s.taban = g[k][s.ic]

    def boya(s, b):
        """isaret.Boya -> değişen pikseller (düz sıra no) ve yeni doğrusal renkleri."""
        i = np.flatnonzero(b.degen); fark = np.abs(b.zemin[i] - s.d.kare[i]).max(1, keepdims=True); w = np.clip(fark * 6, 0, 1) * (s.pay[i] > 0.9)        # boyanan yerde ham karenin gürültüsü değil, temiz ışık kullanılır
        z = s.taban[i] + s.pay[i] * s.isik[i] * (b.zemin[i] - s.d.kare[i]); z = z * (1 - w) + (s.isik[i] * b.zemin[i] + s.parlama[i]) * w; z = np.maximum(z, 0) * (1 - b.golge[i][:, None] * s.ust[i]); a = b.ortu[i][:, None] * s.ust[i]
        return s.d.yer[i], z * (1 - a) + a * (s.isik[i] * b.ust[i] + s.parlama[i] * 0.6)
