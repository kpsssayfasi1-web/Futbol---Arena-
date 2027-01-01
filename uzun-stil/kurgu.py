"""Filmin kurgu dosyası (filmler/<ad>.py) + sesin kelime zamanları (ses/<ad>.words.json) -> cikti/film.json: bütün hamleler, konumlar, balonlar ve kartlar tek zaman çizelgesinde.
python kurgu.py [film]"""
import difflib, importlib, json, os, re, sys
import chess

K = os.path.dirname(os.path.abspath(__file__)); FPS = 30
BAS, SON, GECIS = 0.25, 0.9, 0.60        # baştaki ve sondaki pay; iki konum arasındaki ışık çizgisinin süresi
TOZ_PAYI, TERFI_PAYI = 8, 8              # inişten sonra canlı çizilen kareler: alınan taşın tozu, piyondan doğan vezir
KAMERA = 92                              # mat yakın çekimi (kare); iki yarısı birbirinin aynası
ISTENEN, EN_AZ = dict(duz=21, at=24, alma=24, mat=26), 12        # hamlenin süresi (kare); sıkışık dizide kısalır, bundan hızlı olmaz
TR = str.maketrans('NBRQK', 'AFKVŞ')
duz = lambda w: re.sub(r'[^a-zçğıöşü0-9]', '', w.replace('I', 'ı').replace('İ', 'i').replace('â', 'a').lower())


def kelime_zamanlari(ad):
    """Senaryodaki her söylenen kelime -> (başlangıç, bitiş). Yazımı farklı yerlerde ("479") süre kelimelere bölünür."""
    w = json.load(open(f'{K}/ses/{ad}.words.json')); m = re.sub(r'\[.*?\]', '', open(f'{K}/senaryo/{ad}_ses.txt').read()).split(); z = [None] * len(m)
    for o, i, j, k, l in difflib.SequenceMatcher(None, [duz(q) for q in m], [duz(q['w']) for q in w], autojunk=False).get_opcodes():
        if o == 'equal':
            for n in range(j - i): z[i + n] = (w[k + n]['s'], w[k + n]['e'])
        else:
            assert o == 'replace', (o, m[i:j], w[k:l]); a, b = w[k]['s'], w[l - 1]['e']; boy = [len(q) + 1 for q in m[i:j]]; t = a
            for n, q in enumerate(boy): z[i + n] = (t, t + (b - a) * q / sum(boy)); t += (b - a) * q / sum(boy)
    return m, z


class Mac:
    """Maç kaydı: istenen hamleden hemen önceki tahta (bütün geçmişiyle; üç tekrar bilinsin)."""
    def __init__(s, film): s.klasor = os.path.join(K, film.MACLAR)

    def tahta(s, yer):
        """(başlangıç FEN'i, oraya kadarki hamleler, tahta)"""
        if yer == 'bas' or yer.endswith('@ilk'): return chess.STARTING_FEN, [], chess.Board()
        ad, no = yer.split('@'); d = json.load(open(f'{s.klasor}/{ad}.json')); b = chess.Board(d['startFen']); h = []
        for san in d['moves']:
            if b.fullmove_number == int(no[:-1]) and b.turn == (no[-1] == 'w'): return d['startFen'], h, b
            h.append(san); b.push_san(san)
        raise ValueError(yer)


def dizilis(b): return {chess.square_name(k): ('w' if p.color else 'b') + p.symbol().upper() for k, p in b.piece_map().items()}


def ayikla(film):
    """Metin -> balonlar ve kelimeye bağlı işaretler; söylenen kelimelerin senaryoyla aynı olduğu denetlenir."""
    m, z = kelime_zamanlari(film.AD); n = 0; satir, isaret = [], []
    for bno, (_, _, metin) in enumerate(film.BOLUM):
        for l in metin.strip().split('\n'):
            ruh, s = l.split('|', 1); kel = []; ilk = n
            for parca in re.findall(r'\{[^}]*\}|[^\s{]+', s):
                if parca[0] == '{': isaret.append((n, len(satir), bno, parca[1:-1])); continue
                altin = parca.startswith('*'); q = parca.replace('*', ''); say = 1
                if '~' in q: q, k = q.split('~'); say = int(re.match(r'\d+', k)[0]); q += k[len(str(say)):]
                if say == 1: assert duz(q) == duz(m[n]), (q, m[n], l)
                kel.append((q, n, altin)); n += say
            satir.append(dict(ruh=ruh, kel=kel, bolum=bno, ilk=ilk, son=n - 1))
    assert n == len(m), (n, len(m)); return satir, isaret, z


