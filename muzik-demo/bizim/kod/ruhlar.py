# -*- coding: utf-8 -*-
"""Altı müzik havası. Her havada seçenekler vardır; hangisinin çalacağını videonun adı belirler, böylece aynı havadaki
iki video aynı müziği almaz.

Kalıplar 16'lık adımlarla yazılır: X vurgulu, x normal, o hafif, . sus.
Akorlar dizinin dereceleridir (0 = ana akor). eq: (frekans, dB) noktaları, ses dengesini düzeltir."""

RUHLAR = dict(
    # mat tehdidi, son an, büyük hata
    gerilim=dict(
        bpm=(96, 108), kok=(36, 41), dizi="frig",
        akor=[(0, 0, 1, 0), (0, 5, 1, 0), (0, 0, 5, 1), (0, 3, 1, 1)],
        davul=[dict(kick="X.....x...X.....", metal="........x.....x.", hat="..x...x...x...x."),
               dict(kick="X..x......X..x..", metal="....x.......x...", hat="x.x.x.x.x.x.x.x."),
               dict(kick="X.........X.x...", metal="........X.......", hat="..xo..xo..xo..xo")],
        hafif=dict(tick="x...o...x...o..."), tom="............xxxx", bas=["x.x.x.x.x.x.x.x.", "xxx.xxx.xxx.xxx.", "x..x..x.x..x..x."],
        bas_tur="darbe", yatak="karanlik", ezgi="can", ezgi_oktav=3, yogun=0.35, braam=True, eq=((40, -3), (150, 2), (800, 0), (2500, 5), (9000, 4))),
    # açılış tuzağı, yem, av
    sinsi=dict(
        bpm=(70, 90), kok=(36, 43), dizi="armonik",
        akor=[(0, 0, 5, 4), (0, 3, 0, 4), (0, 5, 3, 4), (0, 0, 3, 4)],
        davul=[dict(kick="X......x..x.....", clap="........X.......", hat="x.x.x.x.x.x.xxxx"),
               dict(kick="X..x......x...x.", clap="........X.......", hat="x.xxx.x.x.x.xoxo"),
               dict(kick="X.....x...x.....", clap="........X......o", hat="x.x.xxx.x.xxx.x.")],
        hafif=dict(snap="....x.......x..."), tom=None, bas=["X......x..x.....", "X..x......x.....", "X.....x...x..x.."],
        bas_tur="808", yatak="ince", ezgi="gitar", ezgi_oktav=2, yogun=0.7, braam=False, eq=((60, -3), (170, 0), (400, 2), (2500, 4), (9000, 5))),
    # hikâye, kayıp, veda
    duygu=dict(
        bpm=(66, 74), kok=(40, 45), dizi="minor",
        akor=[(0, 5, 2, 6), (0, 3, 5, 6), (5, 6, 0, 0), (0, 6, 5, 3)],
        davul=[dict(tok="X.....x...x.....", brush="....x.......x...", hat="..o...o...o...o."),
               dict(tok="X..x......x.....", brush="....x.......x..o", hat="o.o.o.o.o.o.o.o.")],
        hafif=dict(), tom=None, bas=["x.......x.......", "x..............."],
        bas_tur="yumusak", yatak="sicak", ezgi="piyano", ezgi_oktav=3, yogun=0.5, braam=False, citirti=True, arpej="piyano",
        eq=((50, -4), (90, -2), (180, 5), (400, 0), (2500, 2), (9000, 0))),
    # deney, kim kazanır, maç anlatımı
    rekabet=dict(
        bpm=(112, 122), kok=(33, 40), dizi="minor",
        akor=[(0, 5, 6, 4), (0, 0, 5, 6), (0, 3, 5, 6), (0, 6, 5, 6)],
        davul=[dict(kick="X...x...X...x...", gate="....X.......X...", hat="..x...x...x...x."),
               dict(kick="X...x...X..xx...", gate="....X.......X...", hat="x.xox.xox.xox.xo")],
        hafif=dict(hat="..o...o...o...o."), tom="..........x.x.xx", bas=["x.xxx.xxx.xxx.xx", "xoxoxoxoxoxoxoxo", "x.x.x.xxx.x.x.xx"],
        bas_tur="oktav", yatak="parlak", ezgi="synth", ezgi_oktav=3, yogun=0.45, braam=False, arpej="synth", eq=((40, -7), (90, 0), (350, 3), (1300, 3), (9000, 0))),
    # etüt, ilginç bilgi, yanlış bilinen
    gizem=dict(
        bpm=(82, 94), kok=(38, 45), dizi="dor",
        akor=[(0, 3, 0, 6), (0, 6, 3, 3), (0, 2, 3, 0), (0, 0, 6, 3)],
        davul=[dict(tok="X.....x...x.....", snap="....x.......x...", hat="..x.o.x...x.o.xo"),
               dict(tok="X..x..x.........", snap="....x.....x.....", hat="x..x..x.x..x..x.")],
        hafif=dict(tick="..o.....o..o...."), tom=None, bas=["x.....x...x.....", "x..x....x......."],
        bas_tur="yumusak", yatak="sicak", ezgi="kalimba", ezgi_oktav=3, yogun=0.75, braam=False, arpej=None, eq=((50, -4), (180, 4), (400, 0), (2500, 7), (9000, 6))),
    # feda, geri dönüş, şampiyon
    zafer=dict(
        bpm=(84, 94), kok=(36, 43), dizi="minor",
        akor=[(0, 5, 2, 6), (5, 6, 0, 0), (0, 2, 5, 6), (0, 6, 5, 6)],
        davul=[dict(kick="X..x..X...X.....", snare="....X.......X...", hat="x.x.x.x.x.x.x.x."),
               dict(kick="X.X....x..X.....", snare="....X.......X..o", hat="x.xxx.x.x.xxx.x.")],
        hafif=dict(hat="x...x...x...x..."), tom="........x.x.xxxx", bas=["X..x..X...X.....", "X.......X..x...."],
        bas_tur="808", yatak="parlak", ezgi="synth", ezgi_oktav=2, yogun=0.55, braam=False, bakir=["X.....X.....x...", "X..X..X........."],
        eq=((40, -3), (180, 2), (400, 2), (1300, 3), (9000, 1))),
)

