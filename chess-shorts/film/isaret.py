"""İşaretleri konumdan hesaplar (python-chess). Hangi okun nereden nereye gideceği elle yazılmaz.
python3 isaret.py          → videolar/<ad>/isaretler.mjs dosyasını yazar (VIDEO=<ad>)
python3 isaret.py --denetle → dosya güncel değilse hata verir
senaryo.mjs yalnız soruyu verir: "g4'ü kim tehdit ediyor", "f3'ü kim koruyor", "h8'in önü nereye kadar açık", "şah nereye kaçar"."""
import json, os, subprocess, sys
import chess
KOK = os.path.dirname(os.path.abspath(__file__)); DOSYA = os.path.join(KOK, 'videolar', os.environ['VIDEO'], 'isaretler.mjs')
Y = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "const s=await import('./hikaye.mjs');console.log(JSON.stringify({FEN:s.FEN,SEN:s.SEN,MOVES:s.MOVES,ISTEK:s.ISTEK}))"], cwd=KOK))
AD, K = chess.square_name, chess.parse_square

def konum(n):
    b = chess.Board(Y['FEN'])
    for m in Y['MOVES'][:n]: b.push_san(m['san'])
    return b

def saldiranlar(b, renk, kare): return [AD(q) for q in b.attackers(renk, kare)]

def kacislar(b, sah_hamlesi):
    """İzleyicinin tarafı sah_hamlesi ile şah çekerse rakip şahın gidebileceği kareler."""
    k = b.copy(); k.turn = Y['SEN'] == 'w'; k.ep_square = None; k.push_san(sah_hamlesi.rstrip('+#')); assert k.is_check(), sah_hamlesi
    return sorted(AD(m.to_square) for m in k.legal_moves if k.piece_type_at(m.from_square) == chess.KING)

def acik_hat(b, kare):
    """Kale ya da vezirin dikey hattı rakibe doğru nereye kadar açık: (son kare, orada taş duruyor mu)."""
    t = b.piece_at(kare); assert t and t.piece_type in (chess.ROOK, chess.QUEEN), AD(kare)
    yon, q = (8 if t.color else -8), kare
    while 0 <= q + yon < 64:
        q += yon
        if b.piece_at(q): break
    assert q in b.attacks(kare); return AD(q), b.piece_at(q) is not None

def hesapla(i):
    b, q, tur = konum(i['n']), K(i['kare']), i['tur']; t = b.piece_at(q); ok, cerceve, halka, carpi, kesik = [], [], [], [], False
    if tur == 'tehdit':
        renk = (i['ek'] == 'w') if i['ek'] else not t.color
        ok, cerceve = [[a, i['kare']] for a in saldiranlar(b, renk, q)], [i['kare']]
    elif tur == 'koruma': ok = [[a, i['kare']] for a in saldiranlar(b, t.color, q)]
    elif tur == 'hat': son, kesik = acik_hat(b, q); ok = [[i['kare'], son]]
    elif tur == 'kacis': halka = kacislar(b, i['ek'])
    elif tur == 'kapandi': carpi = sorted(set(kacislar(konum(i['n'] - 1), i['ek'])) - set(kacislar(b, i['ek'])))
    elif tur == 'kapali':
        assert b.is_checkmate(); carpi = [AD(k) for k in chess.SquareSet(chess.BB_KING_ATTACKS[q]) if not b.piece_at(k)]
        assert all(b.is_attacked_by(not t.color, K(k)) for k in carpi)
    assert ok or halka or carpi, f'boş işaret: {i}'
    return {**i, 'ok': ok, 'cerceve': cerceve, 'halka': halka, 'carpi': carpi, 'kesik': kesik, 'dolu': [k for k in {a[1] for a in ok} if b.piece_at(K(k))], 'fen': b.fen()}

metin = '// Bu dosyayı isaret.py yazar (python-chess); elle değiştirme.\nexport const ISARETLER = [\n' + ''.join('  ' + json.dumps(hesapla(i), ensure_ascii=False) + ',\n' for i in Y['ISTEK']) + '];\n'
if '--denetle' in sys.argv:
    if open(DOSYA).read() != metin: sys.exit('isaretler.mjs güncel değil: python3 isaret.py')
    print('isaretler.mjs güncel')
else:
    open(DOSYA, 'w').write(metin)
    for i in map(hesapla, Y['ISTEK']): print(f"{i['at']:6.2f}-{i['son']:6.2f} {i['tur']:8}", 'ok', [f'{a}->{z}' for a, z in i['ok']], 'kesik' if i['kesik'] else '', 'halka', i['halka'], 'çarpı', i['carpi'])
