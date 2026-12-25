"""Zigetvar 1566: Kanuni'nin ölümünün ordudan saklanması. İskelet zigetvar_iskelet.md dosyasında.

Her cümle: (metin, dayanak, ...). Dayanak YORUM (anlatım, bilgi iddiası değil), HESAP (hesap_zigetvar.py) ya da
(kaynak kodu, kaynakta aynen geçen cümle parçası). Denetim, alıntının kaynakta gerçekten geçtiğini sınar.
"""
from hesap_zigetvar import SOYLENEN  # noqa: F401  (denetim okur)

BASLIK = "Ölü Padişah 7 Hafta Boyunca Orduyu Yönetti"
BASLIK_ADAYLARI = ["Kanuni Öldü, Emirler Gelmeye Devam Etti", "Arabadan Selam Veren Adam Kanuni Değildi"]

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
HASAN = ("SEL-2", "ugyanolyan idős, fehér arczú, sólyom orrú, ritka szakálú, beteges színű s hajlott termetű, Haszán aga")
SELAM = ("SEL-2", "nevű szolga ült a szultáni kocsiban s jobbra és balra köszöngetett a seregnek")
HERKES = ("SEL-2", "nem volt senki, a ki nem tudta volna Szulejmán szultán halálát")
SUSMAK = ("SEL-2", "nem tartották illőnek, hogy egymásnak elárulják a titkot, csak hallgattak és várakoztak a vár építésének befejezéseig")
CUKUR = ("FP", "A two-metre-deep robber pit that likely plunderers dug at the end of the 17th century")

