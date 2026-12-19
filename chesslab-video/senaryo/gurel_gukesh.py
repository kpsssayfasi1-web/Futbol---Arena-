# -*- coding: utf-8 -*-
"""Ediz Gürel – Gukesh D (FIDE Grand Swiss 2025, 7. tur, Semerkant, 11 Eylül 2025, 1-0) uzun video senaryosu.

Yapı GPT-6.3 – Fable 5.2 senaryosuyla aynı (alanlar için gpt63_fable52.py'nin başına bak).
Hamleler: chess-shorts/pgn/gurel-gukesh-2025.pgn (Lichess yayını). Değerler: chess-shorts/arastirma/gurel-gukesh-analiz.json
(Stockfish 16, derinlik 22). Saatler kayıttaki [%clk] değerleridir. Olgular: chess-shorts/arastirma/gurel-gukesh.md.
Tek oyun: bütün bölümler tek tema (A). Oyun matla değil, terkle (52. Kb1, 1-0) biter.

Giriş (ilk ~35 sn): videonun en gergin anı (40... Kd3, Gukesh'in saatinde 1:50) dolu ilk karede; iki taraf,
sonuç, açık döngü (asıl kırılma altı hamle sonra, final bölümünde), Ediz'in "pozisyonum kötüydü" itirafı ve vaat.
"""

ID = "gg"
TITLE = "Ediz Gürel – Gukesh: Semerkant'ta Dünya Şampiyonu Düşüyor"
PGN = "gurel-gukesh-2025.pgn"
EVAL = "gurel-gukesh-analiz.json"
HOOK_PLY = 79                 # giriş tahtası 40. Kxf6'dan sonraki pozisyon
HOOK_PLIES = [80, 80]         # girişte oynanan yarım hamle: 40... Kd3
START_CAM = ["d4", "d3"]      # ilk kare: d4'teki kale (40... Kd3 ile oynayacak taş)
BOOK_PLIES = 8                # 1.e4 c6 2.d4 d5 3.e5 Ff5 4.h4 h5: Caro-Kann, ilerleme, Tal varyantı
# Rozetler kayıttaki Lichess işaretleriyle aynı (??, ?, ?!); geri kalanı Stockfish kaybına göre otomatik.
# 52 (26... Ke4): derinlik 24'te en iyi 26... Şb7 +0.77, Ke4 +1.30 (53 cp kayıp, ?!); anlatım "Stockfish'e göre bu bir hata" diyor.
OVERRIDE = {24: "best", 52: "inacc", 53: "blunder", 55: "inacc", 70: "inacc", 80: "blunder", 81: "best", 83: "inacc",
            89: "inacc", 92: "blunder", 93: "best", 97: "mistake", 98: "blunder", 102: "inacc"}

SHORT = "gurel_gukesh_short"     # Shorts kesiti (tools/build_gf.py --short)
META = dict(
    brand="EDİZ GÜREL  ·  GUKESH D.  ·  GRAND SWISS 2025",
    white=dict(top="BEYAZ · TÜRKİYE · 16 YAŞ", name="Ediz Gürel", elo="2631"),
    black=dict(top="SİYAH · DÜNYA ŞAMPİYONU", name="Gukesh D.", elo="2767"),
    winner=dict(top="KAZANAN · BEYAZ · 1-0", name="Ediz Gürel", white=True),
    banner=dict(title="1-0", sub="52. Kb1  ·  GUKESH PES ETTİ"),
    # girişteki büyük saatler: Gukesh 1:50'den kayıttaki 1:07'ye iner (40... Kd3), sonra +50:00
    clock=dict(b_from=110, b_to=67, w=797, bonus=3000, move=80),
)


# Arka plan müziği (audio/music.py): bölüm -> hava. Giriş gergin, saatle yarış en gergin, final çözülür.
# MUSIC_STYLE: rekabetçi tarz (audio/music_rekabet.py). Kanal sahibi 19 Aralık 2026: 2+3 karışımı, aşırı hareketli olmasın.
MUSIC_STYLE = "saat_arena_sakin"
MUSIC = dict(giris="gergin", arka="sakin", piyon="sakin", ediz="yukselen", hata="karanlik", saat="saat", final="final")

