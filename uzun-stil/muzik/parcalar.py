"""Mücadele, heyecan, intikam: kavgacı arka plan parçaları, nota nota elle yazıldı. Her işlev bir Parca döndürür.
Simge dizileri on altılıktır: 'D2 - . F2' -> - uzatır, . susar; davulda X vurgu, x normal, o hafif."""
from cal import Kanal, Parca, nota

GUC = (0, 7, 12)                                              # güç akoru: kök, beşli, oktav
ROCK = (-12.5, -5.5, -5.5, -5.5, -9.5, -14, -21)              # bant dengesi: gitarlar öne çıkar
BAS = (-8, -4.0, -6.5, -7.5, -12.5, -16.5, -22)               # bas ağırlıklı


def gitarlar(kazanc=30, db=0.0):
    """İki ayrı çalınmış gitar, biri solda biri sağda: susturulmuş (pm) ve açık (ac)."""
    k = dict(alt=75, ust=7500, yanki=0.05, oynama=0.006)
    return dict(pmL=Kanal(28, pan=-0.85, db=db, amfi=kazanc, cent=-5, **k), pmR=Kanal(28, pan=0.85, db=db, amfi=kazanc - 2, cent=5, gecik=0.007, **k),
                acL=Kanal(27, pan=-0.85, db=db, amfi=kazanc, cent=-6, strum=0.004, **k), acR=Kanal(27, pan=0.85, db=db, amfi=kazanc - 2, cent=6, strum=0.005, gecik=0.008, **k))


def davullar(takim=16, db=0.0):
    return dict(davul=Kanal(takim, davul=True, db=db, alt=38, ust=15000, yanki=0.14, oynama=0.004, sert=14), kick=Kanal(sentez='tekme', davul=True, db=db - 2.5, alt=32, ust=9000, yanki=0.0, oynama=0.0), trampet=Kanal(sentez='saplak', davul=True, db=db - 5, alt=120, ust=12000, yanki=0.2, oynama=0.0),
                cik=Kanal(sentez='yukselis', davul=True, db=db - 11, alt=250, ust=12000, yanki=0.2, oynama=0.0), carp=Kanal(sentez='carpma', davul=True, db=db - 4, alt=28, ust=9000, yanki=0.25, oynama=0.0))


def ritim(p, o, kick, trampet, guc=100):
    p.vur('davul', o, 36, kick, guc); p.vur('kick', o, 36, kick, guc); p.vur('davul', o, 38, trampet, guc); p.vur('trampet', o, 38, trampet.replace('o', '.'), guc)


def dolgu(p, o, bas=8):
    """Bölüm sonu tom geçişi."""
    for i, (q, g) in enumerate([(38, 90), (38, 100), (48, 100), (48, 95), (45, 105), (45, 100), (41, 112), (41, 115)]): p.cal('davul', o, bas / 4 + i / 4, 0.2, q, g)


