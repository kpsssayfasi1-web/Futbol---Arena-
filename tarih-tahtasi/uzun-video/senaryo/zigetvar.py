"""Zigetvar 1566: Kanuni'nin ölümünün ordudan saklanması. Araştırma notları zigetvar_iskelet.md dosyasında.

Her cümle: (metin, dayanak, ...). Dayanak YORUM (anlatım, bilgi iddiası değil), HESAP (hesap_zigetvar.py) ya da
(kaynak kodu, kaynakta aynen geçen cümle parçası). Denetim, alıntının kaynakta gerçekten geçtiğini sınar.
"""
from hesap_zigetvar import SOYLENEN  # noqa: F401  (denetim okur)

BASLIK = "Kanuni Ölüydü, Arabadan Selam Veren Kimdi?"
BASLIK_ADAYLARI = ["Ölü Padişah Haftalarca Orduyu Yönetti", "Kanuni'nin Tahtının Altında Ne Saklandı?"]

ARASTIRMA = "senaryo/zigetvar_iskelet.md"  # sayfanın sonuna eklenen notlar

YORUM, HESAP = "YORUM", "HESAP"
EPA, DERGI, ISAM = "https://epa.oszk.hu/", "https://dergipark.org.tr/", "https://isamveri.org/"


def _pdf(ad: str, adres: str) -> tuple[str, str, str]:
    return ad, adres, adres


# kod: (görünen ad, sayfa, denetimin indirdiği adres)
KAYNAKLAR = {
    "FV": _pdf("P. Fodor ve Sz. Varga, Zrínyi ile Süleyman'ın ölümü (2016, Macarca)", EPA + "00600/00617/00014/pdf/EPA00617_tortenelmi_szemle_2016_2_181-202.pdf"),
    "FP": _pdf("P. Fodor ve N. Pap, In Search of the Tomb of Sultan Süleyman in Szigetvár (2018)", "https://real.mtak.hu/80878/1/062.2018.71.2.4.pdf"),
    "SEL-1": _pdf("Selânikî, sefer günlüğü, J. Thúry'nin Macarca çevirisi, 1. bölüm (1891)", EPA + "00000/00018/00056/pdf/EPA00018_hadtortenelmi_1891_060-080.pdf"),
    "SEL-2": _pdf("Selânikî, sefer günlüğü, J. Thúry'nin Macarca çevirisi, 2. bölüm (1891)", EPA + "00000/00018/00056/pdf/EPA00018_hadtortenelmi_1891_208-225.pdf"),
    "GOK": _pdf("M. T. Gökbilgin, Türk kaynaklarına göre Zigetvar (1966, Macarca)", EPA + "00000/00018/00230/pdf/EPA00018_hadtortenelmi_1966_04_793-799.pdf"),
    "YUR": _pdf("H. G. Yurdaydın, Sigetvarnâmeler (1952)", DERGI + "en/download/article-file/1654402"),
    "IPS": _pdf("M. İpşirli, Mustafa Selânikî and His History (1978)", ISAM + "pdfsbv/D00120/1978_9/1989_9_IPSIRLIM.pdf"),
    "TAH": _pdf("Erken dönem Osmanlı padişah cenazelerinde tahnit (2022)", DERGI + "en/download/article-file/2529329"),
    "PEK": _pdf("A. U. Peker ve ark., Zigetvar türbe-palankası araştırmaları 2015-2017", DERGI + "en/download/article-file/821258"),
    "PAR": _pdf("Ş. Parladır, Sigetvar Seferi Tarihi ve Nakkaş Osman (2007)", DERGI + "tr/download/article-file/152365"),
    "ONA": _pdf("A. Önal, Zâl Mahmud Paşa (2025)", DERGI + "tr/download/article-file/5198852"),
    "ONK": _pdf("H. Önkal, Kanûnî'nin Türbesi (1996)", ISAM + "pdfdrg/D057642/1996/1996_ONKAL.pdf"),
    "PAP": _pdf("N. Pap ve M. Kitanics, Research on the Türbe Complex of Suleiman the Magnificent", DERGI + "en/download/article-file/1514674"),
}