TTS_REPLACE = [
    ("Abhimanyu Mishra'ya", "Abimanyu Mişra'ya"),
    ("Mishra", "Mişra"),
    ("Matthias Bluebaum", "Matias Blubaum"),
    ("Theodorou'ya", "Teodoru'ya"),
    ("Gukesh'in", "Gukeş'in"),
    ("Gukesh", "Gukeş"),
    ("Stockfish'e", "Stokfiş'e"),
    ("Stockfish", "Stokfiş"),
    ("FIDE Grand Swiss", "Fide Grand Suis"),
    ("Caro-Kann'da", "Karo Kan'da"),
    ("Caro-Kann", "Karo Kan"),
]

CHAPTERS = [
    # YouTube düzeni (19 Aralık 2026): başlık/kapak sözü ilk cümlede; ilk 30 sn'de adlar ve turnuva; her bölüm bir merak
    # cümlesiyle açılır ve köprü cümlesiyle biter; arka plan bölümü kısa (izlenme düşüşü); sonda 12 sn bitiş ekranı.
    # ------------------------------------------------------------------ 0  GİRİŞ
    dict(id="giris", no=0, title="", theme="A", start="hook", lines=[
        dict(s="Dünya şampiyonu Gukesh'in saatinde iki dakikadan az zaman kalıyor.", hi=["iki", "dakikadan"], fx="saat"),
        dict(s="Karşısında ise on altı yaşındaki Türk büyükusta Ediz Gürel oturuyor.", hi=["Ediz", "Gürel"], fx="vs"),
        dict(s="Sıradaki hamle kırkıncı hamle; yaparsa saatine elli dakika eklenecek.", hi=["elli", "dakika"]),
        dict(s="Gukesh elini kalesine uzatıyor ve onu d3'e çekiyor.", p=[80, 80], hi=["d3'e"], mood="red", pause=0.4),
        dict(s="Stockfish'e göre bu tek hamle, dengeyi Ediz'den yana çeviriyor.", hi=["Ediz'den"]),
        dict(s="Ama asıl kırılma, altı hamle sonra gelen bir fil hamlesinde saklı.", hi=["fil", "hamlesinde"], hl=["f8"]),
        dict(s="Elli ikinci hamlede ise dünya şampiyonu pes ediyor.", hi=["pes", "ediyor."], fx="kazanan"),
        dict(s="İşin ilginç yanı, Ediz maçtan sonra pozisyonunu çok kötü bulduğunu söylüyor.",
             hi=["çok", "kötü"], card="itiraf"),
        dict(s="Peki bu oyun nasıl tersine dönüyor?", hi=["tersine"]),
        dict(s="Cevap üç anda saklı: zehirli bir piyon, bir hata ve saatle yarış.", hi=["zehirli", "hata", "saatle"],
             chips=[("zehirli", "12... Vxb2", "ZEHİRLİ PİYON", "best"), ("hata", "27. Vd1??", "EDİZ'İN HATASI", "blunder"),
                    ("saatle", "40... Kd3??", "SON DAKİKA", "blunder")]),
        dict(s="Yer Semerkant, turnuva Grand Swiss. Şimdi en başa dönelim.", hi=["Grand", "Swiss."]),
    ]),
    # ------------------------------------------------------------------ 1  ARKA PLAN (kısa: kartlar anlatımla büyür)
    dict(id="arka", no=1, title="ŞAMPİYONUN ZOR HAFTASI", sub="Semerkant · Eylül 2025", theme="A", start="initial", lines=[
        dict(s="Eylül 2025, Özbekistan'ın Semerkant şehri.", tts="Eylül iki bin yirmi beş, Özbekistan'ın Semerkant şehri.",
             hi=["Semerkant"], card="turnuva"),
        dict(s="Burada FIDE Grand Swiss oynanıyor: on bir tur, klasik satranç.", hi=["Grand", "Swiss"], card="turnuva"),
        dict(s="İlk iki oyuncu Adaylar Turnuvası'na gidiyor, yani şampiyonluk yoluna.", hi=["Adaylar"], card="turnuva"),
        dict(s="Gukesh ise zaten dünya şampiyonu.", hi=["dünya", "şampiyonu."], card="gukesh", drop="b"),
        dict(s="Unvanı Aralık 2024'te Singapur'da, Ding Liren'i yenerek kazanıyor.",
             tts="Unvanı Aralık iki bin yirmi dörtte Singapur'da, Ding Liren'i yenerek kazanıyor.", hi=["Ding", "Liren'i"], card="gukesh"),
        dict(s="O sırada on sekiz yaşında: tarihin en genç dünya şampiyonu.", hi=["en", "genç"], card="gukesh"),
        dict(s="Bu turnuvaya girmek zorunda değil, ama oynamayı seçiyor.", hi=["zorunda", "değil,"], card="gukesh"),
        dict(s="Beşinci turda on altı yaşındaki Abhimanyu Mishra'ya yeniliyor.", hi=["Abhimanyu", "Mishra'ya"], card="seri"),
        dict(s="Mishra, klasik oyunda dünya şampiyonu yenen en genç oyuncu oluyor.", hi=["en", "genç"], card="seri"),
        dict(s="Altıncı turda Yunan büyükusta Nikolas Theodorou'ya da kaybediyor.", hi=["Theodorou'ya"], card="seri"),
        dict(s="Yedinci turda karşısına yine on altı yaşında biri çıkıyor.", hi=["yine"], card="seri"),
        dict(s="Türk büyükusta Ediz Gürel. Beyaz taşlar onda.", hi=["Ediz", "Gürel."], card="ediz", drop="w"),
        dict(s="Ediz Bursa'da doğuyor ve satranca yedi yaşında başlıyor.", hi=["yedi"], card="ediz"),
        dict(s="2024'te, on beş yaşında büyükusta oluyor: o gün Türkiye'nin en genci.",
             tts="İki bin yirmi dörtte, on beş yaşında büyükusta oluyor: o gün Türkiye'nin en genci.", hi=["on", "beş"], card="ediz"),
        dict(s="Aradaki fark 136 puan. Kâğıt üzerinde favori Gukesh.", tts="Aradaki fark yüz otuz altı puan. Kâğıt üzerinde favori Gukeş.",
             hi=["136"], card="ediz"),
        dict(s="Süre uzun: ilk kırk hamle için yüz dakika veriliyor.", hi=["kırk", "hamle"], card="sure"),
        dict(s="Kırkıncı hamle bitince saate elli dakika daha ekleniyor.", hi=["elli", "dakika"], card="sure"),
        dict(s="Süre kırk hamleden önce biterse oyuncu saatte kaybediyor.", hi=["saatte"], card="sure"),
        dict(s="Bu yüzden bu oyunda kırkıncı hamle her şeyi değiştirecek.", hi=["kırkıncı"], card="sure"),
        dict(s="Gukesh siyah taşlarla Caro-Kann savunmasını seçiyor.", hi=["Caro-Kann"]),
    ]),
    # ------------------------------------------------------------------ 2  AÇILIŞ
    dict(id="piyon", no=2, title="ZEHİRLİ PİYON", sub="Hamle 1–17 · Caro-Kann, Tal varyantı", theme="A", lines=[
        dict(s="Bu açılışta Gukesh cesur bir karar veriyor: zehirli piyonu alıyor.", hi=["zehirli", "piyonu"]),
        dict(s="Ediz e4 ile açıyor, Gukesh c6 ile karşılık veriyor.", p=[1, 2], hi=["e4", "c6"]),
        dict(s="Caro-Kann'da siyah önce c6, sonra d5 oynayıp merkeze karşı çıkıyor.", hi=["d5"]),
        dict(s="Ediz piyonunu e5'e sürüp alan kazanıyor.", p=[3, 6], hi=["e5'e"]),
        dict(s="Dördüncü hamlede iki taraf da h piyonunu ileri sürüyor.", p=[7, 8], hi=["h"]),
        dict(s="Beyazın fikri, g4 ile f5'teki fili kovalamak.", hi=["g4"], ar=[("g2", "g4", "gold")], hl=["f5"]),
        dict(s="Siyahın h5 piyonu bu g4 karesini kontrol ediyor.", hi=["h5"], ar=[("h5", "g4", "green")]),
        dict(s="Bu keskin yolun adı Tal varyantı.", hi=["Tal"], hl=["h4", "h5"]),
        dict(s="Adını sekizinci dünya şampiyonu Mikhail Tal'dan alıyor.", tts="Adını sekizinci dünya şampiyonu Mihail Tal'dan alıyor.",
             hi=["Mikhail", "Tal'dan"], hl=["h4", "h5"]),
        dict(s="Ediz c4 ile merkeze baskı kuruyor, iki taraf taşlarını çıkarıyor.", p=[9, 14], hi=["c4"]),
        dict(s="Ediz'in atı g3'e geliyor ve f5'teki file saldırıyor. Fil g6'ya çekiliyor.", p=[15, 16],
             hi=["g3'e"], ar=[("g3", "f5", "red")]),
        dict(s="Ediz'in fili g5'e çıkıp e7'deki ata saldırıyor.", p=[17, 17], hi=["e7'deki"], ar=[("g5", "e7", "red")]),
        dict(s="Gukesh veziri b6'ya getiriyor: b2 ve d4 hedefte.", p=[18, 18], hi=["b2", "d4"],
             ar=[("b6", "b2", "red"), ("b6", "d4", "red")]),
        dict(s="Ediz kalesini c1'e getiriyor, Gukesh f6 ile e5'teki piyona saldırıyor.", p=[19, 20], hi=["f6"]),
        dict(s="Piyonlar f6'da değişiyor. Yeni f6 piyonu g5'teki file saldırıyor.", p=[21, 22], hi=["g5'teki"],
             ar=[("f6", "g5", "red")]),
        dict(s="Ediz filini e3'e çekiyor. b2'deki piyon korumasız duruyor.", p=[23, 23], hi=["b2'deki"], hl=["b2"],
             ar=[("b6", "b2", "red")]),
        dict(s="Gukesh veziriyle b2'yi alıyor.", p=[24, 24], hi=["b2'yi"]),
        dict(s="Satrançta buna zehirli piyon deniyor: vezir oyundan uzaklaşıyor.", hi=["zehirli", "piyon"], hl=["b2"]),
        dict(s="Ama Stockfish bu hamleyi en iyi hamle sayıyor.", hi=["en", "iyi"]),
        dict(s="Merkezde atlar ve piyonlar değişiyor.", p=[25, 28]),
        dict(s="Ediz filini d3'e getiriyor, Gukesh fille şah çekiyor.", p=[29, 30], hi=["şah"], mood="red"),
        dict(s="Ediz şahını f1'e çekiyor. Bu şah artık rok yapamıyor.", p=[31, 31], hi=["rok"], hl=["f1"]),
        dict(s="Filler değişiyor ve Gukesh uzun rok yapıyor.", p=[32, 34], hi=["uzun", "rok"]),
        dict(s="Siyah şah c8'de, siyah vezir ise b2'de, şahından uzakta.", hi=["uzakta."], hl=["c8", "b2"]),
        dict(s="Gukesh bir piyon önde. Ediz ise karşılığında hücum arıyor.", hi=["bir", "piyon"]),
        dict(s="Önce siyah vezir kovalanıyor.", hi=["kovalanıyor."], hl=["b2"]),
    ]),
    # ------------------------------------------------------------------ 3  EDİZ ÖNDE
    dict(id="ediz", no=3, title="EDİZ ÖNE GEÇİYOR", sub="Hamle 18–26", theme="A", lines=[
        dict(s="Ediz kalesini b1'e getiriyor, vezir a3'e çekiliyor.", p=[35, 36], hi=["b1'e"], ar=[("b1", "b2", "red")]),
        dict(s="Kale b3'e çıkıyor, vezir bu kez a4'e kaçıyor.", p=[37, 38], hi=["a4'e"]),
        dict(s="Siyah vezir tahtanın kenarına sıkışıyor.", hi=["kenarına"], hl=["a4"]),
        dict(s="Rok yapamayan beyaz şah g1'e yürüyor.", p=[39, 40], hi=["g1'e"]),
        dict(s="At f5'e zıplıyor, g piyonu bir kare ilerliyor.", p=[41, 44], hi=["f5'e"]),
        dict(s="Şah g2'ye geliyor. Ediz, roku elle yapmış oluyor.", p=[45, 45], hi=["elle"], hl=["g2"]),
        dict(s="Şah artık piyonlarının arkasında, güvende.", hi=["güvende."], hl=["g2"]),
        dict(s="Gukesh atını c4'e yerleştiriyor.", p=[46, 46], hi=["c4'e"]),
        dict(s="Hiçbir beyaz piyon bu atı c4'ten kovalayamıyor.", hi=["kovalayamıyor."], hl=["c4"]),
        dict(s="Ediz'in f5'teki atı da öyle: siyahın e ve g piyonu yok.", hi=["f5'teki"], hl=["f5"]),
        dict(s="Ediz sonraki hamlede yirmi dört dakika düşünüyor.", p=[47, 47], hi=["yirmi", "dört"], think=47),
        dict(s="Gukesh b6 oynuyor.", p=[48, 48], hi=["b6"]),
        dict(s="Ediz a3 ile b4 karesini kapatıyor, Gukesh kalesini e8'e getiriyor.", p=[49, 50], hi=["b4"]),
        dict(s="Ediz'in fili h6'ya çıkıyor.", p=[51, 51], hi=["h6'ya"]),
        dict(s="Siyahın f6 ve h5 piyonlarının yanında onları koruyacak piyon yok.", hi=["f6", "h5"], hl=["f6", "h5"]),
        dict(s="Gukesh kalesini e4'e sürüp d4'teki piyona saldırıyor.", p=[52, 52], hi=["d4'teki"], ar=[("e4", "d4", "red")]),
        dict(s="Stockfish'e göre bu bir hata. Değer artı bire çıkıyor.", hi=["artı", "bire"], fx="abone"),
        dict(s="Ediz artık önde. Doğru hamle, b3'teki kaleyi c3'e çekmek.", hi=["c3'e"], ar=[("b3", "c3", "gold")]),
        dict(s="Ama Ediz başka bir hamle seçiyor.", hi=["başka"]),
    ]),
    # ------------------------------------------------------------------ 4  EDİZ'İN HATASI
    dict(id="hata", no=4, title="TEK HAMLELİK HATA", sub="Hamle 27–34", theme="A", lines=[
        dict(s="Ediz vezirini d3'ten d1'e çekiyor.", p=[53, 53], hi=["d1'e"], mood="red", pause=0.4),
        dict(s="Vezir, a4'teki siyah vezirle aynı çapraza giriyor.", hi=["aynı", "çapraza"], ar=[("a4", "d1", "red")]),
        dict(s="Aradaki tek taş, b3'teki beyaz kale.", hi=["b3'teki"], hl=["b3"]),
        dict(s="Gukesh atını a5'e atlatıp bu kaleye saldırıyor.", p=[54, 54], hi=["a5'e"], ar=[("a5", "b3", "red")]),
        dict(s="Kale f3'e kaçıyor ve vezirler değişiyor.", p=[55, 57], hi=["vezirler"]),
        dict(s="Değer çizgisi artı birden eksi bire düşüyor.", hi=["eksi", "bire"]),
        dict(s="Saatte de Ediz geride: yaklaşık kırk dakikaya karşı elli yedi dakika.", hi=["kırk", "elli"], clock=True),
        dict(s="Ediz maçtan sonra şöyle diyor: bir hata yaptım, bir hamleyi görmedim.",
             hi=["bir", "hata"]),
        dict(s="Gukesh kalesini h7'ye alıyor, beyaz fil g7'ye geçiyor.", p=[58, 59], hi=["g7'ye"]),
        dict(s="Bir hamle sonra fil f8'e varıyor.", p=[60, 61], hi=["f8'e"], hl=["f8"]),
        dict(s="f8'deki bu fili aklında tut. Oyunun sonunda o karar veriyor.", hi=["fili"], hl=["f8"]),
        dict(s="Siyah at c4'e dönüyor, kale e2'ye iniyor.", p=[62, 64], hi=["c4'e"]),
        dict(s="Ediz şahını f1'e çekiyor, siyah kale d2'ye geçiyor.", p=[65, 66], hi=["d2'ye"]),
        dict(s="Gukesh bu hamle için on iki dakikadan fazla düşünüyor.", hi=["on", "iki"], think=66),
        dict(s="Gukesh d4'teki piyonu da alıyor.", p=[67, 68], hi=["d4'teki"]),
        dict(s="Gukesh artık iki piyon önde.", hi=["iki", "piyon"]),
        dict(s="Ama bir sorun var: saati hızla azalıyor.", hi=["saati"]),
    ]),
    # ------------------------------------------------------------------ 5  SAATLE YARIŞ
    dict(id="saat", no=5, title="SON DAKİKA", sub="Hamle 35–41", theme="A", clocks=True, lines=[
        dict(s="Şimdi saatlere bak: oyunun en gergin bölümü başlıyor.", hi=["saatlere"]),
        dict(s="Ediz f6'daki piyonu alıyor.", p=[69, 69], hi=["f6'daki"]),
        dict(s="Gukesh c5 hamlesi için yine on bir dakikadan fazla düşünüyor.", p=[70, 70], hi=["on", "bir"], think=70),
        dict(s="Gukesh'in saatinde altı dakika kalıyor.", hi=["altı", "dakika"]),
        dict(s="Ediz'in saatinde ise yirmi üç dakika var.", hi=["yirmi", "üç"]),
        dict(s="Ediz kalesini f5'e çekiyor, Gukesh atla şah çekiyor.", p=[71, 72], hi=["şah"]),
        dict(s="Şah g2'ye dönüyor, at e4'e geliyor. Saatte üç dakikadan az var.", p=[73, 74], hi=["üç", "dakikadan"]),
        dict(s="Ediz atıyla h5'teki piyonu alıyor.", p=[75, 75], hi=["h5'teki"]),
        dict(s="Artık h piyonunu durduracak siyah piyon yok.", hi=["h", "piyonunu"], hl=["h4"]),
        dict(s="Gukesh c piyonunu c4'e sürüyor. Saatinde iki dakikadan az var.", p=[76, 76], hi=["iki", "dakikadan"]),
        dict(s="Atlar f6'da değişiyor, Ediz'in kalesi f6'ya yerleşiyor.", p=[77, 79], hi=["f6'ya"]),
        dict(s="Tahtada malzeme artık eşit.", hi=["eşit."]),
        dict(s="Şimdi girişteki ana geldik. Kırkıncı hamle sırası Gukesh'te.", hi=["Kırkıncı"]),
        dict(s="Saatinde bir dakika elli saniye var.", hi=["elli", "saniye"]),
        dict(s="Ediz'in saatinde ise on üç dakika.", hi=["on", "üç"]),
        dict(s="Stockfish'e göre doğru hamle, kaleyi g4'e çekmek.", hi=["g4'e"], ar=[("d4", "g4", "gold")]),
        dict(s="Gukesh ise kalesini d3'e çekiyor.", p=[80, 80], hi=["d3'e"], mood="red", pause=0.4),
        dict(s="Değer çizgisi bir anda beyaza dönüyor.", hi=["beyaza"]),
        dict(s="Ediz hemen h piyonunu h5'e sürüyor.", p=[81, 81], hi=["h5'e"], ar=[("h4", "h6", "gold")]),
        dict(s="h6 karesini f8'deki fil koruyor.", hi=["f8'deki", "fil"], ar=[("f8", "h6", "green")]),
        dict(s="Kırk hamle tamam. İki saate de elli dakika ekleniyor.", hi=["elli", "dakika"], bonus=True),
        dict(s="Gukesh sıradaki hamlesi için on dört dakikadan fazla düşünüyor.", hi=["on", "dört"], think=82),
        dict(s="Zaman geri geliyor, ama avantaj artık Ediz'de.", hi=["Ediz'de."]),
        dict(s="Şimdi iki taraf da piyonlarını terfiye sürüyor.", hi=["terfiye"]),
    ]),
    # ------------------------------------------------------------------ 6  FİNAL
    dict(id="final", no=6, title="FİL HATASI", sub="Hamle 41–52", theme="A", lines=[
        dict(s="Girişte söz ettiğim fil hamlesi bu bölümde geliyor.", hi=["fil", "hamlesi"]),
        dict(s="Gukesh filini d8'e getiriyor.", p=[82, 82], hi=["d8'e"]),
        dict(s="Ediz kalesini f5'e çekiyor. Stockfish'e göre avantajın bir kısmı gidiyor.", p=[83, 83], hi=["bir", "kısmı"]),
        dict(s="Siyah c piyonu c3'e, beyaz h piyonu h6'ya ilerliyor.", p=[84, 85], hi=["h6'ya"]),
        dict(s="Siyahın d piyonu da d4'e geliyor. Yarış başlıyor.", p=[86, 86], hi=["Yarış"]),
        dict(s="Beyazın h ve g piyonları, siyahın c ve d piyonları terfiye koşuyor.", hi=["terfiye"],
             hl=["h6", "g3", "c3", "d4"]),
        dict(s="Ediz kalesini c1'e, şahını f1'e çekiyor; siyah fil e7'ye geliyor.", p=[87, 90], hi=["e7'ye"]),
        dict(s="e7'deki siyah fil, f8'deki beyaz fille karşı karşıya.", hi=["karşı", "karşıya."], ar=[("e7", "f8", "red")]),
        dict(s="Ediz g piyonunu g4'e sürüyor. Değer çizgisi sıfıra yakın.", p=[91, 91], hi=["sıfıra"]),
        dict(s="Stockfish'e göre en iyi yol, f8'deki fili almak.", hi=["f8'deki"], ar=[("e7", "f8", "gold")]),
        dict(s="Gukesh ise filiyle a3'teki piyonu alıyor.", p=[92, 92], hi=["a3'teki"], mood="red", pause=0.4),
        dict(s="Fil e7'den ayrılınca f8'den a3'e uzanan çapraz açılıyor.", hi=["çapraz"], ar=[("f8", "a3", "red")]),
        dict(s="f8'deki beyaz fil a3'e gidip siyah fili alıyor.", p=[93, 93], hi=["f8'deki"]),
        dict(s="Siyah kale h6'daki piyonu alıyor.", p=[94, 94], hi=["h6'daki"]),
        dict(s="Gukesh iki piyon için bir fil vermiş oluyor.", hi=["bir", "fil"]),
        dict(s="Bu kez saatinde on üç dakika var.", hi=["on", "üç"], clock=True),
        dict(s="Ediz g piyonunu g5'e sürüyor, siyah kale g6'ya geliyor.", p=[95, 96], hi=["g5'e"]),
        dict(s="İki taraf da birer hata yapıyor ve değer artı üç buçuğa çıkıyor.", p=[97, 98], hi=["artı", "üç"]),
        dict(s="Beyaz fil d6 üzerinden f4'e geçiyor, siyah kale d3'e çekiliyor.", p=[99, 102], hi=["f4'e"]),
        dict(s="Fil f4'ten c1 karesini tutuyor. Siyahın c piyonu ilerleyemiyor.", hi=["c1"], ar=[("f4", "c1", "green")]),
        dict(s="Ediz kalesini b1'e getiriyor ve b6'daki piyona saldırıyor.", p=[103, 103], hi=["b1'e"], ar=[("b1", "b6", "red")]),
        dict(s="Stockfish beyazı yaklaşık altı piyon önde görüyor.", hi=["altı", "piyon"]),
        dict(s="Gukesh pes ediyor. Ediz Gürel, dünya şampiyonunu yeniyor.", hi=["pes", "ediyor."], pause=0.4, banner=True),
        dict(s="Maçtan sonra Ediz şöyle diyor: belki o da hata yapar dedim.", hi=["hata"], pause=1.2),
        dict(s="Gukesh için bu, üst üste üçüncü yenilgi.", hi=["üçüncü"]),
        dict(s="Turnuvayı Anish Giri kazanıyor. Giri ve Matthias Bluebaum Adaylar Turnuvası'na gidiyor.",
             hi=["Anish", "Giri"]),
        dict(s="Bir sonraki videoda yeni başlayanların en pahalı hatalarını Stockfish'le puanlıyoruz.",
             tts="Bir sonraki videoda yeni başlayanların en pahalı hatalarını Stokfiş'le puanlıyoruz.", hi=["pahalı"]),
    ]),
]

