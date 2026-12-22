# -*- coding: utf-8 -*-
"""Stockfish Puanladı: Yeni Başlayanların En Pahalı 7 Hatası (uzun video, 22 Aralık 2026).

İlk çok pozisyonlu uzun video (MULTI = True, tools/multi.py + src/gfm.js). Her bölüm ayrı bir pozisyondur, bölümlere
tarama geçişiyle ve yeni tahta temasıyla girilir. Alanlar gurel_gukesh.py ile aynı; farkları:
  bölüm: rank  sıra (7 -> 1), fen (yoksa başlangıç dizilişi), sen "w"/"b", fis (fişteki ad), bad (hatalı hamlenin
         bölümdeki sırası, 1'den), depth (fiyat ölçüm derinliği), book (kitap sayılan ilk yarım hamle sayısı)
  satır: mv    SAN hamleler, boşlukla ayrılır (sonuna ?? ? ?! ! !! * yazılırsa rozet odur, yoksa Stockfish kaybına göre)
         back  tahtayı bölümün n. yarım hamlesinden sonraki konuma geri sarar (o satırda hamle olmaz)
         fiyat fiyat etiketi: söylenen değer (piyon); Stockfish ölçümüyle otomatik karşılaştırılır
         fis   fiş kartı: bu satırda fiyatı görünen hata sayısı
Fiyat = hatadan önceki en iyi değer - hatadan sonraki değer (Stockfish 16, derinlik 24; oyunsonu 30).
Değerler: chess-shorts/arastirma/yedi-hata-analiz.json (tools/eval_multi.py yazar).
"""

ID = "yh"
MULTI = True
TITLE = "Stockfish Puanladı: Yeni Başlayanların En Pahalı 7 Hatası"
EVAL = "yedi-hata-analiz.json"
END_TAIL = 2.2
META = dict(brand="STOCKFISH PUANLADI  ·  7 HATA", banner=dict(title="ŞAH MAT", sub="1... Vg2#  ·  EN PAHALI HATA"))

MUSIC_STYLE = "saat_arena_sakin"
MUSIC = dict(giris="gergin", vezir="sakin", kapi="yukselen", bakma="sakin", sah="yukselen", bagli="karanlik",
             degisim="karanlik", kale="final")

TTS_REPLACE = [("Stockfish'in", "Stokfiş'in"), ("Stockfish'e", "Stokfiş'e"), ("Stockfish", "Stokfiş")]

SON = "5rk1/pb3ppp/1p1r4/8/2B1N3/6Pq/PPPQ1P1P/3RR1K1 w - - 0 1"
OYUNSONU = "8/6pp/p4p2/1pk5/3r1P2/PP3PP1/3R2KP/8 w - - 0 1"

