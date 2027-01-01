# -*- coding: utf-8 -*-
"""Stockfish'i Taş Taş Soyduk: 100 Maç (uzun video, 25 Aralık 2026).

Gerçek deney: tools/soyma_deneyi.py -> chess-shorts/maclar/soyma/*.json (10 basamak × 10 maç, seçme ve tekrar yok).
Beyaz Stockfish 16 (tam güç, derinlik 18), siyah Stockfish 16 (beceri 5, derinlik 10). Bütün konumlar ve hamleler
kayıttan okunur; kayıtta olmayan hamle, yanlış puan ya da eksik maç build_gf.py'de hatadır (tools/multi.py).
yedi_hata.py alanlarına ek olarak:
  bölüm: oyun   (basamak, maç no, yarım hamle): başlangıç konumu; big  bölüm kartındaki büyük yazı; etiket  üst satır
  satır: ileri  (basamak, maç no, yarım hamle): tahta kayıttaki o ana geçer (o satırda hamle olmaz)
         soy    beyazdan kaldırılan taşların kareleri (konumda zaten eksik olmalı; önce görünür, cümleyle gömülür)
         skor   (basamak, puan): on maçlık sonuç kartı; merdiven  puan tablosunda bilinen basamak sayısı
"""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "tools"))
import soyma  # noqa: E402

ID = "tt"
MULTI = True
TITLE = "Stockfish'i Taş Taş Soyduk: 100 Maç"
EVAL = "tas-tas-analiz.json"
END_TAIL = 2.2
# Konuşmasız aralar kısa (25 Aralık 2026, kanal sahibi seste duraksama duydu): bölüm geçişi ~2,4 sn, montaj hamlesi 0,8 sn
TEMPO = dict(chGap=0.1, lead=2.0, cardEnd=2.4, slot=0.8, moveD=0.75)
# Seslendirmedeki duraksamaların üst sınırı (sn): cümle ortası, virgül, cümle sonu
PAUSE_MAX = dict(orta=0.20, virgul=0.28, son=0.42)
META = dict(brand="100 MAÇLIK DENEY", banner=dict(title="ŞAH MAT", sub="21.hxg8=V#  ·  DÖRT TAŞ EKSİK"))

MUSIC_STYLE = "saat_arena_sakin"
MUSIC = dict(giris="gergin", biri="sakin", iki="yukselen", uc="gergin", vezirsiz="sakin", kirilma="karanlik",
             dip="karanlik", tek="final")

TTS_REPLACE = [("Stockfish'in", "Stokfiş'in"), ("Stockfish'e", "Stokfiş'e"), ("Stockfish'i", "Stokfiş'i"), ("Stockfish", "Stokfiş")]

# (basamak, eksik taş sayısı ya da None, kart başlığı); numaralı olanlar puan tablosunda
LADDER = [("1-at", 1, "BİR AT EKSİK"), ("2-iki-at", 2, "İKİ AT EKSİK"), ("3-fil", 3, "ÜÇ TAŞ EKSİK"),
          ("4-iki-fil", 4, "DÖRT TAŞ EKSİK"), ("5-kale", 5, "BEŞ TAŞ EKSİK"), ("6-iki-kale", 6, "ALTI TAŞ EKSİK"),
          ("7-vezir", 7, "YALNIZ PİYONLAR"), ("v-vezirsiz", None, "VEZİR EKSİK"), ("3p1-piyon", None, "3 TAŞ + 1 PİYON"),
          ("3p2-iki-piyon", None, "3 TAŞ + 2 PİYON")]

