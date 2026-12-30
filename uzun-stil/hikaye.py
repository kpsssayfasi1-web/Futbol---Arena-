"""Demo: Budapeşte Tuzağı'nın sonu. Hamleler, zamanlar, sözler, işaretler ve kamera (çizimden bağımsız, saf veri)."""
import math
import chess

FPS, SURE = 30, 26.0
ONCE = 'd4 Nf6 c4 e5 dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+ Nbd2 Qe7'.split()
# (hamle, iniş anı, süre, listede yazılışı, rozet)
HAMLE = [('a3', 2.10, 0.50, 'a3', ''), ('Ngxe5', 7.20, 0.60, 'Agxe5', ''), ('axb4', 10.60, 0.55, 'axb4', '??'), ('Nd3#', 15.60, 0.70, 'Ad3#', 'mat')]
# (başlangıç, bitiş, söz, vurgulu kelimeler, ruh)
SOZ = [
    (0.35, 2.60, 'Piyonuyla filini kovalıyor.', ['filini'], 'neutral'),
    (2.90, 5.70, 'Normalde apar topar kaçarsın.', ['kaçarsın.'], 'think'),
    (6.00, 7.50, 'Sen hiç oralı olmuyorsun,', ['hiç'], 'smug'),
    (7.50, 9.50, 'ortadaki piyonu cebe atıyorsun.', ['cebe'], 'smile'),
    (9.80, 12.10, 'Rakip hiç uzatmadan fili yiyor.', ['yiyor.'], 'neutral'),
    (12.35, 14.60, 'Ama o fil bayağı yem.', ['yem.'], 'smug'),
    (14.80, 17.90, 'Atın şahın dibine çöküyor. Şah mat.', ['Şah', 'mat.'], 'excited'),
    (18.90, 21.70, 'Vezirle alayım dese, önü tıkalı.', ['tıkalı.'], 'smile'),
    (22.00, 25.70, 'Piyonla alayım dese, karşısında vezirin var.', ['vezirin'], 'smug'),
]
# oklar tahtaya serilidir: kırmızı saldırı, mavi değil altın plan; (nereden, nereye, renk, başlangıç, bitiş)
OK = [('a3', 'b4', 'kirmizi', 2.45, 5.95), ('d3', 'e1', 'kirmizi', 18.75, 25.80), ('e7', 'e1', 'altin', 22.60, 25.80)]
ISARET = [('b4', 'kirmizi', 2.75, 5.95), ('d2', 'altin', 19.30, 21.80), ('e2', 'altin', 23.10, 25.80)]
KART = [
    (2.60, 5.80, 'NEDEN a3?', [('kirmizi', 'File saldırıyor'), ('gri', 'Fil kaçsın istiyor')]),
    (7.55, 9.75, 'NEDEN AT e5?', [('altin', 'Bir piyon aldın'), ('altin', 'At artık d3 karesini görüyor')]),
    (11.05, 14.40, 'NEDEN HATA?', [('kirmizi', 'd3 karesini unuttu')]),
    (18.80, 25.85, 'NEDEN MAT?', [('altin', 'Vezirin önünü d2 atı kapatıyor'), ('altin', 'e2 piyonu şahına bağlı')]),
]
# kamera: geniş görünüş sabit; yalnız matta süzülerek yaklaşır ve geri çekilir
GENIS = dict(egim=55, uzak=39.6, yan=0, hedef=(0, 0, 0), kay=(-0.070, 0.033), aciklik=0)
YAKIN = dict(egim=31, uzak=17.5, yan=22, hedef=(-0.1, -2.6, 0.5), kay=(0, 0.015), aciklik=0.4)
YAKLAS = (15.62, 16.75, 17.75, 18.70)


def kis(x, a=0.0, b=1.0): return max(a, min(b, x))


def yumusak(x):
    x = kis(x); return x * x * x * (x * (6 * x - 15) + 10)