CHAPTERS = [
    # ------------------------------------------------------------------ GİRİŞ
    dict(id="giris", no=0, title="", theme="A", fen=SON, sen="w", start="hook", cam=["d6", "e4"], lines=[
        dict(s="Beyaz taşlar sende ve oyunu açık farkla kazanıyorsun.", hi=["kazanıyorsun."], cam=["e4", "d6", "g1"]),
        dict(s="Rakibin d6'daki kalesi korumasız, yani bedava.", hi=["bedava."], hl=["d6"]),
        dict(s="Atınla kaleyi alıyorsun.", mv="Nxd6??", hi=["kaleyi"]),
        dict(s="Bir hamle sonra şah mat oluyorsun.", mv="Qg2#", hi=["şah", "mat"], mood="red", pause=0.3),
        dict(s="Bu, birazdan göreceğin listenin en pahalı hatası.", hi=["en", "pahalı"], fis=0),
        dict(s="Yeni başlayanların yedi hatasını seçtik ve fiyatını Stockfish'e yazdırdık.", hi=["yedi", "fiyatını"], fis=0),
        dict(s="Yöntem basit: Stockfish hatadan önce ve sonra pozisyonu ölçüyor.", hi=["önce", "sonra"], card="olcu"),
        dict(s="Aradaki fark, hatanın piyon cinsinden fiyatı.", hi=["fark,", "fiyatı."], card="olcu"),
        dict(s="Karşılaştırmak için: at üç, kale beş, vezir dokuz piyon değerinde.", hi=["üç,", "beş,", "dokuz"], card="olcu"),
        dict(s="En ucuzundan başlıyoruz, her bölümde fatura büyüyor.", hi=["fatura", "büyüyor."], fis=0),
        dict(s="Üstelik herkesin seni uyardığı hata, listenin en ucuzu çıkıyor.", hi=["en", "ucuzu"], fis=0),
    ]),
    # ------------------------------------------------------------------ 7  ERKEN VEZİR
    dict(id="vezir", no=1, rank=7, title="ERKEN ÇIKAN VEZİR", sub="Herkesin uyardığı hata", fis="Erken çıkan vezir",
         theme="B", sen="w", bad=3, book=2, lines=[
        dict(s="Oyun yeni başlıyor ve iki taraf da şah piyonunu sürüyor.", mv="e4 e5"),
        dict(s="Sen vezirini hemen h5'e çıkarıyorsun.", mv="Qh5", hi=["vezirini"]),
        dict(s="Hayalin belli: f7'deki piyondan girip hızlıca mat etmek.", hi=["f7'deki"], ar=[("h5", "f7", "red")]),
        dict(s="Siyah at c6'ya çıkıyor ve e5'teki piyonu koruyor.", mv="Nc6", hi=["koruyor."], ar=[("c6", "e5", "green")]),
        dict(s="Filin c4'e geliyor. Şimdi f7'de gerçekten mat tehdidi var.", mv="Bc4", hi=["mat", "tehdidi"],
             ar=[("c4", "f7", "red"), ("h5", "f7", "red")]),
        dict(s="Siyah g6 oynuyor: yolu kapatıyor ve vezirine saldırıyor.", mv="g6", hi=["saldırıyor."], ar=[("g6", "h5", "red")]),
        dict(s="Vezir f3'e kaçıyor ve yine f7'ye bakıyor.", mv="Qf3", hi=["yine"], ar=[("f3", "f7", "red")]),
        dict(s="Siyah at f6'ya çıkıyor ve yol bir kez daha kapanıyor.", mv="Nf6", hi=["kapanıyor."]),
        dict(s="Şimdi atlara bak. Siyahın iki atı da oyunda.", hi=["iki", "atı"], hl=["c6", "f6"]),
        dict(s="Senin iki atın ise hâlâ başlangıç karesinde.", hi=["hâlâ"], hl=["b1", "g1"]),
        dict(s="Stockfish'in ikinci hamledeki vezir çıkışına yazdığı fiyat: 0,6 piyon.",
             tts="Stokfiş'in ikinci hamledeki vezir çıkışına yazdığı fiyat: sıfır virgül altı piyon.", hi=["0,6"], fiyat=0.6),
        dict(s="Yani bu hata tek başına oyunu kaybettirmiyor.", hi=["kaybettirmiyor."], fiyat=0.6),
        dict(s="Ama taksitleri var. Aynı hayalle veziri b3'e götürüyorsun.", mv="Qb3", hi=["taksitleri"], ar=[("b3", "f7", "red")]),
        dict(s="Siyah at d4'e atlıyor: hem vezire hem c2'ye saldırıyor.", mv="Nd4", hi=["hem"], ar=[("d4", "b3", "red"), ("d4", "c2", "red")]),
        dict(s="Değer çizgisi bir anda eksi dörde yaklaşıyor.", hi=["eksi", "dörde"]),
        dict(s="İkinci hamleye dönelim. Vezirin hiç acelesi yok.", back=2, hi=["acelesi"]),
        dict(s="At f3'e çıkıyor: gelişiyor ve e5'teki piyona saldırıyor.", mv="Nf3*", hi=["gelişiyor"], ar=[("f3", "e5", "red")]),
        dict(s="Önce atlar ve filler, sonra rok. Vezir ancak ondan sonra.", hi=["Önce", "sonra"]),
        dict(s="En ucuz hata bu. Sıradaki yaklaşık üç kat pahalı.", hi=["üç", "kat"], fis=1),
    ]),
    # ------------------------------------------------------------------ 6  ŞAHIN KAPISI
    dict(id="kapi", no=2, rank=6, title="ŞAHIN KAPISI", sub="Bedava görünen fil", fis="Şahın kapısını açmak",
         theme="C", sen="w", bad=11, book=6, lines=[
        dict(s="Yine beyaz sensin. Atını ve filini çıkarıyorsun.", mv="e4 e5 Nf3 Nc6 Bc4", hi=["beyaz"]),
        dict(s="Siyah d6 oynuyor, sen de kısa rok yapıyorsun.", mv="d6 O-O", hi=["rok"]),
        dict(s="Siyah fil g4'e geliyor ve f3'teki atına bakıyor.", mv="Bg4", ar=[("g4", "f3", "red")]),
        dict(s="h3 piyonunu sürüp fili kovalamak istiyorsun.", mv="h3", hi=["kovalamak"], ar=[("h3", "g4", "gold")]),
        dict(s="Siyah fili çekmiyor. Onun yerine h piyonunu h5'e sürüyor.", mv="h5", hi=["çekmiyor."]),
        dict(s="Fil bedava duruyor, sen de onu alıyorsun.", mv="hxg4", hi=["bedava"]),
        dict(s="Siyah piyon g4'te geri alıyor ve asıl plan ortaya çıkıyor.", mv="hxg4", hi=["asıl", "plan"]),
        dict(s="h dosyası açıldı: h8'deki kale şahının yanına kadar iniyor.", tts="Ha dosyası artık açık: h8'deki kale şahının yanına kadar iniyor.",
             hi=["h8'deki", "kale"], ar=[("h8", "h1", "red")]),
        dict(s="g4'teki piyon da f3'teki atına saldırıyor.", hi=["atına"], ar=[("g4", "f3", "red")]),
        dict(s="Atını kurtarmak için e1'e çekiyorsun ve siyah vezir h4'e geliyor.", mv="Ne1 Qh4", hi=["h4'e"]),
        dict(s="Tehdit h2'de mat. f piyonunu sürüp şahına yer açıyorsun.", mv="f3", hi=["mat."], ar=[("h4", "h2", "red")]),
        dict(s="Siyah piyon g3'e iniyor ve f2'deki kaçış karesini kapatıyor.", mv="g3", hi=["kapatıyor."], ar=[("g3", "f2", "red")]),
        dict(s="Atını oyuna soksan da siyah vezir h2'de mat ediyor.", mv="Nc3 Qh2#", hi=["mat"], mood="red"),
        dict(s="Tek çare atı geri vermek. O zaman bile fiyat 2 piyon.",
             tts="Tek çare atı geri vermek. O zaman bile fiyat iki piyon.", hi=["2"], fiyat=2.0),
        dict(s="h5 hamlesine dönelim. Fil hâlâ alınabilir duruyor.", back=10, hl=["g4"]),
        dict(s="Almak yerine d4 oynuyor ve merkezi açıyorsun.", mv="d4*", hi=["merkezi"]),
        dict(s="Şahının önündeki piyonlar yerinde, kapı kapalı kalıyor.", hi=["kapı", "kapalı"], hl=["f2", "g2", "h3"]),
        dict(s="Rok yaptığın tarafta bir dosya açılacaksa, önce rakip kaleye bak.", hi=["rakip", "kaleye"]),
        dict(s="Sıradaki hatada tek eksik, rakibin son hamlesine bakmak.", hi=["bakmak."], fis=2),
    ]),
    # ------------------------------------------------------------------ 5  BAKILMAYAN HAMLE
    dict(id="bakma", no=3, rank=5, title="BAKILMAYAN HAMLE", sub="Londra sistemi · 5. hamle", fis="Tehdide bakmamak",
         theme="D", sen="w", bad=9, book=5, lines=[
        dict(s="Bu kez vezir piyonuyla açıyorsun ve filini f4'e çıkarıyorsun.", mv="d4 d5 Bf4"),
        dict(s="Bu kurulumun adı Londra sistemi: sağlam ve öğrenmesi kolay.", mv="Nc6 e3", hi=["Londra", "sistemi:"]),
        dict(s="Siyah fil f5'e, senin atın f3'e çıkıyor.", mv="Bf5 Nf3"),
        dict(s="Şimdi siyah at b4'e atlıyor.", mv="Nb4", hi=["b4'e"]),
        dict(s="Sen planına devam ediyorsun ve öbür atını da c3'e çıkarıyorsun.", mv="Nc3", hi=["planına"]),
        dict(s="Hamle doğal görünüyor. Ama b4'teki atın bir amacı var.", hi=["amacı"], hl=["b4"]),
        dict(s="c2'deki piyonuna iki taş birden saldırıyor: at ve f5'teki fil.", hi=["iki", "taş"], ar=[("b4", "c2", "red"), ("f5", "c2", "red")]),
        dict(s="Onu koruyan tek taş ise vezirin.", hi=["tek"], ar=[("d1", "c2", "green")]),
        dict(s="At c2'yi alıyor: şahına ve a1'deki kalene aynı anda saldırıyor.", mv="Nxc2+", hi=["aynı", "anda"], mood="red", ar=[("c2", "a1", "red")]),
        dict(s="Buna çatal deniyor. Şahın kaçıyor, siyah at kaleni alıyor.", mv="Kd2 Nxa1", hi=["çatal"]),
        dict(s="Vezirin köşedeki atı alıyor, ama artık rok yapamıyorsun.", mv="Qxa1", hi=["rok"], hl=["d2"]),
        dict(s="Stockfish bu dalgınlığa 3,8 piyon yazıyor.", tts="Stokfiş bu dalgınlığa üç virgül sekiz piyon yazıyor.", hi=["3,8"], fiyat=3.8),
        dict(s="Bir attan daha pahalı, üstelik sebebi atlanan tek bir bakış.", hi=["tek", "bir"], fiyat=3.8),
        dict(s="Atın b4'e geldiği ana dönelim ve önce tehdidi bulalım.", back=8, hi=["tehdidi"], ar=[("b4", "c2", "red")]),
        dict(s="Filin b5'ten şah çekiyor, siyah c6 ile kapatıyor.", mv="Bb5+* c6", hi=["şah"]),
        dict(s="Fil a4'e çekiliyor ve oradan c2'yi koruyor.", mv="Ba4", hi=["koruyor."], ar=[("a4", "c2", "green"), ("d1", "c2", "green")]),
        dict(s="İki saldırana karşı iki koruyan: çatal ortadan kalkıyor.", hi=["ortadan"], hl=["c2"]),
        dict(s="Kendi hamlenden önce, rakibin son hamlesinin tehdidini bul.", hi=["tehdidini"]),
        dict(s="Sıradaki hatada ise şah çeken taraf sensin.", hi=["sensin."], fis=3),
    ]),
    # ------------------------------------------------------------------ 4  HER ŞAH İYİ DEĞİL
    dict(id="sah", no=4, rank=4, title="GEREKSİZ ŞAH", sub="f7'de aceleci bir feda", fis="Gereksiz şah çekmek",
         theme="A", sen="w", bad=11, book=8, lines=[
        dict(s="Atlar çıkıyor ve beyaz filin yine c4'e yerleşiyor.", mv="e4 e5 Nf3 Nc6 Bc4"),
        dict(s="İki taraf sakin oynuyor, sen rok yapıyorsun.", mv="Nf6 d3 Be7 O-O d6", hi=["sakin"]),
        dict(s="Siyah şah hâlâ e8'de. Aklına cesur bir fikir geliyor.", hi=["cesur"], hl=["e8"], ar=[("c4", "f7", "gold")]),
        dict(s="Fil f7'yi alıp şah çekiyor, siyah şah da fili alıyor.", mv="Bxf7+ Kxf7", hi=["şah"]),
        dict(s="Atın g5'ten bir şah daha çekiyor, siyah şah g8'e çekiliyor.", mv="Ng5+ Kg8", hi=["bir", "şah", "daha"]),
        dict(s="Şimdi saldırıyı sürdürecek yeni bir taş gerekiyor.", hi=["yeni", "bir", "taş"]),
        dict(s="Vezir h5'e gidemiyor, çünkü f6'daki at orayı koruyor.", hi=["gidemiyor,"], ar=[("f6", "h5", "green")]),
        dict(s="a1'deki kalen ve c1'deki filin ise hâlâ yerinde duruyor.", hi=["hâlâ"], hl=["a1", "c1"]),
        dict(s="Öbür atını c3'e çıkarıyorsun, siyah h6 ile g5'tekini kovalıyor.", mv="Nc3 h6", hi=["kovalıyor."], ar=[("h6", "g5", "red")]),
        dict(s="Atın f3'e geri dönüyor ve saldırı bitiyor.", mv="Nf3", hi=["bitiyor."]),
        dict(s="Hesap ortada: bir fil veriyorsun, karşılığında bir piyon alıyorsun.", hi=["bir", "fil", "piyon"]),
        dict(s="Siyah rok hakkını kaybediyor, ama şahı g8'de rahat duruyor.", hi=["rahat"], hl=["g8"]),
        dict(s="Stockfish'in bu hevese yazdığı fiyat: 4,6 piyon.", tts="Stokfiş'in bu hevese yazdığı fiyat: dört virgül altı piyon.",
             hi=["4,6"], fiyat=4.6),
        dict(s="Şah çekmek bir amaç değil, yalnızca bir araç.", hi=["araç."], fiyat=4.6),
        dict(s="Fedadan önceye dönelim. Saldırı için önce merkez gerekiyor.", back=10, hi=["merkez"]),
        dict(s="c3 oynuyorsun: sıradaki hedef d4 ile merkezi almak.", mv="c3", hi=["d4"], ar=[("d3", "d4", "gold")]),
        dict(s="Şah çekmeden önce, ondan sonraki hamleni de bul.", hi=["sonraki"]),
        dict(s="Sıradaki hatada hesabın doğru görünüyor, yine de vezirin gidiyor.", hi=["vezirin"], fis=4),
    ]),
    # ------------------------------------------------------------------ 3  BAĞLI TAŞ
    dict(id="bagli", no=5, rank=3, title="BAĞLI TAŞ", sub="İkiye bir sanılan hesap", fis="Bağlı taşa güvenmek",
         theme="B", sen="b", bad=12, book=5, lines=[
        dict(s="Bu kez siyah taşlar sende.", hi=["siyah"], hl=["e8"]),
        dict(s="Atlar çıkıyor, rakibin fili b5'e geliyor.", mv="e4 e5 Nf3 Nc6 Bb5"),
        dict(s="Sen vezirini f6'ya çıkarıyorsun, rakip rok yapıyor.", mv="Qf6 O-O"),
        dict(s="d6 oynuyor ve e5'teki piyonunu sağlamlaştırıyorsun.", mv="d6", hi=["sağlamlaştırıyorsun."], ar=[("d6", "e5", "green")]),
        dict(s="Rakip d4 sürüyor ve merkezde piyonlar değişiyor.", mv="d4 exd4 Nxd4", fx="abone"),
        dict(s="Beyaz at şimdi d4'te ve sen hesap yapıyorsun.", hi=["hesap"], hl=["d4"]),
        dict(s="Ona iki taşın saldırıyor: vezirin ve c6'daki atın.", hi=["iki"], ar=[("f6", "d4", "red"), ("c6", "d4", "red")]),
        dict(s="Onu koruyan tek taş ise beyaz vezir.", hi=["tek"], ar=[("d1", "d4", "green")]),
        dict(s="İkiye bir öndesin. Vezirinle atı alıyorsun.", mv="Qxd4", hi=["İkiye", "bir"]),
        dict(s="Beyaz vezir de seninkini alıyor. Sıra c6'daki atında.", mv="Qxd4", hi=["atında."]),
        dict(s="Ama bu at yerinden oynayamıyor.", hi=["oynayamıyor."], hl=["c6"], mood="red"),
        dict(s="b5'teki fil ona bakıyor, arkasında ise senin şahın var.", hi=["şahın"], ar=[("b5", "e8", "red")]),
        dict(s="Buna açmaz deniyor. At giderse şahın açıkta kalıyor ve kural izin vermiyor.", hi=["açmaz"], ar=[("b5", "e8", "red")]),
        dict(s="Yani ikiye bir sandığın hesap, aslında bire bir.", hi=["bire", "bir."]),
        dict(s="Vezirini bir ata veriyorsun. Fiyat: 5,1 piyon.", tts="Vezirini bir ata veriyorsun. Fiyat: beş virgül bir piyon.", hi=["5,1"], fiyat=5.1),
        dict(s="Beyaz atın d4'e geldiği ana dönelim. Önce açmaz çözülmeli.", tts="Beyaz atın d4'e geldiği ana dönelim. Önce açmazı çözmek gerekiyor.",
             back=11, hi=["açmaz"], ar=[("b5", "e8", "red")]),
        dict(s="Filin d7'ye geliyor ve c6'daki atın yeniden özgür kalıyor.", mv="Bd7*", hi=["özgür"], ar=[("d7", "c6", "green")]),
        dict(s="Saldıranları sayarken bağlı taşları listeden çıkar.", hi=["bağlı", "taşları"]),
        dict(s="İkinci sıradaki hata ise iyi bir öğütten doğuyor.", hi=["iyi", "bir", "öğütten"], fis=5),
    ]),
    # ------------------------------------------------------------------ 2  EZBER DEĞİŞİM
    dict(id="degisim", no=6, rank=2, title="EZBER DEĞİŞİM", sub="Öndeyken kaybetmek", fis="Ezbere taş değişmek",
         theme="C", fen=OYUNSONU, sen="w", bad=1, depth=30, lines=[
        dict(s="Yeniden beyazsın ve bir piyon öndesin.", hi=["öndesin."]),
        dict(s="Aklında tanıdık bir öğüt var: öndeysen taşları değiştir.", hi=["taşları", "değiştir."]),
        dict(s="Siyah kale d4'te, seninki d2'de. Değişim tek hamle uzakta.", hi=["tek", "hamle"], ar=[("d2", "d4", "gold")]),
        dict(s="Kaleyi alıyorsun, siyah şah da d4'te geri alıyor.", mv="Rxd4 Kxd4"),
        dict(s="Hâlâ bir piyon öndesin, ama değer çizgisi eksi beşi gösteriyor.", hi=["eksi", "beşi"]),
        dict(s="Sebep, şahların durduğu yer.", hi=["şahların"]),
        dict(s="Siyah şah merkezde ve a ile b piyonlarının dibinde.", hi=["merkezde"], ar=[("d4", "b3", "red")]),
        dict(s="Senin şahın ise g2'de, o piyonlara çok uzak.", hi=["uzak."], hl=["g2"]),
        dict(s="Siyah şah c3'e giriyor ve b3'teki piyonuna saldırıyor.", mv="Kh3 Kc3", hi=["c3'e"], ar=[("c3", "b3", "red")]),
        dict(s="Piyonun b4'e kaçıyor, siyah şah bu kez a3'teki piyonu alıyor.", mv="b4 Kb3 Kg4 Kxa3", hi=["alıyor."]),
        dict(s="Sen karşı kanada koşarken b4'teki piyon da gidiyor.", mv="Kf5 Kxb4 Ke6", hi=["gidiyor."]),
        dict(s="Siyahın a piyonunun önünde artık kimse yok.", mv="a5 Kf7 a4 Kxg7 a3", hi=["kimse", "yok."]),
        dict(s="Birkaç hamle sonra bu piyon vezir oluyor.", mv="Kxh7 a2 f5 a1=Q", hi=["vezir"]),
        dict(s="Bu değişimin fiyatı 5,7 piyon.", tts="Bu değişimin fiyatı beş virgül yedi piyon.", hi=["5,7"], fiyat=5.7),
        dict(s="Öğüt yanlış değil, ama şahların yerini sormadan uygulanmıyor.", hi=["şahların", "yerini"], fiyat=5.7),
        dict(s="Kaleler tahtadayken pozisyon dengede.", back=0, hi=["dengede."]),
        dict(s="Kalen c2'den şah çekiyor ve siyah şah d6'ya dönüyor.", mv="Rc2+ Kd6", hi=["şah"]),
        dict(s="Siyah şah senin piyonlarından uzaklaşıyor, kalen de tahtada kalıyor.", hi=["uzaklaşıyor,"], hl=["d6", "c2"]),
        dict(s="Değişimden önce son pozisyonu gözünde canlandır.", hi=["son", "pozisyonu"]),
        dict(s="Geriye tek hata kalıyor: videonun başındaki bedava kale.", hi=["bedava", "kale."], fis=6),
    ]),
    # ------------------------------------------------------------------ 1  BEDAVA KALE (doruk)
    dict(id="kale", no=7, rank=1, title="BEDAVA KALE", sub="Kazanırken yapılan hata", fis="Kazanırken acele etmek",
         theme="A", fen=SON, sen="w", bad=5, lines=[
        dict(s="Baştaki pozisyon yine önünde.", hi=["yine"]),
        dict(s="Stockfish'e göre on piyondan fazla öndesin.", hi=["on", "piyondan"]),
        dict(s="d6'daki kaleyi koruyan hiçbir siyah taş yok.", hi=["hiçbir"], hl=["d6"]),
        dict(s="Onu iki taşın alabiliyor: d2'deki vezir ve e4'teki at.", hi=["iki"], ar=[("d2", "d6", "gold"), ("e4", "d6", "gold")]),
        dict(s="İki hamle de aynı kaleyi kazanıyor gibi görünüyor.", hi=["aynı"]),
        dict(s="Ama e4'teki atın gizli bir görevi daha var.", hi=["gizli"], hl=["e4"]),
        dict(s="b7'deki siyah fil, uzun çaprazdan g2'ye bakıyor.", hi=["g2'ye"], ar=[("b7", "g2", "red")]),
        dict(s="Bu yolu kapatan tek taş, e4'teki at.", hi=["tek", "taş,"], hl=["e4"]),
        dict(s="Siyah vezir de h3'te, g2'nin hemen yanında bekliyor.", hi=["bekliyor."], ar=[("h3", "g2", "red")]),
        dict(s="Doğru hamle, kaleyi vezirle almak.", mv="Qxd6*", hi=["vezirle"]),
        dict(s="At yerinde kalıyor ve kapı kapalı duruyor.", hi=["kapı", "kapalı"], hl=["e4"]),
        dict(s="Siyah fil atı alsa bile, kalen onu e4'te geri alıyor.", mv="Bxe4 Rxe4", hi=["geri"]),
        dict(s="Çaprazdaki fil artık yok ve kazanç cebinde.", hi=["kazanç"]),
        dict(s="Şimdi aynı kaleyi bir de atla alalım.", back=0, hi=["atla"]),
        dict(s="At e4'ten ayrılıyor ve kapı arkasında açık kalıyor.", mv="Nxd6??", hi=["açık"], ar=[("b7", "g2", "red")], pause=0.3),
        dict(s="Siyah vezir g2'ye iniyor: şah mat.", mv="Qg2#", hi=["şah", "mat."], mood="red", pause=0.4, banner=True),
        dict(s="Şahın veziri alamıyor, çünkü b7'deki fil onu koruyor.", hi=["b7'deki"], ar=[("b7", "g2", "red")], pause=2.6),
        dict(s="Son satırın fiyatı piyonla ölçülmüyor: oyunun kendisi.", hi=["oyunun", "kendisi."], fis=7, mood="red"),
    ]),
]
# doruk bölümünde hata, doğru yoldan sonra oynanır: bad sırası geri sarma sonrası yoldan sayılır (tools/multi.py)
CHAPTERS[-1]["bad"] = 1
CHAPTERS[-1]["bad_san"] = "Nxd6"

CARDS = {
    "olcu": dict(head="FİYAT NASIL ÖLÇÜLÜYOR", items=[
        dict(k="row", icon="check", text="Hatadan önceki değer", at=0),
        dict(k="row", icon="x", col="red", text="Hatadan sonraki değer", at=0, d=0.8),
        dict(k="row", icon="arrow", text="Aradaki fark", tag="FİYAT", at=1),
        dict(k="title", text="3 · 5 · 9", sub="AT · KALE · VEZİR (PİYON DEĞERİ)", icon="star", at=2)]),
}