def coz(kod):
    """'Nf3+0.2', 'g8=Q+', 'Rd5+-0.4' -> (hamle, kayma)"""
    m = re.fullmatch(r'(.+?)([+-]\d+\.\d+)?', kod); return m[1], float(m[2] or 0)


def kur(ad):
    sys.path.insert(0, K); film = importlib.import_module('filmler.' + ad); satir, isaret, z = ayikla(film); mac = Mac(film); ses_ara = []; kay = BAS
    kare = lambda t: round(t * FPS); sahne, hamle, olay, adlar, kart, bant, abone = [], [], [], [], [], [], []; tahta = None
    sirali = {}; [sirali.setdefault(n, []).append((sat, bno, kod)) for n, sat, bno, kod in isaret]; zaman = []; bolum_basi = []; mat = None
    for n in range(len(z)):
        bas = z[n][0] + kay; ek = sum(float(k.split()[1]) for _, _, k in sirali.get(n, []) if k.startswith('bekle')); yeni_bolum = any(s['ilk'] == n and s['bolum'] != satir[i - 1]['bolum'] for i, s in enumerate(satir) if i); cumle_basi = any(s['ilk'] == n for s in satir)
        if yeni_bolum: ek += 0.35
        if mat and cumle_basi:      # mattan sonra: tahta değişecekse kamera geri dönene kadar, yoksa bant okununcaya kadar beklenir
            gec = any(k[0] == '>' for _, _, k in sirali.get(n, [])) or yeni_bolum; ek = max(ek, mat / FPS + ((TOZ_PAYI + KAMERA) / FPS + GECIS * 0.6 if gec else 2.2 if n > len(z) - 20 else 1.5) - bas); mat = None
        if ek > 0: ses_ara.append((round(z[n - 1][1], 3), round(z[n][0], 3), round(ek, 3))); kay += ek
        t = z[n][0] + kay; zaman.append((t, z[n][1] + kay))
        if n == 0 or yeni_bolum: bolum_basi.append(round(t - (GECIS * 0.6 if n else t), 3))
        for sat, bno, kod in sirali.get(n, []):
            tur, *v = kod.split(' ', 1); v = v[0] if v else ''
            if kod[0] == '>':
                bas_fen, gecmis, tahta = mac.tahta(kod[1:]); ilk = not sahne; sahne.append(dict(yer=kod[1:], bolum=bno, k0=0 if ilk else kare(t - GECIS * 0.6), gecis=0 if ilk else kare(GECIS), diz=[dizilis(tahta)], tahta=tahta, kok=bas_fen, gecmis=gecmis, oynanan=[]))
            elif tur in ('bekle',): pass
            elif tur == 'olay':
                x = v.split(); surer = int(x.pop()[2:]) if x[-1].startswith('>>') else 0; son = satir[min(sat + surer, len(satir) - 1)]['son']; olay.append([x[0], x[1:], t, None, son, len(sahne) - 1])
            elif tur == 'ad': x = v.split(); adlar.append([x[0], x[1], None, x[2], t - 0.05, t + 1.75, len(sahne) - 1, len(hamle)])
            elif tur == 'kart': kart.append([v.split()[0], v.split()[1:], t, None, len(sahne) - 1, len(hamle)])
            elif tur == 'bant': a, alt = v.split('|'); bant.append(dict(yazi=a, alt=alt, t0=t, t1=t + 1.9, sah='iki'))
            elif tur == 'abone': abone.append([t - 0.1, t + 0.95, t + 2.6, v])
            else:
                san, d = coz(kod); s = sahne[-1]; b = s['tahta']
                if s['yer'] == 'bas' and not _gecerli(b, san): b.turn = not b.turn      # fazladan hamleler: rakip üst üste oynar
                m_ = b.parse_san(san); assert not b.is_castling(m_) and not b.is_en_passant(m_), san; f, g = chess.square_name(m_.from_square), chess.square_name(m_.to_square); once = dizilis(b)
                h = dict(sahne=len(sahne) - 1, san=b.san(m_), nereden=f, nereye=g, alma=b.is_capture(m_), at=b.piece_type_at(m_.from_square) == chess.KNIGHT, terfi=bool(m_.promotion), renk='w' if b.turn else 'b', no=b.fullmove_number, tas=once[f], k1=kare(t + d))
                onc = hamle[-1] if s['oynanan'] else None; en_az = (onc['k1'] + kuyruk(onc) + 1 if onc else s['k0'] + s['gecis']) + EN_AZ
                if h['k1'] < en_az: h['kaydi'] = en_az - h['k1']; h['k1'] = en_az       # önceki hamle bitmeden başlayamaz
                h['sonra_tas'] = chess.piece_symbol(m_.promotion).upper() if m_.promotion else once[f][1]; h['tr'] = h['san'].translate(TR).replace('#', '').replace('+', ''); b.push(m_)
                h['mat'] = b.is_checkmate(); h['ceken'] = [chess.square_name(q) for q in b.checkers()]; h['sah_kare'] = chess.square_name(b.king(b.turn)); h['cevre'] = [chess.square_name(q) for q in b.attacks(b.king(b.turn))]; h['sah'] = b.is_check(); s['diz'].append(dizilis(b)); s['oynanan'].append(h['san']); hamle.append(h)
                if h['mat']: mat = h['k1']
    sure = zaman[-1][1] + SON; kareler = kare(sure)
    for i, s in enumerate(sahne): s['k1'] = sahne[i + 1]['k0'] if i + 1 < len(sahne) else kareler; s.pop('tahta')
    yerlestir(hamle, sahne)
    sonraki = lambda sh, t: min([h['k0'] / FPS for h in hamle if h['sahne'] == sh and h['k0'] / FPS > t - 0.05] + [sahne[sh]['k1'] / FPS])
    O = [dict(sahne=sh, tur=a, k=k, t0=round(t, 3), t1=round(min(zaman[son][1] + 0.35, sonraki(sh, t) + 0.12), 3)) for a, k, t, _, son, sh in olay]
    for j, h in enumerate(hamle):       # şah ve mat işaretleri kendiliğinden gelir
        if not h['sah']: continue
        t = h['k1'] / FPS; sh = h['sahne']; yol = _yol(h['ceken'][0], h['sah_kare'], h['sonra_tas'])
        if h['mat']: O += [dict(sahne=sh, tur='sah', k=yol, t0=t + 0.12, t1=9999, ok_son=t + (KAMERA + h['kuyruk']) / FPS + 0.2), dict(sahne=sh, tur='kapali', k=h['cevre'], sah=h['sah_kare'], t0=t + 0.95, t1=t + 3.0)]
        else: O.append(dict(sahne=sh, tur='sah', k=yol, t0=round(t + 0.05, 3), t1=round(min(t + 1.9, sonraki(sh, t + 0.06) + 0.12), 3), ok_son=9999))
    O.sort(key=lambda o: o['t0'])
    for o, q in zip(O, O[1:]):
        if q['t0'] < o['t1'] and {o['tur'], q['tur']} == {'odak'}: o['t1'] = round(q['t0'] + 0.2, 3)
    KART = [dict(tur=a, veri=v, t0=round(t, 3), t1=round(min([h['k0'] / FPS for h in hamle[hn:] if h['sahne'] == sh] + [sahne[sh]['k1'] / FPS + 0.3]), 3)) for a, v, t, _, sh, hn in kart]
    for h in hamle:
        if h['mat']: bant.append(dict(yazi='ŞAH MAT', alt=f"{film.BOLUM[sahne[h['sahne']]['bolum']][0]} · {h['no']}. HAMLE", t0=h['k1'] / FPS + 0.55, t1=h['k1'] / FPS + 2.55, sah='b' if h['renk'] == 'w' else 'w'))
    AD = []
    for kr, a, _, yer, t0, t1, sh, hn in adlar: d = sahne[sh]['diz'][sum(h['sahne'] == sh and h['k1'] / FPS <= t0 for h in hamle)]; AD.append(dict(kare=kr, ad=a, siyah=d[kr][0] == 'b', tas=d[kr], yer=yer, t0=round(t0, 3), t1=round(min(t1, sonraki(sh, t0)), 3)))
    SOZ = [dict(ruh=s['ruh'], t0=round(zaman[s['ilk']][0] - 0.06, 3), t1=round(zaman[s['son']][1] + 0.28, 3), kel=[[q, round(zaman[n][0], 3), a] for q, n, a in s['kel']]) for s in satir]
    for p, q in zip(SOZ, SOZ[1:]): p['t1'] = min(p['t1'], q['t0'])
    f = dict(ad=ad, baslik=film.BASLIK, taraf=film.TARAF, fps=FPS, kare=kareler, ses_ara=ses_ara, bolum=[dict(ad=a, ust=u, t0=t) for (a, u, _), t in zip(film.BOLUM, bolum_basi)], sahne=sahne, hamle=hamle, olay=O, adlar=AD, kart=KART, bant=sorted(bant, key=lambda q: q['t0']), abone=abone, soz=SOZ, sonuc=film.SONUC, muzik=film.MUZIK)
    os.makedirs(f'{K}/cikti', exist_ok=True); json.dump(f, open(f'{K}/cikti/film.json', 'w'), ensure_ascii=False); return f


