"""Demo: Budapeşte Tuzağı'nın sonu. Hamleler, zamanlar, sözler, işaretler ve kamera (çizimden bağımsız, saf veri)."""
import functools, hashlib, math
import chess

FPS, SURE = 30, 26.0
TARAF = 'b'      # izleyicinin rengi: tahtada altta, barda altta
ONCE = 'd4 Nf6 c4 e5 dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+ Nbd2 Qe7'.split()
# (hamle, iniş anı, süre, listede yazılışı, rozet)
HAMLE = [('a3', 2.10, 0.67, 'a3', ''), ('Ngxe5', 7.20, 0.87, 'Agxe5', ''), ('axb4', 10.60, 0.80, 'axb4', '??'), ('Nd3#', 15.60, 0.93, 'Ad3#', 'mat')]
YERLES = 0.30      # inişten sonra varılan karenin rengi bu sürede dolar; hamle kareleri o ana kadar canlı çizilir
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
# tahtaya kakılan mine oklar: kırmızı saldırı, altın engel; (nereden, nereye, renk, başlangıç, bitiş)
OK = [('a3', 'b4', 'kirmizi', 2.45, 5.95), ('d3', 'e1', 'kirmizi', 18.75, 99), ('e7', 'e2', 'altin', 22.60, 99)]
CERCEVE = [('d2', 'altin', 19.30, 21.80), ('e2', 'altin', 23.05, 99)]
UZA, CIK, BAT = 0.50, 0.27, 0.27      # okun uzaması, çerçevenin yükselmesi, ikisinin tahtaya geri batması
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


@functools.lru_cache(maxsize=1)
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
    """Hamledeki taş: (0-1 yol, yükseklik, eğim, dönüş). Baştan tutulmuş gibi kalkar, tabanı hafifçe geride kalır, dik iner ve oturur; titreme ve iz yok."""
    u = kis((t - h['t0']) / (h['t1'] - h['t0'])); p = kis((u - 0.12) / 0.70); yol = p * p * p * (p * (6 * p - 15) + 10)
    z = (1.30 if h['at'] else 0.62) * yumusak(u / 0.46) * (1 - kis((u - 0.56) / 0.44) ** 2.3)
    ivme = p * (1 - p) * (1 - 2 * p) / 0.0962       # sarkaç: hızlanırken taban geride, yavaşlarken önde
    return yol, z, 0.19 * ivme, 0.30 * math.sin(math.pi * p) if h['at'] else 0.0


def alinan(h, t):
    """Alınan taş: (devrilme 0-1, itilme, batma). Saldıran gelirken itilir, devrilir ve o inmeden tahtadan çıkar."""
    u = kis((t - h['t0']) / (h['t1'] - h['t0'])); p = kis((u - 0.40) / 0.44); return yumusak(p / 0.8), 0.42 * yumusak(p), 2.3 * p ** 2.6


def kare_rengi(t):
    """Tahtanın kendi kareleri: {kare: (tür, yayılma 0-1)}. Renk taşın durduğu yerden kenarlara yayılır, sıradaki hamlede ortaya çekilir."""
    ham, c = konumlar()[1], {}
    def koy(k, tur, r):
        if r > c.get(k, ('', 0))[1]: c[k] = (tur, round(r, 4))
    for i, h in enumerate(ham):
        kapan = 1 - yumusak((t - ham[i + 1]['t0']) / 0.33) if i + 1 < len(ham) else 1
        koy(h['nereden'], 'cikis', min(yumusak((t - h['t0'] - 0.07) / 0.50), kapan)); koy(h['nereye'], 'varis', min(yumusak((t - h['t1'] + 0.05) / (YERLES + 0.05)), kapan))
    koy(next(k for k, p in konumlar()[0][-1].items() if p == 'wK'), 'kirmizi', yumusak((t - ham[-1]['t1'] - 0.12) / 0.45))
    return c


def isaretler(t):
    """O an tahtada duran ok ve çerçeveler: (('ok', nereden, nereye, renk, uzunluk 0-1, hedefe pay, yükselme 0-1) | ('cerceve', kare, renk, yükselme))."""
    c = []; bat = lambda b: 1 - yumusak((t - b + BAT) / BAT)
    for a, b, r, t0, t1 in OK:
        if t0 < t < t1: c.append(('ok', a, b, r, round(yumusak(0.18 + 0.82 * (t - t0) / UZA) if t < t0 + UZA else 1.0, 4), 0.50 if any(b == k for k, *_ in CERCEVE) else 0.36, round(min(yumusak((t - t0) / 0.13), bat(t1)), 4)))
    for k, r, t0, t1 in CERCEVE:
        if t0 < t < t1: c.append(('cerceve', k, r, round(min(yumusak((t - t0) / CIK), bat(t1)), 4)))
    return tuple(q for q in c if q[-1] > 0.001)


def isaret_adi(i, d): return f'{i}-' + hashlib.md5(repr(d).encode()).hexdigest()[:10]


def durgun_an(i): return konumlar()[1][i - 1]['t1'] + 1.0 if i else 0.0


def parca(t):
    """t anında: ('dur', diziliş no) | ('hamle', hamle no) | ('kamera', diziliş no). Mat inişinden kameranın dönüşüne kadar bütün ekran canlı çizilir."""
    if not hasattr(parca, 'o'): parca.o = konumlar()
    ham = parca.o[1]
    if ham[-1]['t1'] <= t < YAKLAS[3]: return 'kamera', len(ham)
    for i, h in enumerate(ham):
        if h['t0'] < t < h['t1'] + YERLES: return 'hamle', i
    return 'dur', sum(t >= h['t1'] for h in ham)
