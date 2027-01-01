# Eski uzun video stili: lacivert 3B tahta (17–31 Aralık 2026)

> **Bu stil silinmez (1 Ocak 2027, kanal sahibinin kararı).** Yeni uzun videolar porselen takımlı görünümdedir
> (`UZUN-VIDEO-STANDARDI.md`). Kanal sahibi birkaç video sonra iki stili izleyicilere oylatabilir; söyleyene kadar bu
> dosya, `chesslab-video/` motoru ve örnek senaryoları yerinde kalır, yalnız kanal sahibi isterse kullanılır.
> Aşağısı eski standardın değişmemiş metnidir. "Bundan sonraki bütün uzun videolar" sözü o günkü karardır.

Kanal sahibi, bundan sonraki bütün uzun videoların **GPT-6.3 – Claude Fable 5.2 videosundaki görsel stille**
yapılmasını istedi ("İki Yapay Zekâ Satranç Oynadı", 7:24, `chesslab-video/`). Bu dosya o videoda uygulanan görünümü,
ses ve zamanlama iş akışını ve kontrolü toplar.

* **Senaryo ve kurgu (29 Aralık 2026):** ilk 30 saniye, bölüm sırası, dönüşler, köprü ve bitiş `SENARYO-VE-KURGU.md`'dedir
  (bölüm 4 ve 5) ve orada yazan geçerlidir. Anlatım dili aynı dosyanın 1A ve 4A bölümleridir; süre kuralı FORMATLAR.md'dedir.
* **Süre: en az 8 dakika kuralı kalktı (30 Aralık 2026, kanal sahibinin kararı).** Video, en iyi hâli ne kadarsa o kadardır, ama
  8 dakikanın çok altına düşmez; süreyi tutturmak için cümle, sahne ya da bölüm eklenmez. Gerçek ses tahminden yaklaşık
  %19 kısa çıkar (GPT – Fable videosunda 9,1 dk tahmin, 7,4 dk ses), `python3 tools/build_gf.py` bu yüzden "sesle
  tahmini" süreyi de yazar. 7 dakikanın altında yalnızca uyarı verir, video yine çizilir.
* FORMATLAR.md format 6'daki eski 2B yatay düzen yerine bu dosya geçerlidir: tahta solda ve bölüm listesi sağda olmaz.
* Çelişen yerde bu dosya geçerlidir.

**Referanslar**

* **Motor:** `chesslab-video/`, 3B motor, **three.js** (`src/engine3.js`; 19 Aralık 2026, kanal sahibinin kararı: bütün
  uzun videolar three.js ile çizilir, `--engine old` yalnızca eski bir videoyu birebir yeniden üretmek içindir). Kilitli kuralları `chesslab-video/CLAUDE.md`'dedir ve kanal sahibi
  istemedikçe değişmez.
* **Referans senaryo:** `chesslab-video/senaryo/gpt63_fable52.py`. Yeni uzun video yazarken yapısı şablon olarak
  kullanılır.
* **Referans YouTube bilgisi:** `chess-shorts/yayin/gpt63-fable52.md`.

## 1. Video görünümü

* Yatay 1920x1080, 30 fps, 3B tahta. Taşlar fildişi ve abanozdur. Tema `THEMES.A`'dır (Chesslab lacivert).
  Diğer temalar yalnızca tahta geçişinde kullanılır (bölüm 3).
* **Sol üst:** "CHESSLAB" marka yazısı (tek kelime). Altında küçük harfle bölüm satırı yer alır ("03 / 07 · DÖNÜM NOKTASI").
* **Sağ üst:** yüksek çözünürlüklü maskot kartı (210 px, `assets/mascot_hd.png`). Kartın alt kenarında altın zeminli
  **CHESSLAB** ad plakası her zaman görünür.
* **Anlatım** maskotun solundaki **tek satırlık konuşma balonunda** akar.
  * Kelimeler sesin gerçek konuşma süresine göre karaoke gibi ilerler.
  * Önemli kelimeler renklidir; şah ve mat anlarında balon kırmızıya döner.
  * Ekranın altında altyazı bandı yoktur.
