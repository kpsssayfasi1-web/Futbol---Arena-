# -*- coding: utf-8 -*-
"""En Acımasız 8 Açılış Tuzağı (uzun video, 31 Aralık 2026).

Onaylı metin: sekiz_tuzak_metin.md (test: metin ile satırlar aynı olmalı). Alanlar yedi_hata.py'deki gibidir.
Oranlar: gerçek maç = Lichess, Temmuz 2014; "tahminimize göre" = Maia-2. Kaynak açıklamaya yazılır, videoda söylenmez.
"""
ID = "st"
MULTI = True
TITLE = "En Acımasız 8 Açılış Tuzağı"
EVAL = "sekiz-tuzak-analiz.json"
END_TAIL = 2.2
TEMPO = dict(chGap=0.1, lead=2.0, cardEnd=2.4, slot=0.8, moveD=0.75)
PAUSE_MAX = dict(orta=0.20, virgul=0.28, son=0.42)
META = dict(brand="8 AÇILIŞ TUZAĞI", banner=dict(title="ŞAH MAT", sub="8...Nd3#  ·  BUDAPEŞTE TUZAĞI"))
MUSIC_STYLE = "saat_arena_sakin"
MUSIC = dict(giris="gergin", budapeste="gergin", fil="sakin", cimri="sakin", sibirya="karanlik", ciger="yukselen",
             nuh="sakin", vezir="yukselen", lasker="final")
TTS_REPLACE = []
CARDS = {}

HOOK = "r1b1k2r/ppppqppp/2n5/4n3/1bP2B2/P4N2/1P1NPPPP/R2QKB1R w KQkq - 0 8"


def bolum(no, kod, title, sub, theme, sen, lines, book):
    return dict(id=kod, no=no, big=f"{no}.", etiket=f"{no}. TUZAK", title=title, sub=sub, theme=theme, sen=sen, book=book, lines=lines)


