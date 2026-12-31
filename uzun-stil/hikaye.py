"""Demo: Budapeşte Tuzağı'nın sonu. Hamleler, zamanlar, sözler, işaretler ve kamera (çizimden bağımsız, saf veri)."""
import functools, hashlib, math, os
import chess

FPS, SURE = 30, 26.0
TARAF = 'b'      # izleyicinin rengi: tahtada altta, barda altta
ONCE = 'd4 Nf6 c4 e5 dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+ Nbd2 Qe7'.split()
# (hamle, iniş anı, süre, listede yazılışı, değeri); değer deger.json'daki Stockfish hükmüyle aynı olmak zorunda (test)
HAMLE = [('a3', 2.10, 0.70, 'a3', 'iyi'), ('Ngxe5', 7.20, 0.90, 'Agxe5', 'harika'), ('axb4', 10.60, 0.84, 'axb4', 'hata'), ('Nd3#', 15.60, 0.96, 'Ad3#', 'mat')]
HUKUM = {'İyi hamle': 'iyi', 'En iyi hamle': 'iyi', 'Harika hamle': 'harika', 'Büyük hata': 'hata', 'Şah mat': 'mat'}
YERLES = 0.27      # inişten sonra kalan toz bu sürede dağılır; hamle kareleri o ana kadar canlı çizilir
# (başlangıç, bitiş, söz, vurgulu kelimeler, ruh)
SOZ = [
    (0.35, 2.60, 'Piyonuyla filini kovalıyor.', ['filini'], 'neutral'),
    (2.90, 5.70, 'Normalde apar topar kaçarsın.', ['kaçarsın.'], 'think'),
    (6.00, 7.50, 'Sen hiç oralı olmuyorsun,', ['hiç'], 'smug'),
    (7.50, 9.50, 'ortadaki piyonu cebe atıyorsun.', ['cebe'], 'smile'),
    (9.80, 12.10, 'Rakip hiç uzatmadan fili yiyor.', ['yiyor.'], 'neutral'),
    (12.35, 14.60, 'Ama o fil bayağı yem.', ['yem.'], 'smug'),
    (14.80, 16.25, 'Atın şahın dibine çöküyor.', ['dibine'], 'excited'),
    (18.90, 21.70, 'Vezirle alayım dese, önü tıkalı.', ['tıkalı.'], 'smile'),
    (22.00, 25.70, 'Piyonla alayım dese, karşısında vezirin var.', ['vezirin'], 'smug'),
]
# Tahtadaki olaylar (isaret.py çizer). Kırmızı: tehdit ve şah. Turkuaz: gidilmek istenen kare. Erik: denenen ama olmayan hamle. Altın: engel ve bağ.
# (tür, kareler, başlangıç, bitiş)
OLAY = [
    ('tehdit', ('a3', 'b4'), 2.50, 5.95),
    ('niyet', ('e5', 'e3', 'd3'), 7.95, 9.70),
    ('niyet', ('e5', 'e3', 'd3'), 12.50, 14.62),
    ('sah', ('d3', 'e3', 'e1'), 15.72, 99),
    ('kapali', ('d1', 'd2', 'e2', 'f2', 'f1'), 16.55, 18.60),
    ('engel', ('d1', 'd3', 'd2'), 19.05, 21.75),
    ('red', ('e2', 'd3'), 22.20, 23.55),
    ('bag', ('e7', 'e2', 'e1'), 23.20, 99),
]
TAKIM = 'porselen'        # taş takımı (sahne_renk.TAKIM); her takımın kareleri ayrı klasörde durur
BASLIK = 'buyuk'          # bölüm başlığı: 'buyuk' (BUDAPEŞTE TUZAĞI) ya da 'kucuk' (Budapeşte Tuzağı)
AD_ACILIS = 'BUDAPEŞTE TUZAĞI'       # ŞAH MAT bandının alt satırı; hamle sayısını birlestir.py ekler
MAT_YAZISI = (16.20, 18.05)
# ABONE OL kartı: (açılış, düğmeye basılan an, kapanış, söz). Demoda bir kez, tam videoda birkaç yerde (README). Hamle oynanırken ve matta görünmez.
ABONE = [(11.95, 13.00, 14.55, 'Yeni tuzakları kaçırma')]
# Taş adları: her tür bölümde bir kez, söz onu ilk andığında, yaklaşık iki saniye. (kare, ad, siyah mı, yer, başlangıç, bitiş). yer: 'on' karenin ön kenarı, 'sag' yanındaki boş kare, 'ust' taşın üstü
AD = [
    ('a2', 'PİYON', False, 'on', 0.20, 1.40),
    ('b4', 'FİL', True, 'on', 0.95, 3.10),
    ('g4', 'AT', True, 'on', 3.90, 6.20),
    ('d1', 'VEZİR', False, 'sag', 19.00, 21.20),
]
SAH_OKU_BITER = 18.95     # geniş görünüşe dönünce şah oku çekilir; açıklama okları temiz okunsun, kilit kalır
# kamera: geniş görünüş sabit; yalnız matta süzülerek yaklaşır ve geri çekilir
GENIS = dict(egim=55, uzak=39.6, yan=0, hedef=(0, 0, 0), kay=(-0.070, 0.033), aciklik=0)
YAKIN = dict(egim=31, uzak=17.5, yan=22, hedef=(-0.1, -2.6, 0.5), kay=(0, 0.015), aciklik=0.4)
YAKLAS = (15.62, 16.75, 17.75, 18.70)


