# Chess Lab: video formatları ve üretim rehberi

Kanalın 6 video formatı var (5 Shorts + 1 yatay uzun ders), ayrıca sırada bekleyen yeni format önerileri var. Yeni bir oturumda Claude'a hangi formatta video istediğini söylemen yeterli;
Claude bu dosyadaki kurallara göre senaryoyu yazar, pozisyonu Stockfish ile doğrular, seslendirmeyi üretir,
videoyu ve kapağı hazırlar, YouTube bilgilerini çıkarır, sonra commit edip gönderir.

## Yeni oturumu başlatma

**Önemli:** `chess-shorts` klasörü `main`'de yok. En güncel hâli `claude/wonderful-bohr-yov7l5` dalında
(eski dallar: `claude/youtube-shorts-chess-videos-2fdk9j`, `claude/modest-babbage-8me6ad`). Yeni oturumu açarken bu dalı
seç ya da önce `main`'e birleştir. Aksi hâlde yeni oturum projeyi bulamaz.

Başlangıç cümlesi (kalıp):

```
Chess Lab için yeni video üret. Format: <format adı>. Konu: <konu ya da "sen seç">.
chess-shorts/FORMATLAR.md'deki kurallara uy.
```

Her format için hazır cümleler aşağıda, formatın kendi bölümünde.

## Formatlar

| # | Format | Ne anlatır | Süre | "Düşün" sayacı | Örnek senaryo |
|---|--------|-----------|------|----------------|---------------|
| 1 | **Laboratuvar Dersi** | Özgün, kurgulanmış bir pozisyon; adım adım mata | 60–90 sn | Yok | `zorlayici-hamle`, `terfi-karesi` |
| 2 | **Mat Deseni Dersi** | Bilinen bir mat desenini (boğulmuş mat, koridor matı…) öğretir | 60–90 sn | Yok | `bogulmus-mat` (Ders 1), `epolet-mati` (Ders 2) |
| 3 | **Bulmaca: Sen Bul** | İzleyiciye soru, sayaç, sonra çözüm | 30–50 sn | Var | `bulmaca-01`, `bulmaca-02` |
| 4 | **Açılış Tuzağı** | Bir açılıştaki tuzak ve hızlı mat | 60–90 sn | Yok | `englund` |
| 5 | **Efsane Oyunlar ve Etütler** | Tarihî bir oyunun ya da etüdün kritik anı | 60–110 sn | Var (tek, kritik anda) | `lasker`, `saavedra` |
| 6 | **Uzun Ders (yatay)** | Bölümlere ayrılmış uzun ders; her bölüm yeni bir özgün pozisyon | 5–8 dk | Yok | `yedi-mat-deseni` |

> **Tercih (2026-12-05):** izleyiciye "düşün" sayacı ya da soru yöneltmeyen formatlar öncelikli: 1, 2, 4, 6 ve
> aşağıdaki öneriler. Kapanış ve sabit yorum da soru değil, düz cümle olur ("Yeni dersler için abone ol.").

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

> Chess Lab için yeni video üret. Format: Laboratuvar Dersi. Konu: sen seç (ya da: "vezir fedası ile mat",
> "piyon terfisiyle kazanç"). chess-shorts/FORMATLAR.md'deki kurallara uy.

### 2. Mat Deseni Dersi

Adı konmuş bir deseni öğretir ("Mat desenleri · Ders N" serisi).

* Akış:
  1. deseni tanıt
  2. koşulları göster
  3. örnek pozisyonda uygula
  4. gerekirse `goto` ile yan varyant
* Sayaç yok.
* Serideki yerini başlıkta ver: "Mat desenleri · Ders 2".

> Chess Lab için yeni video üret. Format: Mat Deseni Dersi. Konu: koridor matı. chess-shorts/FORMATLAR.md'deki kurallara uy.

### 3. Bulmaca: Sen Bul

Kısa ve etkileşimli bir format.

* Akış:
  1. "Beyaz oynar, N hamlede mat"
  2. DÜŞÜN sayacı
  3. çözüm hamleleri
  4. MAT
  5. "Sen bulabildin mi? Yorumlara yaz"
* Pozisyon `src/puzzlegen.js` ya da özgün kurguyla üretilir, Stockfish ile doğrulanır.
* Numara sırayla artar: `bulmaca-03`, `bulmaca-04`…

> Chess Lab için yeni video üret. Format: Bulmaca, numara 3, zorluk orta. chess-shorts/FORMATLAR.md'deki kurallara uy.

### 4. Açılış Tuzağı

Bir açılıştaki yaygın tuzak: rakibin doğal görünen hatası ve cezası.

* Akış:
  1. açılış hamleleri, hızlı
  2. tuzak anı (`?` / `??` rozetleri)
  3. ceza
  4. MAT
  5. "bu tuzağa düşmemek için…" tek cümle
* Sayaç yok.

> Chess Lab için yeni video üret. Format: Açılış Tuzağı. Konu: sen seç (ya da: Fried Liver, Elephant Gambiti).
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 5. Efsane Oyunlar ve Etütler

Satranç tarihinden bir oyun ya da etüt.

* Akış:
  1. başlıkta oyuncular / yıl
  2. hızlı ileri sarma (`fast`)
  3. kritik anda tek bir DÜŞÜN sayacı
  4. çözüm
  5. MAT ya da sonuç
* Tarih, isim ve hamleler kaynağa göre doğrulanır.