* **Hamle listesi** maskot kartının altında durur. Her hamlenin yanında rozeti (!!, !, ★, ?, ?? …) vardır.
* **Kazanma barı** solda durur. Değeri hamlenin iniş anında değişir. Bilgi kartlarının olduğu giriş bölümlerinde gizlenir.
* **Bilgi kartları ve giriş grafikleri** (VS levhaları, sayaçlar, kazanan kartı, çipler) **sol sütunda** alt alta
  durur. Kart olan bölümlerde tahta sağa kayar.
  * Kartın genişliği yazıya göre ölçülür.
  * Kartlar taşların ve birbirlerinin üstüne binmez.
  * Bir kart, bölüm kartı kaybolduktan sonra gelir.
* **Bölüm kartı** ("02 / EZBER AÇILIŞ") solda belirir ve bölümün ilk hamlesinden önce kaybolur.
* **Kamera** iki açı kullanır ve her iki açıda da beyaz her zaman alttadır:
  * Anlatım sırasında geniş 3/4 açı.
  * Hamle ve mat anlarında aksiyona yakın, alçak açı. Hamleler tahtaya yayılmışsa ya da uzak yataydaysa kamera
    biraz yükselir ve geri çekilir; böylece tahtanın kenarı balonun ve hamle listesinin altına girmez.
* **Ses efekti:** her taş inişinde tek bir tok ses çalar. Bunun dışında efekt yoktur. Hiçbir yerde parlama yoktur.
* **Arka plan müziği (29 Aralık 2026, kanal sahibinin kararı):** her uzun videoda müzik vardır ve hava bölüme göre değişir
  (senaryoda `MUSIC`: gerilim, sinsi, duygu, rekabet, gizem, zafer). Müziği `muzik/bestele.py` nota nota
  besteler, `finish_gf.py` kendiliğinden koyar; hazır parça kullanılmaz. Orkestra ve opera havası olmaz. Seçim tablosu, düzey ve
  telif: `../muzik/README.md`. Eski videoların müziği (`music.py`, `music_rekabet.py`) yalnız onları
  yeniden üretmek için durur.
* **Bitiş (19 Aralık 2026, kanal sahibinin kararı):** videoda **bitiş ekranı çizilmez**; video son cümle ve sonuç bandıyla
  biter. Videonun ortasında bir kez sessiz "CHESSLAB · ABONE OL" etiketi çıkabilir (`fx="abone"`), sesli çağrı yoktur.
* **Seslendirme metni (18 Aralık 2026, kanal sahibinin kararı):** kanal sahibine **tek parça** verilir. Metinde kesme
  işareti olmaz: kare adları okunuşuyla yazılır ("de üçe", "fe beşteki"), özel adlar ekleriyle bitişik yazılır
  ("Edize"). Böylece ses ekte duraksamaz. Bunu `chesslab-video/tools/tts_tr.py` otomatik yapar.
* **ŞAH MAT bandı** yalnızca videonun doruğundaki matta çıkar. Videonun girişinde aynı mat gösterilirse orada bant
  yerine kısa kartlar kullanılır.

## 2. Giriş (ilk 30 saniye)

29 Aralık 2026'da değişti. Ne söyleneceği `SENARYO-VE-KURGU.md` bölüm 5'te, video türüne göre yazılıdır:

* **İlk kare dolu:** siyahtan açılmaz; selamlama yoktur, tahta hareketlidir.
* **Sıralama:** ayrı giriş yok, ilk madde 12. saniyeden önce başlar.
* **Deney:** en şaşırtıcı an oynanır, sonra hemen ilk deneme. Yöntem 60. saniyeden sonra.
* **Hikâye:** en gergin sahne oynanır ve sonuç söylenmeden kesilir. Tarama geçişiyle olayın başına geçilir.
* VS levhası ve çip kullanılacaksa hamleler oynanırken görünür; onları okutmak için tahta durmaz.
* "Şimdi ilk hamleye dönelim." gibi geri dönüş cümlesi söylenmez.

