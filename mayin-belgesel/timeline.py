"""Filmin tek zaman kaynağı: ses parçaları, hamleler, çekim sınırları. Görüntü, ses ve yazı buradan okur."""
import json, os
import chess

CHESSLAB = os.environ.get('CHESSLAB', '../chesslab').rstrip('/')
VO = CHESSLAB + '/chess-shorts/vo/carlsen-anand-gaf'
FPS, CARD, DUR = 30, 71.6, 74.0
FEN = '6rr/1k3p2/1pb1p1np/p1p1P2R/2P3R1/2P1B3/P1B2PP1/2K5 w - - 4 26'

# (dosya, kesim başı, kesim sonu, filmdeki başlangıç, [ekran kelimeleri]) : orijinal seslendirme, sessizliklerden bölünmüş
VOICE = [
    (1, 0.00, 3.10, 0.35, 'Dünya şampiyonu, şahını bir mayının üstüne koyuyor.'),
    (1, 3.25, 4.52, 4.00, 'Rakibi bunu görmüyor.'),
    (2, 0.00, 2.75, 5.90, 'Yıl 2014, dünya şampiyonluğu maçı.'),
    (2, 2.95, 4.02, 9.00, 'Beyazda Carlsen,'),
    (2, 4.06, 6.11, 10.75, 'siyahta eski şampiyon Anand.'),
    (3, 0.00, 2.62, 13.25, "Siyahın atı e5'teki piyonu almak istiyor."),
    (3, 2.72, 4.52, 16.25, 'Ama yandaki kale piyonu koruyor.'),
    (4, 0.00, 1.71, 19.00, 'Normalde at piyonu alırsa,'),
    (4, 1.72, 2.70, 21.95, 'kale atı yiyor.'),
    (4, 2.80, 5.62, 24.30, "Ama şah d2'ye gelince hesap değişiyor."),
    (5, 0.00, 1.68, 27.95, "Anand'ın görmediği yol şu."),
    (5, 1.76, 4.10, 30.00, 'At piyonu alıyor ve kaleye saldırıyor.'),
    (6, 0.00, 1.60, 32.75, 'Carlsen kaleleri değişiyor.'),
    (6, 1.68, 4.44, 34.60, "At hemen c4'teki piyonu da şah çekerek alıyor."),
    (7, 0.00, 1.05, 37.55, 'Şah kaçıyor,'),
    (7, 1.10, 2.50, 38.80, 'at yine şah çekiyor.'),
    (7, 2.60, 4.56, 40.88, 'Sonra siyahın kalesi geri alıyor.'),
    (7, 4.78, 5.82, 42.86, 'Mayın patlıyor.'),
    (8, 0.00, 1.75, 48.10, 'Ama Anand mayını görmüyor.'),
    (8, 1.90, 3.60, 50.25, 'Piyonunu bir kare ileri sürüyor.'),
    (9, 0.00, 3.35, 52.50, 'Carlsen bir sonraki hamlede şahını mayının üstünden çekiyor.'),
    (9, 3.52, 4.96, 56.15, 'Fırsat bir daha gelmiyor.'),
    (10, 0.00, 3.10, 58.95, 'Birkaç hamle sonra siyahın piyonları tek tek düşüyor.'),
    (11, 0.00, 1.13, 62.95, 'Kale şah çekiyor'),
    (11, 1.13, 2.85, 64.35, 've Anand oyunu bırakıyor.'),
    (11, 2.98, 5.01, 66.60, 'Hatayı yapan şampiyon kazanıyor.'),
]

# Hamle dalları. Her dal aynı pozisyondan (26. hamle öncesi) başlar: (t0, t1, SAN)
KD2 = (-0.35, 2.62)
OYUN_BAS = [(*KD2, 'Kd2')]
C1 = [(19.60, 20.35, 'Nxe5'), (20.72, 21.18, 'Rxg8'), (21.30, 21.76, 'Rxg8'), (21.98, 22.50, 'Rxe5')]
KACAN = [(24.72, 25.55, 'Kd2'), (30.10, 31.05, 'Nxe5'), (33.10, 33.85, 'Rxg8'), (34.98, 35.95, 'Nxc4+'),
         (37.50, 38.20, 'Kd3'), (38.85, 39.65, 'Nb2+'), (40.15, 40.85, 'Kd2'), (41.75, 42.45, 'Rxg8')]
