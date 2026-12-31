"""Her hamlenin değerini Stockfish ile ölçer; taşın üstündeki ikon ancak buradan gelir, elle yazılmaz.
python3 deger.py            → videolar/<ad>/degerler.mjs dosyasını yazar (VIDEO=<ad>; yaklaşık yarım dakika)
python3 deger.py --denetle  → dosyadaki oyun, senaryodaki oyunla aynı mı"""
import json, math, os, shutil, subprocess, sys
import chess, chess.engine
KOK = os.path.dirname(os.path.abspath(__file__)); DOSYA, DERINLIK = os.path.join(KOK, 'videolar', os.environ['VIDEO'], 'degerler.mjs'), 22
Y = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "const s=await import('./hikaye.mjs');console.log(JSON.stringify({FEN:s.FEN,SAN:s.MOVES.map((m)=>m.san)}))"], cwd=KOK))
DEGER = {chess.PAWN: 1, chess.KNIGHT: 3, chess.BISHOP: 3, chess.ROOK: 5, chess.QUEEN: 9, chess.KING: 99}
# eşikler kazanma ihtimali (yüzde) farkıdır
AGIR_HATA, HATA, TEK_YOL, FEDA_PAYI, KAZANIR = 25, 12, 12, 2, 40  # FEDA_PAYI: feda en iyi hamleden en çok bu kadar geride olabilir

def sans(skor):
    """Hamleyi yapanın kazanma ihtimali, 0-100."""
    if skor.is_mate(): return 100.0 if skor.mate() > 0 else 0.0
    return 100 / (1 + math.exp(-0.00368208 * skor.score()))

def feda_mi(b, m):
    """Hamleden sonra rakip, daha değerli ya da korumasız bir taşı bedavaya alabiliyor mu (piyon sayılmaz)."""
    k = b.copy(); k.push(m)
    for c in k.legal_moves:
        t = k.piece_at(c.to_square)
        if not t or DEGER[t.piece_type] < 3: continue
        if DEGER[t.piece_type] - DEGER[k.piece_at(c.from_square).piece_type] >= 2 or not k.attackers(b.turn, c.to_square): return True
    return False

def olc(motor):
    b, cikti = chess.Board(Y['FEN']), []
    for san in Y['SAN']:
        m, ben = b.parse_san(san), b.turn; en_iyi = motor.analyse(b, chess.engine.Limit(depth=DERINLIK), multipv=2)
        sinir = [sans(q['score'].pov(ben)) for q in en_iyi]; ilk = en_iyi[0]['pv'][0]; ikinci = sinir[1] if len(sinir) > 1 else 0.0
        feda = feda_mi(b, m); b.push(m)
        skor = chess.engine.Mate(0) if b.is_checkmate() else motor.analyse(b, chess.engine.Limit(depth=DERINLIK))['score'].pov(ben)
        simdi = 100.0 if b.is_checkmate() else sans(skor); kayip = max(0.0, sinir[0] - simdi)
        if b.is_checkmate(): not_ = '#'
        elif kayip >= AGIR_HATA or (kayip >= HATA and skor.is_mate()): not_ = '??'  # mata yol açan hata da ağır hatadır
        elif kayip >= HATA: not_ = '?'
        elif feda and kayip <= FEDA_PAYI and simdi >= KAZANIR: not_ = '!!'
        elif feda and kayip <= FEDA_PAYI and simdi > 0: not_ = '!?'  # tuzak: rakip doğru oynarsa üstünlük vermez
        elif m == ilk and sinir[0] - ikinci >= TEK_YOL: not_ = '!'
        else: not_ = ''
        cikti.append({'san': san, 'not': not_, 'kayip': round(kayip, 1), 'sans': round(simdi, 1), 'enIyi': ilk.uci(), 'feda': feda})
    return cikti

if '--denetle' in sys.argv:
    d = json.loads(open(DOSYA).read().split('=', 1)[1].rstrip().rstrip(';').replace(',\n]', '\n]')); sys.exit(None if [q['san'] for q in d] == Y['SAN'] else 'degerler.mjs güncel değil: python3 deger.py')
yol = shutil.which('stockfish') or '/usr/games/stockfish'
with chess.engine.SimpleEngine.popen_uci(yol) as motor:
    motor.configure({'Threads': 4, 'Hash': 512}); l = olc(motor)
open(DOSYA, 'w').write('// Bu dosyayı deger.py yazar (Stockfish); elle değiştirme. not: ?? ağır hata, ? hata, ! tek iyi hamle, !! kazandıran feda, !? tuzak fedası, # mat\nexport const DEGERLER = [\n' + ''.join('  ' + json.dumps(q, ensure_ascii=False) + ',\n' for q in l) + '];\n')
for q in l: print(q)