## 3. Tahta geçişi (bölümler arası)

Motorun kodla yapılan geçişi şöyle işler:

* Tarama çizgisi tahtayı uzak taraftan yakına doğru geçer.
* Çizginin geçtiği yerde eski taşlar tahtaya gömülür, yeni pozisyonun taşları yükselir.
* Tahta aynı anda yeni temaya döner.
* Solda "NN / BÖLÜM ADI" kartı görünür.

Örnekleri `CLIPS.lolli` ve `src/gf.js`'deki `st.sweep` kullanımıdır.

* **Tek oyun anlatan videolarda** (maç anlatımı, ölümsüz oyun, belgesel) tahta **tek temadır**. Kanal sahibi
  GPT – Fable videosunda böyle istedi. Bölümler aynı tahtada devam eder ve geçiş yalnızca girişten oyuna dönüşte kullanılır.
* **Birkaç farklı pozisyon ya da taktik işleyen videolarda** her yeni pozisyona bu tahta geçişiyle girilir ve tahta
  temaları sırayla değişir: A lacivert, B ceviz, C turnuva yeşili, D mermer & altın. Bu tür videolara örnekler:
  * Kolaydan İmkânsıza
  * En İyi 10
  * Tuzak Derlemesi
  * Uzun Ders
  * Açılış Rehberi
  * birden fazla oyun anlatan belgesel
* Bir bölüm içindeki yan varyant ya da aynı oyunun devamı için geçiş kullanılmaz. Geçiş yalnızca yeni ve ayrı bir
  pozisyona girilirken kullanılır.
* Teknik not: `tools/build_gf.py` ve `src/gf.js` şimdilik tek bir oyunun yarım hamleleri üzerine kuruludur.
  * Farklı pozisyonlu ilk uzun videoda bölümlere kendi `fen` başlangıcı eklenir ve her bölüm kendi sahnesini kurar.
    Eski taşların `sinkT` ve yeni taşların `riseT` değerleri `swTime(z)` ile hesaplanır (`CLIPS.lolli.init`).
  * Sonra bölümlere farklı `theme` değerleri yazılır.

## 4. Seslendirme ve zamanlama

1. Senaryo `SENARYO-VE-KURGU.md`'ye göre `yt-script` becerisiyle (`CLAUDE.md`, "YouTube becerileri") `senaryo/<id>.py` dosyasında yazılır. Her cümle için şunlar tanımlanır:
   * balon metni (`s`)
   * okunuş (`tts`)
   * vurgulu kelimeler (`hi`)
   * oynanacak yarım hamleler (`p`)
   * oklar (`ar`)
   * işaretli kareler (`hl`)
   * kart (`card`)
   * giriş grafiği (`fx`)
   
   Hamleler ve pozisyonlar python-chess ile, değerlendirmeler Stockfish ile doğrulanır.
