"""Arka plan parçaları, nota nota elle yazıldı. Her işlev bir Parca döndürür. Vuruşlar ölçü içinde 0-3.99; (vuruş, uzunluk, perde).
Ölçü 4 ezginin başıdır (m = 0); ilk dört ölçü kalıbın sonundan giriş yapar."""
from cal import Kanal, Parca


def kurnaz():
    """Cool caz: yürüyen kontrbas, fırça davul, vibrafon ve susturulmuş trompet. Parmak ucunda yürüyen, bir şey planlayan biri."""
    p = Parca('kurnaz', 106, 24, sal=0.64, oda=1.1, kanallar=dict(
        bas=Kanal(32, db=1.0, ust=4200, yanki=0.05, oynama=0.008, gecik=0.004), firca=Kanal(40, davul=True, db=-5.0, alt=60, ust=9500, yanki=0.16, oynama=0.006), ep=Kanal(4, pan=-0.35, db=-7.5, alt=180, ust=5200, yanki=0.22, strum=0.006, gecik=0.008),
        gitar=Kanal(26, pan=0.42, db=-9.5, alt=170, ust=4600, yanki=0.16, strum=0.009), vib=Kanal(11, pan=0.18, db=-6.0, alt=200, ust=7000, yanki=0.35, oynama=0.012, gecik=0.012), trompet=Kanal(59, pan=-0.12, db=-7.5, alt=220, ust=5200, yanki=0.38, oynama=0.014, gecik=0.018)))
    BAS = ['D2 F2 A2 B2', 'C3 B2 A2 F2', 'G2 Bb2 D3 Db3', 'C3 A2 F2 A2', 'Bb2 D3 F3 Ab2', 'A2 C#3 E3 G2', 'F2 E2 D2 F2', 'E2 Bb2 A2 C#2']
    AKOR = [('F3', 'A3', 'B3', 'E4')] * 2 + [('F3', 'A3', 'Bb3', 'D4'), ('F3', 'A3', 'B3', 'E4'), ('Ab3', 'C4', 'D4', 'G4'), ('G3', 'Bb3', 'C#4', 'F4'), ('F3', 'A3', 'B3', 'E4'), ('G3', 'Bb3', 'C#4', 'E4')]
    VIB = [[(1.5, .5, 'A4'), (2, .5, 'C5'), (2.5, 1.4, 'D5')], [(2.5, .5, 'Ab4'), (3, .9, 'G4')], [(0, 1, 'Bb4'), (1.5, .5, 'A4'), (2, 1.8, 'G4')], [], [(1.5, .5, 'D5'), (2, 1, 'F5'), (3.5, .5, 'D5')], [(0, 1.4, 'C#5'), (1.5, .5, 'Bb4'), (2, 1.5, 'A4')], [(.5, .5, 'F4'), (1, .5, 'A4'), (1.5, 2.4, 'D5')], []]
    TRP = [[(0, 1.4, 'D4'), (1.5, .5, 'F4'), (2, 1.8, 'E4')], [(1, .5, 'A3'), (1.5, .5, 'C4'), (2, 1.9, 'B3')], [(0, 1.4, 'Bb3'), (1.5, .5, 'D4'), (2, 1.8, 'G4')], [(0, .9, 'F4'), (1, .5, 'E4'), (1.5, 2, 'D4')], [(1, .5, 'F4'), (1.5, .5, 'D4'), (2, 1.9, 'Ab3')], [(0, .5, 'G3'), (.5, .5, 'Bb3'), (1, .5, 'C#4'), (1.5, .5, 'E4'), (2, 1.6, 'A4')], [(.5, 3, 'D4')], []]
    for o in range(p.olcu):
        m, giris, b = (o - 4) % 8, o < 4, 12 <= o < 20
        for v, q in enumerate(BAS[m].split()): p.cal('bas', o, v, .92, q, 88 if v in (0, 2) else 78)
        if m in (1, 5): p.cal('bas', o, 3.5, .4, BAS[(m + 1) % 8].split()[0], 58)
        for v in (0, 1, 1.5, 2, 3, 3.5): p.cal('firca', o, v, .4, 51, {0: 52, 1: 66, 1.5: 40, 2: 52, 3: 66, 3.5: 40}[v] * (0.6 if giris else 1))
        for v in (1, 3): p.cal('firca', o, v, .2, 44, 58); p.cal('firca', o, v, .4, 38, 50)
        for v in (0, 2): p.cal('firca', o, v, .9, 40, 46)
        p.cal('firca', o, 0, .3, 36, 44)
        if m % 4 == 3: p.cal('firca', o, 2.5, .3, 38, 44); p.cal('firca', o, 3.5, .3, 38, 56)
        if not giris:
            for v, u in ([(1.5, .35), (3.5, .9)] if m % 2 == 0 else [(1, .3), (2.5, .5)]): p.cal('ep', o, v, u, AKOR[m], 58)
            if b or o >= 20:
                for v in (1, 3): p.cal('gitar', o, v, .22, AKOR[m][1:], 50)
            for v, u, q in (TRP if b else VIB)[m]: p.cal('trompet' if b else 'vib', o, v, u, q, 74)
    return p