BAS = ("FV", "rögvest a szultáni sátorhoz küldte, így adva hírül a győzelmet")
CEVAP = ("FV", "az uralkodó nevében egy iratban nyugtázták az örömhír vételét, és jutalmazási listára vették mindazokat")
ORDU = ("FP", "50,000-man army")
GECE = ("FV", "a szultán szeptember 7-én hajnalban, éjjel egy óra– fél kettő körül hunyt el")
KATIP = ("FV", "aki 1553-tól szolgálta Szokollu Mehmedet és lett annak magántitkára")
KUSATMA = ("FP", "placed Szigetvár under siege on August 5, 1566")
SEHIR = ("GOK", "Mind a három rész körül volt árkolva és egyiket a másikkal hidak kötötték össze")
YOLA = ("SEL-2", "megindúltak vissza Isztambul felé")
HASAN = ("SEL-2", "ugyanolyan idős, fehér arczú, sólyom orrú, ritka szakálú, beteges színű s hajlott termetű, Haszán aga")
SELAM = ("SEL-2", "nevű szolga ült a szultáni kocsiban s jobbra és balra köszöngetett a seregnek")
BENZIYOR = ("SEL-2", "Első pillanatra is hasonlít a sahhoz")
SUPHE = ("SEL-2", "és nem kételkedett")
HERKES = ("SEL-2", "nem volt senki, a ki nem tudta volna Szulejmán szultán halálát")
SUSMAK = ("SEL-2", "nem tartották illőnek, hogy egymásnak elárulják a titkot, csak hallgattak és várakoztak a vár építésének befejezéseig")
ARABA = ("SEL-1", "A szultán ő felsege többnyire kocsiban ült")
KOCSIDAN = ("SEL-1", "állam nagyjait a kocsiból üdvözölvén")
GUT = ("SEL-1", "a köszvény miatt néha elgyengülés érte")
OLUM_CEZASI = ("GOK", "bármilyen rangban és állásban van, halálbüntetés veszélyének teszi ki magát")
ONIKI = ("YUR", "cümle on iki nefer kimesne mübarek cesedin gasledip")
TAHT = ("YUR", "taht altında emanet konuldu")
EMANET = ("PEK", "defn olınub arza emânet virilmişdi")
KIRKIKI = ("PEK", "mâbeynde kırk iki gün mürûr idüb")
CAMI = ("SEL-2", "sőt egy dsámi építéséhez is hozzá kezdtek")
BUDIN = ("FV", "Az oszmán katonák még a hazafelé vezető úton is azt hitték, hogy Mohácsnál északra fordulnak, és Budára mennek")
MESALE = ("IPS", "saw Janissaries assembled with torches in their hands")
CUKUR = ("PAP", "There was a 2 meter deep robber pit")
OTAG = ("FV", "ahol az ostrom idején díszes sátorkomplexuma")

