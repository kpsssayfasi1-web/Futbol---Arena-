# Chess Lab: video formatları ve üretim rehberi

Kanalın 5 video formatı var. Yeni bir oturumda Claude'a hangi formatta video istediğini söylemen yeterli;
Claude bu dosyadaki kurallara göre senaryoyu yazar, pozisyonu Stockfish ile doğrular, seslendirmeyi üretir,
videoyu ve kapağı hazırlar, YouTube bilgilerini çıkarır, sonra commit edip gönderir.

## Yeni oturumu başlatma

**Önemli:** `chess-shorts` klasörü şu an yalnızca `claude/youtube-shorts-chess-videos-2fdk9j` dalında.
Yeni oturumu açarken bu dalı seç, ya da bu dalı önce `main`'e birleştir. Aksi hâlde yeni oturum projeyi bulamaz.

Başlangıç cümlesi (kalıp):

```
Chess Lab için yeni video üret. Format: <format adı>. Konu: <konu ya da "sen seç">.
chess-shorts/FORMATLAR.md'deki kurallara uy.
```

Her format için hazır cümleler aşağıda, formatın kendi bölümünde.

## Formatlar

| # | Format | Ne anlatır | Süre | "Düşün" sayacı | Örnek senaryo |
|---|--------|-----------|------|----------------|---------------|
| 1 | **Laboratuvar Dersi** | Özgün, kurgulanmış bir pozisyon; adım adım mata | 60–90 sn | Yok | `zorlayici-hamle` |
| 2 | **Mat Deseni Dersi** | Bilinen bir mat desenini (boğulmuş mat, koridor matı…) öğretir | 60–90 sn | Yok | `bogulmus-mat` |
| 3 | **Bulmaca: Sen Bul** | İzleyiciye soru, sayaç, sonra çözüm | 30–50 sn | Var | `bulmaca-01`, `bulmaca-02` |
| 4 | **Açılış Tuzağı** | Bir açılıştaki tuzak ve hızlı mat | 60–90 sn | Yok | `englund` |
| 5 | **Efsane Oyunlar ve Etütler** | Tarihî bir oyunun ya da etüdün kritik anı | 60–110 sn | Var (tek, kritik anda) | `lasker`, `saavedra` |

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

## Ev kuralları (her formatta)

1. **Her seferinde tek video.** Bir video bitip onaylanmadan diğerine geçilmez.
2. **Anlatım:** eğitici, adım adım, sakin (`"style": "calm"`). Dolgu cümle yok.
3. **Seslendirme (ElevenLabs):**
   * ses: Batuhan Altınova – Warm, `vwmWyMlmlJtiiXeCVRKn`
   * model: `eleven_v4`, her sahne için tek üretim
   * dosyalar: `vo/<id>/NN.mp3` (sahne N ↔ NN.mp3)
   * kareler yazıyla okunur ("he yedi")
   * Bir cümle çıkarılacaksa önce mevcut ses kelime zamanlarına göre kırpılır; kredi harcanmaz.
4. **Logo filigranı:** Kanal logosunun atı (`assets/brand/watermark.png`) her videoda otomatik çıkar:
   * videoda sol üstte, %32 saydamlıkta
   * kapakta sol altta
   * Kapatmak için senaryoya `"watermark": false` yazılır.
5. **Kapak:** `cover` bölümü. İki satır başlık (ikinci satır `*vurgulu*`), çıkartma ve maskot tahtayı kapatmayacak şekilde konumlanır.
6. **YouTube bilgileri:** `youtube` bölümünde şunlar olur:
   * 3 başlık
   * açıklama, sonunda: "♟️ Chess Lab: satrancı adım adım öğren. Yeni dersler için abone ol!"
   * en fazla 15 hashtag; `#chesslab` her zaman olur
   * etiketler, ilk etiket her zaman "chess lab"
   * sabit yorum
   * `node src/publish.js` sınırları kontrol eder.
7. **Teslim:** üretilenler şunlardır:
   * `output/<id>.mp4`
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