# (bölüm adı, iskeletteki görevi, tahtadaki çizim, cümleler)
BOLUMLER = [
("Otağdan çıkan cevap", "Olayın ortasında başla: ölü padişahın adıyla yazılmış bir cevap ve tek bir soru.",
 "Solda duman tüten kale, sağda büyük otağ. Mızrak otağa doğru ilerler, kapıdan bir kâğıt çıkar. Otağın kapısı kapanır, köşede gün sayacı belirir: 1.", [
("7 Eylül 1566.", ("FV", "1566. szeptember 7-én dél körül")),
("Düşman komutanının kesik başı, padişahın otağına getiriliyor.", BAS, ("FV", "fejét az iszlám bajnokai könyörtelenül levágták és lándzsára tűzték")),
("İçeriden yazılı bir cevap çıkıyor: Bu askerler ödüllendirilsin.", CEVAP),
("Padişah yaklaşık 11 saattir ölü.", GECE, HESAP),
("Adı Kanuni Sultan Süleyman ve cevap onun adıyla yazılmış.", CEVAP),
("Otağın çevresinde, az önce Macaristan'da Zigetvar Kalesi'ni almış 50.000 kişilik bir ordu var.", ORDU, ("FP", "captured the fortress just over one month later, on September 7")),
("Padişahın öldüğü, bu ordudan yaklaşık 7 hafta saklanacak.", ("FP", "kept the death of Süleyman secret for 48 days"), HESAP),
("Bu süre boyunca otağa dilekçeler girecek, otağdan emirler çıkacak.", ("GOK", "a szultán sátorába terjesztették elő és kapták rá onnan a parancsokat")),
("Peki bu kadar insan, padişahının öldüğünü nasıl anlamaz?", YORUM),
("Bunun için bir ay geriye, kalenin henüz ayakta olduğu günlere gidelim.", KUSATMA, YORUM),
]),
("Yanan ocak", "Kişileri ve tehlikeyi tanıt: hasta padişah, düşmeyen kale, onun yanındaki iki adam. Araba burada ekilir.",
 "İstanbul'dan Zigetvar'a uzanan yolda perdeli bir araba. Yol kaleye varınca suyun ortasında, köprülerle bağlı bölümler çizilir. Kalenin üstünde sönmeyen bir ateş.", [
("Süleyman 72 yaşında, hasta ve 10 yıldır ilk kez sefere çıkıyor.", ("GOK", "a beteg 72 éves"), ("FP", "had not left his home base in ten years")),
("Uzun süredir sefere çıkmadığı için arkasından konuşuluyor, bu kaleyi alıp gücünü yeniden göstermek istiyor.", ("FP", "he wished to restore his weakened authority")),
("Ama gut hastalığı onu yoruyor, bu yüzden çoğu zaman arabayla gidiyor.", ("SEL-1", "A szultán ő felsege többnyire kocsiban ült"), ("SEL-1", "a köszvény miatt néha elgyengülés érte")),
("Konaklara, yani mola yerlerine vardıkça devletin büyüklerini arabanın içinden selamlıyor.", ("SEL-1", "állam nagyjait a kocsiból üdvözölvén")),
("Bu arabayı aklında tut, onu bir kez daha göreceğiz.", YORUM),
("Sadrazamı Sokollu Mehmed Paşa bir konak önden gidiyor ve araba rahat geçsin diye yolları düzelttiriyor.", ("SEL-1", "A nagyvezír, Mohammed pasa, egy-egy állomással előbb menve"), ("SEL-1", "útat egyengetett a kocsi számára")),
("Ağustos başında karşılarına, suların ortasında, bölümleri köprülerle bağlı bir kale çıkıyor.", KUSATMA, SEHIR),
("Kalenin komutanı Miklós Zrínyi, teslim olmaktansa ölmeye yemin etmiş.", ("FP", "keeping his vow to die as a hero rather than surrender to the enemy")),
("Padişah otağına yerleşince Zrínyi o yöne bir top atıyor.", ("GOK", "Zrínyi egyik nagy ágyújával oda")),
("Orada bulunan Selânikî bunu şöyle yorumluyor: Hoş geldiniz.", ("GOK", "örülünk, hogy ide jöttetek")),
("Büyük saldırı geri püskürtülüyor, kayıplar artıyor.", ("GOK", "mégis visszaverték és nagy veszteségeket okoztak a támadóknak")),
("Bir gün kaleden gelen bir gülle az kalsın Sokollu'yu öldürüyor.", ("GOK", "Még a nagyvezér élete is veszélyben forgott")),
("Onu kendine doğru çekip kurtaran kişi, sır kâtibi Feridun Bey.", ("GOK", "azzal mentette meg a haláltól, hogy magához rántotta")),
("Bu hikâyeyi bize en çok, o seferde bulunan bu iki adam anlatıyor: Feridun ve Selânikî.", ("FV", "Szelániki az 1566. évi hadjáratban Szokollu Mehmed nagyvezír és Feridun Ahmed mellett látott el különböző feladatokat")),
("Eylül başında padişah, Sokollu'ya kısa bir not yolluyor.", ("GOK", "Alig néhány nappal halála előtt azt írta neki egy cédulán")),
("Bu ocak daha yanacak mı, zafer davulları ne zaman çalacak, diye soruyor.", ("GOK", "és mikor játszanak a dobok és trombiták a győzelemért")),
("O davulları hiç duyamayacak.", GECE),
]),
("Gece bir buçuk", "Sırrın doğduğu an. Sokollu'nun önündeki üç tehlike izleyiciye tek tek gösterilir.",
 "Karanlık ordugâhta tek ışıklı çadır, seccadede bir figür. Kapıda uzanan bir kâğıt. Sonra üç küçük çizim: gedikli kale, kese isteyen eller, haritada uzakta duran Kütahya. Sırrı bilenlerin halkası başlar: 3 kişi.", [
("7 Eylül'e girileli bir saat olmuş, ordugâh karanlık.", GECE),
("Sokollu seccadesinin üstünde dua ediyor.", ("FV", "dicsőséges imaszőnyegén ülve Istennek nevét ismételgette")),
("Padişahın çadırından bir adam geliyor, elinde gizlice yazılmış bir not var.", ("FV", "midőn egy ember érkezett az uralkodó ég-övű sátorából"), ("FV", "titokban egy részvéttel teli feljegyzést küldött")),
("Notta tek bir haber var: Padişah bu gece öldü.", ("FV", "Ma éjjel, midőn letelt a hetedik óra és megkezdődött a nyolcadik")),
("Bugünün saatiyle, gece bir ile bir buçuk arasında.", GECE),
("Ardından padişahın hekimi geliyor ve haberi doğruluyor.", ("FV", "a halott szultán egyik kedvenc orvosa is felkereste a nagyvezírt, és megerősítette a gyászhírt")),
("O anda Sokollu'nun önünde üç tehlike var.", YORUM),
("Birincisi kale: Düşmek üzere, ama hâlâ direniyor.", ("FV", "Ennek nyomán indul meg a döntő roham")),
("İkincisi asker.", YORUM),
("Birkaç yıl sonra İstanbul'da anlatıldığına göre, yeniçeriler haberi duysa hemen çekilir ve maaşlarına zam isterlerdi.", ("FV", "hanem a janicsárok azonnal elvonultak volna, és régi szokás szerint követelték volna zsoldjuk javítását")),
("Üçüncüsü taht: Yerine geçecek oğlu Selim çok uzakta, Kütahya'da.", ("GOK", "aki ekkor Kutahyaban igazgatta szandzsákját")),
("Yani haber bu gece yayılırsa kale de, ordu da, taht da tehlikeye girer.", YORUM),
("Sokollu iki karar alıyor.", ("FV", "ezután két rendkívül fontos intézkedést tett")),
("İlki, haberi bilenlere: Konuşan, rütbesi ne olursa olsun ölecek.", ("GOK", "bármilyen rangban és állásban van, halálbüntetés veszélyének teszi ki magát")),
("İkincisi çok daha tuhaf.", YORUM),
("Ölü padişah, orduya bir emir verecek.", ("FV", "a (halott) szultán")),
]),
("Ölünün emri", "Planı adım adım göster ve ilk sahneye geri dön. İzleyici artık cevabı kimin yazdığını biliyor.",
 "Emrin yolu tek çizgiyle ilerler: Sokollu'nun çadırı, otağ, yine Sokollu, divan, kale. Çizgi kaleye varınca ateş söner. İlk sahnedeki mızrak ve kâğıt yeniden belirir.", [
("Sokollu, otağın içindeki güvenilir adamlara ne yapacaklarını yazılı olarak bildiriyor.", ("GOK", "közelálló és bizalmas belső embereknek írásbeli parancsot küldött")),
("Onu resmen otağa çağıracaklar ve padişahın her gün daha iyi olduğunu söyleyecekler.", ("GOK", "a szultán egészsége már javul és napról napra jobban van")),
("Yalnız bir derdi var, diyecekler: Bu kale hâlâ alınamadı.", ("GOK", "sem sikerült még a várat elfoglalni")),
("Sonra emri okuyacaklar: Kale bugün alınacak, alınmazsa herkes ağır ceza görecek.", ("GOK", "a várat még a mai nap folyamán birtokba kell venni"), ("GOK", "különben szigorúan meg lesznek büntetve")),
("Yani Sokollu, emri kendisi yazdırıyor, sonra gidip aynı emri padişahtan geliyormuş gibi teslim alıyor.", ("GOK", "valóban a nagyvezér utasításai szerint jártak el")),
("Hemen divanı topluyor.", ("GOK", "mindjárt összehívta a dívánt")),
("Karşılarına yas giysisiyle değil, gösterişli giysilerle ve gülümseyerek çıkıyor.", ("GOK", "nem gyászruhában, hanem pompás ruhát öltve ment és vidáman, mosolygó arccal")),
("Emir orduya ulaşınca yeniçeriler birbirine aynı şeyi söylüyor: Bugün o gündür.", ("GOK", "Ma van az a nap")),
("Sabah erkenden, dört bir yandan hücum başlıyor.", ("GOK", "korán reggel minden irányból rohamot indított")),
("İçeride Zrínyi altın işlemeli kadife başlığını giyiyor, altın zincirini takıyor ve kapıyı açtırıyor.", ("SEL-2", "aranyhímzésű bársony kalpag, mellen arany láncz"), ("SEL-2", "levő kaput kinyittatta")),
("Kalan askerleriyle dışarı fırlıyor, kurşunlara hedef oluyor ve köprünün üstünde ölüyor.", ("FV", "Zrínyi died on the castle bridge after being hit by several bullets")),
("Karşısındaki padişahın ondan birkaç saat önce öldüğünü hiç öğrenemiyor.", ("FV", "the captain could not be aware that"), ("FV", "had died in his tent just a few hours before")),
("Başı otağa gidiyor ve içeriden o yazılı cevap çıkıyor.", BAS, CEVAP),
("Cevabı yazanlar, sırrı bilen bir avuç insan.", ("FV", "azok, akik tudták a titkot"), CEVAP),
("Kale alındı.", YORUM),
("Ama zaferden sonra herkes padişahını görmek ister ve padişah, otağın içinde yatıyor.", YORUM),
]),
("Tahtın altı", "Videonun büyük çizimi: beden ordunun tam ortasında saklanıyor. İtiraz burada kapanır: bu ilk değil.",
 "BÜYÜK ÇİZİM: otağın kesiti. Üstte boş taht, altında toprağın içinde tabut. Soldan dilekçeler girer, sağdan emirler çıkar. Çizim video boyunca tahtada kalır. Halka: 12 kişi.", [
("Askerler zafer müziğiyle kaleye girerken, otağın içinde sessiz bir iş yapılıyor.", ("GOK", "győzelmi zeneszóval bevonultak a várba"), ("GOK", "nagy csendben és halkan végezték")),
("12 kişi padişahın bedenini yıkıyor, kefenliyor ve cenaze namazını kılıyor.", ("YUR", "cümle on iki nefer kimesne mübarek cesedin gasledip")),
("Aralarında hekimi Kaysunizade ve imamı Derviş Efendi de var.", ("YUR", "Kaysunizade ve imam-ı sultanî Derviş Efendi")),
("Peki bir padişahın tabutunu 50.000 kişinin ortasında nereye saklarsın?", ORDU),
("Tahtının altına.", ("YUR", "taht altında emanet konuldu")),
("Feridun Bey'e göre beden misk ve amberle hazırlanıyor, sonra tahtın altında toprağa emanet ediliyor.", ("PEK", "defn olınub arza emânet virilmişdi")),
("Tam 42 gün orada kalıyor.", ("PEK", "mâbeynde kırk iki gün mürûr idüb")),
("Yukarıda boş bir taht, onun altında padişahın kendisi.", ("YUR", "taht altında emanet konuldu")),
("Kapının önünde ise hayat aynen sürüyor.", ("GOK", "A táborban is minden úgy ment tovább, mintha a szultán még élt volna")),
("Dilekçeler içeri giriyor, emirler dışarı çıkıyor.", ("GOK", "a szultán sátorába terjesztették elő és kapták rá onnan a parancsokat")),
("Emirlerin yazısı bile padişahın yazısına benziyor, çünkü onları, el yazısını taklit eden Cafer Ağa yazıyor.", ("GOK", "a szultán írásához hasonlóan írt parancsokat és rendeleteket")),
("Bir padişahın ölümünü saklamak yeni bir fikir değil.", ("TAH", "Tedarik görün, ölümümü gizleyin")),
("Çelebi Mehmed ölmeden önce, ölümünü oğlu Murad gelene kadar gizlemelerini kendisi istemişti.", ("TAH", "Murad gelmeden ölürsem fitne çıkar. Tedarik görün, ölümümü gizleyin")),
("O sır yaklaşık 40 gün tutulmuştu.", ("TAH", "cesedi kırk gün öldüğü evde saklandı")),
("Ama Çelebi Mehmed sarayında ölmüştü, Sokollu ise aynı şeyi bütün ordunun ortasında yapmak zorunda.", ("TAH", "inşa etmiş olduğu sarayında vefat etti")),
]),
("Kuryenin bilmediği", "Yarış başlıyor: yeni padişah gelene kadar yalan ayakta kalmalı. Yalanın ne kadar ileri gittiğini göster.",
 "Harita: Kütahya'dan Belgrad'a dolu çizgi, Budin'e kesik çizgi. Kesik çizginin ucundaki boş sarayın pencereleri tek tek boyanır. Kuryenin çantasındaki mektubun üstünde soru işareti.", [
("Sırrın bitmesi için tek bir kişinin gelmesi gerekiyor: Selim.", YORUM),
("Sokollu ona bir mektup yazıyor ve Hasan Çavuş'u yola çıkarıyor.", ("GOK", "Haszán caust elküldte Szelim")),
("Hasan Çavuş, taşıdığı mektupta ne yazdığını bilmiyor.", ("GOK", "még az ő levelét vivő Haszán caus se")),
("Mektup, Selim'e çabuk ve gizlice gelmesini söylüyor.", ("GOK", "hogy jöjjön gyorsan Magyarországra, de titkon")),
("Yolda soran olursa vereceği cevap da içinde: Babam kışı Budin'de geçirecek, beni de yanına çağırdı.", ("FV", "atyja idén Budán telel, és őt is maga mellé rendelte")),
("Bu yalan yalnızca sözde kalmıyor.", YORUM),
("Sokollu, Budin yolunu temizletiyor, oradaki sarayı da padişah gelecekmiş gibi onartıyor.", ("FV", "elrendelte a Budára vezető utak megtisztítását, valamint a budai palota renoválását és előkészítését")),
("Karşı taraf da buna inanıyor.", ("FV", "Forgách és sokan mások nem véletlenül hitték ezt")),
("Habsburg imparatorunun sarayı, Kanuni'nin öldüğünü resmen ancak 29 Ekim'de öğrenecek.", ("FV", "a császári udvar csak október 29-én értesült hivatalosan")),
("Selim ise yolda.", ("SEL-2", "majd onnan Belgrádba, sőt Vukovárig jött")),
("Önce İstanbul'a, oradan Belgrad'a, hatta Vukovar'a kadar geliyor.", ("SEL-2", "majd onnan Belgrádba, sőt Vukovárig jött")),
("Tam orada Sokollu'dan ikinci bir mektup alıyor ve Belgrad'a geri dönüyor.", ("SEL-2", "honnan azonban a nagyvezír levele visszatéríté Belgrádba")),
("Ama o gelene kadar orduyu kalenin önünde haftalarca oyalamak gerekiyor.", ("GOK", "amíg az új szultán, II. Szelim megérkezik, a hadseregben semmi zavar vagy nyugtalanság ne támadjon")),
("Ve ordu, neden beklediğini sormaya başlıyor.", ("GOK", "minek tartózkodunk itt még tovább")),
]),
("Fısıltı", "Çember daralır: bahaneler tükenir, bilenler çoğalır, sır çatlar.",
 "Otağın kesiti yerinde durur, çevresinde fısıltı dalgaları büyür. Kalenin yanında bir cami yükselir, bittiği anda bütün oklar boş tahtı gösterir. Ay ışığında çadırdan çadıra giden iki figür. Halka genişler.", [
("Fısıltı şöyle: Kale alındı, müjdeler gönderildi, kış geliyor, biz burada niye duruyoruz?", ("GOK", "itt az ősz és lassan a tél közeledik, minek tartózkodunk itt még tovább")),
("Sokollu'nun cevabı, herkese iş vermek.", ("GOK", "az elfoglalt várat ki kell javítani és meg kell erősíteni")),
("Yeni bir ferman çıkıyor: Kale onarılacak, içine de bir cami yapılacak.", ("GOK", "építsenek egy mecsetet")),
("Bir de haber yayılıyor: Cami bitince padişah şükür namazına gelecek ve ödül dağıtacak.", ("SEL-2", "így beszélték s terjesztették a hírt")),
("Bu, haftalar kazandıran bir söz.", YORUM),
("Ama bir kusuru var: Cami sonunda bitiyor.", ("SEL-2", "midőn a dsámi is elkészült")),
("Vezirler ve askerler şükür namazı için kalede toplanıyor, padişah ise ortada yok.", ("SEL-2", "összegyűlt a várban hálaadó istenitiszteletre")),
("Açıklama kısa: Ayakları ağrıyor.", ("SEL-2", "mert fájtak a lábai")),
("O gece, ay ışığında, Feridun Bey vezirlerin çadırlarını dolaşıyor.", ("SEL-2", "a ki a szép holdvilágos éjjel mindenüvé elkísérte a titkárt")),
("Yanında ona eşlik eden biri var, Selânikî.", ("SEL-2", "Szelániki társaságában végezte")),
("Görevi, vezirlerin ne düşündüğünü öğrenmek.", ("SEL-2", "tudja ki gondolataikat és tervöket")),
("Ertesi gün, 29 Eylül'de büyük divan toplanıyor ve Sokollu ölümü ilk kez resmen açıklıyor, ama yalnızca o odadakilere.", ("SEL-2", "E diván alkalmával hozta a nagyvezír a diván tagjainak tudomására hivatalosan a szultán halálát"), ("SEL-2", "Másnap tehát, vagyis"), ("SEL-2", "Szeptember 29-én")),
("Aynı divandan çıkan yeniçeri ağası, kapıdaki askere bambaşka bir şey söylüyor.", ("SEL-2", "melyet a janicsárság állott körűi")),
("Padişahımız emrediyor, diyor, kaleyi bitirin, ödülünüzü alacaksınız.", ("SEL-2", "hogy a padisah parancsolja, hogy a vár építését egészen befejezzék")),
("İçeride padişah ölü, kapının dışında hâlâ emir veriyor.", YORUM),
("Ama sır artık çok kişide.", YORUM),
("8 Ekim'de ordudan kaçan iki kişi, düşmanın elindeki Kanije'ye bir söylenti getiriyor.", ("FV", "Kanizsára október 8-án érkezett két pribék a Sziget alatt állomásozó táborból")),
("Anlattıklarına göre orduda iki söylenti dolaşıyor: Padişah çok hasta, ya da çoktan öldü.", ("FV", "az egyik szerint a szultán nagyon beteg, a másik szerint azonban már meg is halt")),
("Sokollu'nun artık bu orduyu yola çıkarması gerek.", YORUM),
("Ama yola çıkan bir ordu, padişahını da görmek ister.", YORUM),
]),
("Arabadaki adam", "En görsel an: ekilen araba geri döner. İzleyici önce adamı görür, sonra kim olmadığını öğrenir.",
 "Otağın kesitinde tabut yukarı alınır, taht boş kalır. 2. bölümdeki perdeli araba aynen yeniden çizilir. Perde aralanır, içeride yaşlı bir adam elini kaldırır. Yüzü parça parça çizilir.", [
("Ekim ortasında askerin ulufesi, yani maaşı, kalenin önünde dağıtılıyor.", ("SEL-2", "kiosztatott a zsold a várnál"), ("SEL-2", "Azaz október 18-án")),
("Tahtın altındaki beden, 42 günün sonunda topraktan çıkarılıyor.", ("PEK", "Defn olunduğı günden yine ihrâc olıncaya değin mâbeynde kırk iki gün")),
("21 Ekim'de sancaklar açılıyor, davullar vuruyor ve ordu yola düşüyor.", ("SEL-2", "Október 21-én"), ("SEL-2", "dobok pörgése és trombiták harsogása")),
("Vezirler, âdet olduğu gibi padişahın arabasının önünde gidiyor.", ("SEL-2", "szultáni kocsi előtt mentek")),
("Ve arabanın içinde biri oturuyor.", SELAM),
("Beyaz yüzlü, şahin burunlu, seyrek sakallı, hasta benizli, beli bükük bir adam.", HASAN),
("Sağa sola selam veriyor.", SELAM),
("Onu görenler, tıpkı padişah, diyor ve şüphelenmiyor.", ("SEL-2", "Első pillanatra is hasonlít a sahhoz"), ("SEL-2", "és nem kételkedett")),
("Sonradan yapılan bir minyatürde de cenaze arabasının aralık perdesinden bir kavuk görünüyor.", ("PAR", "iki yana aralanan perdeden kavuğu görülen cenaze arabasını")),
("Ama Selânikî'ye göre arabada oturan bu adam Kanuni değil.", HASAN),
("Adı Hasan Ağa.", HASAN),
("Padişahın sarayında, iç hizmette çalışıyor ve onunla aynı yaşlarda.", ("SEL-2", "szultáni belső termek szolgái közül egy, ugyanolyan idős")),
("Gelirken gördüğümüz arabayı hatırla.", YORUM),
("Kanuni, yol boyunca o arabada oturmuş, devletin büyüklerini oradan selamlamıştı.", ("SEL-1", "A szultán ő felsege többnyire kocsiban ült"), ("SEL-1", "állam nagyjait a kocsiból üdvözölvén")),
("Şimdi asker aynı arabayı ve içinden selam veren yaşlı bir adamı görüyor.", SELAM),
("Hasan Ağa bu rolü altıncı konağa kadar sürdürüyor.", ("SEL-2", "E hatodik állomásig")),
("Feridun Bey'e göre asker o sırada hâlâ Budin'e gittiğini sanıyor.", ("FV", "Az oszmán katonák még a hazafelé vezető úton is azt hitték, hogy Mohácsnál északra fordulnak, és Budára mennek")),
("Sokollu eve dönüldüğünü yolda söylüyor, neden olarak da düşman topraklarındaki salgını gösteriyor.", ("FV", "a keresztényeknél kitört ragályra hivatkozva")),
("Geriye tek bir yalan kalıyor, en büyüğü.", YORUM),
]),
("Altı ses", "Sırrın bozuluşu. Kimse sızdırmaz: saklayan adam, kendi seçtiği anda açar.",
 "Tahta neredeyse karanlık. Orman kenarında duran araba, yanına altı küçük figür gelir. Her sesle birlikte bir ışık yanar, sonra bütün ordugâh aydınlanır. Sayaç durur.", [
("Belgrad'a dört konak kala Sokollu, hafızları çağırıyor.", ("SEL-2", "midőn már négy állomásnyira voltak Belgrádtól")),
("Onlardan, padişahın arabasının yanında Fatiha okumalarını istiyor, yani ölülerin ardından okunan duayı.", ("SEL-2", "vagyis a szokott halotti éneket")),
("6 kişiler ve biri yine Selânikî.", ("IPS", "Altı, nefer hâfız yoldaş")),
("Selânikî, ağaların onları arabaya yaklaştırmayacağını söylüyor.", ("IPS", "the ağas would not allow them to pass")),
("Sokollu, kapıcıbaşıyla konuşacağını söyleyip onu rahatlatıyor.", ("IPS", "assured him that he would tell Sinan Ağa")),
("Gece, bir ormanın kenarında, altı ses okumaya başlıyor.", ("SEL-2", "éjjel egy erdő mellett elkezdtek énekelni")),
("Muhafızlar karşı çıkıyor, onlar okumayı bırakmıyor.", ("IPS", "the solaks objected but they commenced the zikrs")),
("Ve bütün ordu ağlamaya başlıyor.", ("SEL-2", "az egész sereg sírni kezdett")),
("Hay Sultan Süleyman, diye bağırıyorlar.", ("SEL-2", "haj Szulejmán szultán")),
("Öyle ki ordu ilerleyemez hâle geliyor.", ("SEL-2", "nem is haladhattak tovább")),
("Sırrı bir hain ya da bir düşman bozmadı.", YORUM),
("Onu saklayan adam, kendi seçtiği yerde kendisi açtı.", ("SEL-2", "a nagyvezír meghagyta a korán-olvasóknak")),
("Sokollu şimdi askeri teselli ediyor ve asıl haberi veriyor.", ("SEL-2", "Ekkor a nagyvezír vigasztaló és buzdító beszédet tartott a seregnek")),
("Yeni padişahınız Selim Han, 17 gündür Belgrad'da sizi bekliyor.", ("SEL-2", "már 17 nap óta Belgrádon várja az iszlám seregét")),
("Asker, eski padişahın öldüğünü ve yenisinin hazır olduğunu aynı gece duyuyor.", ("SEL-2", "az új szultán, már 17 nap óta Belgrádon")),
("Plan kusursuz işlemiş gibi görünüyor.", YORUM),
]),
("Kim kandırılmıştı?", "Ters köşe: iki görgü tanığı çelişiyor. Bilmediğimizi açıkça söyle, sonra korkunun gerçek çıktığını göster.",
 "Tahta ikiye bölünür. Solda Feridun'un defteri: gözleri kapalı asker figürleri. Sağda Selânikî'nin defteri: aynı figürler, bu kez parmaklar dudakta. Aradaki çizgide soru işareti.", [
("Ama Selânikî'nin kitabında bir cümle daha var ve bütün hikâyeyi değiştiriyor.", HERKES),
("Ordu daha kalenin önündeyken, diyor, Sultan Süleyman'ın öldüğünü bilmeyen kimse yoktu.", HERKES),
("Bunu birbirlerine söylemeyi doğru bulmuyor, susup kalenin bitmesini bekliyorlardı.", SUSMAK),
("Yani elimizde aynı yerde duran iki tanık ve iki ayrı hikâye var.", YORUM),
("Feridun'a göre asker, dönüş yolunda bile padişahla Budin'e gittiğini sanıyordu.", ("FV", "Az oszmán katonák még a hazafelé vezető úton is azt hitték, hogy Mohácsnál északra fordulnak, és Budára mennek")),
("Selânikî'ye göre ise herkes biliyor ve susuyordu.", HERKES, SUSMAK),
("Üstelik arabadaki adamı görenlerin şüphelenmediğini yazan da aynı Selânikî.", ("SEL-2", "és nem kételkedett")),
("Hangisinin doğru olduğunu bugün kesin olarak bilmiyoruz.", YORUM),
("Feridun yıllardır Sokollu'nun yanında çalışıyordu ve anlattığı şey, efendisinin başarısıydı.", KATIP),
("Selânikî de bu notları sonradan düzenleyip kitabına koydu.", ("FV", "amelyeket naplószerűen jegyzett fel, majd később krónikája elejére illesztett")),
("Belki ikisi de bir parça haklıdır: Bir şeyi bilmek başka, onu yüksek sesle söylemek başka.", YORUM),
("Sırrı ilk öğrenenler için konuşmanın cezası ölümdü.", ("GOK", "halálbüntetés veszélyének teszi ki magát")),
("Sessizce çalışan askere ise ödül sözü verilmişti.", ("SEL-2", "a miért aztán rangot és jutalmat fognak kapni")),
("Sokollu'nun korkusu da boşuna değildi.", YORUM),
("Belgrad'daki buluşmadan 6 hafta sonra yeni padişah İstanbul'a isyan sesleri arasında girdi.", ("ONA", "isyan sesleri arasında İstanbul’a döndü"), HESAP),
("Sokollu huzursuzluğu önleyemedi, ama en azından bu, bir savaş alanının ortasında yaşanmadı.", YORUM),
]),
("Boş çukur", "Halkayı kapat: aynı nokta, üç kez. Taht, türbe, çukur. Son görüntü boş taht.",
 "Otağın kesiti son kez durur. Tahtın yerine küçük bir türbe çizilir, türbe silinmeden soluklaşır, üstünü bağ kaplar. Kazı karesi açılır, ortasında iki metrelik çukur. Son saniyede çukurun üstünde boş tahtın çizgileri belirir.", [
("Geriye o tahtın durduğu yer kaldı.", YORUM),
("On yıl kadar sonra otağın yerine bir türbe, yanına da bir cami yaptırıldı.", ("FV", "Ten years later a pompous mausoleum")),
("Padişahın bedeni İstanbul'daydı, ama zamanla bir söylenti büyüdü: İç organları orada, altın bir kabın içinde gömülüydü.", ("ONK", "önünde defnedilmiştir"), ("FP", "the golden vessel in which Sultan Süleyman’s internal organs were allegedly buried")),
("Tarihçi Mustafa Âlî, iç organların orada gizlice gömüldüğünü yazıyor.", ("PEK", "sair füzûlat Sigetvar mukabelesinde hufyeten defn ettirilip")),
("Feridun Bey ise organlardan hiç söz etmiyor.", ("PEK", "Feridun Ahmed Bey iç organlardan söz etmiyor")),
("1664'te burayı yağmalayan Macar askerleri de altın kabı bulamadı.", ("FP", "but they did not find the golden vessel"), ("FP", "winter campaign” of early 1664")),
("1692'de türbe söküldü, taşları satıldı ve yeri zamanla unutuldu.", ("FP", "dismantled in the years 1692"), ("PEK", "yeri zamanla unutulmuştur")),
("300 yıldan uzun bir süre sonra, 2015'in sonbaharında araştırmacılar bir bağ tepesinde temellerini buldu.", ("FP", "found the remnants (foundations) of the türbe on the top of the Turbék-Zsibót vineyard hill in autumn 2015"), HESAP),
("Kare bir odaydı ve tam ortasında 2 metre derinliğinde bir çukur vardı.", ("PAP", "There was a 2 meter deep robber pit")),
("Büyük olasılıkla o altın kabı arayan soyguncular kazmıştı.", ("PAP", "dug by looters at the end of the 17th century searching for the legendary")),
("Yani insanlar aynı noktaya iki kez, göremedikleri bir şeye inanarak baktı.", YORUM),
("Önce yaşayan bir padişaha, sonra altın bir hazineye.", YORUM),
("Bugün orada yalnızca temel taşları ve bir çukur var.", CUKUR),
("Bir zamanlar ise aynı yerde, altında padişahını saklayan boş bir taht duruyordu.", ("FV", "ahol az ostrom idején díszes sátorkomplexuma"), ("YUR", "taht altında emanet konuldu")),
]),
]

# Yazım sözlüklerinde bulunmayan adlar ve yerler.
OZEL_ADLAR = {"Zigetvar", "Sokollu", "Mehmed", "Feridun", "Selânikî", "Zrínyi", "Miklós", "Kaysunizade", "Budin", "Vukovar", "Kanije",
              "Belgrad", "Kütahya", "Âlî", "Cafer", "Hasan", "Selim", "Süleyman", "Kanuni", "Murad", "Çelebi", "Derviş", "Fatiha", "Mustafa"}