OYUN = [(-2, -1, 'Kd2'), (50.75, 51.60, 'a4'), (54.45, 55.45, 'Ke2')]
_t = 57.75
for _san, _d, _g in [('a3', .17, .01), ('f3', .17, .01), ('Rd8', .18, .01), ('Ke1', .17, .01), ('Rd7', .17, .01), ('Bc1', .18, .01),
                     ('Ra8', .18, .01), ('Ke2', .17, .01), ('Ba4', .18, .01), ('Be4+', .18, .01), ('Bc6', .18, .01), ('Bxg6', .20, .03),
                     ('fxg6', .20, .05), ('Rxg6', .34, .10), ('Ba4', .18, .02), ('Rxe6', .32, .10), ('Rd1', .20, .02), ('Bxa3', .34, .08),
                     ('Ra1', .20, .02), ('Ke3', .20, .02), ('Bc2', .20, .0), ('Re7+', 0, 0)]:
    if _san == 'Re7+':
        OYUN.append((63.00, 63.62, _san)); break
    OYUN.append((round(_t, 3), round(_t + _d, 3), _san)); _t += _d + _g
LAPSE_END = _t

# (film t0, t1, dal, iç zaman u0, u1): u0>u1 ise geri sarma
SEG = [
    (0, 18.35, 'bas', 0, 18.35),
    (18.35, 19.10, 'bas', KD2[1], KD2[0]),
    (19.10, 23.15, 'c1', 19.10, 23.15),
    (23.15, 24.15, 'c1', 23.15, 19.40),
    (24.15, 46.45, 'kacan', 24.15, 46.45),
    (46.45, 47.75, "kacan", 46.45, 26.0),
    (47.75, DUR + 1, 'oyun', 47.75, DUR + 1),
]
BOOM = 43.62            # "patlıyor"
COLD = (27.45, 46.75)   # oynanmayan varyantın soğuk dünyası


def _dal(moves, null=False):
    """Hamleleri python-chess ile doğrular ve taş kimlikleriyle (başlangıç karesi) döndürür."""
    b = chess.Board(FEN)
    if null: b.push(chess.Move.null())
    who = {chess.square_name(s): chess.square_name(s) for s in b.piece_map()}
    out = []
    for t0, t1, san in moves:
        m = b.parse_san(san); assert b.san(m) == san, (san, b.san(m))
        f, t = chess.square_name(m.from_square), chess.square_name(m.to_square)
        cap = who.pop(t, None); pid = who.pop(f); who[t] = pid
        assert bool(cap) == ('x' in san)
        out.append(dict(t0=t0, t1=t1, san=san, pid=pid, f=f, t=t, cap=cap, kind=b.piece_at(m.from_square).symbol().lower()))
        b.push(m); assert b.is_check() == san.endswith('+')
    return out, b


DAL, SON = {}, {}
for _n, _m, _z in (('bas', OYUN_BAS, 0), ('c1', C1, 1), ('kacan', KACAN, 0), ('oyun', OYUN, 0)):
    DAL[_n], SON[_n] = _dal(_m, _z)
assert SON['oyun'].fen().split()[0] == 'r7/1k2R3/1p5p/2p1P2R/2P5/B1P1KP2/P1b3P1/r7'


def seg(t):
    for a, b, d, u0, u1 in SEG:
        if a <= t < b:
            x = (t - a) / (b - a)
            if u0 > u1: x = x * x * (3 - 2 * x)
            return d, u0 + (u1 - u0) * x
    return SEG[-1][2], t


def words():
    """[[(kelime, başlangıç, bitiş)...] her ses parçası için], Whisper zamanlarından."""
    out = []
    for n, a, b, at, txt in VOICE:
        W = json.load(open(f'{VO}/{n:02d}.words.json')); raw = []
        for w in W:                                    # "Anand" + "'ın" gibi ayrılmış ekler tek kelime; "de ikiye" = d2'ye
            if w['w'].startswith("'") or w['w'] == 'ikiye': raw[-1][1] = w['e']
            else: raw.append([w['s'], w['e']])
        raw = [r for r in raw if r[0] >= a - .12 and (r[0] + r[1]) / 2 < b]
        ws = txt.split(); assert len(raw) == len(ws), (n, txt, len(raw), len(ws))
        out.append([(w, max(at, at + r[0] - a), at + r[1] - a) for w, r in zip(ws, raw)])
    return out


if __name__ == '__main__':
    for v, w in zip(VOICE, words()): print(f'{w[0][1]:6.2f}-{w[-1][2]:6.2f}', v[4])
    e = 0
    for v in VOICE: assert v[3] >= e, v; e = v[3] + v[2] - v[1]
    for d, m in DAL.items(): print(d, [(x['san'], x['t0'], x['t1']) for x in m]); print(SON[d])
    print('zaman atlaması biter', LAPSE_END)
