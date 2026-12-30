# -*- coding: utf-8 -*-
"""En Acımasız 8 Açılış Tuzağı (uzun video, 31 Aralık 2026).

Metin (Chesslab'in dili, SENARYO-VE-KURGU.md bölüm 1A): sekiz_tuzak_metin.md (test: metin ile satırlar aynı olmalı). Alanlar yedi_hata.py'deki gibidir.
Oranlar: gerçek maç = Lichess, Temmuz 2014; "tahminimize göre" = Maia-2. Kaynak açıklamaya yazılır, videoda söylenmez.
"""
ID = "st"
MULTI = True
TITLE = "En Acımasız 8 Açılış Tuzağı"
EVAL = "sekiz-tuzak-analiz.json"
END_TAIL = 2.2
TEMPO = dict(chGap=0.1, lead=2.0, cardEnd=2.4, slot=0.8, moveD=0.75)
PAUSE_MAX = dict(orta=0.20, virgul=0.28, son=0.42)
META = dict(brand="8 AÇILIŞ TUZAĞI", banner=dict(title="ŞAH MAT", sub="8... Ad3#  ·  BUDAPEŞTE TUZAĞI"))
# muzik/README.md: tuzak = sinsi, merak = gizem, büyük dönüşte (düşen sensin) gerilim, feda ve final = zafer
MUSIC = dict(giris="sinsi", budapeste="sinsi", fil="sinsi", cimri="gizem", sibirya="gerilim", ciger="zafer",
             nuh="gizem", vezir="sinsi", lasker="zafer")
TTS_REPLACE = []
CARDS = {}

HOOK = "r1b1k2r/ppppqppp/2n5/4n3/1bP2B2/P4N2/1P1NPPPP/R2QKB1R w KQkq - 0 8"


def bolum(no, kod, title, sub, theme, sen, lines, book):
    return dict(id=kod, no=no, big=f"{no}.", etiket=f"{no}. TUZAK", title=title, sub=sub, theme=theme, sen=sen, book=book, lines=lines)


