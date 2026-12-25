"""1. video: ülkesi dağılırken uzayda kalan Sergey Krikalev. Yapının gerekçesi ../YAPI.md dosyasında.

Her cümle: (metin, dayanak, ...). Dayanak YORUM (anlatım, bilgi iddiası değil), HESAP (hesap_krikalev.py) ya da
(kaynak kodu, kaynakta aynen geçen cümle parçası). Denetim, alıntının kaynakta gerçekten geçtiğini sınar.
"""
from hesap_krikalev import SOYLENEN  # noqa: F401  (denetim okur)

BASLIK = "Ülkesi Yok Oldu, O Hâlâ Uzaydaydı"
BASLIK_ADAYLARI = ["Dönüş Gemisi Kapıdaydı, Neden Binmedi?", "Uzayda Işıkları Açık Tutan Adam"]

YORUM, HESAP = "YORUM", "HESAP"

MHH = "https://www.nasa.gov/wp-content/uploads/static/history/SP-4225/documentation/mhh/mirhh-part"
BASIN = "https://www.nasa.gov/wp-content/uploads/2024/04/exp11-presskit.pdf"

# kod: (görünen ad, sayfa, denetimin indirdiği adres)
KAYNAKLAR = {
    "MIR": ("NASA, Mir Hardware Heritage, 2. bölüm: istasyonlar (D. Portree, 1995)", MHH + "2.pdf", MHH + "2.pdf"),
    "SOYUZ": ("NASA, Mir Hardware Heritage, 1. bölüm: Soyuz (D. Portree, 1995)", MHH + "1.pdf", MHH + "1.pdf"),
    "NASA-60": ("NASA, Shuttle-Mir tarihi: STS-60 ve Krikalev", "https://www.nasa.gov/history/SP-4225/sts60/sts-60.htm", None),
    "NASA-11": ("NASA, Expedition 11 basın kitabı (2005)", BASIN, BASIN),
    "SOYLESI": ("NASA, Krikalev ile söyleşi (2021)", "https://www.nasa.gov/podcasts/houston-we-have-a-podcast/international-trailblazer/", None),
    "SORU": ("NASA, Down to Earth: Q&A with Cosmonaut Sergei Krikalev", "https://www.nasa.gov/missions/station/iss-research/down-to-earth-q-and-a-with-cosmonaut-sergei-krikalev/", None),
    "VUCUT": ("NASA, The Human Body in Space", "https://www.nasa.gov/humans-in-space/the-human-body-in-space/", None),
    "ESA": ("ESA, Krikalev'in özgeçmişi", "https://www.esa.int/Science_Exploration/Human_and_Robotic_Exploration/Eneide_-_Vittori_mission/Sergei_Konstantinovich_Krikalev", None),
    "ABD": ("ABD Dışişleri Bakanlığı Tarih Ofisi, The Collapse of the Soviet Union", "https://history.state.gov/milestones/1989-1992/collapse-soviet-union", None),
    "ZAK": ("A. Zak, RussianSpaceWeb: Mir in 1991", "https://russianspaceweb.com/mir_1991.html", None),
}

BAYRAK = ("MIR", "They also attached a Soviet flag in a metal frame to the top of the girder")
SOKUM = ("MIR", "They also removed the remnants of the Soviet flag placed on the mast during its assembly in 1991")
KREMLIN = ("ABD", "On December 25, 1991, the Soviet hammer and sickle flag lowered for the last time over the Kremlin")
MAHSUR = ("MIR", "Western news agencies had reported that Krikalev was stranded on Mir, though this was of course incorrect")
GEMI = ("ZAK", "a fresh Soyuz TM-13 spacecraft remained docked to the station, serving as a return vehicle for the crew")
KALERI = ("MIR", "his replacement, Alexandr Kaleri, was bumped from the Soyuz-TM 13 flight to make way for Toktar Aubakirov")
KABUL = ("ESA", "In July 1991, Krikalev agreed to stay on Mir as flight engineer for the next crew")
KARAR = ("SOYLESI", "But in the middle of the flight decisions were made for me")
KARARMA = ("MIR", "A computer in the orientation system had failed, preventing the solar arrays from tracking on the Sun, and causing Mir to drain its batteries")
SENSOR = ("MIR", "a sensor had failed in the solar array pointing system, preventing the batteries from recharging")
KIRAGI = ("MIR", "Frost covered the walls and apparatus")
UYKU = ("MIR", "“doze off forever” within 2 months without the attentions of a resident crew")
VARDIYA = ("MIR", "Volkov arrived on Soyuz-TM 13 to replace Artsebarski")
KAZAK = ("SOYUZ", "Krikalev launched from the Kazakh Soviet Socialist Republic of the Soviet Union, and landed in independent Kazakhstan")
YURUYUS = ("MIR", "On February 20 Volkov and Krikalev opened the Kvant 2 EVA hatch")
VINC = ("MIR", "Volkov remained near the hatch, so could not operate the Strela boom to move Krikalev to the prime work site on Kvant")
TIRMANMA = ("MIR", "then Krikalev clambered down Kvant 2 and over the hull to Kvant")
DIREK = ("MIR", "Sofora was to be a 14.5-m girder extending from Kvant")
KOLTUKLAR = ("SOYUZ", "Launch crew—Alexandr Volkov, Toktar Aubakirov/Kazakhstan, Franz Viehboeck/Austria")
ISIK = ("SOYLESI", "So, we flipped on lights and I remember myself thinking that for the first time")