def meydan():
    """Mücadele. Ağır gitar riffi, sert davul; ikinci yarıda gitar meydan okuyan bir ezgi söyler. Re minör."""
    p = Parca('meydan', 144, 33, oda=1.0, hedef=ROCK, kanallar=dict(gitarlar(31), **davullar(16, 1.0), bas=Kanal(34, db=0.5, alt=42, ust=4500, yanki=0.0, oynama=0.003, sert=8, in_db=2.5), solo=Kanal(27, pan=0.0, db=2.0, amfi=27, alt=220, ust=6500, yanki=0.3, eko=(0.3125, 0.28))))
    PM = ['D2 . D2 D2 . D2 D2 . D2 D2 . . . . . .', 'D2 . D2 D2 . D2 D2 . . . . . . . . .']; AC = ['. . . . . . . . . . . . F2 - G2 -', '. . . . . . . . Ab2 - - G2 - - F2 -']; KK = ['X.xx.xx.xx..X.X.', 'X.xx.xx.X..X..X.']
    EZGI = ['D5 - - - - - E5 - F5 - - - - - - -', 'F5 - - - - - E5 - D5 - - - - - - -', 'C5 - - - - - D5 - F5 - - - G5 - - -', 'E5 - - - - - - - - - - - C5 - - -', 'A5 - - - - - G5 - F5 - - - - - - -', 'F5 - - - - - E5 - D5 - - - F5 - - -', 'E5 - - - - - F5 - G5 - - - E5 - - -', 'D5 - - - - - - - - - - - - - . .']; KOK = ['D2', 'Bb2', 'F2', 'C3', 'D2', 'Bb2', 'C3', 'D2']
    for o in range(32):
        r = o % 2
        if o < 4:
            p.dize('pmL', o, PM[r]); p.dize('acL', o, AC[r], kat=GUC); p.vur('davul', o, 42, 'x.o.x.o.x.o.x.o.', 70)
            if o >= 2: p.vur('davul', o, 41, 'x..x..x.x..x..x.', 72); p.vur('kick', o, 36, 'x.......x.......', 80)
            if o == 2: p.cal('cik', o, 0, 8, 60, 100)
        elif o < 12 or 28 <= o:
            p.dize('pmL pmR', o, PM[r]); p.dize('acL acR', o, AC[r], kat=GUC); p.dize('bas', o, PM[r].replace('2', '1')); p.dize('bas', o, AC[r]); ritim(p, o, KK[r], '....X..o.o..X...' if o % 4 != 3 else '....X..o........'); p.vur('davul', o, 42 if o < 8 else 51, 'X.x.X.x.X.x.X.x.', 78)
            if o % 4 == 3: dolgu(p, o)
        elif o < 16:
            k = ['Bb2', 'C3', 'D2', 'A2'][o - 12]; p.dize('acL acR', o, f'{k} - - - - - - - - - - - - - - -', 100, GUC); p.dize('bas', o, f'{k} - {k} - {k} - {k} - {k} - {k} - {k} - {k} -'); p.vur('davul', o, 41, 'X.x.x.x.X.x.x.x.', 95); ritim(p, o, 'X.......X.......', ['........X.......', '........X.......', '....x...x...x...', 'x.x.x.x.xxxxxxxx'][o - 12], 100)
            if o == 14: p.cal('cik', o, 0, 8, 60, 110)
        elif o < 24:
            m = o - 16; k = KOK[m]; p.dize('acL acR', o, f'{k} - - {k} - - {k} - {k} - - {k} - - {k} -', 100, GUC); p.dize('bas', o, ' '.join([f'{k} -'] * 8)); p.dize('solo', o, EZGI[m], 100); ritim(p, o, 'X..x..x.X.x...x.', '....X.......X...', 104); p.vur('davul', o, 49 if m % 4 == 0 else 51, 'X...x...x...x...', 84)
            if m % 4 == 3: dolgu(p, o)
        else:                                                 # yarı tempoda ezici bölüm
            p.dize('pmL pmR', o, ['D2 . . D2 . . D2 . . . . . . . . .', 'D2 . . D2 . . D2 . . . . . . . . .'][r], 105); p.dize('acL acR', o, ['. . . . . . . . Eb2 - - - - - - -', '. . . . . . . . F2 - - - Eb2 - - -'][r], 105, GUC); p.dize('bas', o, ['D1 . . D1 . . D1 . Eb1 - - - - - - -', 'D1 . . D1 . . D1 . F1 - - - Eb1 - - -'][r]); ritim(p, o, 'X..x..x...x.....', '........X.......', 110); p.vur('davul', o, 52, 'x...x...x...x...', 74)
            if o == 27: dolgu(p, o); p.cal('cik', o - 1, 0, 8, 60, 90)
        if o in (4, 12, 16, 20, 24, 28): p.cal('davul', o, 0, 1, 49, 112); p.cal('carp', o, 0, 1, 36, 100)
    p.dize('acL acR', 32, 'D2 - - - - - - - . . . . . . . .', 112, GUC); p.cal('bas', 32, 0, 2, 'D1', 110); ritim(p, 32, 'X...............', 'X...............', 112); p.cal('davul', 32, 0, 2, 49, 118); p.cal('carp', 32, 0, 1, 36, 110); return p