def cikti(takim=None):
    k = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cikti'); return k if (takim or TAKIM) == 'porselen' else os.path.join(k, takim or TAKIM)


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
    for san, inis, sure, tr, deger in HAMLE:
        m = b.parse_san(san); f, g = chess.square_name(m.from_square), chess.square_name(m.to_square)
        ham.append(dict(san=san, tr=tr, deger=deger, nereden=f, nereye=g, alma=b.is_capture(m), at=b.piece_type_at(m.from_square) == chess.KNIGHT,
                        t0=inis - sure, t1=inis, no=b.fullmove_number, renk='w' if b.turn else 'b'))
        b.push(m); diz.append(al())
    return diz, ham, b


def tas_yeri(h, t):
    """Hamledeki taş: (0-1 yol, yükseklik). Hep dik durur: yumuşak kalkar, süzülür, karesinin üstünde yavaşlar ve oturur."""
    u = kis((t - h['t0']) / (h['t1'] - h['t0'])); x = kis((u - 0.55) / 0.45)
    return yumusak((u - 0.10) / 0.74), (1.42 if h['at'] else 0.66) * yumusak(u / 0.42) * (1 - 0.55 * yumusak(x) - 0.45 * x ** 2.2)


def toz(h, t):
    """Alınan taşın toza dönüşmesi: hamle yönünde ilerleyen cephe 0-1 (1: taş tamamen gitti) ve başladığından beri geçen süre."""
    s = h['t1'] - h['t0']; b = h['t0'] + 0.27 * s; p = kis((t - b) / (0.45 * s)); return 0.5 * yumusak(p) + 0.5 * p, t - b


TOZ_SURE = 0.40    # bir toz tanesinin ömrü


def parca(t):
    """t anında: ('dur', diziliş no) | ('hamle', hamle no) | ('kamera', diziliş no). Mat inişinden kameranın dönüşüne kadar bütün ekran canlı çizilir."""
    if not hasattr(parca, 'o'): parca.o = konumlar()
    ham = parca.o[1]
    if ham[-1]['t1'] <= t < YAKLAS[3]: return 'kamera', len(ham)
    for i, h in enumerate(ham):
        if h['t0'] < t < h['t1'] + YERLES: return 'hamle', i
    return 'dur', sum(t >= h['t1'] for h in ham)
