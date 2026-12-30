"""Barın ve hamle hükmünün verisi: her hamleden önce ve sonra Stockfish değeri -> deger.json.
python degerle.py [--sure sn]   (stockfish kurulu olmalı)"""
import json, os, sys
import chess, chess.engine
import hikaye as H

K = os.path.dirname(os.path.abspath(__file__))
YOL = '/usr/games/stockfish'
# hüküm: hamleyi yapanın kazanma şansı en iyi hamleye göre kaç puan düştü
ESIK = ((5, 'İyi hamle'), (10, 'Eh işte'), (20, 'Hata'), (101, 'Büyük hata'))


def sans(p):
    """Beyazın kazanma şansı (0-100). Mat ağı kesin sonuçtur."""
    if p.is_mate(): return 100.0 if p.score(mate_score=10000) > 0 else 0.0
    return p.wdl(model='sf16').expectation() * 100


def yazi(p):
    return ('M%d' % abs(p.mate())) if p.is_mate() else '%+.1f' % (p.score() / 100)


def feda(b, onceki):
    """Harika hamle: motorun da ilk seçtiği hamleden sonra rakip, aldığımızdan en az iki puan değerlisini daha ucuz bir taşla alabiliyor (gerçek bir yem)."""
    P = {1: 1, 2: 3, 3: 3, 4: 5, 5: 9, 6: 0}; return any(P[b.piece_type_at(m.to_square)] - P[b.piece_type_at(m.from_square)] >= 2 + (onceki - 1 if onceki > 1 else 0) and b.piece_type_at(m.from_square) != 6 for m in b.legal_moves if b.is_capture(m) and not b.is_en_passant(m))


def main():
    sure = float(sys.argv[sys.argv.index('--sure') + 1]) if '--sure' in sys.argv else 5
    b = chess.Board(); [b.push_san(m) for m in H.ONCE]
    with chess.engine.SimpleEngine.popen_uci(YOL) as m:
        m.configure({'Threads': 3, 'Hash': 512}); bak = lambda: m.analyse(b, chess.engine.Limit(time=sure))
        r = bak(); cikti = dict(motor=m.id['name'], ilk=dict(sans=round(sans(r['score'].white()), 1), yazi=yazi(r['score'].white())), hamle=[])
        for san, *_ in H.HAMLE:
            once, en_iyi, beyaz = sans(r['score'].white()), b.san(r['pv'][0]), b.turn; hm = b.parse_san(san); kazanc = {1: 1, 2: 3, 3: 3, 4: 5, 5: 9}.get(b.piece_type_at(hm.to_square), 0); b.push(hm)
            if b.is_checkmate(): s, y, huk, d = (100.0 if beyaz else 0.0), '1-0' if beyaz else '0-1', 'Şah mat', 0
            else:
                r = bak(); p = r['score'].white(); s, y, d = sans(p), yazi(p), r['depth']
                kayip = max(0, (once - s) * (1 if beyaz else -1)); huk = next(h for e, h in ESIK if kayip <= e)
                if san == en_iyi: huk = 'Harika hamle' if feda(b, kazanc) else 'En iyi hamle'
            cikti['hamle'].append(dict(san=san, enIyi=en_iyi, sans=round(s, 1), yazi=y, hukum=huk, derinlik=d))
    json.dump(cikti, open(f'{K}/deger.json', 'w'), ensure_ascii=False, indent=1); print(json.dumps(cikti, ensure_ascii=False, indent=1))


if __name__ == '__main__': main()
