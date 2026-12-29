# Chesslab: format havuzu ve üretim rehberi

Kanalın videoları 42 formatlık tek bir **format havuzundan** çıkar. Claude bu dosyadaki kurallara göre formatı ve konuyu
seçer, senaryoyu yazar, pozisyonu Stockfish ile doğrular, seslendirmeyi üretir, videoyu ve kapağı hazırlar,
YouTube bilgilerini çıkarır, sonra commit edip `main`'e gönderir.

> **Senaryo ve kurgu (29 Aralık 2026):** bütün formatlarda ilk cümle, sahne sırası, dönüş ve bitiş
> `SENARYO-VE-KURGU.md`'ye göre yazılır. Aşağıdaki format akışları konunun içeriğini anlatır; sırada ya da girişte
> çelişki olursa o dosya geçerlidir.

## Yeni oturum: "Chesslab için shorts videosu yapalım."

> **Shorts kalite standardı (17 Aralık 2026):** her yeni Short `SHORTS-STANDARDI.md`'deki görünüm, kurgu, zamanlama ve
> kapak promptu standardıyla üretilir (referans: `scripts/vezir-sekiz-piyon.json`). Çelişen yerde o dosya geçerlidir.

Kullanıcı yeni oturumu bu cümleyle (ya da benzeriyle) açınca Claude **soru sormadan** şunları yapar:

1. `chess-shorts/GECMIS.md`, `chess-shorts/YAYIN-PLANI.md` ve `chess-shorts/SENARYO-VE-KURGU.md` dosyalarını okur.
2. Aşağıdaki seçim kurallarına göre havuzdan bir format ve bir konu seçer.
3. Seçtiği formatı ve konuyu tek cümleyle söyler, onay beklemeden üretime başlar.
4. Video bitince teslim eder (ev kuralı 8), `GECMIS.md`'ye bir satır ekler, commit edip `main`'e gönderir.

Kullanıcı formatı ya da konuyu kendisi söylerse onu kullanır:

```
Chesslab için shorts videosu yapalım. Format: Savunma Dersi. Konu: sen seç.
```

### Seçim kuralları