# (bölüm adı, iskeletteki görevi, tahtadaki çizim, cümleler)
BOLUMLER = [
("Direğin dibindeki adam", "Olayın tam ortasında başla: tehlike, yok olan ülke, kapıdaki gemi ve tek soru.",
 "Kocaman Mir, dışında elleriyle tutunan küçücük bir adam. Çizim adamla birlikte direğe ilerler, ucunda kırmızı bayrak belirir. En son kapıdaki gemi çizilir ve etrafına daire atılır.", [
("Bir adam, bir uzay istasyonunun dışında, elleriyle tutuna tutuna ilerliyor.", TIRMANMA),
("Altında yaklaşık 400 kilometre boşluk, onun da altında Dünya var.", HESAP),
("Tarih 20 Şubat 1992.", YURUYUS, ("MIR", "January 27-March 13, 1992")),
("Aslında oraya vinçle taşınacaktı, ama vinci kullanacak arkadaşının giysisi bozuldu.", VINC, ("MIR", "The heat exchanger on Volkov’s Orlan-DMA spacesuit failed, forcing a hasty revision of the EVA plans")),
("O yüzden bu yolu tek başına gidiyor.", VINC),
("Vardığı yerde, geçen yaz arkadaşıyla diktiği 14,5 metrelik bir direk var.", DIREK, ("MIR", "He disassembled equipment used in building the Sofora girder in July 1991")),
("Direğin ucunda da kendi elleriyle taktıkları bayrak: Sovyetler Birliği'nin bayrağı.", BAYRAK, SOKUM),
("O ülke 2 ay önce yok oldu.", KREMLIN, HESAP),
("Adamın adı Sergey Krikalev, ve 4 aydan uzun süre önce evine dönmüş olması gerekiyordu.", ("MIR", "Sergei Krikalev was to have returned to Earth in October 1991"), HESAP),
("Haber ajansları onun uzayda mahsur kaldığını yazıyor.", MAHSUR),
("Ama istasyonun kapısında, onu eve götürebilecek bir gemi bağlı duruyor.", GEMI),
("Krikalev o gemiye binmiyor.", ("SOYUZ", "Spent 175 days docked to Mir")),
("Nedenini anlamak için 9 ay geriye, ışıkların solduğu güne gitmemiz gerekiyor.", HESAP),
]),
("Işıklar solarken", "Tehlikeyi izleyiciye yaşat: istasyon karanlığa gömülüyor.",
 "Mir'in içi: lambalar yanıyor, vantilatörlerden ses dalgaları çıkıyor. Dalgalar düzleşir, lambalar tek tek kararır, panellerin Güneş'e değil boşluğa baktığı görünür. Güneş doğunca lambalar yeniden sarıya boyanır.", [
("Mayıs 1991'de Krikalev, Mir istasyonuna yeni gelmiş.", ("NASA-11", "Soyuz TM-12 launched on May 19, 1991, with Krikalev as flight engineer")),
("Yanında ilk kez uzaya çıkan komutanı Anatoli Artsebarski ve bir haftalığına gelen Britanyalı Helen Sharman var.", ("SOYLESI", "because for Anatoly Artsebarsky, for him, it was first flight"), ("ESA", "Sharman returned to Earth with the previous crew after one week")),
("Plan sade: Sharman birkaç gün sonra gidecek, iki adam yazı çalışarak geçirecek, sonbaharda onlar da evlerinde olacak.", ("ESA", "Sharman returned to Earth with the previous crew after one week"), ("MIR", "Sergei Krikalev was to have returned to Earth in October 1991")),
("Mir gürültülü bir ev.", ("MIR", "the customary 75 decibels as fans, circulating pumps, and other equipment")),
("Vantilatörler dönüyor, pompalar çalışıyor, duvarlar uğulduyor, ve bu uğultu orada her şeyin yolunda olduğu anlamına geliyor.", ("MIR", "the customary 75 decibels as fans, circulating pumps, and other equipment")),
("21 Mayıs'ta o uğultu birden azalıyor.", ("MIR", "During a communication session with a British girls’ school on May 21"), ("MIR", "Late that day the level of background noise on the station suddenly fell")),
("Vantilatörler ve pompalar susuyor, ardından ışıklar solmaya başlıyor.", ("MIR", "as fans, circulating pumps, and other equipment shut down. The lights began to fade")),
("İstasyonu Güneş'e çeviren sistemde bir bilgisayar bozulmuş.", KARARMA),
("Paneller artık Güneş'i takip edemiyor, Mir ise ayakta kalmak için kendi pillerini tüketiyor.", KARARMA),
("Dışarıda Dünya'nın gölgesi var, içeride gittikçe büyüyen bir karanlık.", ("MIR", "When it reentered sunlight, the station was turned to recharge its batteries")),
("Sonra istasyon gölgeden çıkıyor, onu Güneş'e doğru döndürüyorlar ve piller yavaş yavaş dolmaya başlıyor.", ("MIR", "When it reentered sunlight, the station was turned to recharge its batteries")),
("Eski ekip sakin, çünkü bu daha önce de olmuş.", ("MIR", "told her such power problems had occurred before")),
("Krikalev ise bu hikâyenin kötü biten hâlini biliyor.", ("NASA-60", "he worked on the rescue mission team")),
]),
("Donmuş istasyon", "Kötü sonu göster: boş kalan istasyona ne olduğunu izleyici kendi gözüyle görsün.",
 "Karanlıkta ağır ağır dönen ölü istasyon. Kapı açılır, fener ışığında kırağılı duvarlar belirir. Kürk şapkalı iki kozmonotun nefesi buhar olur. Kenarda küçücük bir parça kırmızıyla daire içine alınır.", [
("6 yıl önce, 1985'te, Salyut 7 adlı bir Sovyet istasyonu uzayda sustu.", ("NASA-60", "When the Salyut-7 space station failed in 1985"), ("MIR", "accounting for the break in radio contact"), HESAP),
("İçinde kimse yoktu ve kimse neden sustuğunu bilmiyordu.", ("MIR", "As the Pamirs approached the inert station"), ("MIR", "A telemetry radio problem prevented the TsUP from detecting the problem")),
("Yerde bir kurtarma ekibi kuruldu, ekiptekilerden biri de genç bir mühendisti: Sergey Krikalev.", ("NASA-60", "he worked on the rescue mission team")),
("Görevi, kontrolden çıkmış bir istasyona nasıl yanaşılacağını hazırlamaktı.", ("NASA-60", "developing procedures for docking with the uncontrolled station")),
("İki kozmonot haziranda Salyut'a ulaştığında, istasyon kendi çevresinde ağır ağır dönüyordu.", ("MIR", "it rolled slowly about its long axis"), ("MIR", "Salyut 7 • Soyuz-T 13 June 8-23, 1985")),
("Mesafeyi ellerindeki lazerle ölçtüler ve bir Soyuz, ilk kez ölü bir istasyona kenetlendi.", ("MIR", "They used a handheld laser range finder to judge their distance"), ("MIR", "the first time a Soyuz docked with an inactive station")),
("Kapıyı açmadan önce içerideki havayı ölçtüler: Solunabiliyordu, ama çok soğuktu.", ("MIR", "They carefully sampled the air in the station before opening the hatch"), ("MIR", "very cold, but breathable")),
("İçeri kışlık giysilerle, başlarında kürklü şapkalarla girdiler.", ("MIR", "The cosmonauts wore winter garb, including fur-lined hats, as they entered the station")),
("Duvarları kırağı kaplamıştı.", KIRAGI),
("8 pilin 8'i de ölmüştü.", ("MIR", "Of the eight batteries, all were dead")),
("Koca istasyonu bu hâle getiren şeyi sonradan buldular: bozulan tek bir sensör.", SENSOR),
("O sensör yüzünden piller dolmamış, piller bitince de ısıtıcıdan telsize her şey kapanmıştı.", SENSOR, ("MIR", "shutting down all its systems and accounting for the break in radio contact")),
("İki kozmonot pilleri doldurup istasyonu yeniden hayata döndürdü.", ("MIR", "Salyut 7 revived"), ("MIR", "The cosmonauts set about recharging the batteries")),
("Oysa arıza çıktığında içeride biri olsaydı, istasyonu Güneş'e çevirir ve belki de her şeyi kurtarırdı.", YORUM),
("Ama boş bir istasyonda küçücük bir arıza, kimse görmeden büyüyor, büyüyor ve sonunda her yeri donduruyor.", SENSOR, KIRAGI),
]),
("Benim adıma karar verildi", "Kahramanın yolunu değiştir: koşunun ortasında bitiş çizgisi yerinden kalkar.",
 "İki kozmonot direğin ucunda bayrağı bağlar. Komutanın cam başlığı beyaz bulutla kaplanır, Krikalev onu elinden tutup kapıya götürür. Sonra takvimdeki ekim yaprağı koparılır, yerine boş bir yaprak konur.", [
("O yaz Krikalev ile Artsebarski 6 kez istasyonun dışına çıkıyor.", ("ESA", "During the summer, they conducted six EVA's")),
("Mir'in sırtına parça parça uzun bir direk dikiyorlar.", ("MIR", "They assembled 3 of 20 segments planned for Sofora before returning to Mir"), DIREK),
("27 Temmuz'da son parçayı da takıyorlar ve planda olmayan bir şey yapıyorlar.", ("MIR", "On July 27 the cosmonauts added the last six segments to the Sofora girder"), ("MIR", "This was not planned in advance")),
("Direğin tepesine, tamamen kendi kararlarıyla, bir Sovyet bayrağı takıyorlar.", BAYRAK, ("MIR", "the cosmonauts decided independently to attach the flag")),
("Güzel bir an, ama uzun sürmüyor.", YORUM),
("Yorgunluktan komutanın başlığının camı buğulanıyor.", ("MIR", "fogged up from exertion, but Krikalev was able to help him back to the Kvant 2 hatch")),
("Uzay giysisinin camını elinle silemezsin, çünkü buğu içeride, elin dışarıda.", YORUM),
("Krikalev onu kapıya kadar götürüyor.", ("MIR", "Krikalev was able to help him back to the Kvant 2 hatch")),
("Aynı ay Dünya'dan bir haber geliyor: Para azaldı, sıradaki iki uçuş bire indirilecek.", ("ESA", "the next two planned flights had been reduced to one"), ("MIR", "moves to cut costs had forced modifications to his mission")),
("Birinin yukarıda kalması gerekiyor ve o kişi Krikalev.", KABUL, ("ZAK", "was asked to remain on Mir")),
("Avrupa Uzay Ajansı'na göre Krikalev kalmayı kabul ediyor.", KABUL),
("Kendisi ise yıllar sonra o günleri şöyle anlatacak: Uçuşun ortasında benim adıma kararlar verildi.", KARAR),
("Bunu bir koşuya benzetiyor.", ("SOYLESI", "it reminds me how if a sportsman is, running five miles")),
("8 kilometre koşacağını bilirsen, gücünün hepsini bitiş çizgisine kadar harcarsın.", HESAP, ("SOYLESI", "you should come to the final line with no extra things")),
("Ama yolun ortasında biri gelip çizgiyi kaldırırsa, koşmayı baştan öğrenmen gerekir.", ("SOYLESI", "when you realize that your distance is much longer, you have to change mindset and actually pace for your activity")),
("Krikalev daha yeni çizgisinin nerede olduğunu bilmeden, aşağıda çok daha büyük bir şey yerinden oynuyor.", YORUM),
]),
("İki yayın, tek ülke", "Gerilimi büyüt: istasyon sağlam, ama aşağıdaki dünya sallanıyor.",
 "Ortada küçük Mir, altında kocaman bir ülke haritası. Soldan televizyon, sağdan radyo dalgaları çıkar ve istasyonda çarpışır. Haritanın ortasında ince bir çatlak açılır.", [
("Ağustos 1991'de Moskova'da bir darbe başlıyor.", ("MIR", "Failed coup d’état in Moscow"), ("ABD", "August 1991 coup against Gorbachev")),
("Sertlik yanlısı komünistler, ülkenin lideri Gorbaçov'u devirmeye çalışıyor.", ("ABD", "Planned by hard-line Communists")),
("Kontrol merkezi, olan biteni istasyona iki ayrı yayından aktarıyor.", ("MIR", "the TsUP relayed broadcasts of Soviet Central TV (pro-coup) and Russian Radio (anti-coup) to the Ozons")),
("Televizyon darbeyi destekliyor, radyo ise darbeye karşı çıkıyor.", ("MIR", "Soviet Central TV (pro-coup) and Russian Radio (anti-coup)")),
("Yani iki adam her 1,5 saatte bir Dünya'yı dolaşırken, aynı ülkeden birbirine zıt iki haber dinliyor.", HESAP, ("MIR", "the TsUP relayed broadcasts of Soviet Central TV (pro-coup) and Russian Radio (anti-coup) to the Ozons")),
("Moskova Radyosu'ndan bir muhabir, o günlere ait bir ayrıntıyı sonradan anlatıyor.", ("MIR", "Boris Belitsky, a Radio Moscow space and science reporter")),
("Mir'i boşaltmak için hazır bir plan varmış, ama yalnızca Dünya'da büyük bir savaş çıkarsa diye.", ("MIR", "such provisions existed in the event of the outbreak of a major war on Earth")),
("Savaş çıkmıyor, darbe birkaç günde çöküyor.", ("MIR", "Progress-M 9 was launched as the coup attempt fell apart, on August 21")),
("27 Ağustos'ta Krikalev, uzayda 33 yaşına giriyor.", ("ESA", "Born 27 August 1958"), HESAP),
("Ama darbe, ülkenin kaderini çoktan belirlemiş.", ("ABD", "August 1991 coup against Gorbachev sealed the fate of the Soviet Union")),
]),
("Kapıdan kim girecek?", "Umut ver, sonra geri al: beklenen gemi geliyor, beklenen adam gelmiyor.",
 "İstasyonun kapısı kocaman çizilir. Kapak açılır, üç kişi teker teker girer, her birinin üstüne adı yazılır. Dördüncü siluet dışarıda, noktalı çizgiyle kalır: Kaleri.", [
("Ekim geliyor, Krikalev'in evine dönmesi gereken ay.", ("MIR", "Sergei Krikalev was to have returned to Earth in October 1991")),
("Kapıya yeni bir gemi yanaşıyor.", ("MIR", "Soyuz-TM 13 arrives")),
("Eski plana göre o gemide, Krikalev'in yerini alacak mühendis olacaktı: Aleksandr Kaleri.", KALERI),
("Kapak açılıyor ve içeri üç kişi giriyor.", KOLTUKLAR),
("Birincisi yeni komutan, Aleksandr Volkov.", ("MIR", "Veteran Russian cosmonaut Alexandr Volkov commanded")),
("İkincisi Avusturyalı bir konuk, ülkesi bu yolculuk için 7 milyon dolar ödemiş.", ("MIR", "The Austrians paid $7 million to fly Viehboeck")),
("Üçüncüsü ise Kazakistanlı bir kozmonot.", KOLTUKLAR),
("Roketler Kazakistan'dan kalkıyor ve Moskova o üssü kaybetmek istemiyor.", ("MIR", "to encourage newlyindependent Kazakhstan to continue to permit launchings from Baikonur Cosmodrome")),
("Kaleri ise yok, çünkü onun koltuğu Kazakistanlı kozmonota verilmiş.", KALERI),
("Krikalev bir nöbet daha kalacağını temmuzdan beri biliyor.", KABUL),
("Birkaç gün sonra konuklar, Artsebarski ile birlikte eski gemiye biniyor.", ("SOYUZ", "Landing crew—Anatoli Artsebarski, Toktar Aubakirov/Kazakhstan, Franz Viehboeck/Austria")),
("Kapak kapanıyor, eve giden gemi onsuz uzaklaşıyor.", ("MIR", "Krikalev remained on board Mir while Artsebarski returned to Earth in Soyuz-TM 12")),
("Mir'de iki kişi kalıyor: Volkov ile Krikalev.", ("MIR", "Alexandr Volkov, Sergei Krikalev Crew code name—Donbass Soyuz-TM 13"), VARDIYA),
("Bir de kapıda, Volkov'un geldiği gemi.", GEMI),
]),
("Yeryüzünden silinen ülke", "Başlığın sözünü tut: ülke biter, bayrağı yukarıda dönmeye devam eder.",
 "Kremlin'in kulesi ve inen bayrak. Kamera yukarı kayar: aynı bayrak Mir'in direğinde. Harita silgiyle silinir gibi parçalanır, üstte pencereden görünen Dünya'da ise hiçbir çizgi yoktur.", [
("Aralık ayında haberler artık tek bir yöne gidiyor.", YORUM),
("Rusya, Ukrayna ve Belarus'un liderleri bir araya gelip yeni bir topluluk kuruyor.", ("ABD", "In early December, Yeltsin and the leaders of Ukraine and Belarus met in Brest to form the Commonwealth of Independent States (CIS)")),
("Bu, Sovyetler Birliği'nin fiilen sonu demek.", ("ABD", "effectively declaring the demise of the Soviet Union")),
("25 Aralık'ta Gorbaçov istifa ediyor ve Kremlin'deki kızıl bayrak son kez iniyor.", KREMLIN, ("ABD", "Mikhail Gorbachev resigned his post as president of the Soviet Union")),
("Ama bir tanesi hâlâ yukarıda.", SOKUM),
("Mir'in sırtındaki direkte, günde yaklaşık 16 kez Dünya'nın çevresini dolaşıyor.", BAYRAK, HESAP),
("Altındaki iki adamı uzaya gönderen ülke ise artık yok.", KREMLIN),
("Uzaya çıktıkları üs şimdi bağımsız Kazakistan'da.", KAZAK),
("Krikalev'in doğduğu Leningrad'ı bugün haritada arasan bulamazsın, çünkü adı artık St. Petersburg.", ("ESA", "in Leningrad (now St. Petersburg)")),
("NASA'nın anlattığına göre bazıları ona yeni bir ad takıyor: ülkesiz kozmonot.", ("NASA-60", "the cosmonaut without a country")),
("Pencereden bakınca bunların hiçbiri görünmüyor.", ("SORU", "But in space, you have no borders")),
("Krikalev bunu daha ilk uçuşunda fark etmiş: Haritada sınırlar var, uzayda ise yok.", ("SORU", "I remember from my first flight, when you look down"), ("SORU", "But in space, you have no borders")),
("Nehirler, dağlar, kıyılar, hepsi yerli yerinde duruyor.", ("SORU", "You have only the natural rivers, mountains, beaches, forests")),
("Değişen şey, telsizin öbür ucu.", YORUM),
]),
("Telsizin öbür ucu", "Çemberi daralt: para biter, bağlantı seyrekleşir, istasyon yıpranır. Sonunda ilk sahneye dönülür.",
 "Mir'den Dünya'ya uzanan bağlantı çizgisi kesik kesik olur. İstasyonun üstünde bozulan cihazlara tek tek çarpı atılır. Son çarpı Volkov'un giysisine konur ve ilk sahnedeki çizim geri gelir.", [
("Eskiden okyanuslarda Mir'i dinleyen gemiler vardı, onlar tasarruf için çoktan geri çekilmiş.", ("MIR", "the fleet of ocean-going tracking ships in place since the early 1960s was phased out of Mir operations to save funds")),
("1992'nin şubatında istasyon, günde 9 saate kadar kontrol merkezine ulaşamıyor.", ("MIR", "By mid-February, Mir was spending up to 9 hrs each day out of touch with the TsUP"), ("MIR", "January 27-March 13, 1992")),
("Bir yük gemisi Mir'e yaklaşırken, onu yerden izleyen kontrolörler daha iyi ücret için grevde.", ("MIR", "During its approach to the station, flight controllers in the TsUP were on strike for higher rates of pay")),
("Yine de geminin yanaşmasına engel olmuyorlar.", ("MIR", "but they did not interfere with the docking")),
("Yukarıda da her şey yıpranıyor.", ("MIR", "conducting ongoing repairs on the complex")),
("İstasyonun yönünü ayarlayan 12 cihazdan 5'i bozulmuş.", ("MIR", "(5 of Mir’s total of 12) had failed")),
("Pencerelerin çoğunda, uzayda uçuşan parçacıkların açtığı izler var.", ("MIR", "orbital debris and meteoroid damage on the flat sealing surface of one of its docking rings and on most of its windows")),
("Yılın son günleri pil değiştirmekle, tamir yapmakla geçmiş.", ("MIR", "The cosmonauts ended 1991 by replacing storage batteries and conducting ongoing repairs on the complex")),
("Yıpranan yalnızca istasyon da değil.", YORUM),
("NASA'ya göre bir astronotun vücut ağırlığını taşıyan kemikleri, uzayda her ay yüzde 1 ile 1,5 arasında yoğunluk kaybediyor.", ("VUCUT", "weight-bearing bones lose on average 1% to 1.5% of mineral density per month during spaceflight")),
("Krikalev ise 9 aydır yukarıda.", HESAP),
("Ve 20 Şubat'ta iki adam kapıyı açıp dışarı çıkıyor.", YURUYUS),
("Volkov'un giysisi bozuluyor, Krikalev elleriyle tutunarak tek başına ilerliyor ve direğin dibine varıyor.", VINC, TIRMANMA),
("Geçen yazdan kalan parçaları söküyor, kameraları temizliyor, istasyondan örnekler topluyor.", ("MIR", "He disassembled equipment used in building the Sofora girder in July 1991, then cleaned the cameras on Kvant"), ("MIR", "he collected samples of solar cells")),
("İşte yeniden baştaki sahnedeyiz.", YORUM),
]),
("Neden binmiyor?", "Büyük cevap: gemi var, ama binmenin bedeli istasyon. Salyut 7 burada geri döner.",
 "Tahtanın en büyük çizimi. Ortada Mir, kapıda tek gemi. Gemi noktalı çizgiyle iner; arkasında kalan Mir'in lambaları söner ve duvarlarına Salyut 7'nin kırağısı çizilir. Sonra çizim geri alınır, lambalar yeniden yanar.", [
("Başının üstünde artık olmayan bir ülkenin bayrağı, arkasında onu eve götürebilecek bir gemi.", BAYRAK, GEMI),
("Mahsur değil.", MAHSUR),
("NASA'nın Mir tarihçesi, mahsur kaldığını yazan haberler için açıkça \"elbette yanlıştı\" diyor.", MAHSUR),
("Peki o gemiye binseydi ne olurdu?", YORUM),
("Kapıda tek bir gemi var, içeride iki kişi.", GEMI, VARDIYA),
("Krikalev tek başına giderse Volkov yukarıda gemisiz kalır.", YORUM),
("İkisi birlikte giderse Mir boş kalır.", YORUM),
("Aslında bunu daha önce bir kez yapmışlardı.", ("MIR", "Rather than handing over to another Principal Expedition crew, the Donbass cosmonauts would mothball Mir and return to Earth at the end of their stint")),
("1989'da yine Volkov ile Krikalev, bir arkadaşlarıyla birlikte Mir'i boş bırakıp dönmüştü.", ("MIR", "Volkov, Krikalev, and Polyakov then loaded Soyuz-TM 7 with experiment results and film and returned to Earth"), ("MIR", "April 26-August 25, 1989")),
("İstasyon yeni ekibini 4 ay boş beklemişti.", ("MIR", "April 26-August 25, 1989"), HESAP),
("Ama o zaman Mir 3 yaşındaydı.", HESAP, ("MIR", "by this time 6 years old")),
("Şimdi 6 yaşında, yorgun ve durmadan tamir istiyor.", ("MIR", "by this time 6 years old, could no longer be mothballed"), HESAP),
("O bahar, Krikalev'in çalıştığı Energia'dan bir yetkili durumu açık açık anlatıyor.", ("MIR", "NPO Energia representative B. Chertok stated"), ("ESA", "Joined NPO Energia in 1981")),
("Söylediğine göre Mir'in içinde kimse kalmazsa, istasyon 2 ay içinde sonsuza kadar uykuya dalar.", UYKU),
("Yani Salyut 7'nin karanlığı, kırağı tutmuş duvarları ve ölü pilleri.", KIRAGI),
("Bu kez bir kurtarma uçuşuna para bulunur muydu, onu da kimse bilmiyor.", YORUM),
("Krikalev'in o gün ne düşündüğünü biz de bilemeyiz.", YORUM),
("Ama o kaldı ve sonucunu biliyoruz: Mir'in ışıkları yanmaya devam etti.", ("MIR", "Avdeyev and Solovyov moved the VDU to the work site and prepared the Sofora girder on September 3")),
]),
("Doğru adam", "Gerilimi çöz: beklenen kişi gelir, kahraman eve döner, ama döndüğü yer değişmiştir.",
 "Soyuz'un yanında dolan bir takvim. Kapı ikinci kez açılır, 6. bölümdeki noktalı siluet bu kez dolu çizgiyle içeri girer. Kapsül paraşütle iner, indiği yerin üstüne yeni bir ülke adı yazılır.", [
("Yalnız bu bekleyiş sonsuza kadar süremez.", ("SOYUZ", "neared the end of its rated endurance")),
("Kapıdaki geminin de bir ömrü var: Bu tip bir Soyuz, istasyona bağlı hâlde en az 180 gün kalabiliyor.", ("SOYUZ", "the Soyuz-TM, which can stay with a station for at least 180 days")),
("Mart geldiğinde o günlerin sonuna yaklaşılıyor.", HESAP),
("17 Mart'ta Dünya'dan bir gemi kalkıyor, iki gün sonra kapıya yanaşıyor.", ("MIR", "Soyuz-TM 14, March 17-August 10, 1992"), ("MIR", "March 19-25, 1992 Soyuz-TM 14 arrives")),
("Kapak açılıyor.", YORUM),
("Bu kez içeri giren doğru adam: Aleksandr Kaleri, 5 aydan uzun bir gecikmeyle.", ("SOYUZ", "Launch crew—Alexandr Viktorenko, Alexandr Kaleri, Klaus-Dietrich Flade"), HESAP),
("6 gün sonra Krikalev, aylardır kapıda bekleyen o gemiye nihayet biniyor.", ("SOYUZ", "Landing crew—Alexandr Volkov, Sergei Krikalev, Klaus-Dietrich Flade/ Germany"), HESAP),
("25 Mart 1992'de Kazakistan'a iniyor.", ("SOYUZ", "Soyuz-TM 13 October 2, 1991-March 25, 1992"), KAZAK),
("Yaklaşık 5 ay için çıkmış, 311 gün kalmıştı.", ("SOYLESI", "311 I think, was the count on that mission"), HESAP),
("Bir yıl önce kendi ülkesi olan bu topraklarda, inişte kullanılan havaalanları ve helikopterler için artık 15.000 dolar kira ödeniyor.", ("MIR", "NPO Energia paid Kazakh authorities $15,000 in rents for airports and helicopters during the recovery operation"), KAZAK),
("Uzaya bir Sovyet vatandaşı olarak gitmişti, yeryüzüne bir Rusya vatandaşı olarak döndü.", ("NASA-60", "He returned to Earth as a Russian citizen on March 25, 1992")),
]),
("Işıkları kim yaktı?", "Halkayı kapat: bayrak parçalanmış, ama ışık yanıyor. Son sahne, yeni bir istasyonun karanlığı.",
 "Direğin ucunda lime lime bayrak. Sonra tahtada yalnızca karanlık bir oda. Bir el düğmeye uzanır, bütün oda sarıya boyanır ve üç kişi görünür. Uzaktan bakınca küçük istasyonun penceresi yıldız gibi yanar.", [
("Geriye direğin ucundaki bayrak kaldı.", SOKUM),
("Eylül 1992'de başka bir ekip dışarı çıkıp onu söktüğünde, ortada yalnızca parçaları kalmıştı.", SOKUM, ("MIR", "July 27, 1992-February 2, 1993")),
("Güneş ışınları ve uzaydaki minik çarpmalar onu lime lime etmişti.", ("MIR", "It had been reduced to shreds by UV degradation and orbital debris and meteoroid impacts")),
("Altındaki istasyon ise çalışıyordu.", ("MIR", "Avdeyev and Solovyov moved the VDU to the work site and prepared the Sofora girder on September 3")),
("Krikalev uzaya yeniden çıktı, hem de bu kez bir Amerikan uzay mekiğiyle.", ("NASA-60", "Sergei Krikalev became the first Russian cosmonaut to fly on the U.S. Space Shuttle")),
("Sonra 2000 yılının sonunda, iki arkadaşıyla yepyeni bir istasyonun kapısından girdi: Uluslararası Uzay İstasyonu.", ("SOYLESI", "at the end of the year 2000, we flew Expedition 1")),
("Orada uzun süre yaşayacak ilk ekip onlardı.", ("SOYLESI", "essentially setting the stage for continuous human presence")),
("İçerisi bomboştu, bir masa bile yoktu ve sistemlerin çoğu kapalıydı.", ("SOYLESI", "when we came to the station everything was empty"), ("SOYLESI", "even table was not there"), ("SOYLESI", "most of the system were in off mode")),
("Işıkları yaktılar.", ISIK),
("Krikalev o anda aklından geçeni yıllar sonra anlattı.", ISIK),
("Bu ışıkları ilk kez biz yakıyoruz, diye düşünmüş, belki de artık uzun, çok uzun bir süre yanacaklar.", ISIK, ("SOYLESI", "would be on for a long, long period of time")),
("Haklı çıktı: 20 yıl sonra o istasyonda hâlâ birileri yaşıyordu.", ("SOYLESI", "what stands as 20 years of continuous human presence")),
("Haberler onu uzayda mahsur kalan adam diye tanıttı.", MAHSUR),
("Oysa o, birisi gelene kadar ışıkları açık tutan adamdı.", KALERI, UYKU),
]),
]

# Yazım sözlüklerinde bulunmayan adlar.
OZEL_ADLAR = {"Krikalev", "Artsebarski", "Volkov", "Kaleri", "Aleksandr", "Anatoli", "Sergey", "Helen", "Sharman", "Salyut", "Soyuz",
              "Kremlin", "Gorbaçov", "Energia", "NASA", "Mir", "Belarus", "Leningrad", "Petersburg", "St", "Moskova"}