def cay_molasi():
    """Lo-fi: sıcak elektrikli piyano, yumuşak davul, naylon telli gitar. Rahat, samimi, anlatımın altında kaybolur."""
    p = Parca('cay-molasi', 80, 20, sal16=0.59, oda=1.0, kaset=True, ton=-5, kanallar=dict(
        davul=Kanal(32, davul=True, db=-1.5, alt=45, ust=7000, yanki=0.06, oynama=0.005), bas=Kanal(33, db=0.0, ust=1800, yanki=0.02, oynama=0.006, gecik=0.008), ep=Kanal(4, banka=8, pan=-0.12, db=-3.0, alt=150, ust=4200, yanki=0.2, strum=0.011, gecik=0.01),
        gitar=Kanal(24, pan=0.3, db=-5.5, alt=170, ust=5200, yanki=0.3, oynama=0.014, gecik=0.016), piyano=Kanal(0, banka=8, pan=-0.4, db=-11.0, alt=250, ust=4500, yanki=0.45, oynama=0.012)))
    AKOR = [('D2', ('F3', 'A3', 'C4', 'E4')), ('G2', ('F3', 'A3', 'B3', 'E4')), ('C2', ('E3', 'G3', 'B3', 'D4')), ('A1', ('G3', 'Bb3', 'C#4', 'E4')), ('F2', ('E3', 'A3', 'C4', 'G4')), ('F2', ('Ab3', 'C4', 'D4', 'G4')), ('E2', ('D3', 'G3', 'B3', 'F#4')), ('A1', ('G3', 'C#4', 'E4', 'B4'))]
    BES = dict(D2='A2', G2='D2', C2='G2', A1='E2', F2='C3', E2='B2')
    EZGI = [[(1, .5, 'E4'), (1.5, .5, 'D4'), (2, 1.6, 'C4')], [(.5, .5, 'A3'), (1, .5, 'B3'), (1.5, 2, 'D4')], [(1, .5, 'G3'), (1.5, .5, 'B3'), (2, 1.8, 'E4')], [(.5, 1, 'C#4'), (1.5, .5, 'D4'), (2, 1.6, 'E4')], [(1, .5, 'G4'), (1.5, .5, 'A4'), (2, 1, 'C5'), (3, .9, 'G4')], [(0, 1.5, 'F4'), (1.5, .5, 'D4'), (2, 1.9, 'C4')], [(.5, .5, 'B3'), (1, .5, 'D4'), (1.5, 1, 'F#4'), (2.5, 1.2, 'D4')], [(1, .5, 'E4'), (1.5, 2, 'C#4')]]
    for o in range(p.olcu):
        m = (o - 4) % 8; kok, akor = AKOR[m]
        p.cal('ep', o, 0, 2.45 if m % 2 == 0 else 1.7, akor, 66); p.cal('ep', o, *((2.5, 1.45) if m % 2 == 0 else (1.75, 2.2)), akor, 54)
        if o >= 2:
            p.cal('bas', o, 0, 1.4, kok, 84); p.cal('bas', o, 1.75, .3, kok, 62); p.cal('bas', o, 2.5, .9, BES[kok], 74)
            if m % 2: p.cal('bas', o, 3.5, .4, BES[kok], 58)
            for v, g in ((0, 92), (1.75, 52), (2.5, 80)): p.cal('davul', o, v, .3, 36, g)
            for v in (1, 3): p.cal('davul', o, v, .3, 38, 66); p.cal('davul', o, v, .2, 37, 46)
            for i in range(8): p.cal('davul', o, i / 2, .15, 42, 52 if i % 2 == 0 else 36)
            if m % 2: p.cal('davul', o, 3.75, .15, 42, 30); p.cal('davul', o, 2.25, .2, 38, 24)
            if m == 7: p.cal('davul', o, 3.5, .4, 46, 42)
        if 4 <= o < 12 or o >= 16:
            for v, u, q in EZGI[m]: p.cal('gitar', o, v, u, q, 72)
        if o % 4 == 3 or 12 <= o < 16:
            for v, q in ((2, akor[-1]), (2.5, akor[-2]), (3, akor[-1])): p.cal('piyano', o, v, 1.2, _ust(q), 50)
    return p