def intikam():
    """İntikam. Karanlık piyano, yere vuran 808 bas, hızlanan ziller; sonra gitar girer ve hesap sorulur. Do minör, yarı tempo."""
    p = Parca('intikam', 142, 33, oda=1.8, hedef=BAS, kanallar=dict(gitarlar(29, -1.5), **davullar(25, 0.5), bas=Kanal(sentez='sekizyuzsekiz', db=3.0, alt=28, ust=5000, yanki=0.0, oynama=0.0, in_db=3), piyano=Kanal(0, banka=8, db=-2.0, alt=110, ust=7000, yanki=0.35, oynama=0.007, eko=(0.3169, 0.22)), alcak=Kanal(0, db=-5.0, alt=40, ust=5000, yanki=0.3), zil=Kanal(25, davul=True, db=-8, alt=2500, ust=14000, yanki=0.06, oynama=0.002), solo=Kanal(27, db=-1.0, amfi=25, alt=220, ust=5500, yanki=0.45, eko=(0.4225, 0.35))))
    PIY = ['C4 - Eb4 - G4 - Ab4 - G4 - Eb4 - D4 - Eb4 -', 'Ab3 - C4 - Eb4 - G4 - Eb4 - C4 - B3 - C4 -', 'F3 - Ab3 - C4 - Eb4 - C4 - Ab3 - G3 - Ab3 -', 'G3 - B3 - D4 - F4 - Ab4 - G4 - F4 - D4 -']
    B8 = ['C2 - - - - - . . . . C2 - - Eb2 - -', 'Ab1 - - - - - . . . . Ab1 - - C2 - -', 'F1 - - - - - . . . . F1 - - Ab1 - -', 'G1 - - - - - . . G1 - G1 - B1 - - -']; KK = ['X.........x..x..', 'X.........x..x..', 'X.........x..x..', 'X.......x.x.x...']
    SOLO = ['G4 - - - - - - - Ab4 - - - G4 - - -', 'Eb4 - - - - - - - - - - - D4 - - -', 'C4 - - - - - - - Eb4 - - - F4 - - -', 'D4 - - - - - - - B3 - - - - - - -', 'G4 - - - - - - - C5 - - - Bb4 - - -', 'Ab4 - - - - - - - G4 - - - Eb4 - - -', 'F4 - - - - - - - Ab4 - - - C5 - - -', 'B4 - - - - - - - - - - - - - . .']; KOK = ['C3', 'Ab2', 'F2', 'G2']
    for o in range(32):
        m = o % 4; agir = 12 <= o < 20 or o >= 24; p.dize('piyano', o, PIY[m], 62 if o < 4 else 82 if agir else 74); p.cal('alcak', o, 0, 3.8, [nota(KOK[m]) - 12, nota(KOK[m])], 60 if o < 4 else 84)
        if o == 2: p.cal('cik', o, 0, 8, 60, 90)
        if o >= 4 and not 20 <= o < 24:
            p.dize('bas', o, B8[m], 104); ritim(p, o, KK[m], '........X.......' if m < 3 else '........X.....x.', 104); p.vur('davul', o, 39, '........X.......', 92)
            p.vur('zil', o, 42, ['X.x.X.x.X.x.X.x.', 'X.x.X.x.X.x.xxxx'][o % 2], 88)
            if m == 1: [p.cal('zil', o, 3 + i / 6, 0.1, 42, 60 + 8 * i) for i in range(6)]
            if m == 3: [p.cal('zil', o, 2.5 + i / 8, 0.1, 42, 55 + 5 * i) for i in range(12)]
            p.cal('zil', o, 1.5, 0.4, 46, 70)
        if 20 <= o < 24:                                      # nefes: yalnız piyano ve kalp atışı
            p.vur('kick', o, 36, 'X..x............', 84); p.vur('davul', o, 41, 'X..x............', 70)
            if o == 22: p.cal('cik', o, 0, 8, 60, 115)
            if o == 23: p.vur('trampet', o, 38, '........x.x.xxxx', 80)
        if agir: p.dize('acL acR', o, f'{KOK[m]} - - - - - - - - - {KOK[m]} - - {KOK[m]} - -', 100, GUC); p.dize('solo', o, SOLO[(o - 12) % 8 if o < 20 else o - 24], 96)
        elif 8 <= o < 12: p.dize('pmL pmR', o, ' '.join([KOK[m], '.', '.', KOK[m], '.', '.', KOK[m], '.'] * 2), 88)
        if o in (4, 12, 16, 24, 28): p.cal('carp', o, 0, 1, 36, 108); p.cal('davul', o, 0, 1, 49, 96)
    p.cal('piyano', 32, 0, 3, ['C3', 'G3', 'C4', 'Eb4'], 92); p.cal('alcak', 32, 0, 3, ['C1', 'C2'], 100); p.cal('bas', 32, 0, 2.5, 'C2', 108); p.dize('acL acR', 32, 'C3 - - - - - - - . . . . . . . .', 108, GUC); ritim(p, 32, 'X...............', 'X...............', 110); p.cal('carp', 32, 0, 1, 36, 112); return p