* **%20 ders, %80 normal video (2026-12-07'den beri):** videoların çoğu ders değil, normal videodur: hikâye,
  sürpriz, gerilim, ilginç an. Havuzdaki her formatın türü tabloda yazar (**Ders** ya da **Normal**).
  * Kural: ardışık her 5 Shorts'tan **en fazla 1'i** ders formatıdır. Sayım `GECMIS.md`'deki 24. satırdan
    (2026-12-07'den sonraki ilk video) başlar; yeni videolar son 4 Shorts'la birlikte sayılır.
  * Tek video istenince: son 4 Shorts'ta ders varsa normal format seçilir.
  * Toplu üretimde: 5 videoda 1 ders + 4 normal; 10 videoda 2 ders + 8 normal.
* İzleyiciye soru sorulmaz, düşünme süresi ("DÜŞÜN" sayacı) verilmez; bu her iki tür için de geçerli.
* Otomatik seçim havuzu: **1, 2, 4, 5, 7–28**. Format 5 sayaçsız yapılır.
* **3 (Bulmaca)** otomatik seçilmez; yalnızca kullanıcı adını söylerse yapılır.
* **Uzun video formatları (6, 29–42)** Shorts oturumunda seçilmez; "Chesslab için uzun video yapalım." denince
  bunlardan seçilir (aşağıda "Uzun videolar").
* Son 3 videoda kullanılan formatlar seçilmez. Hiç üretilmemiş formatlar önce gelir.
* İşlenmiş bir konu tekrarlanmaz (`GECMIS.md` ve `scripts/`).
* **Hafta konusu** (`YAYIN-PLANI.md`): her toplu Shorts üretiminde en az 2 video o haftanın konusundan seçilir;
  `youtube.relatedVideo` alanına yalnızca Shorts'un yayın anında zaten yayında olan, konuya en yakın uzun video
  yazılır (yayınlanmamış videoya bağlantı kurulmaz; ayrıntı `YAYIN-PLANI.md`).
* Toplu üretim teslimi bir yayın sırası tablosu (gün, saat, İlgili video) içerir; aynı format sırayla 12:00, 17:00
  ve 21:00'e dağıtılır.
* Toplu üretimde aynı gün çıkacak Shorts'lar farklı formatlardan olur.
* **Ders numarası yok (2026-12-06'dan beri):** başlıkta, alt başlıkta, kapakta, YouTube başlıklarında ve anlatımda
  "Ders 1", "Ders 2", "birinci ders" gibi numaralar kullanılmaz. Videonun üstünde yalnızca başlık (`title`), altında
  formatın havuzdaki adı (`subtitle`, ör. "Taktik Motif Dersi") durur; kapak çipi (`cover.chip`) de format adıdır.

## Format havuzu

| # | Format | Tür | Ne anlatır | Süre | Otomatik seçim | Örnek senaryo |
|---|--------|-----|-----------|------|----------------|---------------|
| 1 | **Laboratuvar Dersi** | Ders | Özgün, kurgulanmış bir pozisyon; adım adım mata | serbest | Evet | `zorlayici-hamle`, `terfi-karesi` |
| 2 | **Mat Deseni Dersi** | Ders | Bilinen bir mat desenini öğretir (seri) | serbest | Evet | `bogulmus-mat`, `epolet-mati` |
| 3 | **Bulmaca: Sen Bul** | Normal | İzleyiciye soru, sayaç, sonra çözüm | serbest | Hayır (yalnız istenirse) | `bulmaca-01`, `bulmaca-02` |
| 4 | **Açılış Tuzağı** | Normal | Bir açılıştaki tuzak ve hızlı mat | serbest | Evet | `englund` |
| 5 | **Efsane Oyunlar ve Etütler** | Normal | Tarihî bir oyunun ya da etüdün kritik anı | serbest | Evet (sayaçsız) | `lasker`, `saavedra` |
| 6 | **Uzun Ders (yatay)** | Ders | Bölümlere ayrılmış ders | 8–12 dk | Uzun video | `yedi-mat-deseni` |
| 7 | **Taktik Motif Dersi** | Ders | Çatal, şiş, açarak şah, saptırma… (seri) | serbest | Evet | — |
| 8 | **Oyunsonu Tekniği** | Ders | Vezir ya da kale ile mat, Lucena, opozisyon | serbest | Evet | — |
| 9 | **Taşın Gücü** | Ders | Bir taşın en iyi işi | serbest | Evet | — |
| 10 | **Hamle Hamle Bir Oyun** | Normal | Stockfish'in özgün oyunu, 2–3 kritik an | serbest | Evet | — |
| 11 | **Plan Dersi** | Ders | Orta oyunda tek bir plan | serbest | Evet | — |
| 12 | **Savunma Dersi** | Ders | Mat tehdidine karşı tek kurtaran hamle | serbest | Evet | — |
| 13 | **Kural ve İstisna** | Ders | Bilinen bir kural ve bozulduğu pozisyon | serbest | Evet | — |
| 14 | **Zayıf Kare** | Ders | f7, h7, arka yatay… | serbest | Evet | — |
| 15 | **Açılış Fikri** | Ders | Bir açılışın ana fikri ve planı | serbest | Evet | — |
| 16 | **Tek Hata** | Normal | Doğal görünen hamlenin neden kaybettiği | serbest | Evet | `pat-hatasi` |
| 17 | **Ters Köşe** | Normal | Kazanıyor görünen tarafı bekleyen sürpriz son | serbest | Evet | — |
| 18 | **Satranç Hikâyesi** | Normal | Tarihten gerçek bir olay ve tahtadaki kilit anı | serbest | Evet | — |
| 19 | **Motorun Hamlesi** | Normal | İnsana çılgın görünen ama kazanan motor hamlesi | serbest | Evet | — |
| 20 | **Kıl Payı** | Normal | İki tarafın da mat tehdidi var; bir tempo kazanır | serbest | Evet | — |
| 21 | **İlginç Bilgiler** | Normal | Satrancın rekorları ve şaşırtıcı gerçekleri | serbest | Evet | — |
| 22 | **Ya Zafer Ya Felaket** | Normal | Çılgın görünen bir feda; sonu ya mat ya felaket | serbest | Evet | — |
| 23 | **Acemi, Orta, Usta** | Normal | Aynı pozisyonda üç seviyenin hamlesi | serbest | Evet | — |
| 24 | **Şampiyonların Gafları** | Normal | Dünya şampiyonlarının gerçek hataları | serbest | Evet | — |
| 25 | **Nadir Matlar** | Normal | Rokla, geçerken almayla, at terfisiyle mat | serbest | Evet | — |
| 26 | **İlk 5** | Normal | Geri sayımlı sıralama: 5'ten 1'e | serbest | Evet | — |
| 27 | **Seri Matlar** | Normal | Aynı fikirle art arda 5 mat | serbest | Evet | — |
| 28 | **Yanlış Bilinenler** | Ders | Bilinen bir sözün tutmadığı pozisyon | serbest | Evet | — |
| 29 | **Satranç Belgeseli** | Normal | Tarihî bir maçın ya da rekabetin hikâyesi | 8–12 dk | Uzun video | — |
| 30 | **Ölümsüz Oyun** | Normal | Efsane tek bir oyun, hamle hamle hikâye gibi | 8–12 dk | Uzun video | — |
| 31 | **Dünya Şampiyonları** | Normal | Bir şampiyonun hayatı ve imza anları | 8–12 dk | Uzun video | — |
| 32 | **En İyi 10** | Normal | Geri sayımlı büyük sıralama: 10'dan 1'e | 8–12 dk | Uzun video | — |
| 33 | **Kolaydan İmkânsıza** | Normal | Giderek zorlaşan 8–10 pozisyon ve çözümleri | 8–12 dk | Uzun video | — |
| 34 | **Maç Anlatımı** | Normal | Stockfish'in özgün oyunu, spiker anlatımıyla | 8–12 dk | Uzun video | — |
| 35 | **Tuzak Derlemesi** | Normal | Bir açılışın ya da seviyenin en tehlikeli tuzakları | 8–12 dk | Uzun video | — |
| 36 | **Açılış Rehberi** | Ders | Bir açılışın fikri, planları ve tuzakları | 8–12 dk | Uzun video | — |
| 37 | **Satranç Gizemleri** | Normal | Sırlarla ve tartışmalarla dolu gerçek olaylar | 8–12 dk | Uzun video | — |
| 38 | **Unutulan Dâhiler** | Normal | Şampiyon olmamış ama iz bırakmış oyuncular | 8–12 dk | Uzun video | — |
| 39 | **Handikap Maçları** | Normal | Stockfish eksik taşla Stockfish'e karşı | 8–12 dk | Uzun video | — |
| 40 | **Açılış Turnuvası** | Normal | Açılışlar eleme usulü karşılaşır, maçları Stockfish oynar | 8–12 dk | Uzun video | — |
| 41 | **Ekrandaki Satranç** | Normal | Film ve dizilerdeki satranç sahnelerinin gerçeği | 8–12 dk | Uzun video | — |
| 42 | **Satranç Rekorları** | Normal | En uzun oyun, en kısa mat ve diğer rekorlar | 8–12 dk | Uzun video | — |

**Shorts'ta süre kuralı yok (18 Aralık 2026, kanal sahibinin kararı): anlatım ne kadar sürüyorsa video o kadardır; süreyi tutturmak için cümle, sahne ya da duraklama eklenmez, çıkarılmaz.**
Bütün formatlarda kapanış ve sabit yorum soru değil, düz cümledir. Videoda yorum çağrısı yok (2026-12-14).

**Ders ve normal video farkı:**

* **Ders** formatlarında anlatım eğitici ve adım adım. Sesli kapanış cümlesi yok (Shorts kuralı 12).
* **Normal** formatlarda anlatım bir hikâye gibi akar: merak uyandıran kanca, gerilim, sonuç. Kural öğretme,
  "bu derste" ya da "ders" sözü yoktur. Cümleler yine kısa ve nettir, dolgu yoktur, duygu minimaldir.
  Sesli "abone ol" kapanışı yok (Shorts kuralı 12). Açıklamanın son satırı: "Chesslab: satrancın en ilginç anları. Abone ol!"
  Açıklamada "Bu derste öğrenecekler" listesi yerine kısa bir "Videoda" listesi olur.
* Doğrulama, mat görünümü, marka ve kapak kuralları iki türde de aynıdır.
Pozisyonlar özgün kurgulanır (5, 10 ve 15 hariç) ve Stockfish ile (derinlik ≥ 24) doğrulanır.
Her formatın akışı ve kuralları aşağıda.

### 1. Laboratuvar Dersi

Özgün pozisyon. Açılış yok, bilinen bir oyun yok, ünlü birinin imza hamlesi ya da adı konmuş bir desen yok.

* Pozisyon üretilir ve Stockfish ile (derinlik ≥ 24) doğrulanır: tek çözüm olmalı, siyahın cevapları zorunlu olmalı.
* Sahne akışı:
  1. kanca
  2. tehdit
  3. kural ("şah çek, nefes aldırma" gibi)
  4. her hamle ayrı sahnede, gerekirse kaçış karelerini sayarak
  5. MAT
  6. kapanış
* Yasak: malzeme sayımı cümlesi, "bu pozisyonu ben kurdum" cümlesi, mat sonrası özet ya da ders sahnesi.

> Chesslab için shorts videosu yapalım. Format: Laboratuvar Dersi. Konu: sen seç (ya da: "vezir fedası ile mat",
> "piyon terfisiyle kazanç"). chess-shorts/FORMATLAR.md'deki kurallara uy.

### 2. Mat Deseni Dersi

Adı konmuş bir deseni öğretir.

* Akış:
  1. deseni tanıt
  2. koşulları göster
  3. örnek pozisyonda uygula
  4. gerekirse `goto` ile yan varyant
* Sayaç yok.

> Chesslab için shorts videosu yapalım. Format: Mat Deseni Dersi. Konu: koridor matı. chess-shorts/FORMATLAR.md'deki kurallara uy.

### 3. Bulmaca: Sen Bul

Kısa ve etkileşimli bir format.

* Akış:
  1. "Beyaz oynar, N hamlede mat"
  2. DÜŞÜN sayacı
  3. çözüm hamleleri
  4. MAT
  5. Çözüm videoda hemen gösterilir; yorum çağrısı yok (2026-12-14)
* Pozisyon `src/puzzlegen.js` ya da özgün kurguyla üretilir, Stockfish ile doğrulanır.
* Numara sırayla artar: `bulmaca-03`, `bulmaca-04`…
* Otomatik seçilmez; yalnızca kullanıcı isterse yapılır. Soru videoda sorulur ve hemen videoda cevaplanır.

> Chesslab için shorts videosu yapalım. Format: Bulmaca, numara 3, zorluk orta. chess-shorts/FORMATLAR.md'deki kurallara uy.

### 4. Açılış Tuzağı

Bir açılıştaki yaygın tuzak: rakibin doğal görünen hatası ve cezası.

* Akış:
  1. yem hamlesinden hemen önceki pozisyon (yem ilk üç hamledeyse oyunun başı)
  2. tuzak anı (`?` / `??` rozetleri); doğrusu burada tek cümleyle söylenir ("Oysa atı orada bırakması gerekiyordu.")
  3. ceza
  4. rakibin son çaresi (dönüş)
  5. MAT ya da kazanç; video burada biter
* Sayaç yok.

> Chesslab için shorts videosu yapalım. Format: Açılış Tuzağı. Konu: sen seç (ya da: Fried Liver, Elephant Gambiti).
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 5. Efsane Oyunlar ve Etütler

Satranç tarihinden bir oyun ya da etüt.

* Akış:
  1. başlıkta oyuncular / yıl
  2. hızlı ileri sarma (`fast`)
  3. kritik an: hamle sayaç olmadan doğrudan gösterilir ve anlatılır
  4. MAT ya da sonuç
* Sayaç yok (eski `lasker` ve `saavedra` videolarında tek sayaç vardı).
* Tarih, isim ve hamleler kaynağa göre doğrulanır.

> Chesslab için shorts videosu yapalım. Format: Efsane Oyunlar. Konu: Morphy'nin Opera Oyunu.
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 6. Uzun Ders (yatay)

YouTube'un normal (yatay) videoları için 1920x1080 ders; süre ve giriş kuralları aşağıdaki "Uzun videolar" bölümünde. Senaryoda `"layout": "landscape"`.

* Ekran: tahta ve değerlendirme barı solda; başlık, maskot, konuşma balonu ve **bölüm listesi** sağda.
  O anki bölüm parlar, bitenler ✓ alır. Hamle şeridi tahtanın altında, logo sağ üst köşede.
* Bölüm: bir sahneye `"chapter": "<ad>"` ve `"fen": "<pozisyon>"` yazılır. Tahta yeni pozisyona geçer, hamle şeridi
  sıfırlanır, tahtanın üstünde "BÖLÜM N" kartı çıkar. Kapanış sahnesinde `"chaptersDone": true`.
* Her bölüm aynı akışı izler:
  1. fikir
  2. pozisyon
  3. hamleler
  4. MAT
  Bölüm içinde `mark`/`goto` ile yan varyant gösterilebilir. Mattan sonra özet sahnesi yoktur.
* `yayin/<id>.md` açıklamasına YouTube bölümleri ("0:00 Giriş", "0:17 1. Merdiven matı"…) kendiliğinden eklenir.
* Kapak 1280x720 YouTube küçük resmi olarak çıkar.
* Render: `--fps 30` yeterli; 6 dakikalık video 4 çekirdekte yaklaşık 6 dakika sürer.
* `#shorts` hashtag'i kullanılmaz (hiçbir videoda, ev kuralı 8).
* Uzun video oturumunda seçilir; ders formatıdır (%20 kuralına girer).

> Chesslab için uzun video yapalım. Format: Uzun Ders (yatay). Konu: sen seç (ya da: "8 taktik motifi",
> "temel oyunsonu matları"). chess-shorts/FORMATLAR.md'deki kurallara uy.

### 7. Taktik Motif Dersi

Bir taktik motifini öğretir: çatal, şiş, açarak şah, saptırma, aşırı yüklenme, ara hamle.

* Akış:
  1. motifi tek cümleyle tanıt
  2. özgün pozisyon
  3. motifin hamlesi (`!`/`!!` rozeti)
  4. kazanç: MAT ya da malzeme
* Sayaç yok, izleyiciye soru yok.

> Chesslab için shorts videosu yapalım. Format: Taktik Motif Dersi. Konu: sen seç (ya da: "çatal", "açarak şah").
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 8. Oyunsonu Tekniği

Bilinmesi gereken bir oyunsonu tekniği: vezir + şah ile mat, kale + şah ile mat, Lucena köprüsü, karşı karşıya gelme (opozisyon).

* Akış:
  1. hedefi söyle
  2. adım adım teknik; uzun kısımlar `fast` ile hızlı
  3. MAT ya da terfi
* Her adım Stockfish'in en iyi hamlesiyle uyumlu olur; savunan taraf en uzun direnişi seçer (`node src/mateline.js`).
* Sayaç yok, izleyiciye soru yok.

> Chesslab için shorts videosu yapalım. Format: Oyunsonu Tekniği. Konu: sen seç (ya da: "kale ve şahla mat").
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 9. Taşın Gücü

Bir taşın en iyi işini gösterir: açık dosyadaki kale, merkezdeki at, fil çifti, yedinci yataydaki kale.

* Akış:
  1. taşın kuralı ("kale açık dosyayı sever")
  2. özgün pozisyon
  3. taşın etkisiyle kazanç
* Sayaç yok, izleyiciye soru yok.

> Chesslab için shorts videosu yapalım. Format: Taşın Gücü. Konu: sen seç (ya da: "yedinci yataydaki kale").
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 10. Hamle Hamle Bir Oyun

Stockfish'in kendine karşı oynadığı özgün bir oyun; ünlü bir oyun değil.

* Akış:
  1. açılış ve sakin bölüm `fast` ile hızlı
  2. 2–3 kritik an, her biri ayrı sahnede
  3. sonuç: MAT ya da kesin kazanç
* Oyun `src/puzzlegen.js` ya da `src/mateline.js` ile üretilir; açılışın adı söylenebilir, oyuncu adı yoktur.
* Sayaç yok, izleyiciye soru yok.

> Chesslab için shorts videosu yapalım. Format: Hamle Hamle Bir Oyun. Konu: sen seç.
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 11. Plan Dersi

Orta oyunda tek bir plan: zayıf kareye at yerleştirmek, piyon çoğunluğunu ilerletmek, kaleyi açık dosyaya almak.

* Akış:
  1. durumu anlat
  2. planı tek cümleyle söyle
  3. planın uygulanması
  4. kazanç
* Sayaç yok, izleyiciye soru yok.

> Chesslab için shorts videosu yapalım. Format: Plan Dersi. Konu: sen seç (ya da: "zayıf kareye at").
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 12. Savunma Dersi

Saldırı değil savunma: mat tehdidine karşı tek kurtaran hamle.

* Akış:
  1. tehdidi göster
  2. yanlış savunma ve cezası
  3. `goto` ile geri sar
  4. doğru savunma
  5. sonuç
* Stockfish'e göre tek kurtaran hamle olur; diğer savunmalar kaybeder.
* Sayaç yok, izleyiciye soru yok.

> Chesslab için shorts videosu yapalım. Format: Savunma Dersi. Konu: sen seç (ya da: "arka yatay matına karşı savunma").
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 13. Kural ve İstisna

Bilinen bir kural ("atı kenara koyma", "vezirini erken çıkarma") ve kuralın bozulduğu özgün pozisyon.

* Akış:
  1. kuralı söyle
  2. kuralın neden çoğu zaman doğru olduğunu tek cümleyle anlat
  3. istisna pozisyonu
  4. kuralı bozan hamleyle kazanç
* Sayaç yok, izleyiciye soru yok.

> Chesslab için shorts videosu yapalım. Format: Kural ve İstisna. Konu: sen seç (ya da: "atı kenara koyma").
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 14. Zayıf Kare

Tek bir karenin hikâyesi: f7, h7, arka yatay, zayıf renkli kareler.

* Akış:
  1. karenin neden zayıf olduğunu göster
  2. o kareye saldırı
  3. MAT ya da kazanç
* Sayaç yok, izleyiciye soru yok.

> Chesslab için shorts videosu yapalım. Format: Zayıf Kare. Konu: sen seç (ya da: "f7 karesi").
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 15. Açılış Fikri

Tuzak değil, bir açılışın ana fikri: piyon yapısı, taşların gideceği kareler, tipik plan.

* Akış:
  1. ilk hamleler `fast` ile
  2. ana fikir (oklar ve kare vurgularıyla)
  3. tipik plan
* Açılış hamleleri kaynağa göre doğrulanır; MAT şart değildir.
* Sayaç yok, izleyiciye soru yok.

> Chesslab için shorts videosu yapalım. Format: Açılış Fikri. Konu: sen seç (ya da: "İtalyan açılışı").
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 16. Tek Hata

Doğal görünen tek bir hamlenin neden kaybettiği.

* Akış:
  1. pozisyon
  2. hata (`?` ya da `??` rozeti)
  3. ceza: MAT ya da büyük kayıp
  4. `goto` ile geri sar
  5. doğru hamle
* Hata, Stockfish değerlendirmesinde açık bir düşüş yaratır.
* Sayaç yok, izleyiciye soru yok.

> Chesslab için shorts videosu yapalım. Format: Tek Hata. Konu: sen seç.
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 17. Ters Köşe

Normal video. Bir taraf açıkça kazanıyor görünür; son anda beklenmedik bir son gelir: pat, sürekli şah, ters mat
ya da kaybeden tarafın kurtuluşu.

* Akış:
  1. kanca: "Beyaz kazanmak üzere…"
  2. kazanıyor görünen tarafın doğal hamlesi
  3. ters köşe: sürpriz hamle ve sonuç (MAT, PAT ya da beraberlik)
  4. gerekirse `goto` ile doğru yol, tek sahnede
* Pozisyon özgündür; sürpriz Stockfish ile doğrulanır.
* Sayaç yok, izleyiciye soru yok.

> Chesslab için shorts videosu yapalım. Format: Ters Köşe. Konu: sen seç (ya da: "pat kurtarışı").
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 18. Satranç Hikâyesi

Normal video. Satranç tarihinden gerçek bir olay (bir maç, bir rekabet, bir makine–insan karşılaşması) ve o olayın
tahtadaki kilit anı.

* Akış:
  1. kanca: yer, yıl, kişiler
  2. olayın kısa hikâyesi
  3. tahtadaki kilit an (`fast` ile oraya varılır)
  4. sonuç ve olayın ardından olan tek cümle
* Tarih, isim, hamle ve olaylar kaynağa göre doğrulanır; `"verify": {"historical": true}`.
* Sayaç yok, izleyiciye soru yok.

> Chesslab için shorts videosu yapalım. Format: Satranç Hikâyesi. Konu: sen seç (ya da: "Deep Blue ve Kasparov").
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 19. Motorun Hamlesi

Normal video. Bir insanın aklına gelmeyecek, ilk bakışta saçma görünen ama Stockfish'e göre tek kazanan hamle:
geri çekilme, sessiz hamle, taş verme.

* Akış:
  1. pozisyon ve insanın oynayacağı doğal hamle
  2. motorun hamlesi (`!!` rozeti) ve "neden saçma görünüyor"
  3. hamlenin işe yaradığı devam
  4. sonuç: MAT ya da kesin kazanç
* Pozisyon özgündür; hamle Stockfish'e göre tek çözümdür (`"verify": {"unique": true}` ya da `"only": true`).
* Sayaç yok, izleyiciye soru yok.

> Chesslab için shorts videosu yapalım. Format: Motorun Hamlesi. Konu: sen seç.
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 20. Kıl Payı

Normal video. İki tarafın da mat tehdidi vardır; bir tempo kimin kazanacağını belirler.

* Akış:
  1. iki tehdidi göster: "ikisi de mata bir hamle uzakta"
  2. sıranın kimde olduğunu söyle
  3. yarış: zorlayıcı hamlelerle (şah, alma, tehdit) tempo kazanılır
  4. MAT
* Pozisyon özgündür; Stockfish ile doğrulanır (`node src/mateline.js`).
* Sayaç yok, izleyiciye soru yok.

> Chesslab için shorts videosu yapalım. Format: Kıl Payı. Konu: sen seç.
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 21. İlginç Bilgiler

Normal video. Satrancın rekorları ve şaşırtıcı gerçekleri (en kısa mat, en uzun oyun, olası oyun sayısı, eksik
terfiyle kazanılan oyunlar), tahtada gösterilerek.

* Akış:
  1. kanca: şaşırtıcı bilgi tek cümleyle
  2. tahtada gösterim
  3. bilginin arkasındaki kısa açıklama
* Her bilgi kaynağa göre doğrulanır; sayılar ve tarihler `source` alanına kaynağıyla yazılır.
  Başlık soru olmaz ("Biliyor muydun?" yerine "Satrançtaki en kısa mat").
* Sayaç yok, izleyiciye soru yok.

> Chesslab için shorts videosu yapalım. Format: İlginç Bilgiler. Konu: sen seç (ya da: "en kısa mat").
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 22. Ya Zafer Ya Felaket

Normal video. Bir taraf çılgın görünen bir feda oynar; video, fedanın sonunu açıklayana kadar gerilimi korur.

* Akış:
  1. kanca: "Bu feda ya zaferle ya felaketle biter."
  2. feda (`!!` ya da `??` rozeti sonuç sahnesinde değil, fedanın oynandığı sahnede)
  3. rakibin en iyi cevabı ve gerilim
  4. sonuç: MAT (zafer) ya da çöküş (felaket); felakette `goto` ile doğru hamle tek sahnede
* Pozisyon özgündür; fedanın sonucu Stockfish ile doğrulanır. Kanca soru değil, düz cümledir.
* Sayaç yok, izleyiciye soru yok.

> Chesslab için shorts videosu yapalım. Format: Ya Zafer Ya Felaket. Konu: sen seç.
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 23. Acemi, Orta, Usta

Normal video. Aynı pozisyonda üç seviyenin hamlesi art arda gösterilir.

* Akış:
  1. pozisyon
  2. acemi: doğal ama zayıf hamle ve sonucu (`goto` ile geri)
  3. orta seviye: iyi hamle (`goto` ile geri)
  4. usta: gizli kombinasyon, MAT ya da kesin kazanç
* Seviyeler gerçek oyunculara ya da Elo puanlarına mal edilmez ("800 Elo oyuncu bunu oynar" denmez); hamlelerin
  farkı Stockfish değerlendirmesiyle gösterilir. Usta hamlesi Stockfish'in en iyi hamlesidir.
* Orta seviye hamlesinin sahnesine `"good": true` yazılır: `verify.js` bu hamlenin en iyi hamle olmasını
  beklemez ama kazancı (mat ya da +2) koruduğunu denetler.
* Sayaç yok, izleyiciye soru yok.

> Chesslab için shorts videosu yapalım. Format: Acemi, Orta, Usta. Konu: sen seç.
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 24. Şampiyonların Gafları

Normal video. Bir dünya şampiyonunun ya da büyükustanın gerçek bir oyundaki hatası (ör. Kramnik'in 2006'da
Deep Fritz karşısında 1 hamlelik matı görmemesi).

* Akış:
  1. kanca: kim, nerede, ne zaman
  2. pozisyon (`fast` ile varılır)
  3. hata (`??` rozeti) ve sonucu
  4. `goto` ile doğru hamle
* Oyun, tarih, isimler ve hamleler kaynağa göre doğrulanır; `"verify": {"historical": true}`. Kişiyle alay
  edilmez, anlatım saygılıdır.
* Sayaç yok, izleyiciye soru yok.

> Chesslab için shorts videosu yapalım. Format: Şampiyonların Gafları. Konu: sen seç.
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 25. Nadir Matlar

Normal video. Oyunlarda çok az görülen bir hamleyle gelen mat: rokla mat, geçerken almayla mat, at ya da kale
terfisiyle mat, piyonla mat.

* Akış:
  1. kanca: hamlenin ne kadar nadir olduğu (rakam varsa kaynaklı)
  2. özgün pozisyon
  3. nadir hamle ve MAT
* Pozisyon özgündür, Stockfish ile doğrulanır; nadir hamle tek mat yolu olur (`"verify": {"unique": true}`).
* Sayaç yok, izleyiciye soru yok.

> Chesslab için shorts videosu yapalım. Format: Nadir Matlar. Konu: sen seç (ya da: "rokla mat").
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 26. İlk 5

Normal video. Bir konuda geri sayımlı sıralama: "en güzel 5 feda", "en hızlı 5 mat", "en şaşırtıcı 5 terfi".

* Akış:
  1. kanca: sıralamanın konusu
  2. 5'ten 2'ye: her biri kısa, her biri ayrı pozisyon (`fen` ile yeni sahne)
  3. 1 numara: en uzun ve en etkileyici sahne
* Her pozisyon ayrı ayrı doğrulanır; tarihî oyunlarda kaynak, özgün pozisyonlarda Stockfish.
* Sayaç yok, izleyiciye soru yok.

> Chesslab için shorts videosu yapalım. Format: İlk 5. Konu: sen seç (ya da: "en hızlı 5 mat").
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 27. Seri Matlar

Normal video. Aynı fikirle (ör. arka yatay, vezir fedası, boğulmuş mat) art arda 5 mat; her biri yaklaşık 10 saniye.

* Akış:
  1. kanca: fikir tek cümleyle
  2. beş pozisyon, her biri `fen` ile yeni sahne, her biri MAT
  3. kapanış
* Her pozisyon özgündür ve ayrı ayrı Stockfish ile doğrulanır; tempo hızlıdır, açıklama kısadır.
* Sayaç yok, izleyiciye soru yok.

> Chesslab için shorts videosu yapalım. Format: Seri Matlar. Konu: sen seç (ya da: "arka yatay").
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 28. Yanlış Bilinenler

Hafif ders. Herkesin bildiği bir söz ("vezir erken çıkmaz", "at kenarda kötüdür", "iki fil her zaman iyidir")
ve onun tutmadığı tek bir pozisyon.

* Akış:
  1. söz
  2. sözün tutmadığı özgün pozisyon
  3. sözü bozan hamle ve kazanç
* Format 13 (Kural ve İstisna) ile aynı konu seçilmez. Ders formatı sayılır (%20 kuralına girer).
* Sayaç yok, izleyiciye soru yok.

> Chesslab için shorts videosu yapalım. Format: Yanlış Bilinenler. Konu: sen seç.
> chess-shorts/FORMATLAR.md'deki kurallara uy.

## Uzun videolar (yatay, en az 8 dakika)

> **Uzun video görsel standardı (17 Aralık 2026):** her yeni uzun video `UZUN-VIDEO-STANDARDI.md`'deki görünümle
> (`chesslab-video/` 3B motoru, referans: GPT-6.3 – Fable 5.2 videosu) üretilir. Tek oyunda tek tahta teması; farklı
> pozisyon ya da taktiklere geçişte temalı tahta geçişi. Format 6'daki eski 2B düzenin yerine geçer; çelişen yerde o dosya geçerlidir.

Kullanıcı **"Chesslab için uzun video yapalım."** yazınca Claude soru sormadan uzun video formatlarından (6, 29–42)
birini ve konusunu seçer, tek cümleyle söyler ve üretime geçer. Teknik düzen format 6'daki gibidir
(`"layout": "landscape"`, `chapter` + `fen` ile bölümler, 1280x720 kapak).

### Seçim

* **%20 ders, %80 normal:** ardışık her 5 uzun videodan en fazla 1'i ders formatıdır (6, 36).
* Son 2 uzun videonun formatı seçilmez; hafta konusu kuralı (`YAYIN-PLANI.md`) geçerlidir.
* Haftanın Shorts'larında en çok izlenen konu, sonraki uzun videoların öncelikli konusudur.

### YouTube kuralları (her uzun videoda)

1. **Süre: her uzun video en az 8 dakikadır (18 Aralık 2026, kanal sahibinin kararı; kesin kural).** 8 dakika ve
   üstündeki videolara YouTube ara reklam (mid-roll) koyabilir. Konu seçilirken ve bölümler planlanırken 8+ dakikayı
   dolduracak içerik baştan planlanır (yeterli bölüm, yeterli pozisyon, gerçek bilgi). Süre dolgu cümleyle
   uzatılmaz; içerik yetmiyorsa yeni bölüm, pozisyon ya da açıklama eklenir. Taslak (tahmini zamanlama) 8 dakikanın
   altındaysa seslendirmeye geçilmez; gerçek ses tahminden kısa çıkabildiği için taslakta ~8:30 hedeflenir.
   `render.js` (2B/eski düzen) ve `chesslab-video/tools/build_gf.py --audio` (3B uzun video) 8 dakikanın altındaki
   seslendirilmiş uzun videoyu üretmez.
2. **İlk 30 saniye (giriş):** YouTube'un elde tutma raporundaki "Giriş" ölçüsü 30. saniyedir. 29 Aralık 2026'dan beri
   giriş video türüne göre `SENARYO-VE-KURGU.md` bölüm 5'teki gibidir: sıralamada ilk madde 12. saniyeden önce başlar,
   deneyde yöntem 60. saniyeden sonra gelir, hikâye en gergin sahneyle açılır.
   * **Yasak:** "Merhaba arkadaşlar", "kanalıma hoş geldiniz", girişte abone çağrısı, uzun kendini tanıtma, logo
     animasyonu, izleyiciye soru.
3. **Bölüm geçişi:** köprü cümlesi bilgi taşır ("Bu tuzakta fil gerekiyordu. Sıradakinde yalnız piyon var.").
   "Asıl sürpriz bir sonraki oyunda" gibi içi boş söz yazılmaz; ileri söz videoda en çok bir kez verilir ve tutulur.
4. **Tempo:** her 60–90 saniyede yeni bir olay olur: yeni pozisyon, feda, kamera yakınlaşması, bölüm kartı. Uzun
   sessizlik, aynı pozisyonda bir dakikadan uzun bekleme yoktur.
5. **Bölümler:** 4–8 bölüm. Açıklamaya kendiliğinden eklenir (YouTube kuralı: ilki 0:00, en az 3 bölüm, her biri en
   az 10 sn). Bölüm adları merak uyandırır ama yanıltmaz.
6. **Abone çağrısı:** sesli çağrı yok; videonun ortasında bir kez sessiz "CHESSLAB · ABONE OL" etiketi çıkabilir
   (`UZUN-VIDEO-STANDARDI.md`).
7. **Kapanış:** video son bölümün doruğuyla ve en çok bir cümleyle biter. Özet, veda ve soru yoktur. İlgili videoya
   YouTube'un bitiş ekranı öğeleriyle yönlendirilir; bunlar Studio'da eklenir, videoya çizilmez.
8. **Başlık:** en fazla 60 karakter, merak + aranan kelime ("satranç", oyuncu ya da açılış adı). 3 başlık önerilir.
   Başlık ve kapak yazısı aynı şeyi tekrar etmez, birbirini tamamlar.
9. **Kapak (1280x720):** stil ve prompt şablonu `KAPAK-STILI.md`'de (2026-12-15'ten beri). En fazla 4 kelime, tahtadaki en çarpıcı an, yüksek kontrast. Studio'daki
   "Test ve karşılaştır" ile kapak denemesi yapılabilir; teslimde gerekirse 2 kapak seçeneği verilir.
10. **Açıklama:** ilk iki satır videonun vaadini ve aranan kelimeyi içerir; sonra bölümler ve kanaldaki ilgili videolar.
11. **Anlatım:** normal formatlarda hikâye ya da spiker gibi; ders formatlarında adım adım. Ses ve duygu kuralları Shorts'la aynı.
12. **Doğrulama:** her bölüm `verify.js` ile hatasız; gerçek oyunlarda tarih, isim ve hamleler kaynağa göre
    (`"verify": {"historical": true}`), özgün pozisyonlarda Stockfish.

### 29. Satranç Belgeseli

Normal. Tarihî bir maçın ya da rekabetin hikâyesi: Fischer–Spassky 1972, Kasparov–Deep Blue 1997, Karpov–Kasparov.

* Bölümler: arka plan → gerilim → 2–4 kilit oyun (her biri ayrı bölüm) → sonuç ve olayın satrança etkisi.
* Kişiler ve olaylar kaynağa göre doğrulanır; söylenmemiş söz ya da uydurma ayrıntı yoktur.

> Chesslab için uzun video yapalım. Format: Satranç Belgeseli. Konu: sen seç (ya da: "Deep Blue ve Kasparov").

### 30. Ölümsüz Oyun

Normal. Efsane tek bir oyun baştan sona, hikâye gibi: Ölümsüz Oyun (1851), Opera Oyunu (1858), Kasparov–Topalov (1999).

* Bölümler: oyunun öncesi → açılış (`fast`) → kırılma anları → final kombinasyonu.
* Açılış sahnesinde final pozisyonu gösterilir, sonucu söylenmez.

> Chesslab için uzun video yapalım. Format: Ölümsüz Oyun. Konu: sen seç.

### 31. Dünya Şampiyonları

Normal. Bir dünya şampiyonunun hikâyesi ve tahtadaki 3–4 imza anı.

* Bölümler: kim olduğu → yükselişi → imza anları (her biri bir bölüm) → mirası.
* Hayat bilgileri kaynağa göre doğrulanır; kişi hakkında yorum değil, bilinen olgular anlatılır.

> Chesslab için uzun video yapalım. Format: Dünya Şampiyonları. Konu: sen seç (ya da: "Capablanca").

### 32. En İyi 10

Normal. Geri sayımlı büyük sıralama: "en güzel 10 vezir fedası", "en büyük 10 gaf", "en kısa 10 mat".

* Her sıra bir bölümdür; 10'dan 1'e iner, 1 numara en uzun bölümdür. Girişte 1 numaranın pozisyonu sonucu
  söylenmeden gösterilir.
* Her madde ayrı doğrulanır; sıralama ölçütü girişte tek cümleyle söylenir.

> Chesslab için uzun video yapalım. Format: En İyi 10. Konu: sen seç (ya da: "en güzel 10 vezir fedası").

### 33. Kolaydan İmkânsıza

Normal. Giderek zorlaşan 8–10 pozisyon; her biri gösterilir ve çözülür. İzleyiciye soru sorulmaz, sayaç verilmez.

* Her pozisyon bir bölümdür ("Seviye 1" … "Seviye 10"); zorluk Stockfish'in çözüm derinliğiyle sıralanır.
* Son pozisyon girişte gösterilir: "Sonuncusunu çok az oyuncu bulur."
* Pozisyonlar özgündür ve tek çözümlüdür (`"verify": {"unique": true}`).

> Chesslab için uzun video yapalım. Format: Kolaydan İmkânsıza. Konu: sen seç (ya da: "vezir fedaları").

### 34. Maç Anlatımı

Normal. Stockfish'in kendine karşı oynadığı özgün bir oyun, futbol spikeri gibi canlı ama sakin anlatımla.

* Bölümler: açılış → orta oyun → kriz → final. Sakin bölümler `fast`, kritik anlar ayrı sahnede.
* Oyuncu adı yoktur ("Beyaz", "Siyah"); oyun `src/mateline.js` ile üretilir ve doğrulanır.

> Chesslab için uzun video yapalım. Format: Maç Anlatımı. Konu: sen seç (ya da: "Sicilya'da çılgın bir oyun").

### 35. Tuzak Derlemesi

Normal. Bir açılışın ya da bir seviyenin en tehlikeli 5–8 tuzağı, her biri bir bölüm.

* Her bölüm: tuzağa giden hamleler (`fast`) → tuzak (`??`) → ceza (MAT ya da büyük kazanç) → tuzaktan kaçış tek cümle.
* Hamleler kaynağa ya da Stockfish'e göre doğrulanır.

> Chesslab için uzun video yapalım. Format: Tuzak Derlemesi. Konu: sen seç (ya da: "İtalyan oyununun tuzakları").

### 36. Açılış Rehberi

Ders. Bir açılışın fikri, tipik planları ve tuzakları; aramalarda sık aranan, kalıcı içerik.

* Bölümler: ilk hamleler ve fikir → beyazın planı → siyahın planı → en yaygın tuzak → tipik orta oyun.
* Açılış hamleleri kaynağa göre doğrulanır; %20 ders kuralına girer.

> Chesslab için uzun video yapalım. Format: Açılış Rehberi. Konu: sen seç (ya da: "Londra sistemi").

### 37. Satranç Gizemleri

Normal. Sırlarla ya da tartışmalarla dolu gerçek olaylar: 1770'te ortaya çıkan ve içinde insan saklanan
"Mekanik Türk", Kasparov'un 1997'de Deep Blue'ya kaybettikten sonra IBM'i suçlaması.

* Bölümler: olay → iddialar → tahtadaki kilit an(lar) → ortaya çıkan gerçek ya da hâlâ açık kalan soru (anlatımda düz cümle).
* Olaylar kaynağa göre doğrulanır; kanıtlanmamış iddia "iddia" diye söylenir, kesin bilgi gibi sunulmaz.

> Chesslab için uzun video yapalım. Format: Satranç Gizemleri. Konu: sen seç (ya da: "Mekanik Türk").

### 38. Unutulan Dâhiler

Normal. Dünya şampiyonu olmamış ama satranç tarihinde iz bırakmış oyuncular: zirvedeyken satrancı bırakan Paul Morphy,
dünya şampiyonlarını yenen Vera Menchik.

* Bölümler: kim olduğu → yükselişi → tahtadaki 2–3 imza anı → neden unutulduğu, mirası.
* Hayat bilgileri ve oyunlar kaynağa göre doğrulanır (`"verify": {"historical": true}`).

> Chesslab için uzun video yapalım. Format: Unutulan Dâhiler. Konu: sen seç (ya da: "Paul Morphy").

### 39. Handikap Maçları

Normal. Meydan okuma: Stockfish, eksik taşla tam kadro Stockfish'e karşı ("Vezirsiz Stockfish, tam kadro Stockfish'e
karşı"). Başlık soru değil, düz cümledir.

* Bölümler: meydan okuma → 2–4 maç (ya da tek maçın evreleri) → sonuç.
* Maçlar `src/handicap.js` ile gerçekten oynatılır (`node src/handicap.js --name vezirsiz --remove d1`); kayıt
  `maclar/<ad>.json`'a yazılır, aynı adla ikinci kez oynatılamaz. Ayarlar (derinlik, beceri seviyesi) açıklamada yazılır.
  Sonuç ne çıkarsa o anlatılır, sonuç seçilmez. Senaryoda `"verify": {"historical": true}`: hamleler gerçek kayıttır.

> Chesslab için uzun video yapalım. Format: Handikap Maçları. Konu: sen seç (ya da: "vezirsiz Stockfish").

### 40. Açılış Turnuvası

Normal. 8 açılış eleme usulü karşılaşır (çeyrek final, yarı final, final); her maçı Stockfish o açılıştan oynar ve
sonunda bir şampiyon açılış çıkar.

* Bölümler: kura → çeyrek final → yarı final → final. Girişte final pozisyonu sonucu söylenmeden gösterilir.
* Maçlar gerçekten oynatılır, ayarlar her maçta aynıdır ve açıklamada yazılır; beraberlikte kural girişte söylenir.

> Chesslab için uzun video yapalım. Format: Açılış Turnuvası. Konu: sen seç (ya da: "8 popüler açılış").

### 41. Ekrandaki Satranç

Normal. Film ve dizilerdeki satranç sahnelerinin gerçeği: bir James Bond filminin açılışındaki oyunun 1960'taki
gerçek bir Spassky–Bronstein oyunu olması gibi.

* Bölümler: her sahne bir bölüm: sahne (yalnızca anlatımla) → tahtadaki pozisyon → gerçekte ne olduğu.
* Videoda filmden görüntü, ses ya da afiş kullanılmaz; yalnızca tahta ve anlatım. Film adları ve pozisyonlar
  kaynağa göre doğrulanır.

> Chesslab için uzun video yapalım. Format: Ekrandaki Satranç. Konu: sen seç.

### 42. Satranç Rekorları

Normal. Satrancın rekorları: en uzun turnuva oyunu (1989, Belgrad, 269 hamle), en kısa matlar, en çok vezirli
oyunlar.

* Her rekor bir bölümdür; en şaşırtıcısı sona saklanır ve girişte anılır.
* Her sayı ve tarih kaynağa göre doğrulanır ve `source` alanına yazılır.

> Chesslab için uzun video yapalım. Format: Satranç Rekorları. Konu: sen seç.

## Anlatım dili (2026-12-14'ten beri, her videoda)

Kanal sahibi Lucena Short'unun ayrıntılı analizinden ve başka bir kanalın tuzak Short'undan sonra bu dili onayladı.
Amaç: satranç bilmeyen biri de takip edebilsin, bilen biri hata bulamasın. Bu bölüm eski anlatım maddeleriyle
çelişirse bu bölüm geçerlidir.

1. **Şimdiki zaman:** "Kale d4'e geçiyor." Geniş zaman ("geçer", "alır", "sürer") kullanılmaz; ders kitabı gibi durur.
2. **Kısa cümle:** bir cümle en fazla 14 kelime. Vurgu anından önce kısa bir cümle gelir: "Tuzak kapanıyor."
3. **Sesli hamle listesi yok:** "Beyaz e4, siyah d5, beyaz f3'e at…" gibi okuma yapılmaz. Bir Short'ta sesli en fazla
   3 kare adı söylenir; notasyon zaten ekranda.
4. **Sen dili (2026-12-14'ten beri):** anlatıcı izleyiciye "sen" diye seslenir. İzleyicinin tarafı "sen" ("Atını
   merkeze sür.", "Kalen tehlikede."), karşı taraf "rakip" ("Rakip piyonu alıyor.", "Rakibin kalesi"). Renk yerine taraf
   söylenir; aynı türden iki taş karışabilecekse konumuyla ayrılır ("köşedeki kalen"). Tahta izleyicinin tarafından
   gösterilir (`orientation`). Tarihi oyun ve hikâyelerde üçüncü kişi anlatım bilerek seçilirse senaryoya
   `"anlatim": "ucuncu"` yazılır; o zaman taşın rengi söylenir. `verify.js` "Beyaz/Siyah ..." ile başlayan cümleyi uyarır.
5. **Hamlenin amacı söylenir,** yalnızca ne yaptığı değil: "şahı uzaklaştırmak için", "köprünün ilk taşı".
6. **Tek ana benzetme:** her videoda bir benzetme seçilir (köprü, yem, kapan…) ve sonuna kadar o kullanılır.
7. **Abartı kelimesi yok:** efsane, şok, inanılmaz, muhteşem, çılgın kullanılmaz. Duygu kelimeyle değil, olayın
   kendisiyle ve duraklamayla verilir (minimal duygu kuralına uygun).

**İtirazı kapatan soru (izinli):** anlatıcı izleyicinin aklına gelecek itirazı kendisi sorup hemen cevaplayabilir:
"Peki siyah atı almazsa? Bu kez beyaz at h8'deki kaleyi alıyor." Videoda en fazla bir tane olur; cevap hemen aynı
ya da bir sonraki cümlede gelir. İzleyiciye düşünme süresi, "sen ne oynardın?" ya da "yorumlara yaz" gibi sorular
bu izne girmez. **Yorum sorusu yok (2026-12-14, kanal sahibinin kararı):** hiçbir videoda, uzun videoların sonunda da,
izleyici yoruma çağrılmaz; `verify.js` "yorumlara yaz", "yorumda" gibi çağrıları hata sayar.

## Shorts kuralları (2026-12-14'ten beri)

8. **İlk cümle sonucu ya da çelişkiyi söyler** ve ilk karede gösterilir: en fazla 12 kelime, ses 0. saniyede başlar.
   İlk kare boş olmaz (boş balon, boş tahta yok). 29 Aralık 2026'dan beri sonuç yalnız sözle söylenir: ekranda oyunun
   başladığı tahta durur ve başa sarma yapılmaz (`SENARYO-VE-KURGU.md`, bölüm 3).
9. **Videonun yaklaşık %60'ında bir kıvrım:** "Ama…", "Asıl mesele şu:" gibi bir dönüş. İzleyiciyi ikinci yarıda tutan budur.
10. **Her cümle ekranda bir değişiklik:** bir hamle, ok, ışık, görsel ya da yazı. Ekranda 3–4 saniyeden uzun süre
    hiçbir şey değişmez. Tarih anlatılırken tahta beklemez; kitap sayfası, zaman çizgisi ya da harita gösterilir
    (yalnızca konunun tarihî bir yanı varsa).
11. **Vurgudan önce sessizlik:** asıl andan (feda, köprü, terfi, mat) önce yaklaşık 0,5 sn sessizlik olur. Sahnenin
    `"pause"` alanı süreyi sahnenin **sonuna** ekler, bu yüzden vurgu sahnesinden **önceki** sahneye `"pause": 0.5` yazılır.
12. **Doruk anında biter:** mat, terfi ya da sonuç anı videonun sonudur. Özet cümlesi ve sesli "abone ol" yok; kanal adı
    ya da abone çağrısı en fazla 1,5 sn'lik bir yazıyla geçer. Son cümle, video başa döndüğünde ilk cümleye bağlanacak
    şekilde yazılır (döngü).

Örnek (Lucena, yeni dille): "Kale oyunsonlarının en ünlü pozisyonu, onu kitabına hiç koymamış bir adamın adını
taşıyor." → … → "Siyah kalenin şah çekecek karesi kalmadı. Piyon vezir oluyor." (bitiş)

**Program bu kuralları kendisi uygular (2026-12-14'ten beri, `src/narration.js`):**

* **Doğrulama (`verify.js`):** 14 kelimeyi aşan cümle, 12 kelimeyi aşan ilk cümle, abartı kelimesi, sesli "abone ol",
  `"cta"` sahnesi, Short'ta 3'ten fazla sesli kare adı, birden fazla soru, cevapsız soru ya da izleyiciye yönelen soru
  **hata** sayılır ve video üretilmez. Geniş zamanla biten cümle **uyarıdır**; koşul cümleleri ("çekilirse … çeker")
  sayılmaz. Bilerek geniş zaman kullanılan sahneye `"lintOk": ["tense"]` yazılır.
* **Durgunluk (`render.js`):** zaman çizelgesi kurulunca ekranda 4 sn'den uzun süre hamle, ok, işaretli kare, ışık,
  tehdit, afiş ya da geçiş olmayan aralıklar aranır; varsa video üretilmez ve aralıklar saniyesiyle yazılır.
  Altyazının değişmesi bu sayıma girmez.
* **Görünüm:** ilk karede başlık, maskot, taşlar ve ilk altyazı yerindedir (açılış animasyonu ve karartma yok);
  ses 0,08. saniyede başlar. Balon artık kısa anahtar kelime değil, **söylenen cümleyi kelime kelime** gösterir:
  **tek satırlık** parçalar (2026-12-17, kanal sahibinin kararı: balon ikinci satıra taşmaz; parça karta sığdığı kadar
  kelime alır, kelime hızı seslendirmeyle aynıdır), söylenen kelime tema renginde vurgulu, sıradakiler soluk. Kelime zamanları **Whisper** ile
  sesten ölçülür (`node src/align.js scripts/<id>.json`; `render.js` kendisi çalıştırır, sonuç `vo/<id>/NN.words.json`
  olarak depoya girer). Whisper kurulu değilse zamanlar sesteki duraklamalara ve hece sayısına göre tahmin edilir.
* **Seslendirme kontrolü (Whisper):** ses, metindeki kelimelerin %85'inden azını söylüyorsa (ElevenLabs kelime atladı
  ya da yanlış okudu) uyarı çıkar; duyulmayan kelimeler listelenir. Uyarı giderilmeden video yayınlanmaz.
  Video doruk anında biter; ardından balonda 1,5 sn sessiz "CHESSLAB · ABONE OL" yazısı çıkar.
* **Eski videolar:** `GECMIS.md`'de 14 Aralık'tan önce yer alan videolar yeniden üretilirse eski görünümüyle çıkar
  ve yeni anlatım kuralları onlara yalnızca uyarı olarak yazılır. Bir senaryoyu elle seçmek için `"legacy": true/false`.
* Uzun videolarda (yatay) anlatım dili kuralları (1–7) aynen denetlenir; altyazı, dolu ilk kare ve kapanış yazısı
  şimdilik yalnızca Shorts'ta.

## Ev kuralları (her formatta)

1. **Varsayılan: her seferinde tek video.** Bir video bitip onaylanmadan diğerine geçilmez. Tek mesajda birden fazla video istenirse hepsi aynı oturumda yapılır.
2. **Anlatım:** ders formatlarında eğitici ve adım adım; normal formatlarda hikâye gibi (yukarıdaki fark). İkisinde de sakin, dolgu cümle yok. Dil ve kurgu için yukarıdaki "Anlatım dili" ve "Shorts kuralları" bölümleri geçerlidir.
3. **Seslendirme (ElevenLabs):**
   * ses: Batuhan Altınova – Warm, `vwmWyMlmlJtiiXeCVRKn`
   * model: `eleven_v4`, her sahne için tek üretim
   * **minimal duygu:** senaryoya `style` yazılmaz (varsayılan `minimal`). Sahnenin `mood`'una göre satıra en fazla
     bir hafif etiket eklenir; nötr satır etiketsizdir:
     * `smile`, `excited`, `smug` → `[warmly]`
     * `think`, `shock` → `[curious]`
     * `worried`, `sad` → `[serious]`
     * `neutral` → etiket yok
   * **yasak:** fısıltı (`[softly]`, `[whispers]`) ve aşırı heyecan (`[excited]`, `[dramatically]`, `[surprised]`).
     Ünlemler noktaya, BÜYÜK HARF vurgular normale çevrilir.
   * Sıfır duygu da istenmiyor; `plain` (etiketsiz) yalnızca kullanıcı isterse. `calm` ve `energetic` eski videolarda kaldı.
   * üretim: `node src/tts.js scripts/<id>.json --generate` (yalnızca eksik dosyaları üretir)
   * dosyalar: `vo/<id>/NN.mp3` (sahne N ↔ NN.mp3)
   * kareler yazıyla okunur ("he yedi")
   * Bir cümle çıkarılacaksa önce mevcut ses kelime zamanlarına göre kırpılır; kredi harcanmaz.
4. **Logo filigranı:** Kanal logosunun atı (`assets/brand/watermark.png`) her videoda otomatik çıkar:
   * atın altında küçük, aynı saydamlıkta **"CHESSLAB"** yazısı: tek kelime, boşluksuz, logodaki harflerle
     (`assets/brand/watermark-name.png`; beyaz, saydam, arka planın rengini alır)
   * videoda sol üstte, %32 saydamlıkta
   * kapakta sol altta
   * Kapatmak için senaryoya `"watermark": false` yazılır.
5. **Marka yazımı (2026-12-06'dan beri):** logoda, banner'da, filigranda ve ekrandaki her marka yazısında
   (maskot etiketi, kapanış sahnesi) kanal adı birleşik yazılır: **CHESSLAB**. "CHESS LAB" (ayrık) artık kullanılmaz.
   Logo: `branding/chess-lab-logo-final.png` (eski ayrık hâli `chess-lab-logo-ayrik.png`, yalnızca arşiv).
6. **Ekrandaki yazılar ve mat görünümü:**
   * **Başlık altı yazı:** `subtitle` formatın havuzdaki adıdır ("Taktik Motif Dersi", "Zayıf Kare"…) ve videoda BÜYÜK HARFLE çıkar ("TAKTİK MOTİF DERSİ"). Ders numarası yazılmaz.
   * **Mat görünümü (2026-12-06'dan beri, otomatik):** mat olan şah devrilmez, dönmez; yerinde durur, griye döner
     ve karesi kırmızılaşır. Tahtanın ortasına yazı gelmez, mat pozisyonu açık kalır.
     * **Kamera:** mat eden taş şahtan uzaksa (4 ya da daha fazla sütun/yatay) kamera önce o taşa yakınlaşır, sonra
       şaha doğru kayar; yakınsa doğrudan şaha yakınlaşır. Tahtanın kenarları hafifçe kararır, sahne sonunda kamera geri çekilir.
     * **Sonuç çubuğu:** kamera şaha varınca hamle şeridinin yerinde açılır: ortadan altın bir çizgi iki yana açılır,
       çubuk açılır, "ŞAH MAT" harfleri tek tek iner, üstünden bir ışık geçer, biraz altın toz yükselir. Eğilme, zıplama yok.
     * PAT, TERFİ gibi diğer sonuçlar aynı çubukta kendi renginde çıkar (`banner.color`; `banner.label` üst yazıyı değiştirir).
7. **Kapak:** YouTube'a yüklenen kapak `KAPAK-STILI.md` stilindedir (ChatGPT, İngilizce prompt). Otomatik kapak `cover` bölümü. İki satır başlık (ikinci satır `*vurgulu*`), çıkartma ve maskot tahtayı kapatmayacak şekilde konumlanır.
8. **YouTube bilgileri:** `youtube` bölümünde şunlar olur:
   * 3 başlık
   * açıklama, sonunda: ders formatlarında "Chesslab: satrancı adım adım öğren. Yeni dersler için abone ol!",
     normal formatlarda "Chesslab: satrancın en ilginç anları. Abone ol!"
   * en fazla 15 hashtag; `#chesslab` her zaman olur, **`#short` ve `#shorts` hiçbir videoda olmaz**
   * etiketler, ilk etiket her zaman "chesslab", ikincisi "chess lab" (eski yazımla arayanlar için);
     **"satranç nasıl oynanır" etiketi her videoda bulunur** (Shorts ve uzun video)
   * **açıklamada piyon emojisi (♟️) ve font satırı ("Font: Poppins…") olmaz** (font lisansı atıf istemiyor)
   * sabit yorum
   * Kalın yazılı kurallar 25 Aralık 2026'da kanal sahibinin kararıyla geldi ve sonraki bütün videolarda geçerlidir;
     önceki videoların kayıtları olduğu gibi kalır. `verify.js` (Shorts) ve `npm test` (`yayin/` dosyaları, uzun
     videolar dahil) kurala uymayan yeni videoyu hata sayar. `src/publish.js` YouTube sınırlarını kontrol eder.
9. **Doğrulama (2026-12-06'dan beri, her videoda zorunlu; hata payı yok):** `node src/verify.js scripts/<id>.json`
   senaryoyu hamle hamle denetler ve `dogrulama/<id>.md` raporunu yazar. `render.js` önce bunu çalıştırır;
   tek hata bile varsa video üretilmez. Denetlenenler:
   * her hamle `chess.js`'e göre geçerli; `#` ve MAT afişi gerçekten mat; yazıdaki hamle sahnede oynanan hamle
   * anlatımdaki iddialar: "tek kare: g8", "tek yasal hamle", "çifte şah", "şah çekiyor", "bu mat",
     "d6'daki piyon" / "f8'de kale duruyor" gibi taş-kare cümleleri pozisyonla karşılaştırılır
   * Stockfish (derinlik ≥ 24): mat videolarında saldıran en hızlı matı, savunan en uzun direnişi oynar;
     diğer videolarda işaretsiz her hamle en iyi hamleden en fazla 0,5 piyon geride olur. `?`/`??` hamleler gerçekten
     en az 1 piyon kaybettirir, `!`/`!!` hamleler en iyi hamledir; `!!` ya da `"verify": {"unique": true}` tek çözüm ister.
   * "Ya şöyle olsaydı" sahneleri `goto` ya da `"alt": true` taşır; tarihi oyun ve etütlerde `"verify": {"historical": true}`.
   * "Tek hamle", "tek kurtaran hamle" denen sahneye `"only": true` yazılır; Stockfish'in ikinci en iyi hamlesi açıkça
     kötü olmalıdır (en az 1,5 piyon, ya da sonucu değiştirmeli).
   * Oyunsonlarında `"verify": {"mode": "result"}`: her hamle kazancı ya da beraberliği korur (mat mesafesi değil sonuç).
   * Başlık, alt başlık ve kapak yazısı büyük harfle çıktığı için kare adı içeremez ("g3" → "G3" yanlış olur);
     kare adları balon yazısında (`caption`) ve çıkartmada kullanılır.
   * Uyarılar (soru işareti, eski "Chess Lab" ya da "ChessLab" yazımı) rapora yazılır ve üretimden önce giderilir.
   * Ayrıca her videonun kontrol kareleri (`--stills`) açılıp gözle bakılır: taşlar, oklar, yazılar ve CHESSLAB etiketi.
10. **Teslim:** üretilenler şunlardır:
   * `output/<id>.mp4` (yalnızca yerelde; `.gitignore`'da)
   * `output/<id>_kapak.jpg`
   * `yayin/<id>.md`
   * `seslendirme/<id>.md`
   * `dogrulama/<id>.md` (hatasız doğrulama raporu)
   * `GECMIS.md`'ye yeni satır
   * `npm test` geçer; değişiklikler commit edilip `main`'e gönderilir.
11. **Süre:** Shorts'ta süre kuralı yok (18 Aralık 2026, kanal sahibinin kararı): anlatım ne kadar sürüyorsa video o kadardır; süreyi tutturmak için cümle, sahne ya da duraklama eklenmez, çıkarılmaz. **Uzun video en az 8 dakika** (18 Aralık 2026, kanal sahibinin kararı; ara reklam açılsın diye):
    konu ve bölümler 8+ dakikayı dolduracak zenginlikte seçilir, dolgu cümle eklenmez; içerik yetmiyorsa yeni bölüm,
    pozisyon ya da açıklama eklenir. Ayrıntı "Uzun videolar" bölümünde, kural 1.

12. **Tahta teması, taş seti ve animasyonlar (2026-12-08'den beri):**
   * **Tema ve taş seti her videoda Claude seçer** (kanal sahibi bu seçimi Claude'a bıraktı). Format türüne ve videonun
     havasına uygun bir kombinasyon seçilir; tek bir tahta sürekli tekrar edilmez, aynı formatın videoları birbirine
     benzer kombinasyonlarla tanınabilir kalır. Seçim senaryonun `theme` ve `pieceSet` alanlarında durur; yeni
     seçimden önce son videoların senaryolarına bakılır.
   * Tahta temaları (`theme`): `walnut` (Ceviz), `marble` (Mermer), `burgundy` (Bordo), `lavender` (Lavanta),
     `neon` (Neon), `paper` (Kitap Diyagramı), `coral` (Mercan Karo), `slate` (Arduvaz), `royal` (Lacivert-Altın),
     `emerald` (Zümrüt), `ocean` (Okyanus). Koyu kareler siyah taşlar net görünsün diye açık tonda; mermerde damar yok.
   * Taş setleri (`pieceSet`): `cburnett` (şu anki), `merida`, `mpchess`, `celtic`. Piyon ile fil, şah ile vezir
     açıkça ayrılmalı: Celtic'in piyonu küçük, siyah taşları koyu çizilir (`renderer/board.js`, PIECE_TUNING).
     `chessnut` yalnızca eski videolarda. Kaynak ve lisanslar: `assets/pieces/KAYNAK.md`.
   * **Son hamle rengi tahtaya uyar (otomatik):** her tema kendi rengini kullanır (ceviz sarı, mercan turkuaz,
     neon camgöbeği…). Senaryoya bir şey yazılmaz.
   * **Tehdit sarsıntısı:** bir taş saldırı altına girdiği an önemliyse sahneye `"threat": ["c7"]` yazılır; taş iki
     kez kısa titrer ve karesi kırmızı parlar. Anlatım "tehdit" dediği ana `"threatAt": <sahne başından saniye>` ile
     denk getirilir. Her sahnede değil, yalnızca hikâyedeki önemli tehditlerde kullanılır. `verify.js` taşın orada
     durduğunu ve gerçekten saldırı altında olduğunu denetler.
   * Kullanılmayan: "gidebileceği kareler" noktaları kanal sahibi tarafından seçilmedi.
13. **Ok renkleri (2026-12-08'den beri, sabit anlam):** izleyici rengi görünce okun ne anlattığını hemen anlar.
   * **Kırmızı:** saldırı ya da tehdit. Oktaki taş o kareye saldırır (açmaz ve batarya dahil, araya tek taş girebilir)
     ya da sırası gelince oraya gidebilir.
   * **Yeşil:** iyi hamle ya da koruma. Hamle sahnede oynanır, yasaldır ya da taş o kareyi korur.
   * **Mavi:** plan. Sonraki hamlelerde gelecek fikir (henüz oynanamayan yol, ileride açılacak dosya).
   * **Sarı:** dikkat. Şüpheli hamle ya da gözden kaçan bir şey.
   * Başka renk kullanılmaz. Oklar anlatıcı onlardan söz ettiği anda çizilir: `"arrowsAt": [2.2, 4.0]` (sahne başından
     saniye, her ok için bir değer; seslendirmedeki cümle başları `ffmpeg silencedetect` ile bulunur).
   * `verify.js` kırmızı ve yeşil okların gerçekten saldırı / hamle / koruma olduğunu denetler; tutmazsa hata verir.
14. **Hamle animasyonları: ışık hüzmesi, parlayan hat, spot ışığı (2026-12-11'den beri):** videonun asıl anlarında
   (feda, çatal, açmaz, çifte şah, mat ağı) bir hamlenin neden güçlü olduğunu ışıkla gösterir. Renkler okların anlamıyla
   aynıdır (kural 13) ve `verify.js` aynı şekilde denetler.
   * `"beams": [["e6", "d5", "red"]]`: taştan hedefe ince, parlayan bir ışık uzanır, hedefte kısa bir parlama olur.
     Tehdit, şah, saldırı için.
   * `"lanes": [["h3", "h8", "red"]]`: iki kare arasındaki düz hattın (dikey, yatay ya da çapraz) her karesi sırayla
     yanar. Açık hat, köşegen, kalenin ya da filin baktığı yol için.
   * `"spotlight": ["h7", "g8"]`: tahtanın geri kalanı hafifçe kararır, bu kareler aydınlık kalır. En büyük an için.
   * Zamanlama oklar gibi: `"beamsAt"`, `"lanesAt"` (sahne başından saniye, her öğe için bir değer).
   * Ölçülü kullanılır: bir videoda 3–5 an; her hamlede ışık olmaz. 2B görünümde kamera eğilmez. 3B görünümde
     (ev kuralı 16) aynı alanlar tahtanın yüzeyinde çizilir: hüzme parlayan çizgi, hat sırayla yanan kareler, spot
     çevredeki kareleri karartır.
15. **Kamera yaklaşması, kareye dalış, bölüm etiketi, anahtar kelime (2026-12-14'ten beri, yeni Shorts):** kanal sahibi
   demodan dördünü de seçti. 2B görünümde kamera yalnızca yaklaşır ve uzaklaşır; 3B görünümde (ev kuralı 16) yaklaşma ve
   dalış aynı alanlarla çalışır, bölüm etiketi tahtanın uzak kenarında koyu bir etiket olarak 2,4 sn görünür.
   * `"focus": { "squares": ["b8", "b7"], "at": 0.4, "hold": 2.4, "zoom": 1.8 }`: anlatıcı önemli kareden söz ederken
     kamera 0,7 sn'de o karelere yaklaşır, `hold` kadar bekler, 0,6 sn'de geri çekilir. `zoom` 1,2–2,4 (varsayılan 1,7).
     Videoda 2–4 kez; her sahnede değil.
     `"wide": true` ile `zoom` 0,9–1,2 olur: yaklaşma değil geniş kadraj; dikey videoda a ve h sütunundaki taşlar
     kesilmesin, şah balonun ya da maskot kartının altında kalmasın diye (26 Aralık 2026).
   * `"dive": "d1"`: yeni pozisyonla (`"fen"`) açılan sahnede kullanılır. Önceki sahnenin son 0,45 sn'sinde kamera bu
     kareye dalar, yeni pozisyon aynı kareden açılır (bölüm kartı yerine). Dalınan kare yeni sahnenin asıl taşıdır.
   * `"tag": "Köprü hazırlığı"`: tahtanın üst kenarında bölüm etiketi (en fazla 22 harf, kare adı yok). Bir sonraki
     etikete kadar kalır. Shorts'ta 3–4 bölüm, her bölümün ilk sahnesinde.
   * `"keywords": ["köprü"]` (senaryonun üstünde, en fazla 3): altyazıda bu kelimeyle başlayan kelimeler yeşil yanar.
     Videonun ana fikrini taşıyan kelime; kare adı ya da taş adı değil.
   * `verify.js` kareleri, yakınlaşma oranını, etiket uzunluğunu ve dive'ın yeni pozisyonlu sahnede olduğunu denetler.
16. **3B masa görünümü (2026-12-14'ten beri, yeni Shorts'ta varsayılan):** kanal sahibi beyaz masada oynanan referans
   Short'u seçti, sonra kanalın kendi "lab" stilini demolardan (demo-c, demo-d, demo-e) onayladı. `renderer3d/` çizer.
   * **Sahne:** üstte mavi-gri duvar bandı (altyazı burada), krem masa, tahta ekranı neredeyse boydan boya doldurur.
     Ekranda başlık yazısı yok; sol üstte saydam logo. Taşlar gerçek oranlarda (FIDE ölçüleri, kare 5,7 cm'ye göre).
   * **Kamera (orta hareket):** her hamle kendi çekimidir; kamera hamlenin bölgesine yaklaşır, her hamlede biraz farklı
     bir açıdan bakar (en fazla ~9° dönüş), taşı izler, sonra yavaşça yaklaşıp döner. Yeni çekime yayla süzülür, sert
     kesme yok. Alış, şah ve matta hafif sarsıntı. Kanal sahibi önce "daha canlı", sonra "biraz düşür, orta olsun" dedi:
     hareketi bundan fazla artırma.
   * **Hamle hızı:** taş 0,56 sn'de gider (2B'de 0,34); çok hamleli sahnede hamle arası en az 0,95 sn. `movesAt`
     yazılırken hamleler arasında en az ~0,9 sn bırakılır.
   * **Hamle dili:** **senin** hamlen mavi, **rakibin** hamlesi mercan. Hamleden önce hedefte nişangâh kapanır ve
     noktalı yol uzanır; taş havada süzülür, iner, karede yuvarlak köşeli dalga açılır. Alınan taş dönerek küçülür,
     yerinde kıvılcım kalır.
   * **Tehdit (`"threat"`):** taş kırmızıya **boyanmaz**. Saldıran taştan hedefe "fitil" gibi yanarak uzanan kırmızı
     hat çizilir, üzerinde kıvılcım akar; hedef kare kenarlarından kor gibi kızarır, taşın konturu nabız gibi atar.
     Saldıran taşlar `build.js` tarafından sahne sonundaki pozisyondan bulunur.
   * **Şah:** şah veren taştan şaha aynı kırmızı hat, şahın karesi kızarır, şahtan dışarı şok dalgası yayılır, şah kısa
     bir an titrer (devrilmez).
   * **Mat:** şah **devrilmez**; karesi sabit kırmızı, hat ve şok dalgası sürer. Kamera tahtanın tamamını gösterir,
     tahtanın altında (ya da üstünde) kurdeleli, altın çerçeveli lacivert "ŞAH MAT" amblemi çarparak girer.
     Videonun ortasındaki ara matlarda (ör. deneyde birkaç maçın sonu) sahneye `"banner": false` yazılır: mat kırmızı kare
     ve şok dalgasıyla görünür, amblem yalnızca videonun doruğundaki matta çıkar; ara matta yerine `"label"` kullanılır.
   * **Etiket:** `"label": "Çatal"` (en fazla 20 harf, kare adı yok) olayın yanında lacivert zeminli altın harf etiket;
     `{ "text", "square", "at" }` de yazılabilir. Bölüm etiketi `"tag"`.
   * **Hamle simgeleri (gerçek satranç sınıfları, `src/icons.js`):** her hamlenin taşında Stockfish'e göre simge çıkar:
     kitap (Lichess açılış veritabanında olan hamle, `data/openings.json`), ★ en iyi, !! parlak (yalnızca gerçek taş
     fedası: verilen taş geri alınamıyor ama hamle yine en iyi), ! harika (tek iyi hamle), iyi, mükemmel, ?! hatalı,
     ? hata, ?? büyük hata (zorunlu mata izin veren hamle dahil), kaçırılan fırsat. Elle simge verilmez; anlatım
     simgeyle çelişmemeli. Bir hamlenin simgesini gizlemek için sahneye `"icon": false`, hepsini kapatmak için
     senaryoya `"icons": false`.
   * **Altyazı:** duvar bandında buzlu cam görünümlü lacivert kart, kalın Poppins; söylenen kelime altın rengine döner,
     hafif büyür ve altına altın çizgi uzanır. Tehlike kelimeleri mercan, `keywords` yeşil.
   * **Sunucu maskot:** sağ üstte, YouTube düğmelerinin altında kartta maskot; ağzı sesle oynar, hamle simgesine göre
     tepki verir (senin iyi hamlende sevinir, hatada şaşırır). Kapatmak için senaryoya `"host": false`.
   * **Sesler:** hafif tahta sesi (hamle ve alış); olumsuz simge ve kırmızı uyarı için ses yok; !! ve ! için kısa olumlu
     tını.
   * **Tahtalar ve taşlar** (`renderer3d/looks.json`): `"board"`: `adacayi` (krem–adaçayı, taralı; varsayılan),
     `ceviz` (ahşap), `arduvaz` (gri–mavi). `"pieces"`: `klasik` (Staunton, fildişi–siyah; varsayılan), `ahsap`
     (şimşir–gül ağacı), `modern` (sade geometrik). Taşlar hem birbirinden hem tahtadan ayrışmalı: `ahsap` taş
     `ceviz` tahtada kullanılmaz (`verify.js` hata verir). Seçimi Claude formata ve havaya göre yapar. `cburnett`,
     `merida`, `mpchess` 2B setlerin 3B denemesidir: kanal sahibi onaylamadan kullanılmaz (3B'de karton gibi duruyor).
   * **Altın sikke yağmuru** (`src/coins.js`, `renderer3d/coins.js`): sahneye `"coins": { "at": sn }` yazılınca sikkeler tahtanın boş
     yerlerine düşer ve kalır, `"coinsOff": sn` ile kaybolur. Yalnızca konusu altın olan videoda (`altin-yagmuru`).
   * 2B görünüm eski videolar ve `"renderer": "2d"` yazılan senaryolar içindir.

## Komutlar

```bash
cd chess-shorts
node src/verify.js scripts/<id>.json           # hamle ve iddia doğrulaması (render bunu kendisi de yapar)
node src/tts.js scripts/<id>.json              # seslendirme komutları
node src/tts.js scripts/<id>.json --generate   # eksik ses dosyalarını ElevenLabs ile üret
node src/render.js scripts/<id>.json --stills 2,30,60   # kontrol kareleri
node src/render.js scripts/<id>.json           # video + kapak + yayin/<id>.md
npm test
```
