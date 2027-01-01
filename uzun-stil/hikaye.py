"""Filmin zaman çizelgesi (cikti/film.json, kurgu.py yazar) ve çizimden bağımsız hareket kuralları: kamera, taşın yolu, tozlaşma, hangi karede ne olduğu."""
import functools, json, math, os, subprocess, sys
from sahne_renk import yer

FPS = 30
TARAF = 'b'      # izleyicinin rengi: tahtada altta, barda altta
K = os.path.dirname(os.path.abspath(__file__)); CIKTI = f'{K}/cikti'
KAMERA = 92      # mat yakın çekimi (kare). İki yarısı birbirinin aynasıdır: dönüş, gidişin karelerini kullanır
YERLES = 8 / FPS
BOY = dict(P=0.88, N=1.42, B=1.40, R=1.14, Q=1.55, K=2.05)
# kamera: geniş görünüş sabit; yalnız matta süzülerek yaklaşır ve geri çekilir
GENIS = dict(egim=55, uzak=39.6, yan=0, hedef=(0, 0, 0), kay=(-0.070, 0.033), aciklik=0)


@functools.lru_cache(maxsize=1)
def film():
    if not os.path.exists(f'{CIKTI}/film.json'): subprocess.run([sys.executable, f'{K}/kurgu.py'], check=True)
    f = json.load(open(f'{CIKTI}/film.json')); say = {}
    for i, h in enumerate(f['hamle']):
        j = say.get(h['sahne'], 0); say[h['sahne']] = j + 1; d = f['sahne'][h['sahne']]['diz']; h.update(i=i, sira=j, once=d[j], sonra=d[j + 1], t0=h['k0'] / FPS, t1=h['k1'] / FPS, n=h['k1'] - h['k0'])
        if h['mat']: h['yakin'] = yakin(h)
    from degerle import SINIF, anahtar
    yol = f"{K}/filmler/{f['ad']}.deger.json"; deger = json.load(open(yol)) if os.path.exists(yol) else {}
    for i, s in enumerate(f['sahne']):
        s['deger'] = q = deger.get(anahtar(s)) or [dict(sans=50.0, yazi='+0.0', hukum='İyi hamle')] * len(s['diz'])
        for h, v in zip([h for h in f['hamle'] if h['sahne'] == i], q[1:]): h.update(hukum=v['hukum'], deger=SINIF[v['hukum']])
    return f


def kis(x, a=0.0, b=1.0): return max(a, min(b, x))


def yumusak(x):
    x = kis(x); return x * x * x * (x * (6 * x - 15) + 10)


def yakin(h):
    """Mat olan şaha ve mat eden taşa bakan yakın görünüş."""
    sah = next(k for k, t in h['sonra'].items() if t == ('b' if h['renk'] == 'w' else 'w') + 'K'); (sx, sy), (mx, my) = yer(sah), yer(h['nereye']); uz = math.dist((sx, sy), (mx, my)) >= 3.6; u = 0.44 if uz else 0.34
    x, y = sx + (mx - sx) * u, sy + (my - sy) * u; y_ = 1 if TARAF == 'b' else -1
    return dict(egim=34, uzak=20.5 if uz else 17.5, yan=20 * (1 if x < 0 else -1) * y_, hedef=(kis(x, -2.7, 2.7), kis(y, -2.9, 2.9), 0.55), kay=(0, 0.015), aciklik=0.4)


def yakinlik(k):
    """Yakın çekimin k. karesinde kameranın ne kadar yaklaştığı (0-1): süzülerek gelir, tepede çok ağır sürüklenir, aynı yoldan döner."""
    x = kis(min(k, KAMERA - k) / (KAMERA / 2)); return yumusak(x / 0.72) * (0.955 + 0.045 * math.sin(math.pi / 2 * x) ** 3)


def kamera_k(y, k):
    """y: yakın görünüş, k: yakın çekimin karesi (kesirli olabilir)."""
    u = yakinlik(k)
    if u <= 0: return dict(GENIS)
    c = lambda p, q: p + (q - p) * u; s = {n: c(GENIS[n], y[n]) for n in ('egim', 'yan')}; s['uzak'] = math.exp(c(math.log(GENIS['uzak']), math.log(y['uzak'])))
    for n in ('hedef', 'kay'): s[n] = tuple(c(p, q) for p, q in zip(GENIS[n], y[n]))
    s['aciklik'] = y['aciklik'] / max(u, 0.05) if u > 0.02 else 0        # yaklaştıkça arka hafifçe yumuşar
    return s


def kamera_basi(h): return h['k1'] + h['kuyruk']


def mat_ani(t):
    """t anında süren yakın çekimin hamlesi, yoksa None."""
    return next((h for h in film()['hamle'] if h['mat'] and 0 < t * FPS - kamera_basi(h) < KAMERA), None)


def kamera(t): h = mat_ani(t); return kamera_k(h['yakin'], t * FPS - kamera_basi(h)) if h else dict(GENIS)


def tas_yeri(h, t):
    """Hamledeki taş: (0-1 yol, yükseklik). Hep dik durur: yumuşak kalkar, süzülür, karesinin üstünde yavaşlar ve oturur."""
    u = kis((t - h['t0']) / (h['t1'] - h['t0'])); x = kis((u - 0.55) / 0.45)
    return yumusak((u - 0.10) / 0.74), (1.42 if h['at'] else 0.66) * yumusak(u / 0.42) * (1 - 0.55 * yumusak(x) - 0.45 * x ** 2.2)


def toz(h, t):
    """Alınan taşın toza dönüşmesi: hamle yönünde ilerleyen cephe 0-1 (1: taş tamamen gitti) ve başladığından beri geçen süre."""
    s = h['t1'] - h['t0']; b = h['t0'] + 0.27 * s; p = kis((t - b) / (0.45 * s)); return 0.5 * yumusak(p) + 0.5 * p, t - b


def toz_sure(h): return min(0.40, 0.28 * (h['t1'] - h['t0']) + YERLES - 0.012)      # bir toz tanesinin ömrü: son tane, canlı çizim bitmeden kaybolur


def dogus(k): return 0.45 + 0.55 * yumusak(k / 8)         # terfi: piyonun yerinde vezir büyüyerek belirir (boy payı)


@functools.lru_cache(maxsize=4)
def sahne_no(f): return next((i for i, s in enumerate(film()['sahne']) if s['k0'] <= f < s['k1']), len(film()['sahne']) - 1)


def sahne_hamleleri(i): return [h for h in film()['hamle'] if h['sahne'] == i]


def parca(f):
    """f. karede tahta: ('dur', sahne, diziliş no) | ('hamle', hamle, kare no) | ('kamera', hamle, kare no)."""
    i = sahne_no(f)
    for h in sahne_hamleleri(i):
        if h['k0'] < f < h['k1'] + h['kuyruk']: return 'hamle', h, f - h['k0']
        if h['mat'] and 0 < f - kamera_basi(h) < KAMERA: return 'kamera', h, f - kamera_basi(h)
    return 'dur', i, sum(f >= h['k1'] + h['kuyruk'] for h in sahne_hamleleri(i))


def gecis(f):
    """İki konum arasındaki ışık çizgisinin yeri 0-1; geçiş yoksa None."""
    s = film()['sahne'][sahne_no(f)]; return (f - s['k0'] + 0.5) / s['gecis'] if f - s['k0'] < s['gecis'] else None