def kamera(t):
    a, b, c, d = YAKLAS; u = yumusak((t - a) / (b - a)) * (1 - yumusak((t - c) / (d - c)))
    if u <= 0: return dict(GENIS)
    k = lambda p, q: p + (q - p) * u
    s = {n: k(GENIS[n], YAKIN[n]) for n in ('egim', 'uzak', 'yan')}; s['yan'] += u * 1.6 * (t - b)      # yakında durmaz, çok hafif döner
    s['uzak'] = math.exp(k(math.log(GENIS['uzak']), math.log(YAKIN['uzak'])))
    for n in ('hedef', 'kay'): s[n] = tuple(k(p, q) for p, q in zip(GENIS[n], YAKIN[n]))
    if u > 0.02: s['aciklik'] = YAKIN['aciklik'] / max(u, 0.05)        # yaklaştıkça arka hafifçe yumuşar
    return s


def konumlar():
    """Her hamleden önceki ve sonraki dizilişler: [{kare: 'wN'}], hamle ayrıntıları."""
    b = chess.Board(); [b.push_san(m) for m in ONCE]
    al = lambda: {chess.square_name(k): ('w' if p.color else 'b') + p.symbol().upper() for k, p in b.piece_map().items()}
    diz, ham = [al()], []
    for san, inis, sure, tr, rozet in HAMLE:
        m = b.parse_san(san); f, g = chess.square_name(m.from_square), chess.square_name(m.to_square)
        ham.append(dict(san=san, tr=tr, rozet=rozet, nereden=f, nereye=g, alma=b.is_capture(m), at=b.piece_type_at(m.from_square) == chess.KNIGHT,
                        t0=inis - sure, t1=inis, no=b.fullmove_number, renk='w' if b.turn else 'b'))
        b.push(m); diz.append(al())
    return diz, ham, b


def tas_yeri(h, t):
    """Hamledeki taş: (0-1 yol, yükseklik, eğim). Kalkar, süzülür, ağırlığıyla iner; titreme ve iz yok."""
    u = kis((t - h['t0']) / (h['t1'] - h['t0'])); yol = yumusak(kis((u - 0.06) / 0.88)); tepe = 1.15 if h['at'] else 0.55
    return yol, tepe * math.sin(math.pi * u ** 0.85) ** 1.15 if 0 < u < 1 else 0.0, 0.16 * math.sin(2 * math.pi * u) * (1 if h['at'] else 0.7)


def alinan_inis(h, t):
    """Alınan taş, saldıran gelmeden tahtaya gömülür (0 yerinde, 1 kayboldu)."""
    s = h['t1'] - h['t0']; return yumusak((t - (h['t1'] - 0.62 * s)) / (0.42 * s))


def kare_rengi(t):
    """Tahtanın kendi kareleri: {kare: (renk, güç)}. Son hamle açık ton, mat edilen şah kırmızı."""
    ham, c = konumlar()[1], {}
    for i, h in enumerate(ham):
        son = ham[i + 1]['t0'] + 0.25 if i + 1 < len(ham) else 1e9
        g = yumusak((t - h['t0']) / 0.25) * (1 - yumusak((t - son) / 0.25)); v = yumusak((t - h['t1'] + 0.10) / 0.10) * (1 - yumusak((t - son) / 0.25))
        if g > 0: c[h['nereden']] = ('son', max(g * 0.75, c.get(h['nereden'], ('', 0))[1]))
        if v > 0: c[h['nereye']] = ('son', max(v, c.get(h['nereye'], ('', 0))[1]))
    m = yumusak((t - ham[-1]['t1'] - 0.12) / 0.35)
    if m > 0: c['e1'] = ('kirmizi', m)
    return c


def parca(t):
    """t anında: ('dur', diziliş no) | ('hamle', hamle no) | ('kamera', diziliş no). Mat inişinden itibaren kareler canlı çizilir; levhada şahın karesi hazır kırmızıdır."""
    _, ham, _ = konumlar() if not hasattr(parca, 'o') else parca.o
    if not hasattr(parca, 'o'): parca.o = konumlar()
    if ham[-1]['t1'] <= t < YAKLAS[3]: return 'kamera', sum(t >= h['t1'] for h in ham)
    for i, h in enumerate(ham):
        if h['t0'] < t < h['t1']: return 'hamle', i
    return 'dur', sum(t >= h['t1'] for h in ham)