DIZILER = dict(minor=(0, 2, 3, 5, 7, 8, 10), armonik=(0, 2, 3, 5, 7, 8, 11), frig=(0, 1, 3, 5, 7, 8, 10), dor=(0, 2, 3, 5, 7, 9, 10))

# Short formatı -> hava (senaryoda "muzik" yazılırsa o geçerlidir)
FORMAT_RUHU = {
    "Açılış Tuzağı": "sinsi", "Tuzak Derlemesi": "sinsi", "Tek Hata": "gerilim", "Kıl Payı": "gerilim",
    "Şampiyonların Gafları": "gerilim", "Savunma Dersi": "gerilim", "Nadir Matlar": "gerilim", "Mat Deseni Dersi": "gerilim",
    "Satranç Hikâyesi": "duygu", "Unutulan Dâhiler": "duygu", "Satranç Belgeseli": "duygu", "Handikap Maçları": "rekabet",
    "Hamle Hamle Bir Oyun": "rekabet", "Acemi, Orta, Usta": "rekabet", "Motorun Hamlesi": "rekabet", "İlk 5": "rekabet",
    "Seri Matlar": "rekabet", "Maç Anlatımı": "rekabet", "Ya Zafer Ya Felaket": "zafer", "Ölümsüz Oyun": "zafer",
    "Ters Köşe": "zafer", "Efsane Oyunlar ve Etütler": "gizem", "İlginç Bilgiler": "gizem", "Yanlış Bilinenler": "gizem",
}
VARSAYILAN = "gizem"