CHAPTERS = [
    # ------------------------------------------------------------------ GİRİŞ
    dict(id="giris", no=0, title="", theme="A", oyun=("4-iki-fil", 8, 38), start="hook", cam=["g8", "g5"], lines=[
        dict(s="Beyaz Stockfish bu oyuna iki atı ve iki fili olmadan başladı.", hi=["olmadan"], cam=["g8", "g5"]),
        dict(s="Şimdi vezirini de siyah kalenin önüne bırakıyor.", mv="Qg8+", hi=["vezirini"]),
        dict(s="Kale veziri alıyor, piyon kaleyi alıyor ve şah mat.", mv="Rxg8 hxg8=Q#", hi=["şah", "mat."], mood="red"),
        dict(s="Yüz maçlık deneyin en garip galibiyeti bu. Nasıl geldiği en sonda.", hi=["Yüz", "maçlık", "en", "sonda."]),
        dict(s="Stockfish'in taşlarını tek tek alıyoruz ve her basamakta on maç oynatıyoruz.", hi=["tek", "tek", "on", "maç"], merdiven=0),
        dict(s="Karşısındaki de Stockfish, ama bilerek zayıflatılmış.", hi=["zayıflatılmış."], card="deney"),
        dict(s="Beceri ayarı beşte ve daha sığ düşünüyor. Taşları ise tam.", hi=["beşte", "tam."], card="deney"),
        dict(s="Hiçbir maçı seçmedik ve hiçbirini tekrarlamadık.", hi=["seçmedik"], card="deney"),
        dict(s="Galibiyet bir puan, beraberlik yarım puan getiriyor.", hi=["bir", "yarım"], merdiven=0),
        dict(s="Tablo dolarken Stockfish'in hangi taşta kırıldığını arıyoruz.", hi=["kırıldığını"], merdiven=0),
    ]),
    # ------------------------------------------------------------------ −1
    dict(id="biri", no=1, big="−1", etiket="−1 TAŞ", title="BİR AT EKSİK", sub="On maç, birinci basamak", theme="B",
         oyun=("1-at", 2, 0), lines=[
        dict(s="Önce b1'deki atı kaldırıyoruz.", soy=["b1"], hi=["atı"]),
        dict(s="Stockfish kendi dizilişini eksi dört buçuk buluyor.", hi=["eksi", "dört", "buçuk"], hl=["b1"]),
        dict(s="Yani motorun kendi hesabına göre bu oyun kayıp.", hi=["kayıp."]),
        dict(s="Kazanmak için rakibin hatasına ihtiyacı var. Zayıf ayar da bunu veriyor.", hi=["hatasına"], hl=["e8"]),
        dict(s="On dört hamle sonra fark tamamen kapanıyor.", ileri=("1-at", 2, 28), hi=["kapanıyor."]),
        dict(s="Beyaz piyon d5'teki atı alıyor, siyah kale h8'e dönüyor.", mv="exd5 Rh8"),
        dict(s="Bu dönüş büyük bir hata. Vezir f3'e çıkıyor.", mv="Qf3", hi=["hata."], ar=[("f3", "f7", "red")]),
        dict(s="Hedef f7. Siyah f5 sürüyor, vezir h5'ten şah çekiyor.", mv="f5 Qh5+", hi=["f7."]),
        dict(s="Şah e7'ye çıkıyor, d piyonu da onu yukarı çekiyor.", mv="Ke7 d6+ Ke6"),
        dict(s="Vezir f7'ye giriyor, siyah şah d6'daki piyonu alıyor.", mv="Qf7+ Kxd6"),
        dict(s="Kale d1'e geliyor ve siyah şah beyazın tarafına yürüyor.", mv="Rad1+ Kc5", hi=["beyazın", "tarafına"]),
        dict(s="Stockfish taşları değiştiriyor ama şahı bırakmıyor.", mv="Rxd7 Nxd7 Nxd7+ Qxd7 Qxd7", slot=0.68, hi=["bırakmıyor."]),
        dict(s="Vezir tek başına şahı aşağı sürüyor.", mv="Kb6 Qd4+ c5 Qd6+ Kxb5", slot=0.65, hi=["tek", "başına"]),
        dict(s="b4, c3 ve sonunda d2: siyah şah beyazın evine giriyor.", mv="c4+ Kb4 Qb6+ Kc3 Rc1+ Kd2", hi=["evine"]),
        dict(s="Vezir b1'e, oradan c2'ye geliyor: mat.", mv="Qb1 Rac8 Qc2#", hi=["mat."], mood="red"),
        dict(s="Öbür dokuz maçı da kazanıyor. On maçta on puan.", hi=["on", "puan."], skor=("1-at", 10)),
        dict(s="Bir at bu rakibe yetiyor. Sıradaki basamakta öbür at da gidiyor.", hi=["öbür"], merdiven=1),
    ]),
    # ------------------------------------------------------------------ −2
    dict(id="iki", no=2, big="−2", etiket="−2 TAŞ", title="İKİ AT EKSİK", sub="Bir oyun 99 hamle sürüyor", theme="C",
         oyun=("2-iki-at", 8, 0), lines=[
        dict(s="g1'deki at da gidiyor. Beyazın artık zıplayan taşı yok.", soy=["g1"], hi=["zıplayan"]),
        dict(s="Değer çizgisi eksi yediye iniyor.", hi=["eksi", "yediye"]),
        dict(s="Sekizinci maçta o fark yirmi bir hamlede eriyor.", ileri=("2-iki-at", 8, 42), hi=["eriyor."]),
        dict(s="Fil g2'ye geliyor ve b7'deki kaleye saldırıyor.", mv="Bg2", ar=[("g2", "b7", "red")]),
        dict(s="Siyah kale d7'ye kaçıyor, vezir e6'ya giriyor.", mv="Rd7 Qe6", hi=["e6'ya"]),
        dict(s="Vezir f7'ye bakıyor ve f8'deki şah sıkışıyor.", hi=["sıkışıyor."], ar=[("e6", "f7", "red")]),
        dict(s="Siyah at d6'daki piyonu alıyor, beyaz kale de atı.", mv="Nxd6 Rxd6"),
        dict(s="Şah e8'e kaçıyor, g piyonu bir adım daha ilerliyor.", mv="Ke8 g7", hi=["g", "piyonu"]),
        dict(s="Siyah kale yolu kapatıyor, fil d5'e yerleşiyor.", mv="Rf8 Bd5"),
        dict(s="Siyah vezir kaleyi alıyor, piyon f8'de vezir oluyor.", mv="Qxd6 gxf8=Q+", hi=["vezir", "oluyor."]),
        dict(s="Şah yeni veziri alıyor, eski vezir f7'de mat ediyor.", mv="Kxf8 Qf7#", hi=["mat"], mood="red"),
        dict(s="Dokuz maç galibiyetle bitiyor. Üçüncü maç ise uzuyor.", ileri=("2-iki-at", 3, 180), hi=["uzuyor."]),
        dict(s="Doksanıncı hamlede siyah bir fil önde.", hi=["fil"], hl=["g4"]),
        dict(s="Ama Stockfish'in kalesi siyah şahı rahat bırakmıyor.", hi=["kalesi"], hl=["a5"]),
        dict(s="Elli hamle boyunca ne taş alınıyor ne de piyon oynuyor.", hi=["Elli", "hamle"], mv="Ra8 Rd7 Ra3 Kb6 Rb3+", slot=0.68),
        dict(s="Kural gereği oyun berabere. On maçta dokuz buçuk puan.", hi=["dokuz", "buçuk"], skor=("2-iki-at", 9.5)),
        dict(s="İki eksik taş Stockfish'i hâlâ sarsmıyor. Üçüncüsü ise ilk yenilgiyi getiriyor.", hi=["ilk", "yenilgiyi"], merdiven=2),
    ]),
    # ------------------------------------------------------------------ −3
    dict(id="uc", no=3, big="−3", etiket="−3 TAŞ", title="ÜÇ TAŞ EKSİK", sub="Tek kurtaran hamle", theme="D",
         oyun=("3-fil", 6, 0), lines=[
        dict(s="c1'deki fil de gidiyor ve değer çizgisi eksi sekize iniyor.", soy=["c1"], hi=["eksi", "sekize"]),
        dict(s="Altıncı maçın yirminci hamlesinde Stockfish hâlâ kaybediyor.", ileri=("3-fil", 6, 40), hi=["kaybediyor."]),
        dict(s="Piyonunu g6'ya sürüyor ve f8'deki şahı daraltıyor.", mv="g6", hi=["daraltıyor."], hl=["f8"]),
        dict(s="Siyah vezir b2'deki piyonu alıyor. Bedava görünüyor.", mv="Qxb2", hi=["Bedava"]),
        dict(s="Ama vezir b6'dan ayrılınca c7 karesi sahipsiz kalıyor.", hi=["sahipsiz"], hl=["c7"]),
        dict(s="Stockfish tek kurtaran hamleyi buluyor: vezir c7'ye.", mv="Qc7", hi=["tek", "kurtaran"]),
        dict(s="Değer çizgisi bir hamlede sıfıra çıkıyor.", hi=["sıfıra"]),
        dict(s="Siyah g6'yı alıyor, vezir c8'den şah çekiyor.", mv="hxg6 Qc8+", hi=["şah"]),
        dict(s="Şah f7'ye çıkıyor, vezir e6'dan yine şah çekiyor.", mv="Kf7 Qe6+", hi=["yine"]),
        dict(s="Siyahın fazla taşları var ama hiçbirini oynatacak zamanı yok.", mv="Kf8 Qc8+ Kf7 Qe6+", hi=["zamanı", "yok."]),
        dict(s="Buna sonsuz şah deniyor. Konum üç kez tekrarlanıyor: beraberlik.", mv="Ke8 Qc8+ Kf7", hi=["sonsuz", "şah"]),
        dict(s="Dokuzuncu maçta ise bu kaçış yok.", ileri=("3-fil", 9, 86), hi=["yok."]),
        dict(s="Siyahın iki piyonu da terfiye bir adım uzakta.", hi=["bir", "adım"], hl=["c2", "f2"]),
        dict(s="Beyaz b5 sürüyor, siyah piyon f1'de vezir oluyor: mat.", mv="b5 f1=Q#", hi=["mat."], mood="red"),
        dict(s="Stockfish ilk kez kaybediyor.", hi=["ilk", "kez"], hl=["h2"]),
        dict(s="Dört galibiyet, beş beraberlik, bir yenilgi: altı buçuk puan.", hi=["altı", "buçuk"], skor=("3-fil", 6.5)),
        dict(s="Eksilen iki at ve bir fil, kâğıt üzerinde dokuz piyon ediyor.", hi=["dokuz", "piyon"], card="dokuz"),
        dict(s="Vezirin değeri de dokuz. Şimdi yalnızca onu alıp karşılaştırıyoruz.", hi=["de", "dokuz."], card="dokuz"),
    ]),
    # ------------------------------------------------------------------ VEZİRSİZ
    dict(id="vezirsiz", no=4, big="−V", etiket="VEZİR EKSİK", title="AYNI DOKUZ PUAN", sub="Üç taş mı, tek vezir mi", theme="A",
         oyun=("v-vezirsiz", 6, 0), lines=[
        dict(s="Atlar ve fil yerine dönüyor, bu kez vezir gidiyor.", soy=["d1"], hi=["vezir"]),
        dict(s="Stockfish bu dizilişi de eksi yedi buçuk civarında görüyor.", hi=["eksi", "yedi", "buçuk"]),
        dict(s="Fark oyun ilerleyince çıkıyor. Altıncı maçın on dördüncü hamlesindeyiz.", ileri=("v-vezirsiz", 6, 28), hi=["Fark"]),
        dict(s="Beyaz at b5'teki piyonu alıyor ve c7'deki vezire saldırıyor.", mv="Ndxb5", hi=["vezire"], ar=[("b5", "c7", "red")]),
        dict(s="Piyon bu atı alıyor, ama arkasından ikinci at geliyor.", mv="axb5 Nxb5", hi=["ikinci", "at"]),
        dict(s="Saldırı aynı: iki at sırayla aynı kareyi kullanıyor.", hi=["sırayla"], ar=[("b5", "c7", "red")]),
        dict(s="Siyah gelişmeye devam ediyor, at da veziri alıyor.", mv="Nf6 Nxc7+", hi=["veziri"]),
        dict(s="Fil atı geri alıyor. Artık iki tarafın da veziri yok.", mv="Bxc7", hi=["iki", "tarafın"]),
        dict(s="Bir önceki basamakta bu iki at oyunda yoktu.", hi=["iki", "at"], hl=["c7"]),
        dict(s="Kırk ikinci hamlede Stockfish'in a piyonu yolun sonunda.", ileri=("v-vezirsiz", 6, 84), hi=["a", "piyonu"]),
        dict(s="Piyon a8'de vezir oluyor: eksik taş geri geliyor.", mv="a8=Q+ Kb6", hi=["geri"], fx="abone"),
        dict(s="Fil, kale ve yeni vezir birlikte mat ediyor.", mv="Be3+ Kb5 Rxf5+ Kb4 Qe4#", slot=0.68, hi=["mat"], mood="red"),
        dict(s="Vezirsiz Stockfish sekiz buçuk puan topluyor.", hi=["sekiz", "buçuk"], skor=("v-vezirsiz", 8.5)),
        dict(s="Aynı dokuz piyon eksik, ama arada iki puan var.", hi=["iki", "puan"], card="kiyas"),
        dict(s="Bu rakibe karşı üç taşın yokluğu, vezirin yokluğundan ağır geliyor.", hi=["üç", "taşın", "ağır"], card="kiyas"),
        dict(s="Her taş, rakibin hatasını cezalandırmak için bir fırsat.", hi=["cezalandırmak"], merdiven=3),
        dict(s="Dördüncü taş da gidince bu fırsatlar tükeniyor.", hi=["tükeniyor."], merdiven=3),
    ]),
    # ------------------------------------------------------------------ −4
    dict(id="kirilma", no=5, big="−4", etiket="−4 TAŞ", title="KIRILMA NOKTASI", sub="Önce iki piyon, sonra fil", theme="B",
         oyun=("3p1-piyon", 3, 0), lines=[
        dict(s="Üç taş yeniden eksik. Araya önce küçük bir basamak koyuyoruz.", hi=["küçük", "bir", "basamak"]),
        dict(s="a2'deki piyon da gidiyor.", soy=["a2"], hi=["piyon"]),
        dict(s="Puan yerinden oynamıyor: yine altı buçuk.", hi=["yine"], skor=("3p1-piyon", 6.5)),
        dict(s="Bir de h2'deki piyonu alıyoruz.", ileri=("3p2-iki-piyon", 3, 0), soy=["h2"], hi=["h2'deki"]),
        dict(s="Bu kez puan yarıdan fazla düşüyor: üç.", hi=["üç."], skor=("3p2-iki-piyon", 3)),
        dict(s="On maç küçük bir örnek, ama yön belli.", hi=["yön"], skor=("3p2-iki-piyon", 3)),
        dict(s="Piyonlar yerine dönüyor ve asıl basamak geliyor: öbür fil.", ileri=("4-iki-fil", 4, 0), soy=["f1"], hi=["öbür", "fil."]),
        dict(s="Değer çizgisi neredeyse en dibe iniyor.", hi=["en", "dibe"]),
        dict(s="Dördüncü maçta siyah taşlar beyaz şahın üstüne toplanıyor.", ileri=("4-iki-fil", 4, 37), hi=["toplanıyor."], hl=["b1"]),
        dict(s="Siyah kale b3'e dalıyor ve f3'teki vezire saldırıyor.", mv="Rxb3", hi=["dalıyor"], ar=[("b3", "f3", "red")]),
        dict(s="Stockfish kaleyi veziriyle alıyor, piyon da veziri.", mv="Qxb3 axb3", hi=["veziri."]),
        dict(s="Elinde yalnızca iki kale ve piyonlar kalıyor.", hi=["iki", "kale"], hl=["e1", "f2"]),
        dict(s="Rakip hâlâ hata yapıyor, ama o hataları cezalandıracak taş kalmıyor.", hi=["cezalandıracak", "taş"], hl=["b1"], cam=["b3", "e4"]),
        dict(s="Kırk üçüncü hamlede beyaz şah b5'e kadar kovalanıyor.", ileri=("4-iki-fil", 4, 85), hi=["kovalanıyor."]),
        dict(s="Siyah ancak şimdi rok yapıyor ve kalesini de ava sokuyor.", mv="O-O Kb4 Rc8 Kb5 Rb8+", hi=["rok"]),
        dict(s="Şah a6'ya sıkışıyor, vezir b6'da mat ediyor.", mv="Ka4 Qxe4+ Ka5 Qb4+ Ka6 Qb6#", slot=0.68, hi=["mat"], mood="red"),
        dict(s="Dört taş eksikken puan iki. On maçın yedisi yenilgi.", hi=["iki.", "yedisi"], skor=("4-iki-fil", 2)),
        dict(s="Kırılma noktası burası: altı buçuktan ikiye.", hi=["burası:"], merdiven=4),
        dict(s="İçindeki tek galibiyete döneceğiz. Önce merdivenin dibine iniyoruz.", hi=["tek", "galibiyete"], merdiven=4),
    ]),
    # ------------------------------------------------------------------ −5, −6, −7
    dict(id="dip", no=6, big="−7", etiket="−5, −6, −7 TAŞ", title="MERDİVENİN DİBİ", sub="Kaleler ve vezir de gidiyor", theme="C",
         oyun=("5-kale", 8, 0), lines=[
        dict(s="Sıra kalelerde. Önce a1'deki gidiyor.", soy=["a1"], hi=["kalelerde."]),
        dict(s="Sekizinci maçta beyaz şah siyah taşların ortasında kalıyor.", ileri=("5-kale", 8, 60), hi=["ortasında"], hl=["h4"]),
        dict(s="Vezir h2'den şah çekiyor, kale f5'te mat ediyor.", mv="a5 Qh2+ Kg5 Rf5#", hi=["mat"], mood="red"),
        dict(s="On maçta sıfır puan.", hi=["sıfır"], skor=("5-kale", 0)),
        dict(s="h1'deki kale de gidiyor. Şahın yanında yalnızca vezir ve piyonlar var.", ileri=("6-iki-kale", 6, 0), soy=["h1"], hi=["yalnızca"]),
        dict(s="Altıncı maç yirmi bir hamlede bitiyor.", ileri=("6-iki-kale", 6, 38), hi=["yirmi", "bir"]),
        dict(s="Fil f4'ten şah çekiyor, kale h3'te mat ediyor.", mv="c5 Bxf4+ Kf3 Rxh3#", hi=["mat"], mood="red"),
        dict(s="Yine on maç, yine sıfır.", hi=["yine", "sıfır."], skor=("6-iki-kale", 0)),
        dict(s="Son basamakta vezir de yok. Bir şah ve sekiz piyon kalıyor.", ileri=("7-vezir", 3, 0), soy=["d1"], hi=["sekiz", "piyon"]),
        dict(s="Karşısında on altı taşlık tam kadro duruyor.", hi=["on", "altı"], hl=["a8", "d8", "h8"]),
        dict(s="Stockfish yine de ortalama kırk hamle dayanıyor.", hi=["kırk", "hamle"], hl=["e1"]),
        dict(s="Bu oyunda ise şahı b3'e kadar çıkıyor.", ileri=("7-vezir", 3, 44), hl=["b3"], hi=["b3'e"]),
        dict(s="Vezir b2'den şah çekiyor ve b5'e dönüp mat ediyor.", mv="h4 Qb2+ Ka4 Qb5#", hi=["mat"], mood="red"),
        dict(s="Son üç basamakta otuz maç ve otuz yenilgi var.", hi=["otuz", "yenilgi"], merdiven=7),
        dict(s="Tablo dolu. Geriye dördüncü basamaktaki tek galibiyet kalıyor.", hi=["tek", "galibiyet"], merdiven=7),
    ]),
    # ------------------------------------------------------------------ TEK GALİBİYET (doruk)
    dict(id="tek", no=7, big="1/10", etiket="−4 TAŞ", title="TEK GALİBİYET", sub="Dört taş eksik, sekizinci maç", theme="D",
         oyun=("4-iki-fil", 8, 26), depth=26, lines=[
        dict(s="Sekizinci maçın on üçüncü hamlesindeyiz. İki at ve iki fil yok.", hi=["yok."]),
        dict(s="Stockfish'in elinde bir vezir, iki kale ve piyonlar var.", hi=["vezir,", "kale"], hl=["d2", "d1", "g1"]),
        dict(s="Bir planı da var: g dosyasını açmak.", hi=["g", "dosyasını"], ar=[("g1", "g5", "gold")]),
        dict(s="Piyon h4'ü alıyor ve g3'ten çekiliyor.", mv="gxh4", hi=["çekiliyor."]),
        dict(s="Siyah kale b8'e geliyor, piyon bu kez g5'i alıyor.", mv="Rb8 hxg5"),
        dict(s="Siyah şah h8'e kaçıyor, beyaz kale g3'e çıkıyor.", mv="Kh8 Rg3"),
        dict(s="Siyah b2'yi alıyor, beyaz piyon h6'daki fili.", mv="axb2 gxh6", hi=["fili."]),
        dict(s="Stockfish hâlâ dokuz puan geride. Ama g dosyası artık açık.", hi=["açık."], ar=[("g3", "g8", "red")]),
        dict(s="Siyah d5 oynuyor, vezir g5'e yerleşiyor.", mv="d5 Qg5", hi=["g5'e"]),
        dict(s="Tehdit g7'de mat.", hi=["mat."], ar=[("g5", "g7", "red"), ("h6", "g7", "red")], mood="red"),
        dict(s="Siyah kale g8'e gelse tehdit bitiyor ve siyah hâlâ kazanıyor.", hi=["g8'e"], ar=[("f8", "g8", "green")]),
        dict(s="Onun yerine at e8'e çekiliyor ve g7'yi koruyor.", mv="Ne8", hi=["e8'e"], ar=[("e8", "g7", "green")]),
        dict(s="g7 kapalı, ama piyon h7'ye çıkınca asıl hedef görünüyor.", mv="h7", hi=["asıl", "hedef"], ar=[("h7", "g8", "red")]),
        dict(s="Atın bu tek hamlesi on puanlık farkı siliyor.", hi=["tek", "hamlesi"], hl=["e8"]),
        dict(s="Siyah vezir d6'ya geliyor. Hedef olan g8'e yetişemiyor.", mv="Qd6", hi=["yetişemiyor."], hl=["g8"]),
        dict(s="Stockfish vezirini g8'e bırakıyor.", mv="Qg8+", hi=["vezirini"], pause=0.2),
        dict(s="Kale almak zorunda. Piyon kaleyi alıyor: vezir ve mat.", mv="Rxg8 hxg8=Q#", hi=["mat."], mood="red", banner=True),
        dict(s="Yeni veziri g3'teki kale koruyor, siyah şahın kaçacak karesi yok.", hi=["koruyor,"], ar=[("g3", "g8", "green")], pause=1.2),
        dict(s="Üç taşa kadar Stockfish önde, dördüncüde kırılıyor. Bu oyun hariç.", hi=["dördüncüde", "kırılıyor."], merdiven=7),
    ]),
]

CARDS = {
    "deney": dict(head="DENEY", items=[
        dict(k="row", icon="crown", text="Beyaz: Stockfish 16", tag="TAM GÜÇ", at=0),
        dict(k="row", icon="arrow", text="Siyah: Stockfish 16", tag="BECERİ 5", at=0, d=0.7),
        dict(k="row", icon="clock", text="Derinlik 18'e karşı 10", at=1),
        dict(k="row", icon="check", text="Seçme yok, tekrar yok", tag="100 MAÇ", at=2)]),
    "dokuz": dict(head="KÂĞIT ÜZERİNDE", items=[
        dict(k="title", text="3 + 3 + 3 = 9", sub="AT · AT · FİL", icon="star", at=0),
        dict(k="title", text="9", sub="VEZİR", icon="crown", at=1)]),
    "kiyas": dict(head="AYNI 9 PİYON EKSİK", items=[
        dict(k="row", icon="crown", text="Vezir eksik", tag=soyma.tr(soyma.score("v-vezirsiz")) + " / 10", at=0),
        dict(k="row", icon="x", text="İki at, bir fil eksik", tag=soyma.tr(soyma.score("3-fil")) + " / 10", at=0, d=0.7)]),
}