def _ust(q): return q[:-1] + str(int(q[-1]) + 1)


def kivrak():
    """Anadolu funk: bağlama havasında çift telli gitar, funk bas ve davul, düyek vuran el davulu. Hicaz. Hareketli ve bizden."""
    p = Parca('kivrak', 100, 24, sal16=0.53, oda=0.9, kanallar=dict(
        bas=Kanal(33, db=1.0, ust=3200, yanki=0.02, oynama=0.004), davul=Kanal(8, davul=True, db=-3.0, alt=45, ust=10000, yanki=0.07, oynama=0.004), el=Kanal(0, davul=True, pan=0.35, db=-6.5, alt=110, ust=8000, yanki=0.14, oynama=0.005), funk=Kanal(28, banka=8, pan=-0.5, db=-10.0, alt=250, ust=6000, yanki=0.08, oynama=0.004, strum=0.004),
        saz=Kanal(25, banka=8, pan=0.12, db=-4.0, alt=180, ust=6500, yanki=0.2, oynama=0.006), org=Kanal(16, pan=-0.25, db=-12.0, alt=250, ust=3800, yanki=0.3)))
    BAS = [[(0, .5, 'A1'), (.75, .25, 'A1'), (1.5, .45, 'C#2'), (2, .45, 'D2'), (2.5, .25, 'C#2'), (3, .4, 'Bb1'), (3.5, .4, 'A1')], [(0, .5, 'A1'), (.75, .25, 'A2'), (1.5, .45, 'G2'), (2, .45, 'F2'), (2.5, .4, 'E2'), (3, .4, 'C#2'), (3.5, .4, 'Bb1')], [(0, .5, 'G1'), (.75, .25, 'G1'), (1.5, .45, 'Bb1'), (2, .45, 'D2'), (2.5, .25, 'Bb1'), (3, .4, 'G1'), (3.5, .4, 'Ab1')]]
    SIRA = [0, 1, 0, 1, 2, 2, 0, 1]; AKOR = {0: ('E4', 'A4', 'C#5'), 1: ('E4', 'A4', 'C#5'), 2: ('D4', 'G4', 'Bb4')}
    SAZ = [[(0, .5, 'E4'), (.5, .25, 'F4'), (.75, .25, 'E4'), (1, .5, 'D4'), (1.5, .5, 'C#4'), (2, .5, 'D4'), (2.5, 1.4, 'E4')], [(0, .5, 'D4'), (.5, .25, 'E4'), (.75, .25, 'D4'), (1, .5, 'C#4'), (1.5, .5, 'Bb3'), (2, .5, 'C#4'), (2.5, 1.4, 'A3')],
           [(0, .5, 'A3'), (.5, .5, 'C#4'), (1, .5, 'D4'), (1.5, .5, 'E4'), (2, .5, 'G4'), (2.5, .5, 'F4'), (3, .9, 'E4')], [(0, .5, 'D4'), (.5, .5, 'C#4'), (1, .5, 'Bb3'), (1.5, .25, 'C#4'), (1.75, .25, 'Bb3'), (2, 1.8, 'A3')],
           [(0, 1, 'G4'), (1, .5, 'F4'), (1.5, .5, 'D4'), (2, .5, 'F4'), (2.5, 1.4, 'G4')], [(0, .5, 'F4'), (.5, .5, 'D4'), (1, .5, 'Bb3'), (1.5, .5, 'D4'), (2, 1.8, 'G3')], [(0, .5, 'A3'), (.5, .5, 'Bb3'), (1, .5, 'C#4'), (1.5, .5, 'D4'), (2, .5, 'E4'), (2.5, .25, 'F4'), (2.75, .25, 'E4'), (3, .9, 'C#4')], [(0, .5, 'D4'), (.5, .25, 'C#4'), (.75, .25, 'Bb3'), (1, 2.4, 'A3')]]
    for o in range(p.olcu):
        m = (o - 4) % 8; r = SIRA[m]
        for v, u, q in BAS[r]: p.cal('bas', o, v, u, q, 92 if v == 0 else 78)
        for v, q, g in ((0, 64, 86), (.5, 62, 62), (1.5, 62, 70), (2, 64, 82), (3, 62, 72), (1, 60, 34), (1.25, 60, 30), (2.5, 60, 40), (2.75, 60, 34), (3.5, 60, 44), (3.75, 60, 36)): p.cal('el', o, v, .2, q, g)        # düyek: düm tek · tek düm · tek ·
        if o >= 2:
            for v, g in ((0, 96), (.75, 60), (2.25, 70), (2.5, 84)): p.cal('davul', o, v, .3, 36, g)
            for v in (1, 3): p.cal('davul', o, v, .3, 38, 82)
            for v in (1.75, 3.25): p.cal('davul', o, v, .2, 38, 26)
            for i in range(16): p.cal('davul', o, i / 4, .1, 42, (56, 28, 44, 30)[i % 4])
            for v in (.5, 1.5, 2.5, 3.5): p.cal('el', o, v, .2, 54, 34)
        if o >= 4:
            for v in (.5, .75, 1.5, 2.75, 3.5): p.cal('funk', o, v, .14, AKOR[r], 62)
        if 4 <= o < 12 or o >= 16:
            for v, u, q in SAZ[m]:
                if u >= 1.3:
                    for i in range(int(u * 4)): p.cal('saz', o, v + i / 4, .24, q, (80 if i == 0 else 50 - i * 2))       # uzun sesler tezeneyle tazelenir
                else: p.cal('saz', o, v, u, q, 82)
        if 12 <= o < 16 or o >= 20: p.cal('org', o, 0, 3.8, AKOR[r], 56)
    return p


