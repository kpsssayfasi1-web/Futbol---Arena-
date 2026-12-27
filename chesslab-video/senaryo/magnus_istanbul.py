# -*- coding: utf-8 -*-
"""Magnus İstanbul'da: ilk günün dört oyunu (uzun video, 27 Aralık 2026).

FIDE Dünya Hızlı Satranç Şampiyonası 2026, İstanbul, 26 Aralık (1.-5. tur). Çok pozisyonlu video (MULTI, alanlar: yedi_hata.py).
Bölümde pgn = (dosya, başlangıç yarım hamlesi): ana yol kayıttaki hamlelerle aynı olmalı, kayıtta olmayan yan yol
satırına yan=True yazılır (tools/test_mi.py denetler). Saatler kayıttaki [%clk] değerleridir.
"""

ID = "mi"
MULTI = True
TITLE = "Magnus İstanbul'a Geldi, Türkler Devleri Devirdi"
EVAL = "magnus-istanbul-analiz.json"
END_TAIL = 2.6
TEMPO = dict(chGap=0.1, lead=2.0, cardEnd=2.4, slot=0.8, moveD=0.75)
PAUSE_MAX = dict(orta=0.20, virgul=0.28, son=0.42)
META = dict(brand="DÜNYA HIZLI SATRANÇ ŞAMPİYONASI  ·  İSTANBUL 2026")

MUSIC_STYLE = "saat_arena_sakin"
MUSIC = dict(giris="gergin", magnus="yukselen", fil="karanlik", sah="yukselen", ediz="final")

TTS_REPLACE = [
    ("Magnus Carlsen", "Magnus Karlsın"),
    ("Praggnanandhaa", "Pragnananda"),
    ("Stockfish", "Stokfiş"),
]

F_HOOK = "5rk1/5p2/R4bpp/3Q4/4P3/5RP1/P4PKP/q1r5 b - - 2 33"
F_FIL = "r2qr1k1/2p2ppp/p2b1n2/2p1p1B1/Q1N1P3/2P2P2/PP3P1P/R3R1K1 b - - 0 15"
F_SAH = "4rrk1/pp2b1pp/2q1pn2/2p5/2P1NB2/3P1R2/PP2Q1PP/4R1K1 w - - 0 18"
F_EDIZ = "r2r2k1/ppqnppb1/6pp/2p5/3PP1b1/B1PQ1NP1/P4PBP/1R2R1K1 w - - 3 19"

