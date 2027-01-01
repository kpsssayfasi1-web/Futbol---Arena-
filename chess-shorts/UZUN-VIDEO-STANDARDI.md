# Chesslab uzun video görsel standardı (1 Ocak 2027'den beri)

Kanal sahibi, on demoda adım adım düzelttirdiği **"Budapeşte Tuzağı" demosunu onayladı** ve bundan sonraki uzun videoların
**görsel stilinin bu olmasını** istedi. Motoru `uzun-stil/` klasöründedir (Blender Cycles ile tahta ve taşlar, üstüne yazı katmanı).

* **Referans:** `uzun-stil/hikaye.py` ve kareler `branding/uzun-video-referans-1.jpg` (hamle), `-2.jpg` (büyük hata, abone kartı), `-3.jpg` (mat).
* **Eski stil silinmez:** lacivert 3B tahta (`chesslab-video/`) `UZUN-VIDEO-STANDARDI-ESKI.md`'de olduğu gibi durur. Birkaç video sonra
  kanal sahibi iki stili izleyicilere oylatabilir; o söyleyene kadar eski dosyalar silinmez, yeni videoda da kullanılmaz.
* **Senaryo ve kurgu:** ilk 30 saniye, bölüm sırası, dönüşler, köprü, bitiş ve anlatım dili `SENARYO-VE-KURGU.md`'dedir (bölüm 1A, 4, 5).
* **Süre:** video en iyi hâli ne kadarsa o kadardır, 8 dakikanın çok altına düşmez, dolgu eklenmez (`FORMATLAR.md`).
* Çelişen yerde bu dosya geçerlidir. Görünüm, kanal sahibi istemedikçe değişmez.

## 1. Ekran düzeni (yatay 1920x1080, 30 fps)

* **Sol üst:** CHESSLAB logosu. Altında bölüm sırası ("1. TUZAK"), **tamamı büyük harf** bölüm başlığı ve bölüm noktaları.
* **Sol:** hamle listesi kartı; her satırda küçük taş, hamle, hükmün adı ve simgesi. Açıklama kartı yoktur.
* **Sol alt:** abone kartı (bölüm 4). **Sağ üst:** maskot, altında CHESSLAB plakası; solunda **tek satırlık** konuşma balonu.
* **Orta:** lacivert çerçeveli, mavi ve krem kareli tahta; izleyicinin tarafı hep altta. Çerçevenin sağında CHESSLAB yazar.
* **Sağ:** küçük kazanma barı. On dilimlidir, doluluğu yazan yüzdeye tam eşittir. İki ucunda küçük **RAKİP** ve **SEN** kartları
  (içinde o tarafın şahı) durur. Bar büyütülmez. Mattan sonra kutuda MAT yazar.

## 2. Taşlar ve hamleler