def baskin():
    """Heyecan. Durmadan akan synth bas, koşan davullar, kısa gitar darbeleri; kovalamaca. La minör."""
    p = Parca('baskin', 134, 33, oda=1.1, hedef=BAS, kanallar=dict(gitarlar(30, -1.0), **davullar(24, 0.5), bas=Kanal(sentez='testere', db=1.0, alt=38, ust=9000, yanki=0.02, oynama=0.0, in_db=5), tom=Kanal(116, db=-2.5, alt=45, ust=7000, yanki=0.25, oynama=0.005, sert=8), tik=Kanal(0, davul=True, db=-9, alt=1500, ust=14000, yanki=0.08, oynama=0.002),
        pir=Kanal(sentez='testere', pan=0.3, db=-8.5, alt=350, ust=9000, yanki=0.25, oynama=0.0, eko=(0.3358, 0.35), in_db=3), solo=Kanal(27, db=1.5, amfi=27, alt=220, ust=6500, yanki=0.3, eko=(0.3358, 0.3))))
    KOK = ['A1', 'A1', 'F1', 'G1']; AK = [('A4', 'C5', 'E5'), ('A4', 'C5', 'E5'), ('A4', 'C5', 'F5'), ('B4', 'D5', 'G5')]
    EZGI = ['A4 - - C5 - - E5 - - - - - D5 - C5 -', 'B4 - - C5 - - A4 - - - - - - - . .', 'A4 - - C5 - - F5 - - - - - E5 - D5 -', 'B4 - - D5 - - G5 - - - E5 - D5 - - -', 'E5 - - D5 - - C5 - - - - - D5 - E5 -', 'E5 - - C5 - - A4 - - - - - - - . .', 'F5 - - E5 - - C5 - - - - - E5 - F5 -', 'G5 - - F5 - - D5 - - - B4 - D5 - - -']
    for o in range(32):
        m = o % 4; k = KOK[m]; n8 = nota(k); ac = (46 + 7 * o if o < 4 else 74 + 3 * m if o < 12 else 88 if o < 16 else 98 if o < 24 else 52 + 12 * (o - 24) if o < 28 else 100)
        for i, q in enumerate((0, 0, 12, 0, 0, 12, 0, 0, 12, 0, 0, 12, 0, 0, 12, 10 if m == 1 else 7)): p.cal('bas', o, i / 4, 0.2, n8 + q, ac + (10 if i % 3 == 0 else 0))
        p.vur('tik', o, 42, 'x.o.x.o.x.o.x.o.' if o < 4 else 'XoxoXoxoXoxoXoxo', 80)
        if o in (2, 14, 26): p.cal('cik', o, 0, 8, 60, 112)
        if 4 <= o < 24 or o >= 28:
            ritim(p, o, 'X...x...X...x...' if o >= 8 else 'X.......X.......', ('....X.......X...' if m < 3 else '....X.......X.xx') if o >= 8 else '............X...', 104); p.vur('davul', o, 46, '..x...x...x...x.', 62)
        if o >= 4: [p.cal('tom', o, i / 4, 0.3, 45 + (0 if c == 'X' else 5 if c == 'x' else 9), dict(X=112, x=88, o=66)[c]) for i, c in enumerate('X..x..x.X..x.oxo' if 24 <= o < 28 or o % 2 else 'X..x..x.X.......') if c != '.']
        if 8 <= o < 24 or o >= 28: [p.cal('pir', o, i / 4, 0.16, AK[m][j], 84 if i % 3 == 0 else 62) for i, j in enumerate((0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2, 1))]
        if 12 <= o < 16: p.dize('pmL pmR', o, ' '.join([k.replace('1', '2')] * 16), 78 + 6 * m)
        if 16 <= o < 24 or o >= 28: q = k.replace('1', '2'); p.dize('acL acR', o, f'{q} - . {q} - . {q} - - - . . {q} - {q} -', 104, GUC); p.dize('solo', o, EZGI[(o - 16) % 8 if o < 24 else o - 24], 100)
        if o in (4, 8, 16, 20, 28): p.cal('carp', o, 0, 1, 36, 105); p.cal('davul', o, 0, 1, 49, 108)
        if o in (15, 27): p.vur('trampet', o, 38, 'x...x...x.x.xxxx', 88)
    p.cal('bas', 32, 0, 1.5, 'A1', 104); p.dize('acL acR', 32, 'A2 - - - - - - - . . . . . . . .', 112, GUC); ritim(p, 32, 'X...............', 'X...............', 112); p.cal('tom', 32, 0, 1, 45, 118); p.cal('carp', 32, 0, 1, 36, 112); p.cal('davul', 32, 0, 2, 49, 115); return p