CHAPTERS = [
    # ------------------------------------------------------------------ GİRİŞ
    dict(id="giris", no=0, title="", theme="A", fen=F_HOOK, sen="b", start="hook", cam=["c1", "g2"],
         pgn=("praggnanandhaa-gurel-istanbul-2026.pgn", 65), lines=[
        dict(s="Magnus Carlsen İstanbul'da, ama günün büyük sürprizlerini Türk oyuncular yapıyor.", hi=["Magnus", "Carlsen", "Türk"], cam=["c1", "g2"]),
        dict(s="İki eski dünya hızlı satranç şampiyonu, aynı gün aynı Türk'e yeniliyor.", hi=["İki", "aynı", "Türk'e"], card="gun"),
        dict(s="On sekiz yaşındaki Ediz Gürel de Praggnanandhaa'nın şahını kovalıyor.", hi=["Ediz", "Gürel"], card="gun"),
        dict(s="Kale g1'den şah çekiyor, beyaz şah yukarı kaçıyor.", mv="Rg1+ Kh3", hi=["şah"], mood="red"),
        dict(s="Bu kovalamacanın asıl hedefi ise şah değil.", hi=["şah", "değil."]),
        dict(s="Hedefi en sonda, dördüncü oyunda göreceksin.", hi=["dördüncü", "oyunda"], hl=["a6", "f3", "d5"]),
        dict(s="Önce sahne: Dünya Hızlı Satranç Şampiyonası ilk kez Türkiye'de.", hi=["ilk", "kez"], card="turnuva"),
        dict(s="Her oyuncunun on beş dakikası var, her hamle on saniye ekliyor.", hi=["on", "beş", "dakikası"], card="turnuva"),
        dict(s="Yani dünyanın en iyileri bile bazı kararları saniyelerle veriyor.", hi=["saniyelerle"], card="turnuva"),
        dict(s="İlk oyunda sahnede Magnus var ve işi yirmi iki hamle sürüyor.", hi=["yirmi", "iki"]),
    ]),
    # ------------------------------------------------------------------ 1  CARLSEN – YUFFA
    dict(id="magnus", no=1, big="1", title="YİRMİ İKİ HAMLE", sub="Carlsen – Yuffa · 1. tur", etiket="CARLSEN – YUFFA",
         theme="B", sen="w", book=8, pgn=("carlsen-yuffa-istanbul-2026.pgn", 0), lines=[
        dict(s="Magnus beyaz, karşısında büyükusta Daniil Yuffa var.", mv="e4 c5 Nf3 d6", hi=["Magnus", "beyaz,"]),
        dict(s="Oyun Sicilya Savunması ile başlıyor ve merkez hemen açılıyor.", mv="Bb5+ Nc6 Nc3 Bd7 d4 cxd4", hi=["Sicilya", "Savunması"], slot=0.6),
        dict(s="Magnus taşlarını hızla çıkarıyor ve vezirini d3'e koyuyor.", mv="Nxd4 Nf6 Bg5 e6 Qd3", hi=["hızla"]),
        dict(s="Yuffa h6 ile fili kovalıyor, ardından kendi filini çıkarıyor.", mv="h6 Bh4 Be7", hi=["kovalıyor,"]),
        dict(s="Magnus uzun rok yapıyor: şahı artık c1'de.", mv="O-O-O", hi=["uzun", "rok"], hl=["c1"]),
        dict(s="Fil c6'daki atı alıyor ve f piyonu yola çıkıyor.", mv="a6?! Bxc6 bxc6 f4", hi=["f"]),
        dict(s="Yuffa kısa rok yapıyor. Şahlar artık zıt kanatlarda.", mv="O-O", hi=["zıt", "kanatlarda."], hl=["c1", "g8"]),
        dict(s="Bu düzende iki taraf da karşı şaha önce ulaşmak istiyor.", hi=["önce"], ar=[("d3", "h7", "gold")]),
        dict(s="Magnus beklemiyor ve merkezde e5'i sürüyor.", mv="e5?! dxe5 fxe5 Nd5", hi=["beklemiyor"]),
        dict(s="Siyah at d5'e yerleşiyor, siyah karelerdeki filler değişiliyor.", mv="Bxe7 Qxe7", hi=["değişiliyor."]),
        dict(s="Beyaz at e4'e atlıyor. Bu ata dikkat, oyunu o bitirecek.", mv="Ne4", hi=["Bu", "ata"], hl=["e4"]),
        dict(s="Yuffa c5 ile öbür atı geri itiyor.", mv="c5 Nb3", ar=[("c5", "d4", "red")]),
        dict(s="Siyah fil b5'e geliyor ve Magnus'un vezirine saldırıyor.", mv="Bb5?!", hi=["vezirine"], ar=[("b5", "d3", "red")]),
        dict(s="Magnus piyonunu c4'e sürüyor: hem fil hem at tehdit altında.", mv="c4", hi=["hem"], ar=[("c4", "b5", "red"), ("c4", "d5", "red")]),
        dict(s="Yuffa atını b4'e atıyor ve vezire bir kez daha saldırıyor.", mv="Nb4", ar=[("b4", "d3", "red")]),
        dict(s="Vezir g3'e gidiyor. Kaçıyor gibi, ama şahın karşısına yerleşiyor.",
             mv="Qg3", hi=["şahın", "karşısına"], ar=[("g3", "g7", "red")]),
        dict(s="Arada tek bir taş var: g7'deki piyon.", hi=["g7'deki"], hl=["g7"], ar=[("g3", "g8", "red")]),
        dict(s="Yuffa şimdi filini a4'e çekiyor ve b3'teki ata göz dikiyor.", mv="Ba4??", hi=["a4'e"], ar=[("a4", "b3", "red")]),
        dict(s="Stockfish'e göre oyun burada kopuyor.", hi=["burada", "kopuyor."], mood="red"),
        dict(s="Fil c6'da dursa, Magnus'un en tehlikeli taşına, e4'teki ata bakacaktı.", hi=["c6'da"], hl=["c6", "e4"]),
        dict(s="Magnus a3 ile b4'teki atı dürtüyor.", mv="a3", ar=[("a3", "b4", "red")]),
        dict(s="Yuffa beyaz atı alıyor ve bir taş öne geçiyor.", mv="Bxb3?!", hi=["bir", "taş", "öne"]),
        dict(s="Magnus geri almıyor. Kalesini d7'ye, siyah vezirin yanına koyuyor.",
             mv="Rd7?!", hi=["geri", "almıyor."], ar=[("d7", "e7", "red")]),
        dict(s="Siyah at a2'den şah çekiyor.", mv="Na2+?!", hi=["şah"], mood="red"),
        dict(s="Yuffa'nın saatinde yalnızca yirmi iki saniye kalıyor.", hi=["yirmi", "iki", "saniye"], card="saat1"),
        dict(s="Magnus'un ise neredeyse altı dakikası var.", hi=["altı", "dakikası"], card="saat1"),
        dict(s="Beyaz şah sakince b1'e geçiyor.", mv="Kb1", hi=["sakince"]),
        dict(s="Ve Daniil Yuffa pes ediyor.", hi=["pes", "ediyor."], pause=0.3),
        dict(s="Tahtaya bakınca tuhaf duruyor, çünkü Yuffa bir taş önde.", hi=["bir", "taş", "önde."]),
        dict(s="Peki d7'deki kaleyi vezirle alsa?", mv="Qxd7", yan=True, hi=["d7'deki"]),
        dict(s="O zaman e4'teki at f6'ya atlıyor: şah, üstelik vezire de saldırıyor.", mv="Nf6+", yan=True, hi=["f6'ya"], mood="red",
             ar=[("f6", "d7", "red")]),
        dict(s="g7'deki piyon atı alamıyor, çünkü g3'teki vezir onu bağlıyor.", hi=["alamıyor,"], ar=[("g3", "g8", "red")]),
        dict(s="Şah kaçıyor ve siyah vezir tahtadan gidiyor.", mv="Kh8 Nxd7", yan=True, hi=["vezir"]),
        dict(s="Magnus günü yenilgisiz, beşte dört puanla kapatıyor.", hi=["yenilgisiz,"], card="magnus"),
        dict(s="Ama o gün hiçbir Türk oyuncuyla eşleşmiyor.", hi=["hiçbir"], card="magnus"),
        dict(s="Türklerin karşısına başka devler çıkıyor. İlki, eski bir şampiyon.", hi=["eski", "bir", "şampiyon."], card="magnus"),
    ]),
    # ------------------------------------------------------------------ 2  ABDUSATTOROV – ŞANAL
    dict(id="fil", no=2, big="2", title="HAPİSTEKİ FİL", sub="Abdusattorov – Şanal · 2. tur", etiket="ABDUSATTOROV – ŞANAL",
         theme="C", fen=F_FIL, sen="b", pgn=("abdusattorov-sanal-istanbul-2026.pgn", 29), lines=[
        dict(s="Beyaz taşlarda Nodirbek Abdusattorov: 2021'in dünya hızlı satranç şampiyonu.",
             tts="Beyaz taşlarda Nodirbek Abdusattorov: iki bin yirmi birin dünya hızlı satranç şampiyonu.", hi=["Abdusattorov:"], card="abdu"),
        dict(s="Siyah taşlarda İzmirli büyükusta Vahap Şanal, yirmi sekiz yaşında.", hi=["Vahap", "Şanal,"], card="abdu"),
        dict(s="Reytingde Abdusattorov yüz elli puandan fazla önde.", hi=["yüz", "elli"], card="abdu"),
        dict(s="On beş hamle geride kalıyor ve beyazın f piyonları üst üste biniyor.", hi=["üst", "üste"], hl=["f2", "f3"]),
        dict(s="Bu küçük kusuru aklında tut, bütün oyun ona bağlanacak.", hi=["küçük", "kusuru"], hl=["f2", "f3"]),
        dict(s="Vahap vezirini değişime sunuyor.", mv="Qe7 Ne3?! Qe6 Qc4", hi=["değişime"], slot=0.6),
        dict(s="At h5'e gidiyor ve vezirler tahtadan çıkıyor.", mv="Nh5 Qxe6 Rxe6", hi=["vezirler"]),
        dict(s="Vezirsiz bir oyunda şah artık saklanmıyor, savaşa katılıyor.", mv="Kf1 f6 Bh4 Ree8", hi=["katılıyor."]),
        dict(s="Siyah şah e6'ya, tahtanın ortasına yürüyor.", mv="Bg3 Kf7 h4 Ke6", hi=["ortasına"]),
        dict(s="Kaleler d sütununda karşı karşıya geliyor.", mv="Rad1 c6 Ke2 Bc7 Nc4 Red8", hi=["karşı", "karşıya"], slot=0.6),
        dict(s="Bir çift kale değişiliyor, ama denge hâlâ bozulmuyor.", mv="Rxd8 Rxd8", hi=["denge"]),
        dict(s="Abdusattorov filini h2'ye çekiyor. Hamle doğal görünüyor.", mv="Bh2 g6", hi=["h2'ye"], hl=["h2"]),
        dict(s="Beyaz kalesini c1'e, sonra şahını e3'e koyuyor.", mv="Rc1? Ke7? Ke3? Ke6", hi=["c1'e,"]),
        dict(s="Stockfish iki tarafa da soru işareti veriyor.", hi=["iki", "tarafa"]),
        dict(s="Ama asıl plan şimdi başlıyor. Vahap f piyonunu sürüyor.", mv="Ke2 f5", hi=["asıl", "plan"]),
        dict(s="Piyonlar değişiliyor ve siyah piyon f4'e iniyor.", mv="exf5+ gxf5 Rg1 f4", hi=["f4'e"]),
        dict(s="Şimdi h2'deki file bak.", hi=["h2'deki"], hl=["h2"], cam=["h2", "f4"]),
        dict(s="Ön kapısı g3, ama orayı f4'teki piyon tutuyor.", hi=["Ön", "kapısı"], ar=[("f4", "g3", "red")]),
        dict(s="Arka kapısı g1, ama yolu kendi f2 piyonu kapatıyor.", hi=["Arka", "kapısı"], hl=["g1", "f2"]),
        dict(s="Fil hapiste. Anahtar da Vahap'ın elinde.", hi=["hapiste."], mood="red", hl=["h2"]),
        dict(s="Taş sayısı eşit, ama gerçekte Vahap bir fil fazlayla oynuyor.", hi=["eşit,", "fazlayla"]),
        dict(s="Beyaz kale tek başına oyuna girip piyon avlamaya çıkıyor.", mv="Nd2 Bd6 Rg5 Nf6 Ne4 Be7", hi=["tek", "başına"], slot=0.6),
        dict(s="Atlar değişiliyor ve kale a6'daki piyona yöneliyor.", mv="Rg7 h6 Nxf6 Bxf6 Ra7 Rb8", hi=["a6'daki"], slot=0.6, ar=[("a7", "a6", "red")]),
        dict(s="Vahap karşılığında h4'teki piyonu alıyor.", mv="b3 Bxh4 Rxa6 Kd6", hi=["h4'teki"]),
        dict(s="Bu piyon gidince siyahın h piyonunun önü açılıyor.", hi=["h"], ar=[("h6", "h3", "gold")]),
        dict(s="Vahap filini c7'ye çekiyor, oradan e5'teki piyonu koruyor.",
             mv="c4? Bd8 Ra7 Bc7", hi=["koruyor."], ar=[("c7", "e5", "green")]),
        dict(s="Kale g8'e geliyor ve h piyonu yürüyüşe başlıyor.", mv="Kf1 Rg8 Ra4 h5", hi=["yürüyüşe"]),
        dict(s="Bir adım daha, bir adım daha ve piyon h3'te duruyor.", mv="a3 h4 b4 h3", hi=["h3'te"]),
        dict(s="Hapishanenin duvarı bir kat daha kalınlaşıyor.", hi=["duvarı"], hl=["h3", "f4"]),
        dict(s="Saatler de eriyor: Vahap'ta on dokuz saniye kalıyor.", mv="Ra6 Kd7", hi=["on", "dokuz", "saniye"], card="saat2"),
        dict(s="Abdusattorov az sonra on üç saniyeye iniyor.", hi=["on", "üç", "saniyeye"], card="saat2"),
        dict(s="Beyaz son umudunu b piyonuna bağlıyor.", mv="b5 cxb5 cxb5 Bd6", hi=["son", "umudunu"]),
        dict(s="Siyahın c piyonu ise ondan hızlı koşuyor, kalesi de arkasına geçiyor.", mv="a4 c4 Ra7+ Ke6 Ra6 Rc8?!", hi=["hızlı"], slot=0.6),
        dict(s="Piyon c2'ye kadar iniyor ve beyaz şahı peşine takıyor.", mv="Ke2 c3 Kd1 c2+ Kc1", hi=["c2'ye"]),
        dict(s="Siyah şah yaklaşıyor ve son kaleler de tahtadan çıkıyor.", mv="Kd5 Rc6 Rxc6 bxc6 Kxc6", hi=["kaleler"], slot=0.65),
        dict(s="Beyaz şah piyonu alıyor, ama siyah fil f2'ye dalıyor.", mv="Kxc2 Bc5 Kd3 Bxf2", hi=["f2'ye"]),
        dict(s="Fil g3'e yerleşiyor ve h2'deki fil köşeye kaçıyor.", mv="Ke4 Bg3 Bg1", hi=["köşeye"]),
        dict(s="Vahap piyonunu h2'ye sürüyor ve Abdusattorov pes ediyor.", mv="h2", hi=["pes", "ediyor."], mood="red", pause=0.3, ar=[("h2", "g1", "red")]),
        dict(s="Beyaz fil piyonu alırsa, siyah fil de onu alıyor.", mv="Bxh2 Bxh2", yan=True, hi=["onu", "alıyor."]),
        dict(s="Yirmi yedinci hamlede köşeye giren fil, oradan hiç kurtulamıyor.", hi=["hiç"], hl=["h2"]),
        dict(s="Bir sonraki turda Vahap'ın karşısına ikinci şampiyon oturuyor.", hi=["ikinci", "şampiyon"]),
    ]),
    # ------------------------------------------------------------------ 3  ŞANAL – DUBOV
    dict(id="sah", no=3, big="3", title="YÜRÜYEN ŞAH", sub="Şanal – Dubov · 3. tur", etiket="ŞANAL – DUBOV",
         theme="D", fen=F_SAH, sen="w", pgn=("sanal-dubov-istanbul-2026.pgn", 34), lines=[
        dict(s="Bu kez Vahap beyaz, siyahlarda Daniil Dubov var.", hi=["Vahap", "beyaz,"], card="dubov"),
        dict(s="Dubov 2018'de dünya hızlı satranç şampiyonu oluyor.", tts="Dubov iki bin on sekizde dünya hızlı satranç şampiyonu oluyor.", hi=["şampiyonu"], card="dubov"),
        dict(s="Sürprizleri seven, saldırgan bir oyuncu olarak tanınıyor.", hi=["saldırgan"], card="dubov"),
        dict(s="Vahap atını g5'e atıyor ve e6'daki piyona bakıyor.", mv="Ng5", ar=[("g5", "e6", "red"), ("e2", "e6", "red")]),
        dict(s="Dubov savunmak yerine piyonu ileri itip veriyor.", mv="e5?! Bxe5", hi=["veriyor."]),
        dict(s="Karşılığında fille baskı kuruyor, Vahap da kalesini filin arkasına koyuyor.", mv="Bd6 Re3 Bxe5 Rxe5", hi=["baskı"]),
        dict(s="Dubov h6 ile atı kovalıyor. At kaçmıyor, iki taşa birden saldırıyor.", mv="h6 Ne6", hi=["iki", "taşa"], ar=[("e6", "f8", "red"), ("e6", "c5", "red")]),
        dict(s="Dubov kalesini f7'ye kaçırıyor ve hata tam burada.", mv="Rf7??", hi=["hata"], mood="red"),
        dict(s="At c5'teki piyonu da alıyor. Vahap iki piyon önde.", mv="Nxc5", hi=["iki", "piyon"]),
        dict(s="Vezir atı şahla bile alsa, e5'teki kale veziri alıyor.", mv="Qxc5+?? Rxc5", yan=True, hi=["veziri"]),
        dict(s="Bu yüzden Dubov atı alamıyor.", back=11, hi=["alamıyor."]),
        dict(s="Kaleleri değiştiriyor ve vezirini b6'ya çekiyor.", mv="Rxe5 Qxe5 Qb6", ar=[("b6", "c5", "red")]),
        dict(s="Vahap kazanan bir konumda, ama önünde görünmez bir tuzak var.", hi=["görünmez", "tuzak"]),
        dict(s="Şahına hava açmak için h3 oynuyor.", mv="h3??", hi=["h3"]),
        dict(s="Siyah at d7'ye atlıyor: hem vezire hem ata saldırıyor.", mv="Nd7", hi=["hem"], mood="red", ar=[("d7", "e5", "red"), ("d7", "c5", "red")]),
        dict(s="Vahap şah çekerek kurtuluyor, ama avantajının yarısından fazlası eriyor.", mv="Qe8+ Nf8 Qb5 Qd6", hi=["yarısından"]),
        dict(s="Dubov şah çekerek bir piyonu geri alıyor.", mv="Ne4 Qd4+ Kh2 Qxd3", hi=["geri"]),
        dict(s="Vezirler değişiliyor ve beyaz piyon d5'e geçiyor.", mv="Qd5 Qxd5 cxd5", hi=["d5'e"]),
        dict(s="Önünde onu durduracak siyah piyon yok. Buna geçer piyon deniyor.", hi=["geçer", "piyon"], ar=[("d5", "d8", "gold")]),
        dict(s="Dubov'un kalesi onu durdurmak için yer arıyor.", mv="Rc7?! Re2 Rc4?! Nd6", hi=["durdurmak"]),
        dict(s="Vahap ise yardıma beklenmedik bir taş çağırıyor: şahını.", mv="Rc5 Rd2?! b6", hi=["şahını."]),
        dict(s="Şah g3'e çıkıyor, oradan f4'e.", mv="Kg3 Nd7 Kf4 Kf8", hi=["f4'e."]),
        dict(s="Sonra f5'e, sonra e5'e. Artık rakip yarıda yürüyor.", mv="Kf5 Nf6 Ke5", hi=["rakip", "yarıda"]),
        dict(s="Vezirler tahtadan gidince şah, saklanan taştan savaşçıya dönüşüyor.", hi=["savaşçıya"], hl=["e5"]),
        dict(s="Dubov kalesini arkaya geçiriyor ve şah çekmeye başlıyor.", mv="Rc1 Nb5 Re1+ Kf5?! Kf7", hi=["arkaya"], slot=0.65),
        dict(s="Vahap'ın atı da siyah şahı bir o yana bir bu yana itiyor.", mv="Nd6+ Ke7 Nc8+ Kf7 Nd6+?! Ke7", hi=["atı"], slot=0.7),
        dict(s="İki tarafın da saatinde yaklaşık bir dakika kalıyor.", mv="Nc4 Nd7 Rd3", hi=["bir", "dakika"]),
        dict(s="Yeni bir şah geliyor ve beyaz şah geri dönmüyor.", mv="Rf1+?!", hi=["geri", "dönmüyor."]),
        dict(s="Tam tersine, g6'ya giriyor.", mv="Kg6", hi=["g6'ya"], hl=["g6"], pause=0.3),
        dict(s="İki şah artık neredeyse yan yana.", hi=["yan", "yana."], hl=["g6", "e7"], fx="abone"),
        dict(s="Vahap atını merkeze getiriyor, Dubov bir kez daha şah çekiyor.", mv="b5 Re3+ Kf8 Ne5 Rf6+?!", hi=["merkeze"]),
        dict(s="Şah h7'ye giriyor. Normalde orası siyah şahın mahallesi.", mv="Kh7", hi=["h7'ye"], hl=["h7"]),
        dict(s="Dubov'un saatinde on yedi saniye var. Atlar değişiliyor.", mv="Nxe5 Rxe5 Kf7", hi=["on", "yedi", "saniye"]),
        dict(s="Vahap g4 oynuyor, ardından kalesini de değişime sunuyor.", mv="g4 g5?! Rf5 Rxf5 gxf5", hi=["değişime"]),
        dict(s="Şimdi beyazın iki piyonu birden son sıraya koşuyor: d ve f.", mv="h5 d6 g4 d7 Ke7", hi=["iki", "piyonu"]),
        dict(s="Son hamle f6. Piyon şah çekiyor ve Dubov pes ediyor.", mv="f6+", hi=["pes", "ediyor."], mood="red", pause=0.3),
        dict(s="Şah f6'yı alırsa, d piyonu vezir oluyor.", mv="Kxf6 d8=Q+", yan=True, hi=["vezir"]),
        dict(s="d7'yi alırsa, bu kez f piyonunun yolu açılıyor.", back=77, hi=["f"], ar=[("f6", "f8", "gold")]),
        dict(s="İki eski şampiyon, iki tur, iki galibiyet.", hi=["iki", "galibiyet."], card="vahap"),
        dict(s="Sonraki iki turda Vahap yeniliyor ve günü üç puanla kapatıyor.", hi=["üç", "puanla"], card="vahap"),
        dict(s="Ama Türklerin ilk gündeki sürprizi bununla bitmiyor.", hi=["bitmiyor."], card="vahap"),
    ]),
    # ------------------------------------------------------------------ 4  PRAGGNANANDHAA – GÜREL
    dict(id="ediz", no=4, big="4", title="SON HATA", sub="Praggnanandhaa – Gürel · 2. tur", etiket="PRAGGNANANDHAA – GÜREL",
         theme="A", fen=F_EDIZ, sen="b", pgn=("praggnanandhaa-gurel-istanbul-2026.pgn", 36), lines=[
        dict(s="İkinci tura dönüyoruz. Vahap'ın iki masa ötesinde Ediz Gürel oturuyor.", hi=["Ediz", "Gürel"], card="elo"),
        dict(s="Karşısında Hindistan'ın yıldızı Praggnanandhaa, aradaki fark yüz seksen dokuz puan.", hi=["Praggnanandhaa,"], card="elo"),
        dict(s="Ediz siyah. On sekiz hamle sonunda oyun dengede.", hi=["dengede."]),
        dict(s="Praggnanandhaa vezirini b5'e sürüyor ve b7'deki piyona bakıyor.", mv="Qb5", ar=[("b5", "b7", "red")]),
        dict(s="Ediz onu korumuyor. Fil ve piyon değişimleriyle merkezi açıyor.", mv="Bxf3 Bxf3 cxd4 cxd4 Bxd4", hi=["korumuyor."]),
        dict(s="Beyaz vezir b7'deki piyonu alıyor.", mv="Qxb7", hi=["alıyor."]),
        dict(s="Şimdi vezirlere bak: beyazın veziri şahından uzakta kalıyor.", hl=["b7", "g1"], hi=["uzakta"]),
        dict(s="Ediz'in veziri c2'ye giriyor, rakibin evinin içine.", mv="Qc2 Re2", hi=["c2'ye"]),
        dict(s="Oradan d3'e, oradan d1'e. Şah.", mv="Qd3 Rb3 Qd1+ Kg2", hi=["Şah."], mood="red"),
        dict(s="At da e5'e geliyor ve f3'teki file göz dikiyor.", mv="Ne5", ar=[("e5", "f3", "red"), ("d1", "f3", "red")], hi=["f3'teki"]),
        dict(s="Praggnanandhaa bu hamleye bir dakikadan fazla harcıyor.", hi=["bir", "dakikadan"], card="saat4"),
        dict(s="Geriye otuz sekiz saniyesi kalıyor. Ediz'in ise dört dakikası var.", hi=["otuz", "sekiz"], card="saat4"),
        dict(s="Beyaz fil e7'deki piyonu alıyor ve kaleye saldırıyor.", mv="Bxe7??", hi=["e7'deki"], ar=[("e7", "d8", "red")]),
        dict(s="Büyük bir hata, çünkü Ediz'in çok güçlü bir cevabı var.", hi=["Büyük", "hata,"], mood="red"),
        dict(s="a8'deki kale b8'e gelirse, beyaz vezir sıkışıyor.", mv="Rab8", yan=True, hi=["sıkışıyor."], ar=[("b8", "b7", "red")]),
        dict(s="En iyi çare, veziri iki kaleye karşılık vermek.", mv="Qxb8 Rxb8 Rxb8+", yan=True, hi=["veziri"]),
        dict(s="Ama Ediz bunu görmüyor. Oyundaki ana dönelim.", back=15, hi=["görmüyor."]),
        dict(s="Kalesini e8'e koyuyor. Yani hataya hatayla karşılık veriyor.", mv="Re8??", hi=["hatayla"], ar=[("e8", "e7", "red")]),
        dict(s="Stockfish'e göre denge bir anda geri geliyor.", hi=["denge"]),
        dict(s="Artık son hatayı kim yaparsa, oyunu o kaybedecek.", hi=["son", "hatayı"]),
        dict(s="Saniyelerle yarışan Praggnanandhaa vezirini d5'e çekiyor.", mv="Qd5??", hi=["d5'e"], pause=0.4),
        dict(s="Hamle zekice görünüyor. Kale fili alırsa, a8'deki kale düşüyor.", hi=["zekice"], ar=[("d5", "a8", "red")]),
        dict(s="Ediz tek hamleyle bu fikri bozuyor: a8'deki kaleyi c8'e alıyor.", mv="Rac8", hi=["tek", "hamleyle"]),
        dict(s="Köşede artık düşecek bir kale yok, e7'deki fil ise açıkta.", hi=["açıkta."], ar=[("e8", "e7", "red")]),
        dict(s="Beyaz kale e3'e çıkıyor ve f3'teki filin yolu açılıyor.", mv="Ree3?", hi=["yolu"], ar=[("f3", "d1", "red")]),
        dict(s="Ediz'in veziri saldırıdan kaçıp a1 köşesine iniyor.", mv="Qa1", hi=["a1"]),
        dict(s="Fil f6'ya kaçıyor, siyah at da f3'teki fili alıyor.", mv="Bf6?! Nxf3", hi=["fili"]),
        dict(s="Birkaç değişim sonra hesap net: Ediz bir fil önde.", mv="Rb7 Rf8 Rxf3 Bxf6", hi=["bir", "fil", "önde."]),
        dict(s="Praggnanandhaa a7'deki piyonu alıp son bir şans arıyor.", mv="Rxa7", hi=["son", "bir", "şans"]),
        dict(s="Ediz'in kalesi c1'e iniyor. Şimdi iki ağır taş şahın arkasında.", mv="Rc1", hi=["c1'e"], hl=["a1", "c1"]),
        dict(s="Beyaz kale a6'ya geliyor ve f6'daki file saldırıyor.", mv="Ra6?", hi=["a6'ya"], ar=[("a6", "f6", "red")]),
        dict(s="Videonun başındaki andayız. Kovalamaca başlıyor.", hi=["Kovalamaca"]),
        dict(s="Kale g1'den şah çekiyor ve beyaz şah h3'e çıkıyor.", mv="Rg1+ Kh3", hi=["şah"], mood="red"),
        dict(s="Vezir f1'den şah çekiyor ve şah g4'e çıkıyor.", mv="Qf1+ Kg4", hi=["f1'den"], mood="red"),
        dict(s="Bir piyon h5'ten şah çekiyor ve şah f4'e kaçıyor.", mv="h5+ Kf4", hi=["piyon"], mood="red"),
        dict(s="Herkes şaha bakarken, vezirin yeni karesine bak.", cam=["f1", "a6"], hi=["vezirin"], hl=["f1"]),
        dict(s="Köşede dururken a6'daki kaleye ulaşamıyordu.", cam=["f1", "a6"], hi=["a6'daki"], hl=["a1", "a6"]),
        dict(s="Şimdi f1'den a6'ya uzanan çapraz bomboş.", cam=["f1", "a6"], hi=["çapraz"], ar=[("f1", "a6", "gold")]),
        dict(s="Üç şah çekişin hedefi buydu: kale.", cam=["f1", "a6"], hi=["kale."], hl=["a6"], pause=0.4),
        dict(s="Ediz'in veziri kaleyi alıyor ve Praggnanandhaa pes ediyor.", cam=["f1", "a6"], mv="Qxa6*", hi=["pes", "ediyor."], mood="red", pause=0.4),
    ]),
]