def _yol(a, b, tas):
    """Şah çeken taştan şaha giden ok; atta köşeli yol."""
    if tas != 'N': return [a, b]
    dx, dy = ord(b[0]) - ord(a[0]), int(b[1]) - int(a[1]); return [a, b[0] + a[1] if abs(dx) < abs(dy) else a[0] + b[1], b]


def _gecerli(b, san):
    try: b.parse_san(san); return True
    except ValueError: return False


def kuyruk(h): return TOZ_PAYI if h['alma'] else TERFI_PAYI if h['terfi'] else 0


def yerlestir(hamle, sahne):
    """Hamlelerin başlangıç kareleri: istenen süre, önceki hamle bitmeden başlamayacak kadar kısaltılır."""
    onceki = None
    for h in hamle:
        s = sahne[h['sahne']]; h['kuyruk'] = kuyruk(h)
        en_erken = onceki['k1'] + kuyruk(onceki) + 1 if onceki and onceki['sahne'] == h['sahne'] else s['k0'] + s['gecis']
        ist = ISTENEN['mat' if h['mat'] else 'alma' if h['alma'] else 'at' if h['at'] else 'duz']; n = min(ist, h['k1'] - en_erken)
        assert n >= EN_AZ, (s['yer'], h['san'], n)
        if h.get('kaydi', 0) > 6: print(f"GEÇ KALDI {s['yer']} {h['no']} {h['san']}: {h['kaydi']} kare")
        h['k0'] = h['k1'] - n; onceki = h
    ayni = lambda h: (json.dumps(sahne[h['sahne']]['diz'][[q for q in hamle if q['sahne'] == h['sahne']].index(h)], sort_keys=True), h['san'])
    for h in hamle: h['k0'] = h['k1'] - min(q['k1'] - q['k0'] for q in hamle if ayni(q) == ayni(h))        # aynı konumda aynı hamle aynı hızda: bir kez çizilir


if __name__ == '__main__':
    f = kur(sys.argv[1] if len(sys.argv) > 1 else 'beyaz_hile'); print(len(f['hamle']), 'hamle,', len(f['sahne']), 'sahne,', round(f['kare'] / FPS, 1), 'sn, eklenen sessizlik', round(sum(q[2] for q in f['ses_ara']), 1))
    from PIL import ImageFont
    y = ImageFont.truetype(f'{K}/yazi/Poppins-ExtraBold.ttf', 46)
    for s in f['soz']:
        en = sum(y.getlength(q[0]) for q in s['kel']) + 13 * (len(s['kel']) - 1) + 76
        if en > 1130 or s['t1'] - s['t0'] < 0.7: print('BALON', round(en), round(s['t1'] - s['t0'], 2), ' '.join(q[0] for q in s['kel']))