* **Porselen takım**, pirinç ayrıntılı. Satrancı çok az bilen biri de her taşı tanır: kalede burç, filde yarık, vezirde boncuklu taç, şahta haç.
* Taşlar hep dik durur: eğilmez, titremez, arkalarında iz bırakmaz. Hamle yumuşak kalkar, süzülür, oturur. Alınan taş toza dönüşür. Şah devrilmez.
* **Varılan kare:** hamlenin renginde pirinç kakmalı yıldız; iyi yeşil, harika turkuaz, büyük hata kırmızı, mat yeşil.
* **Geride kalan kare:** aynı rengin yumuşak tonu. Renklidir ama gözü varılan kareden almaz.
* **Hamle simgesi** (✓, !!, ??, #) taşın üstünde çıkar ve Stockfish hükmüyle aynıdır (`degerle.py`).
* **Taş adı** (PİYON, FİL…) bölümde her tür için bir kez, söz onu ilk andığında, en çok 2,5 saniye görünür.

## 3. Tehdit, şah, mat ve kamera

* Kırmızı tehdit ve şah, turkuaz gidilmek istenen kare, erik moru denenen ama olmayan hamle, altın engel ve açmaz. Oklar tahtaya yatıktır.
* Karelerin içine harf ya da sayı yazılmaz; sarı kare ve parlama yoktur.
* Kamera bütün tahtayı gösterir ve sabittir; yalnız matta süzülerek yaklaşıp geri döner.
* **ŞAH MAT** yayın bandıdır; alt satırında açılışın adı ve hamle sayısı yazar.

## 4. Abone kartı, ses ve müzik

* **ABONE OL kartı** hamle listesinin altında yaklaşık 2,5 saniye görünür, imleç tıklar, ABONE OLUNDU'ya döner. **Uzun videoda birkaç yerde**
  çıkar: ilk bölüm bitince, ortada ve son bölümden önce; hep tahtada hamle yokken, her seferinde başka sözle. Sesli söylenmez.
* **Ses efekti:** taş inişinde tek tok ses (Ses C); abone kartında tık ve zil. Başka efekt yok.
* **Müzik:** kanal sahibinin onayladığı üç parça, `uzun-stil/muzik/`: **Meydan** (mücadele), **İntikam** (karanlık, hesap sorma),
  **Baskın** (heyecan, kovalamaca; en beğenilen). Seçim ve düzey `../muzik/README.md`.
* Bitiş ekranı çizilmez; video doruk anında biter.

## 5. Seslendirme ve zamanlama

1. Senaryo `SENARYO-VE-KURGU.md`'ye göre `yt-script` becerisiyle (`CLAUDE.md`, "YouTube becerileri") yazılır. Her cümle için şunlar belirlenir:
   balon metni, okunuş, vurgulu kelimeler, oynanan hamleler ve tahtadaki olay (`hikaye.py`'deki `SOZ`, `HAMLE`, `OLAY`).

   Hamleler ve pozisyonlar python-chess ile, değerlendirmeler Stockfish ile doğrulanır.
2. **Dopamin kontrolü (24 Aralık 2026'dan beri, senaryonun son kontrolü):** metin kanal sahibine verilmeden önce `dopamin`
   skill'iyle taranır. Yöntem ve sınırlar `SHORTS-STANDARDI.md` bölüm 3, 2. adımdaki gibidir. Uzun videoda ayrıca ilk 30 saniye ve
   her bölümün başı ile köprü cümlesi tek tek bakılır. Değişiklikten sonra hamleler yeniden doğrulanır.
   **Küçük duygular (30 Aralık 2026, kanal sahibinin isteği, sesi bozmayacak ölçüde):** satıra `duygu` yazılır; yalnız
   `warmly`, `curious`, `serious`, `slightly amused`; bölüm başına en çok 3. Kahkaha, iç çekme, fısıltı ve heyecan yok.
   Önce tek bölüm üretilip dinlenir; ses bozulursa metin etiketsiz kullanılır.
   **Seslendirme metni her zaman hafif duygulu verilir (1 Ocak 2027, kanal sahibinin kararı):** etiketler konurken iki metin
   referans alınır: `uzun-stil/senaryo/beyaz_hile_ses.txt` ve `chesslab-video/senaryo/seslendirme_st.md` (Sekiz Tuzak).
   Yoğunluk onlarınki gibidir: her bölümde 2–3 etiket, satırların çoğu etiketsiz. Soruya `curious`, espriye `slightly amused`,
   dönüş anına `serious`, samimi söze `warmly`. Aşırı duygu yok: bağırma, coşku, ağlamaklı ya da dramatik ton, kahkaha, fısıltı.
   Etiketsiz metin yalnız kanal sahibi isterse verilir.
3. Seslendirme metni kanal sahibine verilir. Ses Batuhan Altınova – Warm, model `eleven_v4`. Kanal sahibi sesi tek
   dosya olarak gönderir.
4. Ses Whisper ile cümlelere ve kelimelere ayrılır (`src/align.js`, `src/splitvo.js`). Kesim yalnız gerçek sessizlikten yapılır; cümleler arasına
   yapay boşluk konmaz. Balon kelimeleri ve hamlelerin iniş anları bu zamanlara oturtulur.

## 6. Üretim ve kontrol

* Komutlar `uzun-stil/README.md`'dedir. Taşlar ve ışık bir kez çizilir; renk, ok, yazı ya da bar değişince yeniden çizim gerekmez.
* **Çok bölümlü film** tek senaryo dosyasından kurulur (`uzun-stil/filmler/<ad>.py`, örnek `beyaz_hile.py`). Bölüm geçişi tahtayı geçen ince ışık
  çizgisidir; geçiş değişirse önce kısa demo gösterilir.
* **Kaliteden ödün verilmez (1 Ocak 2027, kanal sahibinin kararı, iki kez söyledi):** süre yalnız değişmeyen yeri yeniden çizmeyerek kısalır; örnek sayısı,
  çözünürlük ve ışık düşürülmez. Hızlandırma değişirse `test/denet.py` ile tam çizime karşı sınanır: duran tahtada 30'u (255'te) aşan fark kalmaz.
* **Çizim uzundur:** ölçüm (1 Ocak 2027, 4 çekirdek): bir hamle ortalama 2 dakika, mat yakın çekimi ortalama 14 dakika; 5:26'lık filmin birleştirilmesi 24 dakika. Süreyi en çok mat yakın çekimlerinin sayısı belirler;
  senaryo ve ses kesinleşmeden çizime başlanmaz. Yarıda kalırsa kaldığı yerden sürer.
* Çizimden önce `uzun-stil/test/` ve `uzun-stil/muzik/test_parcalar.py` geçer; en kalabalık anların kareleri gözle incelenir: kartlar
  taşlara binmiyor, balon tek satır, mat bandı ve hamle listesi çakışmıyor.
* Tam çıktıdan sonra ses Whisper ile dinletilir, kare sıçraması aranır, `npm test` (chess-shorts) geçer.

## 7. Teslim

* Video `uzun-stil/cikti/` altındadır ve depoya girmez; kanal sahibine dosya olarak gönderilir.
* `chess-shorts/yayin/<id>.md` dosyasına şunlar yazılır:
  * 3 başlık
  * açıklama ve içinde bölüm saatleri (bitmiş videodan alınır); piyon emojisi ve font satırı yok
  * hashtag'ler (`#short`/`#shorts` yok)
  * etiketler ("satranç nasıl oynanır" her videoda var)
  * sabit yorum (düz cümle, soru değil)
  * iki bitmiş kapak (A/B), `KAPAK-STILI.md` stilinde; Claude üretip dosya olarak gönderir, prompt verilmez (1 Ocak 2027)
* `GECMIS.md`'ye satır eklenir; değişiklikler commit edilip `main`'e gönderilir.
* Uzun videodan Short kesilecekse uzun videonun sesi kullanılır, görüntü film tarzında yeniden çizilir
  (`SHORTS-STANDARDI.md`, 31 Aralık 2026).
