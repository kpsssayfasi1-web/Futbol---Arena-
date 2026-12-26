"""Gerçek yükselti (SRTM, 1 yay saniyesi; AWS Terrain Tiles) -> yukselti.npz: haritaların tepeleri buradan gölgelenir.
python yukselti.py <hgt.gz klasörü>"""
import gzip, sys, numpy as np, cv2
def oku(e, b): return np.frombuffer(gzip.open(f'{sys.argv[1]}/N{e:02d}E{b:03d}.hgt.gz').read(), '>i2').reshape(3601, 3601).astype(np.float32)
def kare(lon0, lat0, lon1, lat1, adim):
    """adim: çıktı pikseli başına yay saniyesi. Kuzey üstte."""
    E, B = range(int(np.floor(lat0)), int(np.ceil(lat1))), range(int(np.floor(lon0)), int(np.ceil(lon1))); T = np.vstack([np.hstack([oku(e, b)[:-1, :-1] for b in B]) for e in reversed(E)]); T = np.maximum(T, 0)
    y0, y1 = int((E[-1] + 1 - lat1) * 3600), int((E[-1] + 1 - lat0) * 3600); x0, x1 = int((lon0 - B[0]) * 3600), int((lon1 - B[0]) * 3600); T = T[y0:y1, x0:x1]; return cv2.resize(T, (T.shape[1] // adim, T.shape[0] // adim), interpolation=cv2.INTER_AREA).astype(np.int16)
K = dict(bogaz=(26.0, 39.85, 26.75, 40.35, 2), marmara=(25.4, 39.4, 29.9, 41.6, 12)); np.savez_compressed('yukselti.npz', **{k: kare(*v) for k, v in K.items()}, **{k + '_k': np.array(v[:4]) for k, v in K.items()})
