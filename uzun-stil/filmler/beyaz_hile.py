"""Beyazla Başlamak Hile mi? 20 Maçlık Test. Kurgu: her satır tek satırlık bir balondur, işaretler sonraki kelimenin başına bağlanır.

{>maç@hamle w|b}  yeni konum (ışık çizgisiyle geçiş); {>bas} başlangıç dizilişi; {>maç@ilk} fazladan hamlelerden önceki diziliş
{Nf3} ya da {Nf3+0.2}   hamle o kelimede (ya da biraz sonra) tahtaya iner
{olay tür kareler}      tahtada işaret; satır bitince ya da hamle başlayınca söner ({olay tür kareler >>1}: bir satır daha sürer)
{ad kare AD yer}        taş adı     {kart tür veri}   soldaki sonuç kartı     {bant YAZI|alt satır}   berabere bandı
{abone söz}             abone kartı  {bekle sn}        kelimeden önce sessizlik
*kelime*                altın renkli kelime; 479~4: seste dört kelime"""
AD = 'beyaz_hile'
BASLIK = 'Beyazla Başlamak Hile mi?'
MACLAR = '../chess-shorts/maclar/renk'
TARAF = 'b'
MUZIK = ['baskin', 'intikam', 'meydan', 'baskin', 'meydan', 'intikam', 'baskin', 'meydan', 'baskin']
SONUC = {'acemi': '11½1', 'kulup': '0½01', 'usta': '0½11', 'tam': '½½½½'}        # test maç kayıtlarıyla karşılaştırır
BOLUM = [
('ACEMİ', 'TEK HAMLE FARK', '''
neutral|{>acemi-1@20w}Rakibin *şahı* {Kh4}sokakta, sen bir fil öndesin.
smug|Ama mat olan *sensin.*
think|{olay odak h4}Suç kimde?
neutral|Sana sorarsan ilk *hamlede,*
neutral|çünkü beyazlar ondaydı.
neutral|Rakip {ad g5 FİL on}{olay niyet g6 g5}*filini* tam önüne dikmiş,
smile|sen de kaleyle {Rxg5}*kapıyorsun.*
think|Yalnız *arka* sıranı bekleyen
think|{ad d8 VEZİR on}tek bir taş var, {olay odak d8}o da *vezirin.*
neutral|Önce {Qf7+}*şah* çekip seni {Kh8}köşeye itiyor.
excited|Sonra vezirini burnunun {Qf8+}*dibine* koyuyor.
worried|Almaktan başka {Qxf8}*çaren* yok.
excited|Kalesi de onu {Rxf8#+0.25}alıyor. *Mat.*
think|{>acemi-1@20b}Oysa file dalmayıp
smile|{olay niyet d8 d6 >>1}vezirini iki kare öne *sürsen,*
smile|oyun rahat rahat *senindi.*
neutral|Yani burada ilk hamlenin
neutral|pek bir *günahı* yok.
think|Yoksa var *mı?*
neutral|{>acemi-1@ilk}İki tarafta da aynı *motor* oynuyor,
neutral|ikisi de *acemi* ayarında.
neutral|Tek {e4}fark *renk.*
neutral|{kart skor acemi}Böyle *dört* maç oynattık.
neutral|Üçünü *beyaz* kazandı,
neutral|biri berabere bitti.
worried|{abone Sonraki deneyi kaçırma}Siyahın *hiç* galibiyeti yok.
smug|Sen şikâyet dilekçesini
smug|yazmaya *başla.*
'''),
('KULÜP', 'TEK HAMLE FARK', '''
neutral|{>kulup-2@59w}Ama hemen *gönderme.*
neutral|Motoru biraz *akıllandırdık,*
neutral|artık mahalle kulübünün
smile|*idare* eder oyuncusu.
worried|Bu {Rg6+}maçta sende kuru bir *şah* {Kh7}kalmış.
worried|Rakipte {olay odak g6}*kale* var, {olay odak d3}at var,
worried|{olay odak b7 h5 g2}*piyonlar* var.
think|En öndeki {ad b7 PİYON on}{olay niyet b7 b8 >>1}piyonu da
think|vezir olmaya *bir* *adım* uzakta.
neutral|Rakip {Nb2}*atını* oynuyor.
smug|{Kh8}Olsun, *acelesi* yok.
excited|Şimdi {olay niyet b7 b8 >>1}o piyonu itse
excited|iki hamlede *mat.*
shock|İtmiyor. Atını {Nd3}*eski* yerine {Kh7}getiriyor.
neutral|Sonra {Nb2}*yine* {Kh8+0.25}götürüyor.
think|{olay odak b7}Piyon hâlâ *kapıda.*
neutral|Bir {Nd3}*daha* aynı {Kh7+0.25}yere.
neutral|Konum *üçüncü* kez geldi,
worried|kural belli: {bant BERABERE|KULÜP · ÜÇ KEZ AYNI KONUM}*berabere.*
smug|{olay niyet b7 b8}Önünde *vezir* duruyordu,
smug|{olay odak d3}o at *gezdirmeyi* seçti.
neutral|Motorun gücünü *kısınca* böyle oluyor,
neutral|arada bile bile *yanlış* hamle seçiyor.
smile|{>kulup-1@76w}*Gülme,* başka bir maçta
smile|sen de *aynısını* yaptın.
neutral|Bu kez sokağa çıkan şah {Kh2}*senin,*
smug|{olay odak e3}ama iş *bitirmeye* çıkmış.
excited|Kenar {olay niyet h4 h3 >>1}*piyonunu* itsen
excited|iki hamlede *mat.*
shock|Sen gidip *öbür* uçtaki
shock|piyonu {Qxa4}*yiyorsun.*
smug|Karnın *açmış* demek ki.
smile|{Kg1}Neyse, tok {Qa2}*karnına*
smile|daha iyi {Kh1}*düşünüyorsun.*
excited|{Be4+}Fil *şah,* {Kg1-0.5}{bekle 0.55}vezir {Qb1+}*şah.*
excited|{Kh2-0.35}{bekle 1.05}Ve {Qh1#+0.15}*mat.*
smug|Beyaz başladı, siyah *bitirdi.*
smile|{kart skor kulup}Kulüpte siyah *iki* maç kazandı,
neutral|beyaz yalnız bir.
smile|Dilekçe *çöpe.*
'''),
('İNSANLAR', 'GERÇEK MAÇLAR', '''
think|{>bas}Peki motoru bırakalım,
think|insanlar ne {e4}*yapmış?*
neutral|{kart lichess}Gücü birbirine *yakın* oyuncuların
neutral|*479~4* *bin* maçını saydık.
neutral|Beyaz yüzde *kırk* *dokuz* *buçuğunu*
neutral|kazanmış, siyah yüzde *kırk* *altısını.*
neutral|Demek ki ilk hamlenin
neutral|bir *faydası* var,
neutral|bunu inkâr edemeyiz.
smile|Ama o fayda yüz maçta *üç* maç.
smile|Siyah çıktı diye
smile|surat asmaya *değmez.*
'''),
('USTA', 'TEK HAMLE FARK', '''
neutral|{>usta-1@75w}Ayarı bir daha *yükseltiyoruz.*
neutral|Artık masada iki *usta* var.
neutral|İlk hamle yine *rakipteydi.*
neutral|Yetmiş {Kg1}beş hamle sonra
neutral|elinde {olay odak c3}bir *at* kaldı.
smile|{Kf3}Senin de bir {ad c5 AT on}*atın* var,
smug|ama yanında iki {olay odak g3 h3}*piyonla* gelmişsin.
neutral|Onun atı {Nb1}*kenara* kaçıyor,
excited|seninki şahın {Ne4}*üstüne* yürüyor.
shock|Çaresizlikten atını da {Nd2+}*önüne* atıyor.
smile|Teşekkür edip {Nxd2}*alıyorsun.*
neutral|{Kh1}Atın hiç oyalanmadan
neutral|{Ne4}*eski* yerine döndü.
smug|{Kg1}Şimdi iş {olay odak h3}*piyonda.*
excited|Bir {h2+}adım, *şah.*
neutral|Kaçtığı yer {Kh1}*köşe.*
excited|Atın da kapıyı üstüne {Nf2#+0.15}*kapatıyor.* Mat.
neutral|Tek atla mat olmaz *derler.*
smug|Yanında piyon varsa bal gibi *olur.*
worried|{kart skor acemi kulup usta}Ama on iki maçın
worried|*altısını* beyaz aldı, üçünü siyah.
think|İçine yine bir *kurt* düştü, değil mi?
'''),
('TAM GÜÇ', 'TEK HAMLE FARK', '''
neutral|{>tam-1@32w}O zaman motoru sonuna kadar *açıyoruz.*
neutral|Kimse saçmalamasın,
neutral|yalnız ilk hamle *konuşsun.*
worried|Rakip filini şahının {Bd6}*burnuna* {ad d6 FİL on}dayıyor.
worried|Vezirini {olay tehdit g7 c7 >>2}yana kaydırdığı an *mat.*
worried|Ona tek bir *boş* hamle lazım.
worried|Bütün maç o hamleye *bağlı.*
smug|*Vermiyorsun.* {Qg3+}Şah çekiyorsun,
neutral|mecbur {Kd1}*kaçıyor.*
neutral|Bir daha {Qg4+}*şah.*
neutral|Filini {Be2}*araya* sokuyor.
excited|{Qg1+}Bir *daha,* {Kd2}bir daha.
neutral|{Qd4+}Mat etmeye gücün {Bd3}*yetmez,*
smug|zaten {Qf2+}derdin *o* {Kd1}değil.
smug|Derdin {Qg1+}ona *sıra* {Kd2}gelmesin.
smile|{Qf2+}Dokuz hamle {Kd1}boyunca mat {Qg1+}*cebinde,*
smile|çıkarıp {Kd2}*oynayamıyor.*
neutral|Aynı {Qf2+}konum *üç* kez gelince
neutral|{bant BERABERE|TAM GÜÇ · ÜÇ KEZ AYNI KONUM}el sıkışıyorsunuz.
neutral|{kart skor tam}Öteki üç maça da *baktık.*
shock|Hepsi *berabere.*
neutral|{abone Yeni deneyler yolda}Hata olmayınca ilk hamle
neutral|tek başına bir işe *yaramadı.*
'''),
('İKİ HAMLE', 'FAZLADAN HAMLE', '''
think|{bekle 0.6}{>bas}{kart avans 1}Madem bir hamle *yetmiyor,*
think|soruyu *ters* çevirelim.
think|Kaç hamle *yeter?*
neutral|Rakip *üst* *üste* oynayacak,
smile|sen bekleyeceksin.
neutral|Motor yine *tam* güçte.
neutral|Önce {e4}*iki* {d4+0.1}hamle.
neutral|Ortayı {olay odak e4 d4}iki *piyonla* kapatıyor,
smile|sen daha çayını *karıştırıyorsun.*
neutral|Motor ona şimdiden
neutral|*bir* *piyonluk* üstünlük yazıyor.
neutral|{>fazladan-2@44w}Kırk dört hamle sonra {Ke4}elinde
neutral|gerçekten bir piyon {Ra4+}*fazlası* var.
smug|{Kf3}Ama {ad a4 KALE on}kalen {Rf4+}*yakasını* bırakmıyor,
smug|{Kg3}rakip bir {Rd4}adım {Kf3}*ilerleyemiyor.*
neutral|{Rf4+}Yine {bant BERABERE|İKİ HAMLE AVANS · 50. HAMLE}*berabere.*
neutral|{kart avans 1 2}İki hamle de
neutral|hileden *sayılmıyormuş.*
'''),
('BEŞ HAMLE', 'FAZLADAN HAMLE', '''
smug|{>bas}Kibarlığı bırakıyoruz,
smug|*beşe* çıkıyoruz.
excited|{e4}Bir, {bekle 0.2}{d4}iki, {bekle 0.1}{Nf3}üç, {bekle 0.1}{Nc3}dört, {bekle 0.2}{Bc4}*beş.*
neutral|Rakip *evini* kurdu,
smile|sen daha ayakkabını *giyiyorsun.*
worried|Üstünlük *iki* piyonu geçti,
worried|üstelik sen daha *oynamadın.*
worried|{>fazladan-5@46w}Bu sefer {Qxb7+}*tutamıyorsun.*
neutral|{bekle 0.2}{Kf6}Vezirini {Qf7+}veziriyle {Qxf7}*değiştiriyor,*
neutral|{exf7}çünkü {olay niyet f7 f8}*yenisi* yolda.
neutral|{>fazladan-5@55w}Yeni vezir de {Qf3+}gelir gelmez
excited|*işe* {Ke1}başlıyor.
excited|{Bc4}{bekle 0.8}Elli {Kd2-0.3}yedinci {Qe2#+0.45}hamlede *mat.*
neutral|{kart avans 1 2 5}Beş hamle *düpedüz* hile.
think|Demek sınır ikiyle beş
think|*arasında* bir yerde.
'''),
('ÜÇ HAMLE', 'FAZLADAN HAMLE', '''
neutral|{>bas}{e4}İki {d4}{bekle 0.2}piyon, {bekle 0.2}{Nf3}*bir* *at.*
neutral|Üç hamlelik avans az buz *değil.*
neutral|Maç *uzuyor* da uzuyor.
neutral|{>fazladan-3@86w}Seksen altıncı hamlede
neutral|tahtada {Ke3}bir avuç *taş* kalmış.
smile|*Son* piyonunu da {Rxa4}yiyorsun,
neutral|{Rh5+}kalesiyle şahını {Kc4}*kovalıyor.*
neutral|{Rh4+}Atını {Nd4}*siper* ediyorsun,
worried|onu da {Rxd4+}*alıyor.*
neutral|{Kb5}{bekle 0.2}Kaleler de {Rxa4}*gidiyor,*
neutral|{Kxa4+0.15}tahtada iki şah
neutral|*baş* *başa* kalıyor.
smile|{abone Serinin devamı gelecek}Bir ordu, üç hamle avans, *doksan* hamle.
smug|{bant BERABERE|ÜÇ HAMLE AVANS · 90. HAMLE}Sonuç *sıfıra* *sıfır.*
think|{kart avans 1 2 3 5}Kaldı bir tek *dört.*
'''),
('DÖRT HAMLE', 'FAZLADAN HAMLE', '''
neutral|{bekle 0.3}{>bas}Her avansı bir kez denedik,
neutral|yani bu *kanun* değil.
think|Ama bu maç çizgiyi *çekecek.*
neutral|{e4}İki {d4}{bekle 0.2}piyon, {bekle 0.2}{Nf3}*iki* {Nc3}{bekle 0.25}*at,*
neutral|sonra sıra {d6}*sende.*
neutral|{>fazladan-4@16b}On yedinci {d4}hamle.
worried|Dördüncü hamlede *çıkan* {Nce4}at
worried|şimdi *işe* {Qa5}yarıyor.
neutral|{Qd2}Vezirler {Qxd2}*değişiyor,*
worried|{Rxd2}{bekle 0.1}o at da iyi {Bxe4}*filini* alıp
worried|beraberinde götürüyor.
worried|Yerine hemen *öteki* {Nxe4}at geliyor.
neutral|{>fazladan-4@22b}Ortada {Rc8+0.3}*felaket* yok.
neutral|Şahın evinde, eksiğin *bir* piyon.
worried|Derken {ad e4 AT on}atı gelip
worried|evinin {Nd6}*salonuna* yerleşiyor.
worried|{olay odak d6}Onu kovacak *piyonun* yok,
worried|filin de az önce *gitti.*
neutral|{>fazladan-4@33w}Sen onunla {Bxd5+0.45}uğraşırken
worried|rakip {exd5+0.3}bir piyon *daha* {Rxd5+0.4}topluyor.
neutral|Tek bir *büyük* hatan yok.
worried|Yine de her hamlede
worried|biraz daha *geriye* gidiyorsun.
think|Çünkü o *dört* hamleyi
think|hiç geri *alamadın.*
neutral|{>fazladan-4@60w}Piyonlardan {g7+0.2}biri de
excited|{Kc6-0.1}{bekle 0.35}sonuna {Rf6+}kadar {Kd5}koşup *vezir* {g8=Q+}oluyor.
worried|{bekle 0.2}{Ke5}Şahın {Qe6+}*kaça* {Kd4+0.2}kaça
worried|rakibin {Rf5}*evine* kadar {Kd3}geliyor.
worried|{bekle 0.7}{Rd5+-0.4}{Kc2+0.25}Kapıyı *vezir* {bekle 0.2}{Qc6#+0.25}kapatıyor. Mat.
neutral|{kart avans 1 2 3 4 5}Demek hile *dört* hamleden başlıyormuş.
smug|Tek hamle hile değil, *bahane.*
'''),
]