CHAPTERS = [
    dict(id="giris", no=0, title="", theme="A", fen=HOOK, sen="b", start="hook", lines=[
        dict(s="Rakip bedava bir fil görüyor ve onu alıyor.", mv="axb4", hi=["bedava"]),
        dict(s="Bir hamle sonra mat oluyor. Sekiz tuzağın ilki bu.", mv="Nd3#", hi=["mat"], mood="red"),
    ]),
    bolum(1, "budapeste", "BUDAPEŞTE TUZAĞI", "Bu veziri aklında tut", "A", "b", book=8, lines=[
        dict(s="Siyah taşlar sende.", hi=["Siyah"]),
        dict(s="Rakip merkeze iki piyon koyuyor, sen de tam ortaya bir piyon bırakıyorsun.", mv="d4 Nf6 c4 e5", hi=["ortaya"]),
        dict(s="Bedava piyon! Rakip onu hemen alıyor.", mv="dxe5", hi=["Bedava"]),
        dict(s="Ama atın öne sıçrıyor, çünkü o piyonu geri istiyorsun.", mv="Ng4", hi=["geri"], ar=[("g4", "e5", "gold")]),
        dict(s="Rakip de inat ediyor: önce filiyle koruyor, sonra atıyla.", mv="Bf4 Nc6 Nf3", hi=["inat"], ar=[("f4", "e5", "green"), ("f3", "e5", "green")]),
        dict(s="Filin şah çekiyor, rakip atını araya koyuyor.", mv="Bb4+ Nbd2", hi=["şah"]),
        dict(s="Sonra vezirin, kendi şahının tam önüne geçiyor.", mv="Qe7", hi=["vezirin,"]),
        dict(s="Garip bir yer. Bu veziri aklında tut.", hi=["aklında", "tut."], hl=["e7"]),
        dict(s="Rakip kenar piyonunu bir adım sürüyor: Çekil bakalım.", mv="a3", hi=["Çekil"], ar=[("a3", "b4", "red")]),
        dict(s="Çekilmiyorsun. Onun yerine ortadaki piyonu atınla geri alıyorsun.", mv="Ngxe5", hi=["Çekilmiyorsun."]),
        dict(s="Peki fil? Fil orada, bedava.", hi=["bedava."], hl=["b4"]),
        dict(s="Başlangıç seviyesinde, tahminimize göre her üç oyuncudan ikisi onu alıyor.", hi=["üç", "ikisi"], hl=["b4"]),
        dict(s="Bu rakip de alıyor.", mv="axb4"),
        dict(s="Ve atın şahının dibine giriyor. Şah mat.", mv="Nd3#", hi=["Şah", "mat."], mood="red", pause=0.4),
        dict(s="Atı alabilecek tek taş, şahın önündeki piyon.", hi=["tek"], ar=[("e2", "d3", "gold")]),
        dict(s="O da kıpırdayamıyor, çünkü karşısında o garip duran vezirin var.", hi=["vezirin"], ar=[("e7", "e1", "red")]),
    ]),
    bolum(2, "fil", "FİL TUZAĞI", "Rakibin kafasının içi", "B", "b", book=9, lines=[
        dict(s="Az önce yem bir fildi. Şimdi yem, kendi vezirin.", mv="d4 d5 c4 e6", hi=["vezirin."]),
        dict(s="Bu kez rakibin koltuğuna otur ve onun gibi düşün.", mv="Nc3 Nf6 Bg5 Nbd7", hi=["rakibin"]),
        dict(s="Filim, karşıdaki ata bakıyor. O atın arkasında vezir var.", hi=["vezir"], ar=[("g5", "f6", "gold"), ("g5", "d8", "red")]),
        dict(s="At kıpırdarsa vezir gider. Demek ki at kıpırdayamaz!", mv="cxd5 exd5", hi=["kıpırdayamaz!"], hl=["f6"]),
        dict(s="O zaman ortadaki piyon da sahipsiz. Alıyorum.", mv="Nxd5", hi=["Alıyorum."]),
        dict(s="Hesap kusursuz görünüyor.", hi=["kusursuz"]),
        dict(s="Tek bir şeyi unutuyor: kıpırdayamaz ile kıpırdamaz aynı şey değil.", hi=["aynı", "şey", "değil."], hl=["f6"]),
        dict(s="Atın kıpırdıyor. Hem de onun atını alarak.", mv="Nxd5", hi=["kıpırdıyor."]),
        dict(s="Rakip sevinçle vezirini kapıyor. Al, senin olsun.", mv="Bxd8", hi=["vezirini"]),
        dict(s="Ama şimdi filin şah çekiyor.", mv="Bb4+", hi=["şah"]),
        dict(s="Rakibin yasal tek hamlesi var: kendi vezirini araya koymak.", mv="Qd2", hi=["tek"]),
        dict(s="Veziri alıyorsun, sonra şahın da o obur fili.", mv="Bxd2+ Kxd2 Kxd8", hi=["Veziri"]),
        dict(s="Toz dağılınca bir taş öndesin. Rakibin avuntusu yalnızca bir piyon.", hi=["öndesin."], hl=["d5"]),
    ]),
    bolum(3, "cimri", "CİMRİNİN PİYONU", "Geri vermeyen rakip", "C", "w", book=5, lines=[
        dict(s="Sıradaki rakip cimri. Senden bir piyon almış, geri vermeye hiç niyeti yok.", mv="d4 d5 c4 dxc4", hi=["cimri."]),
        dict(s="Sen istiyorsun, o piyonunu başka bir piyonla koruyor.", mv="e3 b5", ar=[("b5", "c4", "green")], hi=["koruyor."]),
        dict(s="Sen zorluyorsun, o bir piyon daha getiriyor. Benim o, benim!", mv="a4 c6", hi=["Benim", "benim!"], ar=[("c6", "b5", "green")]),
        dict(s="Bir değişim oluyor ve duvar hâlâ ayakta.", mv="axb5 cxb5", hi=["duvar"]),
        dict(s="Yalnız, duvarı örerken arka kapıyı açık unutuyor.", hi=["arka", "kapıyı"]),
        dict(s="Vezirin iki adım kayıyor. O kadar.", mv="Qf3", hi=["iki", "adım"]),
        dict(s="Uzun çaprazın öbür ucunda bir kale var.", hi=["kale"], ar=[("f3", "a8", "red")]),
        dict(s="Önünde kendi piyonu, yanında kendi atı. Kaçacak yeri yok.", hi=["Kaçacak", "yeri", "yok."], hl=["a7", "b8"]),
        dict(s="Kurtarmak için araya at giriyor, vezirin atı da alıyor.", mv="Nc6 Qxc6+", hi=["alıyor."]),
        dict(s="Bir piyona kıyamayan rakip, bir at veriyor.", hi=["bir", "at"]),
    ]),
    bolum(4, "sibirya", "SİBİRYA TUZAĞI", "Bu kez düşen sensin", "D", "w", book=11, lines=[
        dict(s="Üç tuzak kurdun, üçü de tuttu.", mv="e4 c5", hi=["üçü"]),
        dict(s="Şimdi yer değiştiriyoruz: bu tuzağa sen düşüyorsun.", hi=["sen", "düşüyorsun."]),
        dict(s="Üstelik iyi oynayarak. Bir piyon feda ediyorsun, karşılığında bütün taşların oyunda.", mv="d4 cxd4 c3 dxc3 Nxc3", hi=["iyi"]),
        dict(s="Atlar, fil, rok, vezir. Hepsi doğal hamleler.", mv="Nc6 Nf3 e6 Bc4 Nf6 O-O Qc7 Qe2", hi=["doğal"]),
        dict(s="Rakip bir atını şahının burnuna kadar sokuyor.", mv="Ng4", hi=["burnuna"], hl=["g4"]),
        dict(s="Ne yaparsın? Kovalarsın. Küçücük bir piyon hamlesi.", mv="h3", hi=["Kovalarsın."], ar=[("h3", "g4", "gold")]),
        dict(s="İşin garibi burada.", hi=["garibi"]),
        dict(s="Tahminimize göre yeni başlayanların beşte biri bu hamleyi oynuyor.", hi=["beşte", "biri"], hl=["h3"]),
        dict(s="Güçlü oyuncularda bu oran yüzde altmış. İyi oyuncu davetsiz misafiri sevmiyor.", hi=["yüzde", "altmış."], hl=["h3"]),
        dict(s="Misafir gitmiyor. Onun yerine öbür at da geliyor ve tam önüne, bedavaya konuyor.", mv="Nd4", hi=["gitmiyor."]),
        dict(s="Alırsan? Atın yerinden kalktığı an şahının yanı boş kalıyor.", mv="Nxd4", hi=["Alırsan?"], hl=["h2"]),
        dict(s="Vezir uzun çaprazdan iniyor, mat.", mv="Qh2#", hi=["mat."], mood="red"),
        dict(s="Almazsan? O at zaten vezirine saldırıyor.", back=18, hi=["Almazsan?"], ar=[("d4", "e2", "red")]),
        dict(s="En iyi çaren, vezirini iki at karşılığında vermek.", mv="hxg4 Nxe2+ Bxe2", hi=["iki", "at"]),
        dict(s="Oysa atı kovalamak yerine kaleni ortaya çeksen, oyun dengedeydi.", back=16, hi=["kaleni"], ar=[("f1", "d1", "green")]),
    ]),
    bolum(5, "ciger", "KIZARMIŞ CİĞER", "Kovalamaca", "A", "w", book=9, lines=[
        dict(s="Kendine gel, sıra yine sende. Ve bu kez taşı sen feda ediyorsun.", mv="e4 e5 Nf3 Nc6 Bc4 Nf6", hi=["sen", "feda"]),
        dict(s="Atın ve filin aynı piyona bakıyor: şahın yanındaki piyona.", mv="Ng5", hi=["aynı"], ar=[("g5", "f7", "gold"), ("c4", "f7", "gold")]),
        dict(s="Rakip merkezden cevap veriyor. Sen piyonunu alıyorsun, o da atıyla geri alıyor.", mv="d5 exd5 Nxd5", hi=["merkezden"]),
        dict(s="Çok doğal. Gerçek maçlarda her üç oyuncudan ikisi böyle oynuyor.", hi=["üç", "ikisi"], hl=["d5"]),
        dict(s="Bam! Atın o piyonun yerinde.", mv="Nxf7", hi=["Bam!"]),
        dict(s="Bir yanında vezir, öbür yanında kale. Rakip onu şahıyla alıyor.", mv="Kxf7", hi=["şahıyla"], ar=[("f7", "d8", "red"), ("f7", "h8", "red")]),
        dict(s="Vezirin şah çekiyor ve ortadaki ata da göz dikiyor.", mv="Qf3+", hi=["şah"], ar=[("f3", "d5", "red")]),
        dict(s="Rakip atını bırakmak istemiyor. Bu yüzden şahı öne yürüyor. Evet, öne!", mv="Ke6", hi=["öne!"]),
        dict(s="Bak şu hâline. Daha yedinci hamle ve şah sokağın ortasında, pijamayla.", hi=["pijamayla."], hl=["e6"]),
        dict(s="Öbür atın da avda. Mat yok, oyun da bitmedi.", mv="Nc3", hi=["avda."], ar=[("c3", "d5", "red")]),
        dict(s="Ama bir taş eksiksin ve motor yine de seni önde görüyor.", hi=["önde"]),
        dict(s="Rakip piyonu almak yerine atıyla filini kovalasaydı, şahı hâlâ evindeydi.", back=9, hi=["evindeydi."], ar=[("c6", "a5", "green")]),
    ]),
    bolum(6, "nuh", "NUH'UN GEMİSİ", "Sessiz kapan", "B", "b", book=11, lines=[
        dict(s="Gürültü bitti.", hi=["bitti."]),
        dict(s="Bu tuzakta mat yok, feda yok, alkışlanacak tek hamle yok.", mv="e4 e5 Nf3 Nc6 Bb5", hi=["yok."]),
        dict(s="Ama listenin en çok kurban alanı bu.", hi=["en", "çok"]),
        dict(s="Tahminimize göre yüz oyuncunun doksan yedisi düşüyor. Her seviyede.", hi=["doksan", "yedisi"]),
        dict(s="Başta bir ayrıntı var. Rakibin filini iki küçük piyonla kovalıyorsun.", mv="a6 Ba4", hi=["iki"], ar=[("a6", "b5", "gold")]),
        dict(s="Bir adım, bir adım daha. Fil kenara çekiliyor ve herkes onu unutuyor.", mv="d6 d4 b5 Bb3", hi=["unutuyor."], hl=["b3"]),
        dict(s="Ortada atlar değişiyor. Rakibin önünde bir piyon duruyor, veziriyle alıyor. Kim almaz?", mv="Nxd4 Nxd4 exd4 Qxd4", hi=["Kim", "almaz?"]),
        dict(s="Bir piyon sürüyorsun, vezir kaçıyor. Kaçarken de mat tehdit ediyor!", mv="c5 Qd5", hi=["mat"], ar=[("d5", "f7", "red")]),
        dict(s="Filin hemen araya. Vezir şah çekiyor.", mv="Be6 Qc6+", hi=["araya."]),
        dict(s="Filin yine araya. Vezir geldiği yere dönüyor.", mv="Bd7 Qd5", hi=["yine"]),
        dict(s="Vezir bu kadar gezerken kimse öbür tarafa bakmıyor.", hi=["kimse"]),
        dict(s="Bir piyon daha. Tek adım.", mv="c4", hi=["Tek", "adım."]),
        dict(s="Hatırladın mı, unutulan fili?", hi=["unutulan"], hl=["b3"], ar=[("c4", "b3", "red")]),
        dict(s="Önünde senin piyonların, arkasında kendi piyonları. Kapı kapanıyor.", hi=["Kapı", "kapanıyor."], hl=["b5", "c4", "a2", "c2"]),
        dict(s="Aynı piyon, mat tehdidini de kesiyor.", hi=["kesiyor."], hl=["c4"]),
        dict(s="Ne mat var ne gürültü. Yalnızca bir fil eksik.", mv="Bxc4 bxc4", hi=["bir", "fil"]),
    ]),
    bolum(7, "vezir", "YALNIZ VEZİR", "İntikam zamanı", "C", "w", book=9, lines=[
        dict(s="Sibirya'da bir piyon feda etmiş ve kaybetmiştin.", mv="e4 c5 d4 cxd4 c3 dxc3 Nxc3", hi=["kaybetmiştin."]),
        dict(s="Aynı açılış, aynı feda. Bu kez intikam var.", mv="d6 Bc4 Nf6", hi=["intikam"]),
        dict(s="Piyonunu rakibin atına doğru sürüyorsun. Rakip piyonu alıyor.", mv="e5 dxe5", hi=["alıyor."]),
        dict(s="Tahminimize göre oyuncuların yarısı alıyor.", hi=["yarısı"], hl=["e5"]),
        dict(s="Tahtaya bak ve şunu söyle: rakibin vezirini kim koruyor?", hi=["kim", "koruyor?"], hl=["d8"]),
        dict(s="Yalnız şahı. Peki şahı oradan nasıl çekersin?", hi=["Yalnız", "şahı."], ar=[("e8", "d8", "green")]),
        dict(s="Filini vererek. Fil şahın dibinden şah çekiyor.", mv="Bxf7+", hi=["Filini"]),
        dict(s="Rakibin yasal tek hamlesi var: fili almak.", mv="Kxf7", hi=["tek"]),
        dict(s="Şah bir adım atıyor ve vezir yalnız kalıyor.", hi=["yalnız"], ar=[("d1", "d8", "red")]),
        dict(s="Gerisi tek hamle. İntikam alındı.", mv="Qxd8", hi=["alındı."]),
    ]),
    bolum(8, "lasker", "LASKER TUZAĞI", "Tek bir piyon", "D", "b", book=9, lines=[
        dict(s="Sona tek bir piyon kaldı. Gözünü ondan ayırma.", mv="d4 d5", hi=["tek", "bir", "piyon"], hl=["d5"]),
        dict(s="Bir adım, bir adım daha. İşte rakibin bahçesinde.", mv="c4 e5 dxe5 d4", hi=["bahçesinde."], hl=["d4"]),
        dict(s="Rakip onu söküp atmak istiyor.", mv="e3", hi=["söküp"], ar=[("e3", "d4", "red")]),
        dict(s="Ama önce filin şah çekiyor, rakip de kendi filini araya koyuyor.", mv="Bb4+ Bd2", hi=["şah"]),
        dict(s="Piyon yoluna devam. Filin ise arkada, bedava.", mv="dxe3", hi=["bedava."], hl=["b4"]),
        dict(s="Gerçek maçlarda on oyuncudan dördü o fili alıyor.", mv="Bxb4", hi=["dördü"]),
        dict(s="Yoluna çıkan bir piyonu daha alıyor. Şah!", mv="exf2+", hi=["Şah!"]),
        dict(s="Rakip onu alsa vezirini kaybediyor, bu yüzden şahını çekiyor.", mv="Ke2", hi=["vezirini"], ar=[("d8", "d1", "red")]),
        dict(s="Sonra bir de at alıyor ve yolun sonu.", hi=["yolun", "sonu."], ar=[("f2", "g1", "gold")]),
        dict(s="Piyonun vezir olabilir. Kim vezir yapmaz? Sen yapma.", hi=["Sen", "yapma."], hl=["g1"]),
        dict(s="Çünkü vezir yaparsan rakip önce senin vezirini alıyor, sonra yenisini. Oyun eşit.", hi=["eşit."], ar=[("d1", "d8", "red"), ("h1", "g1", "red")]),
        dict(s="Piyonun at oluyor. Ve at, şah çekiyor.", mv="fxg1=N+", hi=["at"], pause=0.3),
        dict(s="Rakip atı kalesiyle alıyor. Filin geliyor, bir şah daha.", mv="Rxg1 Bg4+", hi=["şah"]),
        dict(s="Şah kaçıyor. Arkasında kim duruyormuş? Veziri.", mv="Kf2", hi=["Veziri."], ar=[("g4", "d1", "red")]),
        dict(s="Piyonun vezir olmadı. Rakibin vezirini götürdü.", mv="Qxd1", hi=["vezirini"]),
    ]),
]