# Bilgi kartları (giriş ve 1. bölüm), ikinci sürüm (src/gfcards.js): kart anlatımla büyür, her öğe "at" sıradaki
# cümle başlarken girer (kart koşusundaki cümle sırası, 0'dan). Mat, parlamasız. Alıntılar chess.com 7. tur haberinden çeviri.
CARDS = {
    "itiraf": dict(head="EDİZ GÜREL · MAÇTAN SONRA", flag="tr", items=[
        dict(k="quote", lines=["Pozisyonumun çok kötü", "olduğunu düşündüm."], src="Kaynak: chess.com, 7. tur haberi")]),
    "turnuva": dict(head="FIDE GRAND SWISS 2025", flag="uz", items=[
        dict(k="title", text="SEMERKANT", sub="ÖZBEKİSTAN · 4–15 EYLÜL 2025", icon="pin", at=0),
        dict(k="dots", n=11, label="11 TUR · KLASİK SATRANÇ", hl=[7], at=1),
        dict(k="row", icon="trophy", text="1. ve 2. sıra", tag="ADAYLAR TURNUVASI", at=2),
        dict(k="row", icon="crown", text="Adaylar birincisi", tag="ŞAMPİYONLUK MAÇI", at=2, d=0.9)]),
    "gukesh": dict(head="SİYAH · GUKESH D.", flag="in", items=[
        dict(k="big", v="2767", unit="ELO · HİNDİSTAN", at=0),
        dict(k="row", icon="crown", text="Dünya şampiyonu", at=0, d=0.5),
        dict(k="row", icon="trophy", text="Singapur 2024 · Ding Liren'i yendi", at=1),
        dict(k="row", icon="age", text="18 yaşında", tag="TARİHİN EN GENCİ", at=2),
        dict(k="row", icon="check", text="Turnuvaya kendi isteğiyle girdi", at=3)]),
    "seri": dict(head="GUKESH · GRAND SWISS TURLARI", items=[
        dict(k="results", at=0, rows=[["5. TUR · SİYAH", "A. Mishra (16)", "L", "EN GENÇ GALİP", 0, 1],
                                      ["6. TUR", "N. Theodorou", "L", None, 2],
                                      ["7. TUR · SİYAH", "Ediz Gürel (16)", "?", None, 3]])]),
    "ediz": dict(head="BEYAZ · EDİZ GÜREL", flag="tr", items=[
        dict(k="big", v="2631", unit="ELO · 16 YAŞ", at=0),
        dict(k="row", icon="pin", text="Bursa · 5 Aralık 2008", at=1),
        dict(k="row", icon="age", text="Satranca 7 yaşında başladı", at=1, d=0.8),
        dict(k="row", icon="star", text="GM: 2024, 15 yaşında", tag="TÜRKİYE'NİN EN GENCİ", at=2),
        dict(k="elo", label="ELO FARKI", bars=[["Gukesh", 2767, "in"], ["Ediz", 2631, "tr"]], lo=2500, hi=2800,
             diff="FARK: 136 PUAN", at=3)]),
    "sure": dict(head="SÜRE KONTROLÜ", items=[
        dict(k="tc", at=0, at2=1, at4=3),
        dict(k="row", icon="clock", text="Her hamlede +30 saniye", at=1, d=0.6),
        dict(k="row", icon="x", col="red", text="Süre biterse: yenilgi", at=2)]),
}