def akin():
    """Kavga, bizden. Davul zorunu rock davuluyla, sazı bozuk tonlu gitarla birleştiren Anadolu rock. Re hicaz."""
    p = Parca('akin', 128, 29, oda=1.1, hedef=ROCK, kanallar=dict(gitarlar(29, -1.0), **davullar(17, 0.0), bas=Kanal(34, db=0.5, alt=42, ust=4500, yanki=0.0, oynama=0.003, sert=8, in_db=2.5), dum=Kanal(116, db=0.5, alt=42, ust=5000, yanki=0.2, oynama=0.006, sert=8), tek=Kanal(0, davul=True, pan=0.35, db=-5, alt=300, ust=12000, yanki=0.16, oynama=0.005), saz=Kanal(25, banka=8, pan=-0.1, db=1.0, alt=180, ust=9000, yanki=0.2, oynama=0.005), solo=Kanal(27, pan=0.1, db=0.5, amfi=26, alt=220, ust=6500, yanki=0.28, eko=(0.3516, 0.25))))
    RIF = ['D3 . D3 Eb3 . D3 F#3 . G3 . F#3 Eb3 D3 - . .', 'A3 . A3 Bb3 . A3 G3 . F#3 . G3 F#3 Eb3 - D3 -']; DUS = lambda s: s.replace('3', '2')
    EZGI = ['A4 - - - Bb4 - A4 - G4 - F#4 - G4 - A4 -', 'F#4 - - - G4 - F#4 - Eb4 - D4 - Eb4 - F#4 -', 'G4 - - - A4 - Bb4 - C5 - Bb4 - A4 - G4 -', 'F#4 - - - Eb4 - - - D4 - - - - - - -', 'D5 - - - C5 - Bb4 - A4 - Bb4 - C5 - D5 -', 'C5 - - - Bb4 - A4 - G4 - F#4 - G4 - A4 -', 'Bb4 - - - A4 - G4 - F#4 - G4 - F#4 - Eb4 -', 'F#4 - - - Eb4 - - - D4 - - - - - - -']
    AC = ['D2 - - D2 - - D2 - D2 - - D2 - - D2 -', 'D2 - - D2 - - D2 - Eb2 - - Eb2 - - Eb2 -', 'G2 - - G2 - - G2 - C3 - - C3 - - C3 -', 'Eb2 - - - Eb2 - - - D2 - - D2 - - D2 -', 'G2 - - G2 - - G2 - G2 - - G2 - - G2 -', 'C3 - - C3 - - C3 - C3 - - C3 - - C3 -', 'G2 - - G2 - - G2 - Eb2 - - Eb2 - - Eb2 -', 'Eb2 - - - Eb2 - - - D2 - - D2 - - D2 -']
    def tezene(o, s, g=92):                                   # uzun sesler saz gibi tezeneyle tazelenir
        b = s.split(); son = None
        for i, c in enumerate(b):
            if c not in '-.': son, g2 = c, g
            elif c == '-' and son: g2 = g * 0.68
            else: son = None; continue
            p.cal('saz', o, i / 4, 0.24, son, g2)
    for o in range(28):
        r, m = o % 2, (o - 12) % 8; kopru = 20 <= o < 24; nakarat = 12 <= o < 20 or o >= 24
        for i, c in enumerate('D..t..D.D...t.t.' if o >= 4 else 'D..t..D.D...t...'):
            if c == 'D': p.cal('dum', o, i / 4, 0.4, 40, 112 if i == 0 else 96); p.cal('tek', o, i / 4, 0.2, 64, 74)
            if c == 't': p.cal('tek', o, i / 4, 0.2, 62, 92); p.cal('tek', o, i / 4, 0.2, 54, 64)
        p.vur('tek', o, 54, '..o...o...o...o.', 70)
        if not nakarat: tezene(o, RIF[r], 96)
        if o == 2: p.cal('cik', o, 0, 8, 60, 100)
        if 4 <= o < 12:
            p.dize('pmL pmR' if o < 8 else 'acL acR', o, DUS(RIF[r]), 102, (0,) if o < 8 else (0, 12)); p.dize('bas', o, DUS(RIF[r]), 98); ritim(p, o, 'X.x...x.X...x...', '....X.......X...', 102); p.vur('davul', o, 42 if o < 8 else 51, 'X.x.X.x.X.x.X.x.', 74)
        if nakarat:
            tezene(o, EZGI[m if o < 20 else o - 24], 94); a = AC[m if o < 20 else o - 24]; p.dize('solo', o, EZGI[m if o < 20 else o - 24], 98); p.dize('acL acR', o, a, 102, GUC); p.dize('bas', o, a, 100); ritim(p, o, 'X..x..x.X..x..x.', '....X..o....X...', 106); p.vur('davul', o, 51, 'X.x.X.x.X.x.X.x.', 78)
        if kopru:
            p.dize('bas', o, 'D2 - - - - - - - . . . . . . . .', 100); p.vur('kick', o, 36, 'X.....x.X.......', 96); p.vur('davul', o, 41, 'X.xxX.xxX.xxXxxx' if o > 21 else 'X...X...X.x.X...', 84)
            if o == 22: p.cal('cik', o, 0, 8, 60, 115)
            if o == 23: p.vur('davul', o, 38, '........xxxxXXXX', 90); p.vur('trampet', o, 38, '........x.x.xxxx', 84)
        if o in (7, 11, 19): dolgu(p, o)
        if o in (4, 8, 12, 16, 24): p.cal('davul', o, 0, 1, 49, 112); p.cal('carp', o, 0, 1, 36, 100)
    p.dize('acL acR', 28, 'D2 - - - - - - - . . . . . . . .', 112, GUC); p.cal('saz', 28, 0, 2, ['D3', 'A3', 'D4'], 104); p.cal('bas', 28, 0, 2, 'D2', 110); p.cal('dum', 28, 0, 1, 40, 118); ritim(p, 28, 'X...............', 'X...............', 112); p.cal('davul', 28, 0, 2, 49, 116); p.cal('carp', 28, 0, 1, 36, 108); return p


PARCALAR = dict(meydan=meydan, intikam=intikam, baskin=baskin, akin=akin)
if __name__ == '__main__':
    import os, sys
    from cal import calistir, yaz
    d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'cikti', 'muzik'); os.makedirs(d, exist_ok=True)
    for ad in sys.argv[1:] or PARCALAR: p = PARCALAR[ad](); yaz(f'{d}/{ad}.wav', calistir(p)); print(ad, round(p.sure, 1), 'sn', flush=True)
