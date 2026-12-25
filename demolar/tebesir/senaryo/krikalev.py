"""1. video: ülkesi dağılırken uzayda kalan Sergey Krikalev. Yapının gerekçesi ../YAPI.md dosyasında.

Her cümle: (metin, dayanak, ...). Dayanak YORUM (anlatım, bilgi iddiası değil), HESAP (hesap_krikalev.py) ya da
(kaynak kodu, kaynakta aynen geçen cümle parçası). Denetim, alıntının kaynakta gerçekten geçtiğini sınar.
"""
from hesap_krikalev import SOYLENEN  # noqa: F401  (denetim okur)

BASLIK = "Ülkesi Dağılırken Neden Uzayda Kaldı?"
BASLIK_ADAYLARI = ["Uzaydayken Ülkesi Yok Olan Adam", "Uzayda Unutulan Adam Aslında Unutulmadı", "Ülkesi Yok Olurken Kapıdaki Gemiye Neden Binmedi?"]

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
    "NASA-88": ("NASA, 20 Years Ago: STS-88", "https://www.nasa.gov/history/20-years-ago-sts-88-adds-unity-to-iss/", None),
    "VUCUT": ("NASA, The Human Body in Space", "https://www.nasa.gov/humans-in-space/the-human-body-in-space/", None),
    "ESA": ("ESA, Krikalev'in özgeçmişi", "https://www.esa.int/Science_Exploration/Human_and_Robotic_Exploration/Eneide_-_Vittori_mission/Sergei_Konstantinovich_Krikalev", None),
    "ABD": ("ABD Dışişleri Bakanlığı Tarih Ofisi, The Collapse of the Soviet Union", "https://history.state.gov/milestones/1989-1992/collapse-soviet-union", None),
    "ZAK": ("A. Zak, RussianSpaceWeb: Mir in 1991", "https://russianspaceweb.com/mir_1991.html", None),
}

BAYRAK = ("MIR", "They also attached a Soviet flag in a metal frame to the top of the girder")
KREMLIN = ("ABD", "On December 25, 1991, the Soviet hammer and sickle flag lowered for the last time over the Kremlin")
MAHSUR = ("MIR", "Western news agencies had reported that Krikalev was stranded on Mir, though this was of course incorrect")
GEMI = ("ZAK", "a fresh Soyuz TM-13 spacecraft remained docked to the station, serving as a return vehicle for the crew")
KALERI = ("MIR", "his replacement, Alexandr Kaleri, was bumped from the Soyuz-TM 13 flight to make way for Toktar Aubakirov")
KABUL = ("ESA", "In July 1991, Krikalev agreed to stay on Mir as flight engineer for the next crew")
KARARMA = ("MIR", "A computer in the orientation system had failed, preventing the solar arrays from tracking on the Sun, and causing Mir to drain its batteries")
SENSOR = ("MIR", "a sensor had failed in the solar array pointing system, preventing the batteries from recharging")
KIRAGI = ("MIR", "Frost covered the walls and apparatus")
UYKU = ("MIR", "“doze off forever” within 2 months without the attentions of a resident crew")
BOS_1989 = ("MIR", "Rather than handing over to another Principal Expedition crew, the Donbass cosmonauts would mothball Mir and return to Earth at the end of their stint")
KOSUCU = ("SOYLESI", "when you realize that your distance is much longer, you have to change mindset and actually pace for your activity")
VARDIYA = ("MIR", "Volkov arrived on Soyuz-TM 13 to replace Artsebarski")
KAZAK = ("SOYUZ", "Krikalev launched from the Kazakh Soviet Socialist Republic of the Soviet Union, and landed in independent Kazakhstan")