# (bölüm adı, izleyiciyi ne tutuyor, adımlar). Adım: (tahtada görünen, cümleler).
ADIMLAR = [
("Arabadaki adam", "Açılış: görenlerin padişah sandığı bir adam ve altı haftadır ölü bir padişah. Hemen ardından izleyici, sırrı saklayan kişinin yerine geçer.", [
("Yolda bir araba çizilir. İçindeki yaşlı adam elini kaldırıp selam verir.", [
("Bu adam, padişahın arabasından askere selam veriyor.", SELAM),
("Görenler, tıpkı padişah, diyor.", BENZIYOR),
("Ama tarih Ekim 1566 ve padişah, yani Kanuni Sultan Süleyman, 6 haftadır ölü.", KUSATMA, ("SEL-2", "Október 21-én"), GECE, HESAP),
]),
("Arabadaki adamın yüzü silinir, yerine soru işareti gelir. Kamera geri çekilir, arabanın çevresi binlerce küçük figürle dolar.", [
("O zaman arabadaki kim?", YORUM),
("Ve koca bir ordu, padişahının öldüğünü nasıl anlamadı?", YORUM),
]),
("Kalabalığın ortasında tek bir figür: Sokollu. Önüne altı basamaklı boş bir merdiven çizilir.", [
("Kendini Sadrazam Sokollu Mehmed Paşa'nın yerine koy.", YORUM),
("Çevrende 50.000 asker, çadırda ölü bir padişah var ve yeni padişah çok uzakta.", ORDU, GECE, ("GOK", "aki ekkor Kutahyaban igazgatta szandzsákját")),
("Asker bunu duyarsa çekip gidebilir.", ("FV", "hanem a janicsárok azonnal elvonultak volna")),
("Bir yalan söylüyorsun, sana birkaç saat kazandırıyor.", YORUM),
("Sonra daha büyüğü gerekiyor, sonra ondan da büyüğü.", YORUM),
("Altıncısında, canlı bir adamı ölü padişahın arabasına oturtuyorsun.", YORUM),
("Ve en sonda o ordunun içinden biri konuşacak, asıl kim kandırılmış, o zaman yeniden düşüneceksin.", YORUM),
]),
]),
("Düşmeyen kale", "Sokollu'nun sahte mektup numarası ilk kez burada denenir ve tutmaz. İzleyici aracı tanır, sonra aynı aracın çok daha tehlikeli bir iş için kullanıldığını görür.", [
("İstanbul'dan Macaristan'a bir yol, sonunda suların ortasında bir kale. Yolun üstünde açılıştaki araba, bu kez içinde gerçek padişah.", [
("7 hafta geri gidelim. Kanuni hâlâ hayatta ve öfkeli.", HESAP, ("GOK", "mennyit szomorkodott és háborgott a szultán az ostrom elhúzódása miatt")),
("Çünkü ordusu bir aydır Macaristan'da tek bir kaleyi alamıyor: suların ortasındaki Zigetvar'ı.", KUSATMA, SEHIR, ("FP", "captured the fortress just over one month later, on September 7")),
("Kanuni 72 yaşında ve gut hastası, bu yüzden yolun çoğunu arabada geçirmiş.", ("GOK", "a beteg 72 éves"), ARABA, GUT),
("Mola yerlerinde devletin büyüklerini o arabanın içinden selamlamış.", KOCSIDAN),
("Bunu unutma, Sokollu da unutmayacak.", YORUM),
]),
("Çadırdan Sokollu'ya uzanan küçük bir not. Kalenin üstünde sönmeyen bir ateş.", [
("Bu kale yüreğimi yakıyor, diyor.", ("SEL-2", "Mert e vár égeti szivemet")),
("Sonra Sokollu'ya bir not yolluyor: Zafer davulları ne zaman çalacak?", ("GOK", "és mikor játszanak a dobok és trombiták a győzelemért")),
("Sokollu kaleyi topla alamayınca, onu bir mektupla almayı deniyor.", ("GOK", "Ezért egy hamis levelet írtak")),
]),
("Kalenin karşısına aslanlı bir sancak dikilir. İki borazancı: biri surun dışında, biri içinde.", [
("Kaleyi savunan komutanın adı Miklós Zrínyi. Oğlu ise dışarıda.", ("GOK", "ott élt fia")),
("Osmanlı askeri, oğlunun sancaktarını ve borazancısını yakalıyor.", ("SEL-2", "egyik a trombitás, másik a zászlótartó")),
("Esir borazancı surların karşısında, içerideki öğrencilerine eskiden öğrettiği bir havayı çalıyor.", ("SEL-2", "a trombitás-mester a benn levő tanítványainak azt fújta, a mire régebben tanította őket")),
("İçeriden acı bir havayla cevap geliyor.", ("SEL-2", "azok pedig belülről fájdalmas nótát fújva feleltek")),
]),
("Bir ok yay çizerek surun üstünden geçer. Ucundaki kâğıt açılır, altındaki imza titrek yazılır.", [
("Sonra içeriye bir ok atıyorlar, ucunda bir mektup var.", ("GOK", "Ezt a levelet egy nyíl hegyére tűzték")),
("Baba, sen elinden geleni yaptın, artık inadı bırak.", ("GOK", "a lehetőt már megtetted"), ("GOK", "mondjon le a makacs ellenállásról")),
("Mektubu yazan, oğlu değil.", ("GOK", "amit Zrínyi fia nevében annak apjához intéztek")),
("Sahte mektubu hazırlayanların arasında Sokollu'nun sır kâtibi Feridun var.", ("GOK", "Dragoman Ibrahim bej és Feridun bej"), KATIP),
("Zrínyi'nin cevabı, aynı kâğıdın arkasında geri dönüyor: Ben yaşadıkça paşa bu kaleyi alamaz.", ("GOK", "hátlapjára Zrínyi ezeket írta"), ("GOK", "Amíg élek, a pasa a várat nem kaphatja meg")),
]),
("Sahte mektup merdivenin yanına asılır. Yanına iki küçük portre: Feridun ve Selânikî.", [
("Numara tutmuyor.", YORUM),
("Borazanları bize anlatan, orada bulunan bir Osmanlı görevlisi: Selânikî.", ("FV", "Szelániki az 1566. évi hadjáratban Szokollu Mehmed nagyvezír és Feridun Ahmed mellett látott el különböző feladatokat")),
("Feridun'u ve Selânikî'yi aklında tut, en sonda ikisi birbirini yalanlayacak.", YORUM),
("Ve Sokollu, başkasının ağzından yazma numarasını çok geçmeden bir daha deneyecek.", YORUM),
("Bu kez kendi padişahının ağzından.", ("FV", "nevében parancsot íratott")),
]),
]),
("Gece bir buçuk", "Sırrın doğduğu an. İzleyici Sokollu'nun yerinde, önündeki üç tehlikeyi tek tek görür.", [
("Karanlık ordugâh, tek ışıklı çadır. İçinde seccadede bir figür, kapıda uzanan bir kâğıt.", [
("7 Eylül'ün ilk saatleri. Sokollu seccadesinin üstünde dua ediyor.", GECE, ("FV", "dicsőséges imaszőnyegén ülve Istennek nevét ismételgette")),
("Padişahın çadırından bir adam geliyor, elinde gizlice yazılmış bir not var.", ("FV", "midőn egy ember érkezett az uralkodó ég-övű sátorából"), ("FV", "titokban egy részvéttel teli feljegyzést küldött")),
("Padişah öldü.", ("FV", "Ma éjjel, midőn letelt a hetedik óra és megkezdődött a nyolcadik")),
("Arkasından hekim geliyor ve haberi doğruluyor.", ("FV", "a halott szultán egyik kedvenc orvosa is felkereste a nagyvezírt, és megerősítette a gyászhírt")),
]),
("Notun çevresine üç çizim: çatlamış ama ayakta duran kale, sırtını dönen askerler, haritada çok uzakta bir nokta.", [
("Şimdi yine onun yerindesin.", YORUM),
("Önünde, düşmek üzere olan ama henüz düşmemiş bir kale var.", ("FV", "Ennek nyomán indul meg a döntő roham")),
("Çevrende, bu haberi duyunca ne yapacağı belli olmayan 50.000 asker var.", ORDU),
("Birkaç yıl sonra İstanbul'da şöyle anlatılıyordu: Yeniçeriler duysa hemen çekilir, üstüne maaşlarına zam isterlerdi.", ("FV", "hanem a janicsárok azonnal elvonultak volna, és régi szokás szerint követelték volna zsoldjuk javítását")),
("Tahta geçecek Selim ise burada değil, çok uzakta, Kütahya'da.", ("GOK", "aki ekkor Kutahyaban igazgatta szandzsákját")),
("Yani bu gece devletin başında kimse yok ve bunu yalnızca bir avuç insan biliyor.", YORUM),
]),
("Bilenlerin çevresine küçük bir halka çizilir. Merdivenin ilk basamağı kalınlaşır.", [
("Sokollu önce o bir avuç insanı susturuyor: Konuşan, rütbesi ne olursa olsun ölecek.", OLUM_CEZASI),
("Sonra bir emir yazdırıyor.", ("FV", "nevében parancsot íratott")),
("Emri veren kişi, az önce ölen padişah.", ("FV", "nevében parancsot íratott")),
]),
]),
("Birinci yalan", "Bir tiyatro oyunu: yazan da seyreden de Sokollu. Yalan işe yarar ama onu daha büyük bir derde sokar.", [
("Emrin yolu tek çizgiyle: Sokollu'dan çadıra, çadırdan geri Sokollu'ya. Çizgi bir daire olur.", [
("Birinci yalan bir tiyatro oyunu gibi.", YORUM),
("Sokollu, padişahın en yakınındaki adamlara ne söyleyeceklerini yazıp yolluyor.", ("GOK", "közelálló és bizalmas belső embereknek írásbeli parancsot küldött")),
("Onlar da Sokollu'yu resmen padişahın çadırına çağırıyor ve ona kendi yazdığı sözleri söylüyor.", ("GOK", "hívják meg őt és a kapuci kethüdáját hivatalosan a padisah sátrába"), ("GOK", "valóban a nagyvezér utasításai szerint jártak el")),
("Şükür, padişahımız her gün daha iyi. Ama kale hâlâ alınmadı diye huzuru yok.", ("GOK", "a szultán egészsége már javul és napról napra jobban van"), ("GOK", "sem sikerült még a várat elfoglalni")),
("Kale bugün alınacak, yoksa hepiniz ağır ceza göreceksiniz.", ("GOK", "a várat még a mai nap folyamán birtokba kell venni"), ("GOK", "különben szigorúan meg lesznek büntetve")),
("Oyunu yazan da o, seyircisi de o.", YORUM),
]),
("Sokollu divanda, renkli giysiler içinde. Emir bir dalga gibi askere yayılır.", [
("Sokollu hemen divanı topluyor. Üstünde yas giysisi yok, süslü giyinmiş ve gülümsüyor.", ("GOK", "mindjárt összehívta a dívánt"), ("GOK", "nem gyászruhában, hanem pompás ruhát öltve ment és vidáman, mosolygó arccal")),
("Emri duyan yeniçeriler birbirine, bugün o gündür, diyor.", ("GOK", "Ma van az a nap")),
("Sabah erkenden, ölü bir adamın emriyle, dört bir yandan hücum başlıyor.", ("GOK", "korán reggel minden irányból rohamot indított")),
]),
("Kalenin kapısı içeriden: Zrínyi altın işlemeli başlığını giyer, cebine para koyar. Kapı açılır, köprü görünür.", [
("İçeride Zrínyi, son saatlerini yaşadığını biliyor.", ("GOK", "Noha tudta, hogy az utolsó óráit éli")),
("En güzel giysisini giyiyor ve cebine 100 altın koyuyor.", ("GOK", "Szép díszruhát öltött, és zsebébe száz aranyat tett")),
("Bir Osmanlı tarihçisine göre bu altınlar, onu öldürecek askere hediye.", ("GOK", "aki életével végez, annak legyen ajándékba")),
("Sonra kapıyı açtırıyor, kalan askerleriyle dışarı fırlıyor ve köprünün üstünde vuruluyor.", ("SEL-2", "levő kaput kinyittatta"), ("FV", "Zrínyi died on the castle bridge after being hit by several bullets")),
("Karşısındaki padişahın ondan önce öldüğünü hiç öğrenemiyor.", ("FV", "the captain could not be aware that"), ("FV", "had died in his tent just a few hours before")),
]),
("Kalenin üstündeki ateş söner, davullar çizilir. Yanlarına saat: 11 saat geç.", [
("Öğleyin kale düşüyor ve zafer müziği başlıyor.", ("FV", "aminek délre (öyleye değin) meg is lesz az eredménye"), ("GOK", "győzelmi zeneszóval bevonultak a várba")),
("Padişah o davulları soruyordu ya, davullar 11 saat geç kaldı.", GECE, HESAP),
("Zrínyi'nin kesik başı, zafer haberi olarak padişahın çadırına yollanıyor.", BAS),
("Ve içeriden, ölü padişahın adına yazılmış bir cevap çıkıyor: Bu askerler ödüllendirilsin.", CEVAP),
]),
("Birinci basamak yeşile boyanır. Kaleden kopan yüzlerce bakış çizgisi padişahın çadırına döner.", [
("Birinci yalan Sokollu'ya bir kale kazandırdı.", YORUM),
("Ama onu köşeye de sıkıştırdı, çünkü zafer kazanan bir ordu padişahını görmek ister.", YORUM),
]),
]),
("İkinci yalan", "Videonun büyük çizimi: çadırın kesiti. İzleyici ordunun bilmediği yeri görür.", [
("Çadırın dışı: cemaat toplanmış, ön sırada boş bir yer.", [
("Kaleden sonraki ilk cuma namazında padişah yok.", ("FV", "Szulejmán nem mutatkozott a vár bevétele utáni első pénteki istentisztelet alkalmával sem")),
("Macar tarihçi Istvánffy, ordunun buna çok şaşırdığını yazıyor.", ("FV", "a seregben nagy meglepetéssel vették észre")),
("Peki padişah nerede?", YORUM),
("Tahtında. Daha doğrusu, tahtının altında.", TAHT),
]),
("BÜYÜK ÇİZİM: çadırın önü perde gibi açılır, içi kesit olarak görünür. Üstte boş taht, altında toprağın içinde tabut. Bu çizim videonun sonuna kadar tahtada kalır.", [
("Askerler zafer müziğiyle kaleye girerken, bu çadırda çok sessiz bir cenaze yapılmıştı.", ("GOK", "győzelmi zeneszóval bevonultak a várba"), ("GOK", "nagy csendben és halkan végezték")),
("Padişahı 12 kişi yıkadı, kefenledi ve namazını kıldı.", ONIKI),
("Bedeni misk ve amberle hazırlandı, sonra tahtın altında toprağa verildi.", EMANET),
("Orada 42 gün kalacak.", KIRKIKI),
("Üstünde boş bir taht, dışarıda ise olup bitenden habersiz görünen bir ordu.", TAHT, YORUM),
]),
("Kesitin solundan dilekçeler girer, sağından emirler çıkar. Ortada bir el, kâğıda padişahın yazısını çizer.", [
("Peki boş bir taht nasıl emir verir?", YORUM),
("İkinci yalan burada başlıyor: El yazısı.", YORUM),
("Saraydan bir ağa, emirleri padişahın yazısına benzeterek yazıyor.", ("GOK", "a szultán írásához hasonlóan írt parancsokat és rendeleteket")),
("Dilekçeler eskisi gibi çadıra giriyor, emirler eskisi gibi çadırdan çıkıyor.", ("GOK", "a szultán sátorába terjesztették elő és kapták rá onnan a parancsokat")),
("Padişah her zamanki gibi iş başında görünüyor.", ("GOK", "A táborban is minden úgy ment tovább, mintha a szultán még élt volna")),
("Bu yalan Sokollu'ya günler kazandırıyor.", ("GOK", "Napok teltek el ily módon")),
("Ama bir ordu sonsuza kadar bir çadıra bakarak beklemez.", YORUM),
]),
]),
("Üçüncü yalan", "Bitiş çizgisi belli olur: Selim gelene kadar dayanmak. Yalan bir saraya dönüşür.", [
("Haritada Kütahya'dan yola çıkan bir nokta. Kuryenin çantasında mühürlü bir mektup.", [
("Bu işin tek bir çıkışı var: Selim'in gelip tahta oturması.", YORUM),
("Sokollu ona gizli bir mektup yolluyor.", ("GOK", "titkon értesítsék apja haláláról és Szigetvár elfoglalásáról")),
("O kadar gizli ki, mektubu taşıyan kurye bile içinde ne yazdığını bilmiyor.", ("GOK", "még az ő levelét vivő Haszán caus se")),
("Ama Selim yola çıkarsa insanlar nereye gittiğini soracak.", ("GOK", "Ha pedig kérdeznék tőle, miért indul Magyarország felé")),
("Cevabı da mektubun içinde, üçüncü yalan bu: Babam kışı Budin'de geçirecek, beni de yanına çağırdı.", ("FV", "atyja idén Budán telel, és őt is maga mellé rendelte")),
]),
("Haritada Budin. Boş bir sarayın pencereleri boyanır, yolu süpürülür.", [
("Ve Sokollu bu yalanı kâğıtta bırakmıyor. Budin'in, yani bugünkü Budapeşte'nin yollarını temizletiyor, oradaki sarayı onartıyor.", ("FV", "elrendelte a Budára vezető utak megtisztítását, valamint a budai palota renoválását és előkészítését")),
("Hiç gelmeyecek bir padişah için saray hazırlanıyor.", YORUM),
("Düşman da buna inanıyor.", ("FV", "Forgách és sokan mások nem véletlenül hitték ezt")),
("Karşı taraftan biri sonradan şöyle yazmış: Uzun süre kesin bir şey duymadık, kışı Budin'de geçirecek sandık.", ("FV", "jó ideig még ezután sem hallottunk semmi bizonyosat"), ("FV", "azt beszélték, hogy Budán fogja tölteni a telet")),
]),
("Selim'in noktası yavaşça ilerler. Zigetvar'da küçük fısıltı dalgaları belirir.", [
("Selim yola çıkıyor.", ("GOK", "Szelim elindult anélkül, hogy egy lélek is tudott volna a szultán haláláról")),
("Ama önünde uzun bir yol var ve kalenin önünde asker fısıldaşmaya başlıyor.", ("GOK", "a hadsereg között lassan mégis valami suttogás kapott lábra")),
]),
]),
("Dördüncü yalan", "Kendi kendine işleyen bir saat: cami bittiği gün padişahın görünmesi gerekiyor. İzleyici o günün geldiğini görür.", [
("Fısıltı dalgaları büyür, içlerine kısa sorular yazılır.", [
("Kale alındı, müjdeler gönderildi, kış geliyor. Biz burada niye duruyoruz?", ("GOK", "itt az ősz és lassan a tél közeledik, minek tartózkodunk itt még tovább")),
("Haklılar.", YORUM),
("Sokollu onlara cevap vermiyor, iş veriyor.", ("GOK", "az elfoglalt várat ki kell javítani és meg kell erősíteni")),
]),
("Kalenin gedikleri kapanır, içinde bir cami yükselmeye başlar. Yanına bir kum saati çizilir.", [
("Padişahın adına yeni bir ferman çıkıyor: Kale onarılacak, içine bir cami yapılacak.", ("GOK", "kihirdetett egy újabb szultáni rendeletet"), ("GOK", "építsenek egy mecsetet")),
("Bir de söz dolaşıyor: Cami bitince padişah şükür namazına gelecek, herkese ödül dağıtacak.", ("SEL-2", "így beszélték s terjesztették a hírt"), ("SEL-2", "végtelen mennyiségű jutalmat s kitüntetést fog adni")),
("Dördüncü yalan bu ve bütün bu işler Sokollu'ya yaklaşık 3 hafta kazandırıyor.", ("GOK", "három hétig lefoglalni és visszatartani a hadsereget"), HESAP),
("Ama bu yalanın içinde işleyen bir saat var.", YORUM),
("Duvara konan her taş, padişahın ortaya çıkması gereken günü yaklaştırıyor.", YORUM),
]),
("Kum saatinin son taneleri düşer. Cami tamamlanır, herkesin yüzü çadıra döner.", [
("Ve cami bitiyor.", ("SEL-2", "midőn a dsámi is elkészült")),
("Vezirler kalede, asker kalede, herkes şükür namazı için toplanmış.", ("SEL-2", "összegyűlt a várban hálaadó istenitiszteletre")),
("Gözler padişahı arıyor.", YORUM),
("Çadırdan gelen açıklama kısacık: Ayakları ağrıyor, gelemeyecek.", ("SEL-2", "mert fájtak a lábai")),
("Bütün yalanların en basiti, beşincisi.", YORUM),
("Belki en akla yatanı da bu, çünkü Kanuni sahiden gut hastasıydı.", GUT),
]),
("Ay ışığında çadırdan çadıra giden iki figür. Bilenlerin halkası genişler, çadırları içine alır.", [
("Ama böyle bir bahane uzun süre idare etmez.", YORUM),
("O gece ay ışığında Feridun, yanında Selânikî ile vezirlerin çadırlarını dolaşıyor ve ne düşündüklerini öğreniyor.", ("SEL-2", "Szelániki társaságában végezte"), ("SEL-2", "a ki a szép holdvilágos éjjel mindenüvé elkísérte a titkárt"), ("SEL-2", "tudja ki gondolataikat és tervöket")),
("Ertesi gün, 29 Eylül'de, Sokollu divanda ilk kez resmen söylüyor: Padişah öldü.", ("SEL-2", "E diván alkalmával hozta a nagyvezír a diván tagjainak tudomására hivatalosan a szultán halálát"), ("SEL-2", "Szeptember 29-én")),
]),
("Bir kapı ortadan ikiye bölünür. İçeride eğilmiş başlar, dışarıda çalışan askerler.", [
("Aynı divandan çıkan yeniçeri ağası ise dışarıdaki askere şunu söylüyor: Padişahımız emrediyor, kaleyi bitirin.", ("SEL-2", "hogy a padisah parancsolja, hogy a vár építését egészen befejezzék"), ("SEL-2", "melyet a janicsárság állott körűi")),
("Kapının içinde padişah ölü, dışında hâlâ emir veriyor.", YORUM),
("Ama sır sızıyor.", YORUM),
("8 Ekim'de ordudan kaçan iki kişi, orduda iki söylentinin dolaştığını anlatıyor: Padişah çok hasta, ya da çoktan öldü.", ("FV", "Kanizsára október 8-án érkezett két pribék a Sziget alatt állomásozó táborból"), ("FV", "az egyik szerint a szultán nagyon beteg, a másik szerint azonban már meg is halt")),
("Bahaneler tükendi. Bu ordunun artık yola çıkması gerek.", YORUM),
("Ve yolda padişahın arabası boş gidemez.", YORUM),
]),
]),
("Altıncı yalan", "Açılıştaki sorunun cevabı: arabadaki adam. Arkasından, izleyicinin beklemediği küçük bir ayrıntı.", [
("Büyük çizimde tahtın altı açılır, tabut yukarı alınır. Davullar, sancaklar, uzun bir yol.", [
("42 günün sonunda beden topraktan çıkarılıyor.", KIRKIKI),
("21 Ekim'de sancaklar açılıyor, davullar vuruyor ve ordu yola düşüyor.", ("SEL-2", "Október 21-én"), ("SEL-2", "dobok pörgése és trombiták harsogása")),
("Vezirler her zamanki gibi padişahın arabasının önünde.", ("SEL-2", "szultáni kocsi előtt mentek")),
("Ve arabada biri oturuyor.", SELAM),
]),
("Açılıştaki çizim aynen geri gelir. Soru işareti silinir, yüz parça parça çizilir: beyaz ten, şahin burun, seyrek sakal.", [
("Beyaz yüzlü, şahin burunlu, seyrek sakallı, hasta görünüşlü, beli bükük bir adam.", HASAN),
("Adı Hasan Ağa.", HASAN),
("Padişahın sarayında hizmet ediyor ve onunla aynı yaşta.", ("SEL-2", "szultáni belső termek szolgái közül egy, ugyanolyan idős")),
("Asker gelirken ne görmüştü? Arabada oturan, içeriden selam veren, yaşlı ve hasta bir adam.", ARABA, KOCSIDAN),
("Şimdi de aynı arabada aynı görüntü var.", SELAM),
("Selânikî, kimsenin şüphelenmediğini yazıyor.", SUPHE),
("Altıncı konağa kadar, canlı bir adam ölü bir padişahın yerinde oturuyor.", ("SEL-2", "E hatodik állomásig")),
]),
("Büyük çizimdeki 12 figürden birinin çevresi çizilir, oradan arabaya kesik bir çizgi uzanır. Ucunda soru işareti.", [
("Bu sahnenin tuhaf bir ayrıntısı daha var.", YORUM),
("Selânikî'nin kitabının bir el yazması, padişahı yıkayan 12 kişiden bazılarının adını veriyor.", ("YUR", "Musa Ağa ve Hasan Ağa cümlemiz on iki nefer")),
("Adlardan biri de Hasan Ağa.", ("YUR", "Musa Ağa ve Hasan Ağa cümlemiz on iki nefer")),
("Aynı kişi mi, bilmiyoruz.", YORUM),
("Aynı kişiyse, kendi elleriyle yıkadığı padişahın yerine oturup askere selam verdi.", YORUM),
]),
("Haritada Selim'in noktası Belgrad'da durur. Merdivenin tepesinde boş bir basamak kalır.", [
("Bu sırada Selim, Belgrad'a varmış ve orduyu bekliyor.", ("SEL-2", "a nagyvezír levele visszatéríté Belgrádba"), ("SEL-2", "Belgrádon várja az iszlám seregét")),
("Yani artık yalana gerek yok.", YORUM),
("Geriye en zor iş kalıyor: Gerçeği söylemek.", YORUM),
]),
]),
("Altı ses", "Sır nasıl açılacak? Sokollu bunu bir duayla yapar. Videonun en sessiz ve en ağır anı.", [
("Tahta neredeyse karanlık. Orman kenarında duran araba, çevresinde muhafızlar. Yaklaşan altı küçük figür.", [
("Belgrad'a dört konak kala Sokollu, 6 hafız çağırıyor. Biri Selânikî.", ("SEL-2", "midőn már négy állomásnyira voltak Belgrádtól"), ("IPS", "Altı, nefer hâfız yoldaş")),
("Padişahın arabasının yanına gidip Fatiha okuyacaklar, ölülerin ardından okunan duayı.", ("SEL-2", "vagyis a szokott halotti éneket")),
("Selânikî, ağalar bizi oraya yaklaştırmaz, diyor.", ("IPS", "the ağas would not allow them to pass")),
("Sokollu, ben hallederim, diyor.", ("IPS", "assured him that he would tell Sinan Ağa")),
("Gece, bir ormanın kenarında arabaya yaklaşıyorlar.", ("SEL-2", "éjjel egy erdő mellett elkezdtek énekelni")),
("Muhafızlar karşı çıkıyor. Onlar yine de okumaya başlıyor.", ("IPS", "the solaks objected but they commenced the zikrs")),
]),
("Müzik kesilir. Altı sesle birlikte altı ışık yanar, sonra bütün yol boyunca ışıklar çoğalır.", [
("Ve bütün ordu ağlıyor.", ("SEL-2", "az egész sereg sírni kezdett")),
("Hay Sultan Süleyman, diye bağırıyorlar.", ("SEL-2", "haj Szulejmán szultán")),
("Yürüyemez hâle geliyorlar.", ("SEL-2", "nem is haladhattak tovább")),
("Haftalardır fermanlarla saklanan haber, bir duayla veriliyor.", YORUM),
]),
("Sokollu kalabalığın önünde. Haritada Belgrad'daki nokta parlar, merdivenin son basamağı silinir.", [
("Sokollu ancak o zaman konuşuyor.", ("SEL-2", "Ekkor a nagyvezír vigasztaló és buzdító beszédet tartott a seregnek")),
("Yeni padişahınız Selim Han, 17 gündür Belgrad'da sizi bekliyor.", ("SEL-2", "már 17 nap óta Belgrádon várja az iszlám seregét")),
("Bir gecede hem eski padişahın ölümü hem yenisinin adı açıklanıyor.", ("SEL-2", "az új szultán, már 17 nap óta Belgrádon")),
("Sokollu başardı. Hikâye burada bitebilirdi.", YORUM),
]),
]),
("Asıl kim kandırıldı?", "Baştaki sözün karşılığı: tanık konuşur ve izlenen her sahne başka görünür.", [
("Ay ışığındaki figür, borazanlar, altı sesten biri: Selânikî'nin göründüğü üç çizim yeniden parlar, ortasında bir defter açılır.", [
("Ama başta sana bir tanık sözü vermiştim.", YORUM),
("O tanık Selânikî: ay ışığında çadırları gezen, arabanın yanında Fatiha okuyan adam.", ("SEL-2", "Szelániki társaságában végezte"), ("IPS", "who was one of these hâfizs")),
("Ordunun kalenin önünde beklediği günleri anlatırken şunu yazıyor.", HERKES),
("Sultan Süleyman'ın öldüğünü bilmeyen kimse yoktu.", HERKES),
]),
("Yarım saniye sessizlik. Büyük çizimin dışındaki bütün askerler, parmaklarını dudaklarına götürmüş hâlde yeniden çizilir.", [
("Kimse.", HERKES),
("Bunu birbirlerine söylemeyi doğru bulmuyor, susup kalenin bitmesini bekliyorlardı.", SUSMAK),
("Bu doğruysa, gördüğümüz her sahne tersine dönüyor.", YORUM),
("Sahte emirler, taklit yazı, ağrıyan ayaklar.", YORUM),
("Sokollu sırrı askerden saklarken, asker de bildiğini saklıyordu.", HERKES, SUSMAK),
]),
("Tahta ikiye bölünür: solda Feridun'un defteri, gözleri kapalı askerler; sağda Selânikî'nin defteri, susan askerler. Ortada soru işareti.", [
("Peki doğru mu? Öbür tanık tam tersini söylüyor.", YORUM),
("Feridun'a göre asker, dönüş yolunda bile Budin'e gittiğini sanıyordu.", BUDIN),
("Yalnız Feridun, Sokollu'nun yıllardır yanındaki kâtibiydi ve anlattığı şey kendi efendisinin başarısı.", KATIP),
("Selânikî de kendisiyle çelişiyor, çünkü arabadaki adamdan kimsenin şüphelenmediğini yazan da o.", SUPHE),
("Orada bulunan iki adam, iki ayrı hikâye anlatıyor ve hangisinin doğru olduğunu kesin olarak bilmiyoruz.", YORUM),
("Bildiğimiz şu: Sırrı ilk öğrenenlere konuşurlarsa ölüm, kaleyi bitirenlere ödül sözü verilmişti.", OLUM_CEZASI, ("SEL-2", "a miért aztán rangot és jutalmat fognak kapni")),
("Bir ordunun susması için ikisi de iyi birer sebep.", YORUM),
]),
]),
("Meşaleler", "Sokollu boşuna mı korkmuştu? Aynı askerler İstanbul'un kapısında cevap verir.", [
("Haritada İstanbul'un kapısı. Bir köy, içinde teker teker yanan meşaleler.", [
("Belki de şunu düşünüyorsun: Madem biliyorlardı ve sustular, Sokollu boşuna mı korktu?", YORUM),
("Cevap Belgrad'dan 6 hafta sonra, İstanbul'un kapısında geliyor.", ("IPS", "near Istanbul"), HESAP),
("Yeni padişah şehre girmek üzere. Selânikî yolda, ellerinde meşalelerle toplanmış yeniçeriler görüyor.", MESALE),
("Yanlarına gidiyor ve anlıyor: Yarın isyan edecekler.", ("IPS", "the soldiers were planning a revolt for the following day")),
("Hemen geri dönüp Feridun'a haber veriyor, ama artık çok geç.", ("IPS", "immediately returned to Halkalı and informed"), ("IPS", "it was too late to take measures")),
("Yeni padişah İstanbul'a isyan sesleri arasında giriyor.", ("ONA", "isyan sesleri arasında İstanbul’a döndü")),
("Sokollu'nun o gece korktuğu şey sonunda oldu.", YORUM),
("Ama bu, düşman toprağında, padişahsız bir ordunun içinde yaşanmadı.", YORUM),
]),
]),
("Boş taht", "Kısa kapanış: aynı nokta, yeni bir söylenti. Son cümle, izleyiciyi videonun sorusuna geri yollar.", [
("Büyük çizim son kez durur. Tahtın yerine bir türbe çizilir, sonra üstünü bağ kaplar.", [
("O tahtın durduğu yer, yıllar sonra insanları yeniden peşine düşürdü.", YORUM),
("Oraya bir türbe yapıldı ve zamanla bir söylenti yayıldı: Padişahın iç organları burada, altın bir kabın içinde gömülü.", ("FV", "Ten years later a pompous mausoleum"), ("FP", "the golden vessel in which Sultan Süleyman’s internal organs were allegedly buried")),
("Türbe 1692'de söküldü, yeri de unutuldu.", ("FP", "dismantled in the years 1692"), ("PEK", "yeri zamanla unutulmuştur")),
("Araştırmacılar temellerini 2015'te, bir bağ tepesinde buldu.", ("FP", "found the remnants (foundations) of the türbe on the top of the Turbék-Zsibót vineyard hill in autumn 2015")),
("Odanın ortasında 2 metre derinliğinde bir çukur vardı.", CUKUR),
("Büyük olasılıkla o altın kabı arayan yağmacılar kazmıştı.", ("PAP", "dug by looters at the end of the 17th century searching for the legendary")),
]),
("Çukurun üstünde boş tahtın çizgileri belirir, çevresinde askerler. Askerlerden biri parmağını dudağına götürür.", [
("Bir zamanlar tam orada boş bir taht duruyordu ve koca bir ordu ona inandı.", OTAG, TAHT),
("Ya da inanmış gibi yaptı.", HERKES, SUSMAK),
]),
]),
]

# Denetim araçlarının okuduğu düz biçim: (ad, görev, çizim, cümleler)
BOLUMLER = [(ad, gorev, " ".join(cizim for cizim, _ in adimlar), [c for _, cumleler in adimlar for c in cumleler]) for ad, gorev, adimlar in ADIMLAR]

# Yazım sözlüklerinde bulunmayan adlar ve yerler.
OZEL_ADLAR = {"Zigetvar", "Sokollu", "Mehmed", "Feridun", "Selânikî", "Zrínyi", "Miklós", "Budin", "Budapeşte", "Istvánffy",
              "Belgrad", "Kütahya", "Hasan", "Selim", "Süleyman", "Kanuni", "Fatiha"}