def hesap():
    """Zekâ oyunu: marimba ve susturulmuş gitar iç içe işler, yumuşak vuruş ve piyano üstüne gelir. Merak uyandırır, ilerleme duygusu verir."""
    p = Parca('hesap', 98, 24, oda=1.6, kanallar=dict(
        marimba=Kanal(12, pan=-0.3, db=-4.0, alt=120, ust=7000, yanki=0.28, oynama=0.003), gitar=Kanal(28, pan=0.35, db=-7.0, alt=90, ust=5000, yanki=0.14, oynama=0.003), bas=Kanal(33, db=0.0, ust=1600, yanki=0.02), davul=Kanal(0, davul=True, db=-5.0, alt=45, ust=9000, yanki=0.1, oynama=0.003),
        piyano=Kanal(0, banka=8, pan=0.08, db=-5.0, alt=120, ust=6000, yanki=0.42, oynama=0.008), zemin=Kanal(89, db=-13.0, alt=160, ust=3200, yanki=0.4), vib=Kanal(11, pan=0.5, db=-13.0, alt=300, ust=7000, yanki=0.6)))
    AK = [('D2', 'D4 A4 E4 F4'), ('Bb1', 'D4 A4 C4 F4'), ('F2', 'C4 A4 E4 G4'), ('C2', 'C4 G4 D4 E4')]; PED = dict(D2=('F3', 'A3', 'E4'), Bb1=('F3', 'A3', 'D4'), F2=('E3', 'A3', 'C4'), C2=('E3', 'G3', 'D4'))
    PIY = [[(0, 1.5, 'A4'), (1.5, .5, 'G4'), (2, 2, 'E4')], [(1.5, .5, 'F4'), (2, 1.8, 'G4')], [(0, 1.5, 'F4'), (1.5, .5, 'E4'), (2, 2, 'D4')], [], [(0, 1.5, 'C5'), (1.5, .5, 'A4'), (2, 2, 'G4')], [(1.5, .5, 'A4'), (2, 1.8, 'C5')], [(0, 1.5, 'B4'), (1.5, .5, 'G4'), (2, 2, 'D4')], [(2, 1.8, 'E4')]]
    for o in range(p.olcu):
        kok, s = AK[(o // 2) % 4]; s = s.split(); ses = [s[0], s[1], s[2], s[0], s[1], s[3], s[0], s[1]]; m = o % 8
        for i in range(16):
            if i % 8 in (0, 3, 6) or o >= 2 or i % 2 == 0: p.cal('marimba', o, i / 4, .22, ses[i % 8], 78 if i % 8 in (0, 3, 6) else 44)
        if o >= 2:
            for i in range(8): p.cal('gitar', o, i / 2, .3, _ust(kok), 74 if i in (0, 3, 6) else 52)
        if o >= 4:
            p.cal('bas', o, 0, 1.4, kok, 84); p.cal('bas', o, 1.5, 1.4, kok, 70); p.cal('bas', o, 3, .9, _ust(kok) if o % 2 and kok != 'F2' else kok, 68); p.cal('zemin', o, 0, 4, PED[kok], 60)
            for v in (0, 1, 2, 3): p.cal('davul', o, v, .3, 36, 74 if v % 2 == 0 else 58)
            for i in range(16): p.cal('davul', o, i / 4, .1, 82 if i % 4 else 70, (40, 24, 34, 24)[i % 4])
            if o >= 8:
                for v in (1, 3): p.cal('davul', o, v, .3, 37, 52)
        if 8 <= o < 16 or o >= 20:
            for v, u, q in PIY[m]: p.cal('piyano', o, v, u, q, 70)
        if m == 7 or 16 <= o < 20:
            for v, q in ((.5, s[1]), (1.5, s[2]), (2.5, s[0])): p.cal('vib', o, v, 1.4, _ust(q), 50)
    return p


PARCALAR = dict(kurnaz=kurnaz, cay_molasi=cay_molasi, kivrak=kivrak, hesap=hesap)
if __name__ == '__main__':
    import os, sys
    from cal import calistir, yaz
    d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'cikti', 'muzik'); os.makedirs(d, exist_ok=True)
    for ad in sys.argv[1:] or PARCALAR: p = PARCALAR[ad](); yaz(f'{d}/{ad}.wav', calistir(p)); print(ad, round(p.sure, 1), 'sn', flush=True)