2. **Dopamin kontrolü (24 Aralık 2026'dan beri, senaryonun son kontrolü):** metin kanal sahibine verilmeden önce `dopamin`
   skill'iyle taranır. Yöntem ve sınırlar `SHORTS-STANDARDI.md` bölüm 3, 2. adımdaki gibidir. Uzun videoda ayrıca ilk 30 saniye ve
   her bölümün başı ile köprü cümlesi tek tek bakılır. Değişiklikten sonra hamleler yeniden doğrulanır.
   **Küçük duygular (30 Aralık 2026, kanal sahibinin isteği, sesi bozmayacak ölçüde):** satıra `duygu` yazılır; yalnız
   `warmly`, `curious`, `serious`, `slightly amused`; bölüm başına en çok 3. Kahkaha, iç çekme, fısıltı ve heyecan yok.
   Önce tek bölüm üretilip dinlenir; ses bozulursa metin etiketsiz kullanılır.
3. Seslendirme metni kanal sahibine verilir. Ses Batuhan Altınova – Warm, model `eleven_v4`. Kanal sahibi sesi tek
   dosya olarak gönderir: `senaryo/ses/tum.mp3`.
4. `python3 tools/align_gf.py` sesi cümlelere böler. Bölme şu kurallarla yapılır:
   * **Kesimler sesteki gerçek sessizlikten yapılır.** Kelimenin içinden kesilmez; bir cümlenin sesi komşu cümleye taşmaz.
   * Kelime içindeki istenmeyen duraksamalar (örnekte "Aralık'ta") `CUT_RULES` ile kesilir.
   * Her cümlenin konuşma aralığı kaydedilir ve balon bu aralığa göre ilerler.
5. `python3 tools/build_gf.py --audio` zaman çizelgesini kurar.
   * Cümleler arasına yapay boşluk konmaz.
   * **Ses akıcılığı (25 Aralık 2026, kanal sahibi seste kesilme ve duraksama duydu):** her yeni senaryoya
     `TEMPO = dict(chGap=0.1, lead=2.0, cardEnd=2.4, slot=0.8, moveD=0.75)` ve
     `PAUSE_MAX = dict(orta=0.20, virgul=0.28, son=0.42)` yazılır. Böylece bölüm geçişinde ses en fazla ~2,5 sn,
     hamleler oynarken en fazla ~1,5 sn susar; ses düzeyi bütün videoda tek kazançla ayarlanır.
   * Kayda sonradan boşluk eklenmez; bir kare adı ("d5'teki") net değilse o cümle yeniden okutulur.
   * Cümleden uzun süren hamle dizisi başka cümleye bölünür ya da o satıra daha küçük `slot` yazılır.
6. Çıktı: `node render/run_gf.js --range a,b`. Dört parça paralel çizilir; 8 dakikalık bir video yaklaşık 1 saat sürer.
   Çizimden önce `python3 tools/finish_gf.py --audio-only` ile ses tek başına üretilip denetlenir (uzun sessizlik,
   kesik kelime). Çizim bitince `python3 tools/finish_gf.py` çalıştırılır.

## 5. Kontrol (teslimden önce)

* Önce `node render/run_gf.js --stills ...` ile en kalabalık anlardan kareler çıkarılır ve tek sayfada gözle bakılır.
  Kontrol listesi:
  * Kartlar taşlara ve birbirine binmiyor.
  * Maskotun altındaki CHESSLAB yazısı görünüyor.
  * Balon tek satır.
  * Yakın çekimde tahtanın kenarı balonun ve listenin altına girmiyor.
  * Mat bandı ve hamle listesi çakışmıyor.
* Tam çıktıdan sonra ses Whisper ile dinletilir:
  * Cümle başları ve sonları tam olmalı.
  * Kelime içinde duraksama olmamalı.
  * Bölüm geçişleri dışında uzun sessizlik olmamalı.
* `npm test` (chess-shorts) geçer.

## 6. Teslim

* Video `chesslab-video/out/<ad>.mp4` dosyasıdır ve depoya girmez; kanal sahibine dosya olarak gönderilir.
* `chess-shorts/yayin/<id>.md` dosyasına şunlar yazılır:
  * 3 başlık
  * açıklama ve içinde bölüm saatleri (bitmiş videodan alınır); piyon emojisi ve font satırı yok
  * hashtag'ler (`#short`/`#shorts` yok)
  * etiketler ("satranç nasıl oynanır" her videoda var)
  * sabit yorum (düz cümle, soru değil)
  * `KAPAK-STILI.md` şablonuyla iki ChatGPT kapak promptu (A/B)
* `GECMIS.md`'ye satır eklenir; değişiklikler commit edilip `main`'e gönderilir.
* Uzun videodan Short kesilecekse uzun videonun sesi kullanılır, görüntü film tarzında yeniden çizilir
  (`SHORTS-STANDARDI.md`, 31 Aralık 2026).