CHAPTERS = [
    dict(id="giris", no=0, title="", theme="A", fen=HOOK, sen="b", start="hook", lines=[
        dict(s="Rakip bir fil önde ve mat.", mv="axb4 Nd3#", hi=["mat."], mood="red"),
        dict(duygu="warmly", s="Evet, ikisi aynı anda. Sekiz tuzağın ilki bu, bak nasıl oluyor.", hi=["aynı", "anda."]),
    ]),
    bolum(1, "budapeste", "BUDAPEŞTE TUZAĞI", "Bedava bir fil", "A", "b", book=8, lines=[
        dict(s="Siyahlar sende. Daha ikinci hamlede ortaya bir piyon atıyorsun, bildiğin bedava.", mv="d4 Nf6 c4 e5", hi=["bedava."]),
        dict(s="Rakip de insan sonuçta, bedavayı görünce dayanamıyor, götürüyor.", mv="dxe5", hi=["götürüyor."]),
        dict(s="Sen hemen atını sıçratıp o piyona göz dikiyorsun.", mv="Ng4", ar=[("g4", "e5", "gold")], hi=["göz"]),
        dict(s="Geri vermeye hiç niyeti yok. Filini getiriyor, yetmiyor, atını da getiriyor.", mv="Bf4 Nc6 Nf3", hi=["yetmiyor,"], ar=[("f4", "e5", "green"), ("f3", "e5", "green")]),
        dict(duygu="slightly amused", s="Altı üstü bir piyon, ama tapusunu almış gibi sahipleniyor.", hi=["tapusunu"], hl=["e5"]),
        dict(s="Filinle bir şah çakıyorsun. Öbür atını araya sokup paçayı kurtarıyor.", mv="Bb4+ Nbd2", hi=["şah"]),
        dict(s="Kurtarıyor da, o at şimdi kendi vezirinin önünü tıkadı.", hi=["önünü", "tıkadı."], hl=["d2"]),
        dict(s="Sonra vezirini alıp kendi şahının burnunun dibine koyuyorsun.", mv="Qe7", hi=["burnunun"]),
        dict(s="Dışarıdan bakınca saçma sapan bir hamle.", hi=["saçma", "sapan"], hl=["e7"]),
        dict(s="İşimize de bu geliyor, çünkü rakip artık seni hafife alıyor.", hi=["hafife"]),
        dict(s="Piyonuyla filini kovalıyor. Normalde apar topar kaçarsın.", mv="a3", hi=["kovalıyor."], ar=[("a3", "b4", "red")]),
        dict(s="Sen hiç oralı olmuyorsun, gidip ortadaki piyonu cebe atıyorsun.", mv="Ngxe5", hi=["cebe"]),
        dict(s="Rakip fili unuttun sanıyor ve hiç uzatmadan yiyor.", mv="axb4", hi=["unuttun"]),
        dict(s="Kızmak yok: tahminimize göre yeni başlayan her üç kişiden ikisi buna balıklama atlıyor.", hi=["üç", "ikisi"], hl=["b4"]),
        dict(s="Dürüst olalım, biz de zamanında atladık.", hi=["biz", "de"]),
        dict(duygu="serious", s="Ama o fil unutulmuş falan değil, bayağı yem.", hi=["yem."]),
        dict(s="Atın şahın dibine çöküyor. Şah mat.", mv="Nd3#", hi=["Şah", "mat."], mood="red", pause=0.4, banner=True),
        dict(pause=0.6, s="Rakip çırpınıyor ama nafile. Vezirle alayım dese önü tıkalı, hem de kendi atıyla.", hi=["tıkalı,"], hl=["d2"]),
        dict(s="Piyonla alayım dese, karşısında senin o saçma sapan vezirin duruyor.", hi=["vezirin"], ar=[("e7", "e1", "red")]),
        dict(s="Kıpırdadığı an şahı gidiyor. Ayvayı yedi.", hi=["Ayvayı", "yedi."], hl=["e2"]),
        dict(duygu="warmly", s="Taş toplamakla oyun kazanılsaydı, satranç bu kadar can yakmazdı.", hi=["can"]),
        dict(s="Neyse, filin hayrını görsün.", hi=["hayrını"], hl=["b4"]),
    ]),
    bolum(2, "fil", "FİL TUZAĞI", "O at kıpırdayamaz", "B", "b", book=9, lines=[
        dict(duygu="curious", s="Satrançta en çok can yakan laf şu: o at kıpırdayamaz.", mv="d4 d5 c4 e6", hi=["kıpırdayamaz."]),
        dict(s="Yine siyahsın. Rakip filini getirip atının karşısına dikiyor.", mv="Nc3 Nf6 Bg5", hi=["siyahsın."], ar=[("g5", "f6", "gold")]),
        dict(s="Atın arkasında vezirin var. At bir oynasa vezir gidecek, herkes öyle biliyor.", mv="Nbd7", hi=["herkes"], ar=[("g5", "d8", "red")]),
        dict(s="Ortada piyonlar değişiyor. Seninkini koruyan tek taş da o at.", mv="cxd5 exd5", hi=["tek"], ar=[("f6", "d5", "green")]),
        dict(s="Eli kolu bağlı attan koruma olmaz deyip piyonu götürüyor.", mv="Nxd5", hi=["bağlı"]),
        dict(s="Hesap tertemiz. Ufak bir pürüz var: at bağlı falan değil.", hi=["değil."], hl=["f6"]),
        dict(s="O atla rakibin atını alıyorsun. Vezirin açıkta kaldı, olsun, ikramımız.", mv="Nxd5", hi=["ikramımız."]),
        dict(s="Rakibin yüzünü görmen lazım. Veziri kapıyor, içinden sana teşekkür ediyor.", mv="Bxd8", hi=["teşekkür"]),
        dict(duygu="slightly amused", s="Teşekkür biraz erken oldu. Filin şah çekiyor.", mv="Bb4+", hi=["erken"]),
        dict(s="Yasal tek hamlesi var, o da kendi vezirini araya atmak.", mv="Qd2", hi=["tek"]),
        dict(s="Veziri alıyorsun, üstüne seninkini yiyen fili de topluyorsun.", mv="Bxd2+ Kxd2 Kxd8", hi=["topluyorsun."]),
        dict(s="Hesap kapanınca bir taş öndesin. Onun avuntusu tek bir piyon.", hi=["öndesin."], hl=["d5"]),
        dict(s="Demek ki neymiş? Kıpırdayamaz başka, kıpırdamaz başka.", hi=["kıpırdamaz"]),
    ]),
    bolum(3, "cimri", "CİMRİNİN PİYONU", "Bir inat hikâyesi", "C", "w", book=5, lines=[
        dict(duygu="warmly", s="Şimdi bir inat hikâyesi. Beyazlar sende, rakip senden bir piyon yürütmüş.", mv="d4 d5 c4 dxc4", hi=["inat"]),
        dict(s="Ona bir şey demiyoruz, herkes yapıyor. Dert, geri vermek istememesi.", hi=["geri"], hl=["c4"]),
        dict(s="Filinin yolunu açıp piyonu istiyorsun, başına bir piyon dikiyor.", mv="e3 b5", ar=[("b5", "c4", "green")], hi=["dikiyor."]),
        dict(s="Onu dürtüyorsun, arkasına bir piyon daha diziyor.", mv="a4 c6", hi=["daha"], ar=[("c6", "b5", "green")]),
        dict(s="Bir piyon için seferberlik ilan etti, öbür taşların hepsi uykuda.", hi=["seferberlik"]),
        dict(s="Yalnız da değil. Gerçek maçlarda on kişiden altısı burada aynı inadı yapıyor.", hi=["altısı"]),
        dict(s="Kenardan bir piyon değişiyorsun, duvar yerinde duruyor.", mv="axb5 cxb5", hi=["duvar"]),
        dict(s="Duvar sağlam olmasına sağlam da, yan kapı ardına kadar açık.", hi=["açık."]),
        dict(s="Vezirini iki kare öteye çekiyorsun. Bu kadar.", mv="Qf3", hi=["Bu", "kadar."]),
        dict(s="Ta öbür köşedeki kaleye bakıyor artık. Kalenin de kaçacak deliği yok.", hi=["kaleye"], ar=[("f3", "a8", "red")]),
        dict(s="Mecbur araya atını atıyor, vezirin onu da götürüyor.", mv="Nc6 Qxc6+", hi=["götürüyor."]),
        dict(duygu="slightly amused", s="Bir piyonu vermemek için kırk takla attı, sonunda bir at bayıldı.", hi=["bir", "at"]),
        dict(s="İnadın da bir fiyatı var. Bugünkü kur: bir at.", hi=["kur:"]),
    ]),
    bolum(4, "sibirya", "SİBİRYA TUZAĞI", "Bu sefer düşen sensin", "D", "w", book=11, lines=[
        dict(s="Buraya kadar hep sen kazıkladın. Bu sefer tongaya basan sensin.", mv="e4 c5", hi=["sensin."]),
        dict(s="İşin kötüsü, gayet güzel oynarken basıyorsun.", hi=["güzel"]),
        dict(s="Bir piyon feda ediyorsun, karşılığında taşların cayır cayır çıkıyor.", mv="d4 cxd4 c3 dxc3 Nxc3", hi=["cayır"]),
        dict(s="Atlar, fil, rok, vezir. Kitap gibi.", mv="Nc6 Nf3 e6 Bc4 Nf6 O-O Qc7 Qe2", slot=0.48, hi=["Kitap", "gibi."]),
        dict(duygu="serious", s="Derken rakibin atı gelip şahının tepesine konuyor.", mv="Ng4", hi=["tepesine"], hl=["g4"]),
        dict(s="Sinir oluyorsun tabii. Kenar piyonunu sürüp kışt diyorsun.", mv="h3", hi=["kışt"], ar=[("h3", "g4", "gold")]),
        dict(s="Tuhaf olan şu: tahminimize göre yeni başlayanların beşte biri bunu oynuyor.", hi=["beşte", "biri"], hl=["h3"]),
        dict(s="Güçlü oyuncularda oran yüzde altmış. Demek iyileştikçe daha çok kışt diyoruz.", hi=["yüzde", "altmış."], hl=["h3"]),
        dict(s="Atın gittiği yok. Üstüne öbür at da geliyor, o da bedava gibi.", mv="Nd4", hi=["bedava"]),
        dict(s="Onu alırsan yandın: şahının yanı boşalıyor, vezir oraya dalıyor, mat.", mv="Nxd4 Qh2#", hi=["mat."], mood="red"),
        dict(s="Almazsan da vezirinin tepesinde dikiliyor.", back=18, hi=["vezirinin"], ar=[("d4", "e2", "red")]),
        dict(s="En iyi ihtimalle vezirini iki ata satıyorsun. Kelepir sayılmaz.", mv="hxg4 Nxe2+ Bxe2", hi=["iki", "ata"]),
        dict(s="Oysa atı boş verip kaleni ortaya çeksen, oyun dengedeydi.", back=16, hi=["kaleni"], ar=[("f1", "d1", "green")]),
        dict(fx="abone", duygu="warmly", s="Tepene konan taşı kovalamadan önce bir sor: bu niye geldi?", hi=["niye", "geldi?"], hl=["g4"]),
    ]),
    bolum(5, "ciger", "KIZARMIŞ CİĞER", "Şah sokakta", "A", "w", book=9, lines=[
        dict(duygu="warmly", s="Moral bozmak yok, hıncını şimdi alıyorsun. Beyazlar yine sende.", mv="e4 e5 Nf3 Nc6 Bc4 Nf6", slot=0.62, hi=["hıncını"]),
        dict(s="Atını öne atıyorsun, filinle birlikte aynı piyona çullanıyor.", mv="Ng5", hi=["aynı"], ar=[("g5", "f7", "gold"), ("c4", "f7", "gold")]),
        dict(s="Rakip ortadan piyon sürüp filin önünü kesiyor. Buraya kadar aferin.", mv="d5", hi=["aferin."]),
        dict(s="Sen piyonu alıyorsun, o da atıyla geri alıyor. Aferini geri aldık.", mv="exd5 Nxd5", hi=["geri", "aldık."]),
        dict(s="Hamle gayet doğal duruyor. Gerçek maçlarda her üç kişiden ikisi böyle oynuyor.", hi=["üç", "ikisi"], hl=["d5"]),
        dict(s="Sen de atını hiç acımadan o piyona gömüyorsun.", mv="Nxf7", hi=["gömüyorsun."]),
        dict(s="Bir yanında vezir, öbür yanında kale. Hangisini istersen.", hi=["Hangisini"], ar=[("f7", "d8", "red"), ("f7", "h8", "red")]),
        dict(s="Şah çıkıp atı alıyor. Evden bir çıktı, pir çıktı.", mv="Kxf7", hi=["pir"]),
        dict(s="Vezirin şah çekiyor, bir gözü de ortadaki atta.", mv="Qf3+", hi=["atta."], ar=[("f3", "d5", "red")]),
        dict(s="Geri kaçsa at gidiyor. Ata kıyamıyor, şahıyla öne yürüyor.", mv="Ke6", hi=["öne"]),
        dict(duygu="slightly amused", s="Yedinci hamledeyiz, rakibin en faal taşı şahı. Bu, övünülecek bir şey değil.", hi=["şahı."], hl=["e6"]),
        dict(s="Öbür atını da çıkarıp ortadaki ata yükleniyorsun.", mv="Nc3", hi=["yükleniyorsun."], ar=[("c3", "d5", "red")]),
        dict(s="Mat yok, bir taş da eksiksin. Ama motor yine seni önde görüyor.", hi=["önde"]),
        dict(s="Rakip o piyonu alacağına filini kovalasaydı, şahı şimdi evinde çayını içiyordu.", back=9, hi=["çayını"], ar=[("c6", "a5", "green")]),
    ]),
    bolum(6, "nuh", "NUH'UN GEMİSİ", "Sinsi olanı", "B", "b", book=11, lines=[
        dict(duygu="serious", s="Bu sefer sesi biraz kısalım, çünkü bu tuzak çok sinsi.", mv="e4 e5 Nf3 Nc6 Bb5", slot=0.62, hi=["sinsi."]),
        dict(s="Mat yok, feda yok. Rakip soyulduğunu en son anlıyor.", hi=["en", "son"]),
        dict(s="Üstelik neredeyse herkes düşüyor: tahminimize göre yüz kişiden doksan yedisi.", hi=["doksan", "yedisi."]),
        dict(s="Siyahlar sende. Rakibin filini iki piyonla dürte dürte kenara yolluyorsun.", mv="a6 Ba4 d6 d4 b5 Bb3", hi=["dürte"], hl=["b3"]),
        dict(s="Fil orada, kimsenin umurunda değil. Sen yine de unutma.", hi=["unutma."], hl=["b3"]),
        dict(s="Ortada atlar değişiyor, rakibin önüne mis gibi bir piyon düşüyor.", mv="Nxd4 Nxd4 exd4", hi=["mis"], hl=["d4"]),
        dict(s="Veziriyle alıyor. Sen olsan sen de alırsın, ben de alırım.", mv="Qxd4", hi=["ben", "de"]),
        dict(s="Veziri piyonla dürtüyorsun, kaçarken bir de mat tehdidi savuruyor.", mv="c5 Qd5", hi=["mat"], ar=[("d5", "f7", "red")]),
        dict(s="Filini araya koyuyorsun, bu sefer şah çekiyor.", mv="Be6 Qc6+", hi=["şah"]),
        dict(s="Fil yine araya, vezir yine eski yerine.", mv="Bd7 Qd5", hi=["yine"]),
        dict(duygu="slightly amused", s="Rakip coştu, veziriyle tahtayı turluyor. Köşeye bakan yok.", hi=["coştu,"]),
        dict(s="Sen de bir piyonu bir adım itiyorsun. Bitti.", mv="c4", hi=["Bitti."]),
        dict(duygu="curious", s="Hani şu kimsenin umursamadığı fil vardı ya, kapısı kapandı.", hi=["kapandı."], ar=[("c4", "b3", "red")]),
        dict(s="Önünde senin piyonların, arkasında kendi piyonları. Kaçacak delik yok.", hi=["yok."], hl=["b5", "c4", "a2", "c2"]),
        dict(s="Aynı piyon mat tehdidini de kesiyor. Bir piyonla iki kuş.", hi=["iki", "kuş."], hl=["c4"]),
        dict(s="Fil bir piyona gidiyor, rakip hâlâ nerede yanlış yaptığını arıyor.", mv="Bxc4 bxc4", hi=["bir", "piyona"]),
        dict(s="En iyi tuzak, düşerken keyif alınandır.", hi=["keyif"]),
    ]),
    bolum(7, "vezir", "YALNIZ VEZİR", "Sibirya'nın hesabı", "C", "w", book=9, lines=[
        dict(s="Gelelim Sibirya'nın hesabına. Aynı açılış, aynı piyon, bu kez kazıklayan sensin.", mv="e4 c5 d4 cxd4 c3 dxc3 Nxc3", slot=0.65, hi=["hesabına."]),
        dict(s="Taşlar çıkıyor, piyonunu rakibin atının üstüne sürüyorsun.", mv="d6 Bc4 Nf6 e5", hi=["üstüne"], ar=[("e5", "f6", "red")]),
        dict(s="O da alıyor. Tahminimize göre burada her iki kişiden biri alıyor.", mv="dxe5", hi=["iki", "biri"]),
        dict(s="Gözden kaçan şu: ortalık boşaldı, iki vezir burun buruna.", hi=["burun", "buruna."], ar=[("d1", "d8", "red")]),
        dict(s="Peki rakibin vezirini kim koruyor? Bir tek şahı.", hi=["kim", "koruyor?"], ar=[("e8", "d8", "green")]),
        dict(duygu="slightly amused", s="Şahtan koruma mı olur, asıl korunması gereken o.", hi=["asıl"], hl=["e8"]),
        dict(s="Filini şahın dibine fırlatıyorsun. Şah!", mv="Bxf7+", hi=["Şah!"]),
        dict(s="Yasal tek hamlesi fili almak. Alınca da vezirin yanından ayrılmış oluyor.", mv="Kxf7", hi=["tek"]),
        dict(s="Vezir ortada bir başına. Kibarca topluyorsun.", mv="Qxd8", hi=["Kibarca"]),
        dict(s="Bir fil verdin, bir vezir aldın. Sibirya'nın parası, faiziyle.", hi=["faiziyle."]),
    ]),
    bolum(8, "lasker", "LASKER TUZAĞI", "Bütün iş bir piyonda", "D", "b", book=9, lines=[
        dict(s="En güzelini sona sakladım. Bütün işi tek bir piyon yapıyor.", mv="d4 d5", hi=["tek", "bir", "piyon"], hl=["d5"]),
        dict(s="Siyahsın, piyon da şu ortadaki. Adım adım karşı tarafa sızıyor.", mv="c4 e5 dxe5 d4", hi=["sızıyor."], hl=["d4"]),
        dict(s="Rakip onu söküp atmak istiyor. Sen filinle şah çekiyorsun, araya filini koyuyor.", mv="e3 Bb4+ Bd2", hi=["söküp"], ar=[("e3", "d4", "red")]),
        dict(s="Piyonun önüne geleni yiyip yürüyor, filin ise arkada sahipsiz.", mv="dxe3", hi=["sahipsiz."], hl=["b4"]),
        dict(s="Gerçek maçlarda on kişiden dördü o fili yutuyor. Bu da yutuyor.", mv="Bxb4", hi=["dördü"]),
        dict(s="Piyon hız kesmiyor, birini daha yiyip şah çekiyor.", mv="exf2+", hi=["şah"]),
        dict(s="Şah onu alsa veziri gidecek. Mecbur yol veriyor.", mv="Ke2", hi=["yol"], ar=[("d8", "d1", "red")]),
        dict(s="Son karede bir at duruyor. Onu da yedi mi, terfi.", hi=["terfi."], ar=[("f2", "g1", "gold")]),
        dict(duygu="serious", s="Buraya gelen herkesin eli vezire gidiyor. Senin gitmesin.", hi=["Senin"], hl=["g1"]),
        dict(s="Vezir yaparsan önce eski vezirin gidiyor, sonra yenisi. Oyun eşit.", hi=["eşit."], ar=[("d1", "d8", "red"), ("h1", "g1", "red")]),
        dict(s="O kadar yolu eşitlik için yürümedik.", hi=["yürümedik."]),
        dict(s="At yapıyorsun. Evet, at. Hem de şah çekerek.", mv="fxg1=N+", hi=["at."], pause=0.3),
        dict(s="Kale atı alıyor, filin yetişip bir şah daha çekiyor.", mv="Rxg1 Bg4+", hi=["yetişip"]),
        dict(duygu="curious", s="Şah yana kaçıyor. Arkasında kim varmış?", mv="Kf2", hi=["kim"], ar=[("g4", "d1", "red")]),
        dict(duygu="warmly", s="Mesele vezir olmak değilmiş. Bizimki olmadı, gitti rakibinkini aldı.", mv="Qxd1", hi=["rakibinkini"]),
    ]),
]
