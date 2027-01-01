"""Barın ve hamle hükmünün verisi: her konumdan önce ve sonra Stockfish değeri -> filmler/<ad>.deger.json (anahtar: başlangıç FEN'i + oynanan hamleler).
python degerle.py [--isci i/n] [--derinlik 24]   (stockfish kurulu olmalı; kurgu.py çalışmış olmalı)"""
import json, os, sys
import chess, chess.engine

K = os.path.dirname(os.path.abspath(__file__))
YOL = '/usr/games/stockfish'
# hüküm: hamleyi yapanın kazanma şansı en iyi hamleye göre kaç puan düştü
ESIK = ((5, 'İyi hamle'), (10, 'Eh işte'), (20, 'Hata'), (101, 'Büyük hata'))
SINIF = {'İyi hamle': 'iyi', 'En iyi hamle': 'iyi', 'Tek hamle': 'iyi', 'Harika hamle': 'harika', 'Eh işte': 'eh', 'Hata': 'yanlis', 'Büyük hata': 'hata', 'Şah mat': 'mat'}


def sans(p):
    """Beyazın kazanma şansı (0-100). Mat ağı kesin sonuçtur."""
    if p.is_mate(): return 100.0 if p.score(mate_score=10000) > 0 else 0.0
    return p.wdl(model='sf16').expectation() * 100


def yazi(p):
    return ('M%d' % abs(p.mate())) if p.is_mate() else '%+.1f' % (p.score() / 100)


def feda(b, onceki):
    """Harika hamle: motorun da ilk seçtiği hamleden sonra rakip, aldığımızdan en az iki puan değerlisini daha ucuz bir taşla alabiliyor (gerçek bir yem)."""
    P = {1: 1, 2: 3, 3: 3, 4: 5, 5: 9, 6: 0}; return any(P[b.piece_type_at(m.to_square)] - P[b.piece_type_at(m.from_square)] >= 2 + (onceki - 1 if onceki > 1 else 0) and b.piece_type_at(m.from_square) != 6 for m in b.legal_moves if b.is_capture(m) and not b.is_en_passant(m))


def konumlar(s):
    """Sahnenin konumları sırayla: (tahta, oynanan hamle ya da None). Fazladan hamlelerde sıra rakipte kalır."""
    b = chess.Board(s['kok'])
    for san in s['gecmis']: b.push_san(san)
    yield b, None
    for san in s['oynanan']:
        if s['yer'] == 'bas':
            try: b.parse_san(san)
            except ValueError: f = b.fen().split(); f[1] = 'w' if f[1] == 'b' else 'b'; f[3] = '-'; b = chess.Board(' '.join(f))
        b.push_san(san); yield b, san


def degerle(s, m, derinlik):
    """[{sans, yazi, hukum}] ; ilk öge sahnenin başı."""
    c = []; lim = chess.engine.Limit(depth=derinlik, time=40); onceki = None
    for b, san in konumlar(s):
        d = dict(sans=50.0, yazi='+0.0', hukum='')
        if b.is_checkmate(): beyaz = not b.turn; d.update(sans=100.0 if beyaz else 0.0, yazi='1-0' if beyaz else '0-1', hukum='Şah mat')
        else:
            berabere = b.is_repetition(3) or b.is_insufficient_material(); r = None if berabere else m.analyse(b, lim)
            if r: p = r['score'].white(); d.update(sans=round(sans(p), 1), yazi=yazi(p), derinlik=r['depth'])
            d['en_iyi'] = b.san(r['pv'][0]) if r else None; d['tek'] = b.legal_moves.count() == 1
            if san:
                ham = b.peek(); beyaz = not b.turn; kayip = max(0, (c[-1]['sans'] - d['sans']) * (1 if beyaz else -1)); d['hukum'] = next(h for e, h in ESIK if kayip <= e); kazanc = onceki.piece_type_at(ham.to_square) if onceki else 0
                if c[-1].get('tek'): d['hukum'] = 'Tek hamle'
                elif san == c[-1].get('en_iyi') and not s['yer'] == 'bas': d['hukum'] = 'Harika hamle' if feda(b, {1: 1, 2: 3, 3: 3, 4: 5, 5: 9}.get(kazanc, 0)) else 'En iyi hamle'
        c.append(d); onceki = b.copy()
    return c


def anahtar(s): return ' '.join([s['yer'], *s['oynanan']])


def main():
    arg = lambda n, d: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d; i, n = map(int, arg('--isci', '0/1').split('/')); f = json.load(open(f'{K}/cikti/film.json')); yol = f"{K}/filmler/{f['ad']}.deger.json"; var = json.load(open(yol)) if os.path.exists(yol) else {}; yeni = {}
    with chess.engine.SimpleEngine.popen_uci(YOL) as m:
        m.configure({'Threads': 1, 'Hash': 384})
        for s in [q for q in f['sahne'] if anahtar(q) not in var][i::n]: yeni[anahtar(s)] = degerle(s, m, int(arg('--derinlik', 24))); print(s['yer'], [(q['yazi'], q['hukum']) for q in yeni[anahtar(s)]], flush=True)
    import fcntl
    with open(yol + '.kilit', 'w') as kilit:
        fcntl.flock(kilit, fcntl.LOCK_EX); var = json.load(open(yol)) if os.path.exists(yol) else {}; var.update(yeni); json.dump(var, open(yol, 'w'), ensure_ascii=False, indent=1, sort_keys=True)


if __name__ == '__main__': main()