> Chess Lab için yeni video üret. Format: Efsane Oyunlar. Konu: Morphy'nin Opera Oyunu.
> chess-shorts/FORMATLAR.md'deki kurallara uy.

### 6. Uzun Ders (yatay)

YouTube'un normal (yatay) videoları için 1920x1080, 5 dakikadan uzun ders. Senaryoda `"layout": "landscape"`.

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
* `#shorts` hashtag'i kullanılmaz.

> Chess Lab için yeni video üret. Format: Uzun Ders (yatay). Konu: sen seç (ya da: "8 taktik motifi",
> "temel oyunsonu matları"). chess-shorts/FORMATLAR.md'deki kurallara uy.

## Yeni format önerileri (soru ve sayaç içermez)

Henüz örneği üretilmedi; her biri Shorts ya da yatay uzun ders olarak yapılabilir.

| Öneri | Ne anlatır | Akış |
|-------|-----------|------|
| **Taktik Motif Dersi** | Çatal, şiş, açarak şah, saptırma, aşırı yüklenme | motifi tanıt → özgün pozisyon → kazanç |
| **Oyunsonu Tekniği** | Vezir + şah ile mat, kale + şah ile mat, Lucena köprüsü | hedef → adım adım teknik → MAT ya da terfi |
| **Taşın Gücü** | Bir taşın en iyi işi: açık dosyadaki kale, merkezdeki at, fil çifti | taşın kuralı → özgün pozisyon → kazanç |
| **Hamle Hamle Bir Oyun** | Stockfish'in kendine karşı oynadığı özgün bir oyun | hızlı ileri sarma (`fast`) → 2–3 kritik an → sonuç |
| **Plan Dersi** | Orta oyunda tek bir plan: zayıf kareye at yerleştirmek, piyon çoğunluğunu ilerletmek | durum → plan → uygulama → kazanç |
| **Savunma Dersi** | Saldırı değil savunma: mat tehdidine karşı tek kurtaran hamle | tehdit → yanlış savunma (`goto` ile geri sar) → doğru savunma → sonuç |
| **Kural ve İstisna** | Bilinen bir kural ("atı kenara koyma", "vezirini erken çıkarma") ve kuralın bozulduğu özgün pozisyon | kural → neden doğru → istisna pozisyonu → kazanç |
| **Zayıf Kare** | Tek bir karenin hikâyesi: f7, h7, arka yatay | karenin zayıflığı → saldırı → MAT ya da kazanç |
| **Açılış Fikri (60 sn)** | Tuzak değil, bir açılışın ana fikri: piyon yapısı, taşların gideceği kareler | ilk hamleler (`fast`) → ana fikir → tipik plan |
| **Tek Hata** | Doğal görünen tek bir hamlenin neden kaybettiği | pozisyon → hata (`?`/`??`) → ceza → doğru hamle (`goto`) |

## Ev kuralları (her formatta)

1. **Varsayılan: her seferinde tek video.** Bir video bitip onaylanmadan diğerine geçilmez. Tek mesajda birden fazla video istenirse hepsi aynı oturumda yapılır.
2. **Anlatım:** eğitici, adım adım, sakin (`"style": "calm"`). Dolgu cümle yok.
3. **Seslendirme (ElevenLabs):**
   * ses: Batuhan Altınova – Warm, `vwmWyMlmlJtiiXeCVRKn`
   * model: `eleven_v4`, her sahne için tek üretim
   * dosyalar: `vo/<id>/NN.mp3` (sahne N ↔ NN.mp3)
   * kareler yazıyla okunur ("he yedi")
   * Bir cümle çıkarılacaksa önce mevcut ses kelime zamanlarına göre kırpılır; kredi harcanmaz.
4. **Logo filigranı:** Kanal logosunun atı (`assets/brand/watermark.png`) her videoda otomatik çıkar:
   * atın altında küçük, aynı saydamlıkta "CHESS LAB" yazısı (beyaz, saydam; arka planın rengini alır)
   * videoda sol üstte, %32 saydamlıkta
   * kapakta sol altta
   * Kapatmak için senaryoya `"watermark": false` yazılır.
5. **Başlık altı yazı:** `subtitle` videoda her zaman BÜYÜK HARFLE çıkar ("SATRANÇ DERSİ · ZORLAYICI HAMLELER"); senaryoda normal yazılabilir.
6. **Kapak:** `cover` bölümü. İki satır başlık (ikinci satır `*vurgulu*`), çıkartma ve maskot tahtayı kapatmayacak şekilde konumlanır.
7. **YouTube bilgileri:** `youtube` bölümünde şunlar olur:
   * 3 başlık
   * açıklama, sonunda: "♟️ Chess Lab: satrancı adım adım öğren. Yeni dersler için abone ol!"
   * en fazla 15 hashtag; `#chesslab` her zaman olur
   * etiketler, ilk etiket her zaman "chess lab"
   * sabit yorum
   * `node src/publish.js` sınırları kontrol eder.
8. **Teslim:** üretilenler şunlardır:
   * `output/<id>.mp4` (yalnızca yerelde; `.gitignore`'da)
   * `output/<id>_kapak.jpg`
   * `yayin/<id>.md`
   * `seslendirme/<id>.md`
   * `npm test` geçer; değişiklikler commit edilip dala gönderilir.

## Komutlar

```bash
cd chess-shorts
node src/tts.js scripts/<id>.json              # seslendirme komutları
node src/render.js scripts/<id>.json --stills 2,30,60   # kontrol kareleri
node src/render.js scripts/<id>.json           # video + kapak + yayin/<id>.md
npm test
```
