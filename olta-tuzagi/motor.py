"""Her hamleyi Stockfish ile değerlendirir, motor.json yazar. python3 motor.py [derinlik]   (gerek: stockfish, chess)
İşaret, hamleyi oynayanın kazanma şansındaki kayba göre verilir (Lichess ölçüsü): 30 puan ve üstü "??", 20 "?", 10 "?!"."""
import json, math, os, shutil, sys
from concurrent.futures import ThreadPoolExecutor
import chess, chess.engine
KOK, D = os.path.dirname(os.path.abspath(__file__)), int(sys.argv[1]) if len(sys.argv) > 1 else 24
MOTOR = shutil.which('stockfish') or '/usr/games/stockfish'
SAN = 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Ng4 h3 h5 hxg4 hxg4 Ne1 Qh4 f4 g3 Qh5 Qxh5 Bxc6 Qh1#'.split()
b = chess.Board(); K = [b.copy()]
for s in SAN: b.push_san(s); K.append(b.copy())
assert b.is_checkmate()
def bak(b):
    if b.is_checkmate(): return {'puan': '#', 'cp': -10000 if b.turn else 10000, 'devam': ''}
    e = chess.engine.SimpleEngine.popen_uci(MOTOR); surum = e.id['name']; e.configure({'Hash': 512}); r = e.analyse(b, chess.engine.Limit(depth=D)); e.quit(); w = r['score'].white()
    return {'puan': f'#{w.mate()}' if w.is_mate() else f'{w.score() / 100:+.2f}', 'cp': w.score(mate_score=10000), 'devam': b.variation_san(r['pv'][:8]), 'surum': surum}
with ThreadPoolExecutor(4) as x: R = list(x.map(bak, K))
sans = lambda cp: 100 / (1 + math.exp(-0.00368208 * max(-1000, min(1000, cp))))
L = []
for i, s in enumerate(SAN):
    o, n, beyaz = R[i], R[i + 1], i % 2 == 0; kayip = (sans(o['cp']) - sans(n['cp'])) * (1 if beyaz else -1); mat = abs(n['cp']) > 9000 and abs(o['cp']) < 9000 and (n['cp'] < 0) == beyaz
    L.append({'hamle': f"{i // 2 + 1}.{'' if beyaz else '..'}{s}", 'once': o['puan'], 'sonra': n['puan'], 'kayip': round(kayip, 1), 'isaret': '??' if kayip >= 30 or mat else '?' if kayip >= 20 else '?!' if kayip >= 10 else '', 'eniyi': o['devam']})
    print(f"{L[-1]['hamle']:10} {o['puan']:>6} → {n['puan']:>6}  kayıp {kayip:5.1f} {L[-1]['isaret']:2}  en iyisi: {o['devam']}")
json.dump({'motor': R[0]['surum'], 'derinlik': D, 'hamleler': L}, open(os.path.join(KOK, 'motor.json'), 'w'), indent=1, ensure_ascii=False)
