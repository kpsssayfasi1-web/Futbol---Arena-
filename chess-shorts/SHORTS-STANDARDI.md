# Chesslab Shorts standardı: film tarzı (31 Aralık 2026'dan beri)

Kanal sahibi "Olta Tuzağı" filminin renkli sürümünü (demo 1) seçti: **bundan sonraki bütün Shorts bu tarzda üretilir** ve
**her Short'un kendine özgü bir görsel işareti olur** (Olta Tuzağı'ndaki olta iğnesi gibi). Uzun videodan kesilen Shorts da
buna girer. FORMATLAR.md ve eski notlarla çelişen yerde bu dosya geçerlidir.

* **Motor:** `film/` (three.js). Alanların anlamı ve komutlar: `film/README.md`
* **Referans video:** `film/videolar/olta-tuzagi/`; kareleri `branding/shorts-film-referans.jpg`
* **İkinci örnek (beyazın tarafı, kafes işareti):** `film/videolar/ornek-kafes/`
* **Kapak:** Claude üretir, `KAPAK-STILI.md` bölüm 3.2
* Senaryo, cümle ve sahne sırası: `SENARYO-VE-KURGU.md`. Bu dosya görünümü, sesi, zamanlamayı ve teslimi anlatır.

**Eski stil silinmez (31 Aralık 2026, kanal sahibinin kararı).** Bu tarzdaki ilk Short yayınlanınca kanal sahibi iki stili YouTube'da
oylatacak; izleyiciler eskisini isterse Shorts onunla sürer. Oylama sonucu belli olana ve kanal sahibi karar verene kadar:

* Yeni Shorts film tarzındadır; eski stil yalnız kanal sahibi isterse kullanılır. Kuralları `SHORTS-STANDARDI-ESKI.md`'dedir.
* Eski stilin dosyaları (`renderer3d/`, `src/render.js` ve kullandıkları, FORMATLAR.md ev kuralı 12–16) silinmez, bozulmaz.
  `npm test` yerlerinde durduklarını denetler.
* Yayınlanmış videolar değiştirilmez.

## 1. Görünüm

**Renk**

* Bir videoda birden fazla renk geçişi olur; her bölüm ayrı renktedir: safran, mor, zümrüt, kobalt. Sırası ve sayısı hikâyeye göre değişir; 20 saniyeden uzun Short'ta
  mat dahil en az 4 renk olur. Yeni renk, o anki hamlenin indiği kareden daire biçiminde yayılır.
* **Koyu kırmızı yalnızca matta gelir.** Matla bitmeyen Short'ta koyu kırmızı hiç kullanılmaz, son bölüm başka bir renk alır.