# (bölüm adı, iskeletteki görevi, tahtadaki çizim, cümleler)
BOLUMLER = [
("Direğin tepesindeki bayrak", "Yakalayan giriş: sahnenin içinde başla, herkesin bildiği hikâyeyi çevir, soruyu sor, tahmin yaptır.",
 "Altta Dünya'nın kavisi, üstünde Mir. İstasyondan uzun bir direk yükselir, tepesine kırmızı bayrak çizilir. Yanda kapıya bağlı küçük bir gemi belirir ve yanına soru işareti konur.", [
("27 Temmuz 1991, Dünya'nın yaklaşık 400 kilometre üstü.", ("MIR", "On July 27 the cosmonauts added the last six segments to the Sofora girder"), ("MIR", "June 1- August 15, 1991"), HESAP),
("İki kozmonot, Mir uzay istasyonunun dışında, 14,5 metrelik bir direğin ucunda çalışıyor.", ("MIR", "Sofora was to be a 14.5-m girder extending from Kvant")),
("Direğin tepesine bir Sovyet bayrağı takıyorlar.", BAYRAK),
("Bu iş planda yok, buna kendileri karar vermişler.", ("MIR", "This was not planned in advance; the cosmonauts decided independently to attach the flag")),
("5 ay sonra, Kremlin'deki Sovyet bayrağı son kez indirilecek.", KREMLIN, HESAP),
("Yukarıdaki ise direkte kalacak, onu takanlardan biri de hâlâ uzayda olacak.", ("MIR", "They also removed the remnants of the Soviet flag placed on the mast during its assembly in 1991"), VARDIYA),
("Adı Sergey Krikalev.", ("MIR", "Krikalev remained on board Mir while Artsebarski returned to Earth in Soyuz-TM 12")),
("O günlerde haberler, onun uzayda mahsur kaldığını söylüyordu.", MAHSUR),
("Bugün bile uzayda unutulan adam diye anlatılıyor.", YORUM),
("Oysa istasyona bağlı bir gemi, onu eve götürmek için kapıda bekliyordu.", GEMI),
("O zaman asıl soru şu: Ülkesi dağılırken, kapıdaki gemiye neden binmedi?", YORUM),
("Yasak mıydı, gemi mi bozuktu, yoksa kendisi mi istemedi?", YORUM),
("Tahminini aklında tut, çünkü cevabın bir parçası, bu uçuştan 6 yıl önce donmuş bir istasyonda saklı.", HESAP, KIRAGI),
]),
("Uzayda sessizlik neden kötü haber?", "Kahramanı ve yeri tanıt, ama bunu bir arıza anının içinde yap.",
 "Mir'in kesiti: birbirine takılı silindirler, içinde vantilatörler ve ses dalgaları. Dalgalar bir anda düzleşir, lambalar söner, paneller Güneş'ten başka yöne bakar.", [
("Krikalev bir mühendis, boş zamanlarında akrobasi uçağı uçuruyor.", ("ESA", "He enjoys swimming, skiing, cycling, aerobatic flying, and amateur radio"), ("ESA", "Received a mechanical engineering degree")),
("Doğduğu şehrin adı Leningrad.", ("ESA", "in Leningrad (now St. Petersburg)")),
("Bugün haritada o adı bulamazsın, çünkü şehir artık St. Petersburg.", ("ESA", "in Leningrad (now St. Petersburg)")),
("Mayıs 1991'de Soyuz adlı gemiyle Mir'e ikinci kez gidiyor.", ("NASA-11", "Soyuz TM-12 launched on May 19, 1991, with Krikalev as flight engineer"), ("MIR", "Sergei Krikalev (on his second visit to the station)")),
("Yanında komutan Anatoli Artsebarski ile Britanyalı Helen Sharman var.", ("ESA", "Commander Anatoly Artsebarsky, and British astronaut Helen Sharman")),
("Sharman bir hafta sonra eve dönecek, Krikalev ise ekimde.", ("ESA", "Sharman returned to Earth with the previous crew after one week"), ("MIR", "Sergei Krikalev was to have returned to Earth in October 1991")),
("Yeni evi gürültülü bir yer, çünkü vantilatörler ve pompalar hiç durmadan çalışıyor.", ("MIR", "the customary 75 decibels as fans, circulating pumps, and other equipment")),
("21 Mayıs'ta bu gürültü birden azalıyor.", ("MIR", "During a communication session with a British girls’ school on May 21"), ("MIR", "Late that day the level of background noise on the station suddenly fell")),
("Işıklar solmaya başlıyor.", ("MIR", "The lights began to fade")),
("İstasyonu yönlendiren sistemde bir bilgisayar bozulmuş, güneş panelleri artık Güneş'i takip edemiyor.", KARARMA),
("Paneller Güneş'i görmezse piller boşalır, piller biterse istasyondaki her şey durur.", KARARMA, ("MIR", "Salyut 7 had quickly run down its batteries, shutting down all its systems")),
("Bu kez korkulan olmuyor.", YORUM),
("Mir yeniden gün ışığına çıkınca istasyonu çevirip pilleri dolduruyorlar.", ("MIR", "When it reentered sunlight, the station was turned to recharge its batteries")),
("Peki içeride hiç kimse olmasaydı?", YORUM),
("Krikalev bu sorunun cevabını biliyordu, çünkü yıllar önce tam o işin içindeydi.", ("NASA-60", "he worked on the rescue mission team")),
]),
("Boş bir istasyona ne olur?", "Cevabın anahtarını erkenden ver: insansız kalan istasyon ölür.",
 "Karanlıkta yavaşça dönen Salyut 7, panelleri rastgele yönlerde. Kapı açılır: duvarlarda kırağı, kürk şapkalı iki kozmonot. Sonra dört kutuluk zincir: sensör, panel, pil, donma.", [
("1985'te Salyut 7 adlı Sovyet uzay istasyonu bozuldu ve sustu.", ("NASA-60", "When the Salyut-7 space station failed in 1985"), ("MIR", "accounting for the break in radio contact")),
("İçinde kimse yoktu.", ("MIR", "As the Pamirs approached the inert station")),
("Krikalev kurtarma ekibindeydi.", ("NASA-60", "he worked on the rescue mission team")),
("Kontrolden çıkmış istasyona nasıl kenetlenileceğini ve onarımın nasıl yapılacağını hazırlayanlardan biriydi.", ("NASA-60", "developing procedures for docking with the uncontrolled station and for repairing the station")),
("Kozmonotlar oraya vardığında istasyon yavaşça dönüyordu, panelleri rastgele yönlere bakıyordu.", ("MIR", "its solar arrays were pointing randomly as it rolled slowly about its long axis")),
("Mesafeyi elde tutulan bir lazerle ölçtüler, çevresinde bir tur attılar ve kenetlendiler.", ("MIR", "They used a handheld laser range finder to judge their distance, and conducted a fly-around inspection")),
("Bir Soyuz, ilk kez çalışmayan bir istasyona bağlanıyordu.", ("MIR", "the first time a Soyuz docked with an inactive station")),
("Kapıyı açtıklarında duvarların kırağıyla kaplandığını gördüler.", KIRAGI),
("İçeri kürklü şapkalarla girdiler.", ("MIR", "The cosmonauts wore winter garb, including fur-lined hats, as they entered the station")),
("8 pilin hepsi ölmüştü, 2'si kullanılamaz hâldeydi.", ("MIR", "Of the eight batteries, all were dead, and two were destroyed")),
("Peki koca bir istasyonu ne dondurmuştu?", YORUM),
("Tek bir sensör.", SENSOR),
("Sensör bozulunca piller dolmadı, piller bitince ısıtıcılar da dahil her şey kapandı.", SENSOR, ("MIR", "shutting down all its systems"), ("MIR", "On June 10 they turned on the air heaters")),
("Dünya'daki ekip bunu göremedi bile, çünkü telsizde de bir arıza vardı.", ("MIR", "A telemetry radio problem prevented the TsUP from detecting the problem")),
("Mir'de ışıkların solduğu o gün de sorun aynı yerdeydi: panelleri Güneş'e çevirmek.", KARARMA, SENSOR),
("Arada tek bir büyük fark vardı.", YORUM),
("Mir'in içinde, istasyonu çevirecek insanlar vardı.", ("MIR", "When it reentered sunlight, the station was turned to recharge its batteries")),
("Bunu aklında tut, birazdan kapıdaki gemiye dönerken lazım olacak.", YORUM),
]),
("Dönüş koltuğu kime gitti?", "Üçüncü dakikada yeni bir merak: koltuk bilmecesi. İlk sebep burada çıkar.",
 "Üç koltuklu küçük bir kapsül, yanında dört kişi. Koltuklar teker teker dolar, Kaleri dışarıda kalır. Köşede 7 milyon dolarlık bilet.", [
("Yaz boyunca Krikalev ile Artsebarski 6 kez uzay yürüyüşüne çıktı.", ("ESA", "During the summer, they conducted six EVA's")),
("Baştaki o uzun direği de bu yürüyüşlerde kurdular.", ("MIR", "On July 23 the Ozons added 11 segments to the Sofora girder")),
("Bayrağı taktıkları gün komutanın vizörü buğulandı, kapıya dönmesine Krikalev yardım etti.", ("MIR", "visor For Icon Key, see page 76 131 Mir Hardware Heritage fogged up from exertion, but Krikalev was able to help him back to the Kvant 2 hatch")),
("Aynı ay uçuş planı değişti.", KABUL),
("Para azalmıştı, sıradaki 2 uçuş 1 uçuşa indirildi.", ("ESA", "the next two planned flights had been reduced to one"), ("MIR", "moves to cut costs had forced modifications to his mission")),
("Yani sonbaharda ekip taşıyan tek bir gemi gelecekti ve içinde yalnızca üç koltuk vardı.", ("SOYUZ", "Launch crew—Alexandr Volkov, Toktar Aubakirov/Kazakhstan, Franz Viehboeck/Austria")),
("İlk koltuk yeni komutanındı.", ("MIR", "Veteran Russian cosmonaut Alexandr Volkov commanded")),
("İkinci koltuk Avusturya'nındı, bunun için 7 milyon dolar ödemişti.", ("MIR", "The Austrians paid $7 million to fly Viehboeck")),
("Üçüncü koltuk ise Kazakistanlı bir kozmonota verildi.", KALERI),
("Bunda siyasetin de payı vardı, çünkü roketlerin kalktığı Baykonur üssü Kazakistan'daydı.", ("MIR", "to encourage newlyindependent Kazakhstan to continue to permit launchings from Baikonur Cosmodrome")),
("Böylece Krikalev'in yerini alacak mühendise koltuk kalmadı.", KALERI),
("Adı Aleksandr Kaleri, bu ismi unutma, çünkü geri gelecek.", KALERI),
("Kazakistanlı kozmonot uzun bir görev için eğitilmemişti, yani nöbeti o devralamazdı.", ("NASA-11", "who had not been trained for a long-duration mission")),
("Krikalev'den bir nöbet daha kalması istendi, o da kabul etti.", ("ZAK", "was asked to remain on Mir for an extra long-term"), KABUL),
("İşte ilk sebep bu: Yerine geçecek kişi henüz gelmemişti.", KALERI),
]),
("Bitiş çizgisi ileri taşınırsa ne yaparsın?", "Kahramanın kendi sözü: kararın bedelini hissettir.",
 "Koşu pisti ve bitiş çizgisi; bir el çizgiyi silip çok ileriye yeniden çizer. Altında zayıflayan bir kemiğin üç hâli.", [
("Krikalev yıllar sonra bu değişikliği NASA'ya bir koşucuyla anlattı.", ("SOYLESI", "it reminds me how if a sportsman is, running five miles")),
("Diyelim ki 8 kilometre koşacaksın.", HESAP, ("SOYLESI", "running five miles")),
("Gücünü öyle harcarsın ki bitiş çizgisine geldiğinde geriye hiçbir şey kalmaz.", ("SOYLESI", "you should come to the final line with no extra things")),
("Uçuşun başında o da böyle çalışmış, uzay yürüyüşlerinin yanına bir sürü de deney sığdırmıştı.", ("SOYLESI", "about the same approach I used for the flight"), ("SOYLESI", "So, we did a lot of interesting experiments")),
("Şimdi yolun ortasında birinin çizgiyi çok daha ileriye taşıdığını düşün.", YORUM),
("Krikalev'e göre o anda önce kafanı değiştirmen, sonra gücünü yeniden paylaştırman gerekir.", KOSUCU),
("Bir şeyi daha anlatıyor: Uçuşun başında yanındakine ve yerdeki ekibe güvenirsin.", ("SOYLESI", "in the beginning you rely more on your partner, you rely on the ground")),
("Zamanla, kimse yardım edemese bile sorunu kendin çözecek hâle gelirsin.", ("SOYLESI", "able to face the problem and solve the problem even if nobody can help you")),
("Üstelik uzayda beklemek, evde beklemeye benzemez.", YORUM),
("NASA'ya göre yük taşıyan kemikler uzayda her ay ortalama yüzde 1 ile yüzde 1,5 arasında yoğunluk kaybediyor.", ("VUCUT", "weight-bearing bones lose on average 1% to 1.5% of mineral density per month during spaceflight")),
("Doğru beslenmez ve egzersiz yapmazsan kasların da hızla erir.", ("VUCUT", "Without the proper diet and exercise routine, astronauts also lose muscle mass in microgravity faster than they would on Earth")),
("Krikalev yola yaklaşık 5 ay için çıkmıştı.", HESAP, ("MIR", "Sergei Krikalev was to have returned to Earth in October 1991")),
("Sonunda bu süre 2 katına çıkacaktı.", HESAP),
("Ve o bu uzun koşuya hazırlanırken, aşağıda ülkesi sallanmaya başladı.", YORUM),
]),
("Bir ülke dağılırken uzayda ne duyulur?", "Gerilim: tarih aşağıda akar, istasyon dönmeye devam eder.",
 "Ortada Mir, iki yanda iki yayın kulesi: biri televizyon, biri radyo. Altta Sovyetler Birliği haritası parça parça ayrılır. Sağda takvim yaprakları: ağustos, ekim, aralık.", [
("Ağustos 1991'de sertlik yanlısı komünistler, Sovyet lideri Gorbaçov'a karşı darbeye kalkıştı.", ("ABD", "August 1991 coup against Gorbachev sealed the fate of the Soviet Union. Planned by hard-line Communists")),
("Görev kontrol merkezi o günlerde istasyona hem Sovyet televizyonunu hem Rus radyosunu aktardı.", ("MIR", "the TsUP relayed broadcasts of Soviet Central TV (pro-coup) and Russian Radio (anti-coup) to the Ozons")),
("Televizyon darbeyi destekliyordu, radyo ise karşıydı.", ("MIR", "Soviet Central TV (pro-coup) and Russian Radio (anti-coup)")),
("Yani yukarıdaki iki adam, aynı günü birbirine zıt iki hikâyeden dinledi.", YORUM),
("Darbe birkaç gün içinde çöktü.", ("MIR", "Progress-M 9 was launched as the coup attempt fell apart, on August 21")),
("Bir Moskova Radyosu muhabirine göre istasyonu boşaltmak o günlerde hiç düşünülmedi.", ("MIR", "He stated that there were never any plans to abandon the station during the coup")),
("Böyle bir plan vardı, ama yalnızca Dünya'da büyük bir savaş çıkarsa diye.", ("MIR", "such provisions existed in the event of the outbreak of a major war on Earth")),
("Birkaç gün sonra, 27 Ağustos'ta, Krikalev uzayda 33 yaşına girdi.", ("ESA", "Born 27 August 1958"), HESAP),
("Ekimde yeni gemi geldi, Artsebarski eve döndü, yerine komutan Aleksandr Volkov geçti.", VARDIYA),
("Bu ayrıntı çoğu zaman atlanıyor: Krikalev yukarıda tek başına değildi.", VARDIYA),
("Aralık ayında Rusya, Ukrayna ve Belarus'un liderleri yeni bir topluluk kurdu, bu fiilen Sovyetler Birliği'nin sonuydu.", ("ABD", "In early December, Yeltsin and the leaders of Ukraine and Belarus met in Brest to form the Commonwealth of Independent States (CIS), effectively declaring the demise of the Soviet Union")),
("25 Aralık'ta Gorbaçov istifa etti ve Kremlin'deki bayrak indirildi.", KREMLIN, ("ABD", "Earlier in the day, Mikhail Gorbachev resigned his post as president of the Soviet Union")),
("Krikalev'in uzaya çıktığı yer artık başka bir ülkeydi: bağımsız Kazakistan.", KAZAK),
("O ise günde yaklaşık 16 tur atarak Dünya'nın çevresinde dönmeye devam etti.", HESAP),
("Haritaya bakan biri o kış yeni sınırlar görüyordu.", YORUM),
("Krikalev'in pencereden gördüğü ise başkaydı, bunu ilk uçuşunda fark etmişti.", ("SORU", "I remember from my first flight, when you look down")),
("Haritada sınırlar vardır, ama uzaydan bakınca yalnızca nehirler, dağlar, kıyılar ve ormanlar görünür.", ("SORU", "But in space, you have no borders. You have only the natural rivers, mountains, beaches, forests")),
]),
("Kapıdaki gemiye neden binmedi?", "Videonun büyük sahnesi: yanlış bilinen düzelir, asıl sebep Salyut 7 ile birleşir.",
 "Tahtanın ana çizimi: Mir'in büyük kesiti, içinde iki kişi, kapıda Soyuz. İki ok: biri Dünya'ya iner, öbürü boş kalan istasyona gider ve üstüne 2. bölümdeki kırağı yeniden çizilir.", [
("Artık baştaki soruya cevap verebiliriz.", YORUM),
("Batılı haber ajansları Krikalev'in Mir'de mahsur kaldığını yazmıştı.", MAHSUR),
("NASA'nın Mir tarihçesi bu haberler için şöyle diyor: Bu elbette yanlıştı.", MAHSUR),
("Çünkü Volkov'u getiren Soyuz hâlâ kapıdaydı.", GEMI),
("Gemi sağlamdı, nitekim sonunda eve onunla dönecekti.", ("SOYUZ", "Landing crew—Alexandr Volkov, Sergei Krikalev, Klaus-Dietrich Flade/ Germany")),
("İki kişiydiler, binip inebilirlerdi.", GEMI, VARDIYA),
("Ama indikleri anda Mir boş kalacaktı.", YORUM),
("Şimdi Salyut 7'yi hatırla, kırağı tutmuş duvarları ve ölmüş pilleri.", KIRAGI),
("Burada dürüst olalım: Mir daha önce de boş kalmıştı.", BOS_1989),
("Hem de onu boş bırakanlar arasında Volkov ile Krikalev vardı.", ("MIR", "Volkov, Krikalev, and Polyakov then loaded Soyuz-TM 7 with experiment results and film and returned to Earth")),
("1989'da istasyonu ekipsiz çalışmaya hazırlayıp inmişler, Mir 4 ay boş beklemişti.", ("MIR", "On April 10 Soviet reports had the cosmonauts beginning the process of preparing Mir for unmanned operation"), ("MIR", "April 26-August 25, 1989"), HESAP),
("Peki aynı şeyi neden bir daha yapmadılar?", YORUM),
("Çünkü Mir artık o günkü Mir değildi.", UYKU),
("1991 biterken, istasyonu yönünde tutan 12 cihazdan 5'i çalışmıyordu.", ("MIR", "(5 of Mir’s total of 12) had failed"), ("MIR", "The cosmonauts ended 1991 by replacing storage batteries")),
("Yılın son günleri pil değiştirmek ve tamir yapmakla geçti.", ("MIR", "The cosmonauts ended 1991 by replacing storage batteries and conducting ongoing repairs on the complex")),
("1992 baharında, Krikalev'in çalıştığı Energia'nın temsilcisi Çertok durumu açıkça söyledi.", ("MIR", "March 25-April 21, 1992"), ("MIR", "NPO Energia representative B. Chertok stated that the Mir station, by this time 6 years old, could no longer be mothballed"), ("ESA", "Joined NPO Energia in 1981")),
("İstasyon artık uyutulamazdı: İçinde ekip olmazsa Mir, 2 ay içinde sonsuza kadar uykuya dalardı.", UYKU, ("MIR", "could no longer be mothballed")),
("Demek ki kapıdaki geminin bir bedeli vardı.", YORUM),
("Sen eve dönersin, ama arkanda bıraktığın istasyon ölebilir.", UYKU),
("Krikalev'in aklından ne geçtiğini bilemeyiz.", YORUM),
("Ama kayıtlarda unutulmuş biri yok: Ondan kalması istendi ve o kabul etti.", KABUL, MAHSUR, ("ZAK", "was asked to remain on Mir")),
]),
("Bu bekleyiş ne kadar sürebilirdi?", "Geri sayım: geminin ömrü azalır, para biter, yedek mühendis yoldadır.",
 "Soyuz'un yanında 180 kutuluk bir takvim, kutular dolar. Altında üç küçük sahne: susan anten, grev yapan kontrolörler, kapıda kalan Volkov. Sonunda Kaleri'nin adı yeniden yazılır.", [
("Bekleyişin de bir sınırı vardı, çünkü kapıdaki gemi sonsuza kadar dayanmazdı.", ("SOYUZ", "As a resident crew’s Soyuz neared the end of its rated endurance")),
("Bu tip bir Soyuz, istasyona bağlı hâlde en az 180 gün kalabiliyordu.", ("SOYUZ", "the Soyuz-TM, which can stay with a station for at least 180 days")),
("Yani takvim işliyordu: Yeni ekip bahara kadar gelmeliydi.", HESAP),
("Bu arada aşağıda para da bitiyordu.", ("MIR", "to save funds")),
("İstasyonla haberleşmeyi sağlayan takip gemileri tasarruf için görevden çekilmişti.", ("MIR", "the fleet of ocean-going tracking ships in place since the early 1960s was phased out of Mir operations to save funds")),
("Şubat ortasında Mir, günde 9 saate kadar kontrol merkeziyle bağlantı kuramıyordu.", ("MIR", "By mid-February, Mir was spending up to 9 hrs each day out of touch with the TsUP")),
("Bir kargo gemisi istasyona yaklaşırken, uçuş kontrolörleri daha yüksek ücret için grevdeydi.", ("MIR", "During its approach to the station, flight controllers in the TsUP were on strike for higher rates of pay")),
("Yine de kenetlenmeye engel olmadılar, yük yerine ulaştı.", ("MIR", "but they did not interfere with the docking")),
("20 Şubat'ta Krikalev ile Volkov uzay yürüyüşü için kapıyı açtı.", ("MIR", "On February 20 Volkov and Krikalev opened the Kvant 2 EVA hatch")),
("Daha işin başında Volkov'un giysisindeki ısı sistemi bozuldu, kapının yakınında kalmak zorundaydı.", ("MIR", "The heat exchanger on Volkov’s Orlan-DMA spacesuit failed"), ("MIR", "Volkov remained near the hatch")),
("Krikalev istasyonun üstünde tek başına ilerledi ve işe devam etti.", ("MIR", "then Krikalev clambered down Kvant 2 and over the hull to Kvant")),
("Bu, onun bir yıldan kısa sürede yedinci uzay yürüyüşüydü.", ("MIR", "Krikalev’s seventh EVA in less than a year")),
("17 Mart'ta, aylardır beklenen gemi sonunda kalktı.", ("MIR", "Soyuz-TM 14, March 17-August 10, 1992")),
("İçinde sana unutma dediğim isim vardı: Aleksandr Kaleri.", ("SOYUZ", "Launch crew—Alexandr Viktorenko, Alexandr Kaleri, Klaus-Dietrich Flade")),
("Koltuğunu kaybeden mühendis gelmiş, Krikalev'in nöbeti bitmişti.", KALERI),
]),
("Döndüğünde onu ne bekliyordu?", "Ödül sahnesi: iniş ve küçük, şaşırtıcı sonuçlar.",
 "Paraşütle inen kapsül. Altında ikiye bölünmüş bir harita: aynı yer, iki ayrı ülke adı. Yanda iki saat, birinin ibresi kıl payı geride.", [
("25 Mart 1992'de Krikalev ile Volkov, bir Alman konukla birlikte o gemiye bindi.", ("SOYUZ", "Landing crew—Alexandr Volkov, Sergei Krikalev, Klaus-Dietrich Flade/ Germany"), ("SOYUZ", "Soyuz-TM 13 October 2, 1991-March 25, 1992")),
("Gemi istasyona bağlı tam 175 gün geçirmişti.", ("SOYUZ", "Spent 175 days docked to Mir")),
("Krikalev ise 311 gün uzayda kalmış, Dünya'nın çevresinde yaklaşık 4.800 tur atmıştı.", ("SOYLESI", "311 I think, was the count on that mission"), HESAP),
("Sovyetler Birliği'nden kalkmıştı, bağımsız Kazakistan'a indi.", KAZAK),
("Eve dönmenin bile faturası vardı: Havaalanları ve helikopterler için Kazakistan'a 15.000 dolar kira ödendi.", ("MIR", "NPO Energia paid Kazakh authorities $15,000 in rents for airports and helicopters during the recovery operation")),
("Bir yıl önce kendi ülkeleri olan yerde artık kiracıydılar.", KAZAK),
("Uzun uçuşlardan dönenler ayağa kalkınca tansiyonunu koruyamayabilir, başı dönebilir, hatta bayılabilir.", ("VUCUT", "they are unable to maintain their blood pressure when standing up, which can lead to lightheadedness and fainting")),
("Zaman bile onun için biraz farklı akmıştı.", HESAP),
("Einstein'a göre hızlı giden bir saat yavaşlar, Dünya'dan uzaktaki bir saat ise hızlanır.", HESAP),
("Mir'de hızın etkisi daha büyüktü.", HESAP),
("Hesapladık: Krikalev bu yolculukta, Dünya'da kalanlardan saniyenin binde 8'i kadar az yaşlandı.", HESAP),
("Sovyet vatandaşı olarak gitmiş, Rusya vatandaşı olarak dönmüştü.", ("NASA-60", "He returned to Earth as a Russian citizen on March 25, 1992")),
]),
("Bayrağa ne oldu?", "Halkayı kapat: ilk sahneye dön, cevabı bir cümlede söyle, izleyiciye tek soru bırak.",
 "İlk sahnedeki direk yeniden çizilir, bayrak bu kez lime lime. Yanında yeni istasyonun kapısı; iki el aynı kolu tutar.", [
("Şimdi baştaki direğe dönelim.", YORUM),
("Eylül 1992'de başka bir ekip dışarı çıktı ve bayraktan geriye kalanları söktü.", ("MIR", "They also removed the remnants of the Soviet flag placed on the mast during its assembly in 1991"), ("MIR", "July 27, 1992-February 2, 1993")),
("Güneş'in morötesi ışığı ve uzaydaki minik çarpmalar onu paramparça etmişti.", ("MIR", "It had been reduced to shreds by UV degradation and orbital debris and meteoroid impacts")),
("Bayrak dayanmamıştı, ama altındaki istasyon hâlâ çalışıyordu.", ("MIR", "Avdeyev and Solovyov moved the VDU to the work site and prepared the Sofora girder on September 3")),
("Çünkü içinde hep biri vardı.", ("MIR", "without the attentions of a resident crew")),
("Birkaç yıl sonra Amerikalı astronotlar bile orada yaşadı.", ("NASA-60", "when Shannon Lucid was a Mir resident")),
("Krikalev 1994'te, Amerikan uzay mekiğiyle uçan ilk Rus kozmonot oldu.", ("NASA-60", "Sergei Krikalev became the first Russian cosmonaut to fly on the U.S. Space Shuttle"), ("NASA-60", "February 3, 1994")),
("1998'de ise bugünkü Uluslararası Uzay İstasyonu'nun kapısını, Amerikalı bir astronotla yan yana açtı.", ("NASA-88", "Cabana and Krikalev opened the hatch to Unity and jointly became the first two people to enter the ISS"), ("NASA-60", "STS-88 (December 4-15, 1998)")),
("Yani Krikalev uzayda unutulmadı.", MAHSUR),
("Kaldı, çünkü yerine geçecek kişi gelmemişti ve birinin ışıkları açık tutması gerekiyordu.", KALERI, UYKU),
("Kapıda seni eve götürecek bir gemi beklerken, sen kalır mıydın?", YORUM),
]),
]

# Yazım sözlüklerinde bulunmayan adlar.
OZEL_ADLAR = {"Krikalev", "Artsebarski", "Volkov", "Kaleri", "Aleksandr", "Anatoli", "Sergey", "Helen", "Sharman", "Salyut", "Soyuz",
              "Kremlin", "Gorbaçov", "Baykonur", "Energia", "Çertok", "NASA", "Einstein", "Mir", "Belarus"}