CARDS = {
    "gun": dict(head="İSTANBUL · 26 ARALIK 2026", flag="tr", items=[
        dict(k="results", at=0, rows=[["2. TUR · ŞANAL", "N. Abdusattorov", "W", "2021 ŞAMPİYONU", 0, 0],
                                      ["3. TUR · ŞANAL", "D. Dubov", "W", "2018 ŞAMPİYONU", 0, 0],
                                      ["2. TUR · GÜREL", "Praggnanandhaa", "W", None, 1]])]),
    "turnuva": dict(head="DÜNYA HIZLI SATRANÇ ŞAMPİYONASI", flag="tr", items=[
        dict(k="title", text="İSTANBUL", sub="26–28 ARALIK 2026", icon="pin", at=0),
        dict(k="dots", n=13, label="13 TUR · İLK GÜN 5 TUR", hl=[1, 2, 3, 4, 5], at=0),
        dict(k="row", icon="clock", text="15 dakika", tag="+10 SANİYE", at=1)]),
    "saat1": dict(head="KALAN SÜRE", items=[
        dict(k="row", icon="clock", col="red", text="Yuffa", tag="0:22", at=0),
        dict(k="row", icon="clock", text="Carlsen", tag="5:56", at=1)]),
    "magnus": dict(head="MAGNUS CARLSEN · İLK GÜN", items=[
        dict(k="big", v="4", unit="PUAN · 5 TUR", at=0),
        dict(k="row", icon="check", text="3 galibiyet, 2 beraberlik", at=0, d=0.6),
        dict(k="row", icon="x", col="red", text="Türk rakip yok", at=1)]),
    "abdu": dict(head="ABDUSATTOROV – ŞANAL", flag="uz", items=[
        dict(k="row", icon="crown", text="Nodirbek Abdusattorov", tag="ŞAMPİYON 2021", at=0),
        dict(k="row", icon="star", text="Vahap Şanal", tag="İZMİR · 28 YAŞ", at=1)]),
    "saat2": dict(head="KALAN SÜRE", items=[
        dict(k="row", icon="clock", text="Şanal", tag="0:19", at=0),
        dict(k="row", icon="clock", col="red", text="Abdusattorov", tag="0:13", at=1)]),
    "dubov": dict(head="ŞANAL – DUBOV", items=[
        dict(k="row", icon="star", text="Vahap Şanal", tag="BEYAZ", at=0),
        dict(k="row", icon="crown", text="Daniil Dubov", tag="ŞAMPİYON 2018", at=1)]),
    "vahap": dict(head="VAHAP ŞANAL · İLK GÜN", flag="tr", items=[
        dict(k="row", icon="check", text="Abdusattorov", tag="0-1", at=0),
        dict(k="row", icon="check", text="Dubov", tag="1-0", at=0, d=0.5),
        dict(k="big", v="3", unit="PUAN · 5 TUR", at=1)]),
    "elo": dict(head="PRAGGNANANDHAA – GÜREL", flag="tr", items=[
        dict(k="elo", label="HIZLI SATRANÇ REYTİNGİ", bars=[["Pragg", 2728, "in"], ["Ediz", 2539, "tr"]], lo=2400, hi=2800,
             diff="FARK: 189 PUAN", at=0)]),
    "saat4": dict(head="KALAN SÜRE", items=[
        dict(k="row", icon="clock", col="red", text="Praggnanandhaa", tag="0:38", at=1),
        dict(k="row", icon="clock", text="Ediz Gürel", tag="4:22", at=1, d=0.6)]),
}