**Görsel işaret (her Short'ta zorunlu)**

* Videonun ana fikrini tek bakışta anlatan **tek** 3B nesnedir. Konudan çıkar, süs değildir: at yemse olta, şah kendi
  taşlarına sıkıştıysa kafes.
* 2–4 kez görünür: fikir ilk söylendiğinde, istenirse dönüşte ve **mutlaka sonda**, son hamleden sonra. Sondaki yeri hikâyeyi
  tamamlar: olta başta atın, sonda şahın yanındadır.
* Yukarıdan iner, işini görünce yukarı çekilir. Hamle oynanırken ekranda olmaz, taşların okunmasını engellemez.
* Krom ya da mat metal gibi yetişkin bir malzemedendir; oyuncak, çizgi film ya da parlak renkli nesne olmaz.
* Biz modelleriz (`simge.mjs`); hazır model kullanılmaz. **Aynı işaret iki videoda kullanılmaz**, `npm test` denetler.
* Nesneyi Claude seçer, kanal sahibine sormaz; teslimde adını ve nedenini tek cümleyle söyler.

| Konu | İşaret fikri |
|---|---|
| Yem, açılış tuzağı | olta iğnesi (kullanıldı), kapan, örümcek ağı |
| Boğulmuş mat, sıkışan taş | kafes, mengene, kilit |
| Açmaz, bağlı taş | zincir, kelepçe |
| Çatal, çifte tehdit | terazi, iki ağızlı kanca |
| Terfi | taç, anahtar |
| Pat, son an kurtuluşu | can simidi, fren kolu |
| Süre, yarış, tempo | kum saati, kronometre |

**Taşlar ve hamleler**

* Taşlar siyah lake ve porselen, krom bileziklidir. Hep dimdik durur: eğilmez, gerilmez, titremez, iz bırakmaz. Mat olan şah devrilmez.
* Alınan taş ince toza dönüşüp boş karelere doğru akar.
* Taşın boşalttığı karenin çevresinde çerçeve kendini çizer, içi hamlenin yönüne doğru dolar. İndiği kare geldiği yönden dolar.
* Oklar tahtaya boyalı ve mattır: **kırmızı tehdit, mavi koruma**; hedef taşın çevresinde halka kapanır. Yerleri konumdan hesaplanır.
* Hamle ikonları (`!!`, `!`, `!?`, `?`, `??`, `#`) yalnız önemli hamlelerdedir, her hamlede değil. Değeri Stockfish verir. "HATA" yazısı da yalnız
  Stockfish'in `??` verdiği hamlede çıkar.
* Karelerin içine harf ya da sayı yazılmaz, sarı kare ve parlama olmaz.

**Abone ol (31 Aralık 2026, kanal sahibinin seçimi; her Short'ta zorunlu, bir kez)**

* Maskotun kartının altından küçük, **kırmızı** "ABONE OL" düğmesi açılır. Beyaz el imleci gelip **tıklar**: düğme çöker, tık çizgileri ve halkalar
  açılır, düğme **beyaza** dönüp "ABONE OLUNDU" olur, zili sallanır ve geri kapanır. Yaklaşık 2 saniye.
* **Videonun içinde** çıkar, sonunda değil: ilk üçte birden sonra, son hamleden önce. En iyi yer, izleyicinin sonucu merakla beklediği ve
  tahtada hamle oynanmayan bir andır (Olta Tuzağı'nda "Artık çok geç", mattan hemen önce).
* Sesli söylenmez, anlatım kesilmez; yalnız hafif bir tık ve zil duyulur. Düğme için sahne ya da duraklama eklenmez, uygun an seçilir.
* Kırmızısı YouTube kırmızısı gibi canlıdır; koyu kırmızı yalnız matındır. O sırada duvarda söz, görsel işaret ya da hamle olmaz; `npm test` denetler.

**Ekran**

* Solda ince dikey üstünlük çubuğu, küçük yüzde kutusuyla. Matta sola çekilip kaybolur.
* Sağ üstte maskot kartı, yanında **tek satır** konuşma balonu; altında kimin hangi hamleyi oynadığı.
* Duvarda büyük, kısa sözler (1–2 kelime: YEM, TEHDİT, FEDA). Taşlara değmez. Matta son söz "ŞAH MAT".
* Arka plan sahnesi, dekor ya da düz siyah fon yok.
* Kamera hep izleyicinin tarafındadır; süzülür, kesmez. Her hamle, iki karesi de görünürken oynanır.
* **Kamera önemli yerlerde yaklaşır ve açı değiştirir (1 Ocak 2027, kanal sahibinin kararı; her yeni Short'ta). Örnek: `olta-tuzagi`.** "Şapkasını Aldı"
  baştan sona uzaktan ve tepeden görünüyordu.
  * Yakın plan **önemli ana** konur: fikir, feda, tehdit, şah, alınan taş, dönüş, final. Önemsiz anda yaklaşılmaz; yakın planın her birinde açı biraz değişir.
  * Ölçüler Olta'dan: ilk yakın plan en geç 5. saniyede, iki yakın plan arası en çok 11 saniye, her biri en az 1 saniye; hamlelerin en az yarısı
    ve son hamle yakından; uzak plan videonun en çok %40'ı ve en çok 50° yukarıdan.
  * **Tahta hâkimiyeti bozulmaz:** yakın planlar arasında tahtanın tamamına ya da bir kanadına dönülür, izleyici taşların yerini hep bilir. Aynı anda
    hem büyük açı hem büyük yakınlık değişimi yapılmaz, hızlı savrulma yok; okunan söz ve hamle yarıda kadraj dışına çıkmaz.
  * Kamera yazılırken `VIDEO=<ad> node film/test/kamera-olcu.mjs` eksikleri söyler, film testi aynı sınırlarla denetler. Yakın planların
    kontrol kareleri gözle de bakılır: taş kesilmez, yazıya değmez, görüntü bulanık ya da boş kalmaz.
* **Kalite önce gelir (aynı gün):** önce 4K (`--4k`) denenir. Çizim çok uzar ya da sorun çıkarırsa 1080p yapılır; süreyi kısaltmak için ışık, doku, kare hızı ya da
  kenar yumuşatma düşürülmez, kamera hareketi azaltılmaz.
* Video matta ya da doruk anında biter: başa sarma, özet ve kapanış yazısı yok.

## 2. Kurgu ve anlatım

* **12 sahne civarı.** Shorts'ta süre kuralı yok (18 Aralık 2026, kanal sahibinin kararı): anlatım ne kadar sürüyorsa video o kadardır; süreyi tutturmak için cümle, sahne ya da duraklama eklenmez, çıkarılmaz. Metin anlatılacak şey kadar yazılır; ses sonradan kırpılmaz.
* **Anlatım dili (30 Aralık 2026, kanal sahibinin kararı):** `SENARYO-VE-KURGU.md` bölüm 1A, Shorts'a özgü ekler bölüm 2A.
* **Hamleler çok basit olmaz (30 Aralık 2026, kanal sahibinin kararı):** konu, `node src/mekanik.js` ile ölçülerek seçilir (bölüm 2B).
* **Hamleler gerçekçi olur (30 Aralık 2026, kanal sahibinin kararı):** iki tarafın her hamlesi `node src/gercekcilik.js` ile puanlanır, en düşük
  puan 6'dır (bölüm 2C). Teslimde en düşük ve ortalama puan söylenir.
* **İlk cümle soru ya da çelişki kurar, sonucu söylemez; ekranda oyunun başladığı tahta durur.** Doruk
  pozisyonu başta gösterilmez, başa sarılmaz. Son cümle ilk cümledeki nesneye bağlanır. Ayrıntı ve dört kalıp:
  `SENARYO-VE-KURGU.md` bölüm 3.
* **Kıvrım ~%60'ta** ("Ama piyonları bir kare daha ilerlet.") ve vurgudan önce 0,5 sn sessizlik.
* **Video durağan olmaz (1 Ocak 2027, kanal sahibinin kararı; "Şapkasını Aldı"da taşlar 18 saniye durmuştu):** tahtada 6 saniyeden uzun hamlesiz
  bölüm kalmaz (film testi denetler), kamera dura kalka değil kesintisiz akar (yakın planlar: bölüm 1, Ekran). Senaryo yazılırken bakılır:
  arka arkaya iki cümleden fazlası hamlesiz kalıyorsa cümle kısalır ya da sıradaki hamle öne alınır. "Alsa ne olur" yalnız okla uzun uzun
  anlatılmaz; gerekiyorsa önce motora, taşın oynayıp geri döndüğü deneme hamlesi eklenir (şu an yok).
* **Arka plan müziği her Short'ta var (29 Aralık 2026, kanal sahibinin kararı):** konuya göre Claude seçer, orkestra ve
  opera havası olmaz. Seçim tablosu, üretim ve telif: `../muzik/README.md`.
* **Deney videolarında** maçlar gerçekten oynatılır ve bir kez oynanır: kayıtlar `maclar/<ad>-*.json`, ayarlar
  `source` alanına ve YouTube açıklamasına yazılır. Videoda gösterilmeyen maç açıklamanın "Videoda" listesine girmez.
* Normal formatlarda `"verify": {"mode": "result"}` (deney) ya da formatın kendi doğrulama modu; rapor hatasız olmalı.

## 3. Seslendirme ve zamanlama (sırasıyla)

1. Senaryo `SENARYO-VE-KURGU.md`'ye göre `yt-script` becerisiyle yazılır (`CLAUDE.md`, "YouTube becerileri"), o dosyanın bölüm 7'deki listesi işaretlenir, `node src/verify.js scripts/<id>.json` hatasız geçer.
2. **Dopamin kontrolü (24 Aralık 2026'dan beri, senaryonun son kontrolü):** `dopamin` skill'iyle senaryo baştan sona taranır.
   * Bakılan yerler: ilk 3 saniye merak uyandırıyor mu, 8 saniyeden uzun süre yeni bir merak ya da gelişme olmadan geçiyor
     mu, kıvrım (~%60) yerinde mi, tekdüze ya da gereksiz cümle var mı.
   * Bulunan her zayıf yer zaman koduyla yazılır ve düzeltilir: cümle sıkılaştırılır, sırası değişir, çıkarılır ya da
     ekrandaki olay öne alınır.
   * Kanal kuralları skill'den önce gelir: "Büyük Soru" ve "Re-Hook" soruyla da düz cümleyle de kurulabilir, cevabı videoda
     verilir; abartı kelimesi ve "görsel şok" yok, süre için ekleme yok, doğru olmayan iddia yok.
     Skill'in kamera ve müzik önerileri bölüm 1 ve 2'ye uyuyorsa alınır.
   * Bir şey değiştiyse 1. adım yeniden çalıştırılır; hatasız geçmeden sese geçilmez.
   * Sonuç kanal sahibine teslimde 1–3 satırla söylenir (ne bulundu, ne düzeltildi; sorun yoksa "sorun yok").
3. Ses: `node src/tts.js scripts/<id>.json --generate`. API 402 verirse kanal sahibine **tek blok hâlinde, satır satır
   metin** verilir (ses Batuhan Altınova – Warm, `eleven_v4`); gelen dosya `node src/splitvo.js scripts/<id>.json <ses>.mp3`
   ile sahnelere bölünür.
4. `node src/align.js scripts/<id>.json` ile her sahnenin kelime zamanları çıkarılır (`vo/<id>/NN.words.json`).
5. `film/videolar/<id>/` açılır (`olta-tuzagi` ya da `ornek-kafes` kopyalanır): `senaryo.mjs` sahneleri, kamerayı ve renkleri, `simge.mjs`
   görsel işareti taşır.
6. **Hamleler, oklar, sözler ve işaret, anlatıldıkları kelimeye oturtulur** (sahne başından saniye, kaynak `NN.words.json`). Hamle en az
   0,45 sn sürer; iki hamlenin arasında en az 0,9 sn vardır.
7. Müzik: `senaryo.mjs`'de `MUZIK = { hava: 'sinsi' }` gibi yazılır, `ses.py` besteler. Müzik ve efektler konuşmanın çok gerisindedir;
   ilk alıştan ve son hamleden hemen önce müzik susar.
8. Whisper uyarısı: sayılar rakamla duyulursa ("yirmi beşinci" → "25.") uyarı yanlış alarmdır; kelime zamanlarında
   o yer görünüyorsa ses yeniden üretilmez.

## 4. Kontrol (teslimden önce)

* `node film/uret.mjs <id> --hazirla`: doğrulama, kurallar, ses ve kontrol kareleri. Kareler gözle incelenir: balon tek satır, taşlar ayırt
  ediliyor, işaret anlaşılıyor ve hamleyi örtmüyor.
* `node film/uret.mjs <id>`: tam video, `output/<id>.mp4`. Tek kural bozuksa video üretilmez.
* Bitmiş videonun başına, dönüşüne ve sonuna bir kez daha bakılır; `npm test` geçer.

## 5. Teslim

* Görsel işaretin ne olduğu ve neden seçildiği tek cümleyle söylenir.
* Video `output/<id>.mp4` ve `yayin/<id>.md` kanal sahibine dosya olarak gönderilir.
* `yayin/<id>.md`: 3 başlık, açıklama ("Videoda" listesinde yalnızca gösterilenler), hashtag'ler (`#short`/`#shorts` yok), etiketler
  ("satranç nasıl oynanır" her zaman var), açıklamada piyon emojisi ve font satırı yok, sabit yorum (soru değil, düz cümle), **İlgili video** (yalnızca yayında olan, konuya en yakın uzun video) ve kapakların dosya adları.
* **İki bitmiş kapak (A ve B)** dosya olarak gönderilir, prompt verilmez (1 Ocak 2027, kanal sahibinin kararı): `KAPAK-STILI.md` bölüm 3.2. Yazı, logo ve maskotun yüzü, YouTube'un rafta bastığı başlığın üstünde kalır (2 Ocak 2027).
* `GECMIS.md`'ye satır, commit, `main`.
