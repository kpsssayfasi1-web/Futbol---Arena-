# İki YouTube kanalı: Chesslab ve Tarih Tahtası

| Kanal | Klasör | Önce okunacak |
|---|---|---|
| Chesslab (satranç) | `chess-shorts/`, `uzun-stil/`, `chesslab-video/` | Bu dosya |
| **Tarih Tahtası** (tarih ve coğrafya, krem tahtaya çizim) | `tarih-tahtasi/` | **`tarih-tahtasi/CLAUDE.md`** |

İki kanal birbirinden ayrıdır. Tarih Tahtası işinde bu dosyadan yalnız "YouTube becerileri" bölümü geçerlidir; satranç formatları, takvim,
motor ve süre kuralları geçmez. Chesslab işinde `tarih-tahtasi/` kullanılmaz. İstek hangi kanal için belli değilse sorulur.

# Chesslab: YouTube satranç kanalı

Buradan aşağısı, "YouTube becerileri" bölümü dışında, yalnız Chesslab içindir. Shorts `chess-shorts/`, uzun videolar
`uzun-stil/` klasöründe (eski stil: `chesslab-video/`). Kanal sahibiyle Türkçe, sade bir dille konuş; teknik ayrıntı yerine neyin hazır olduğunu söyle.

## YouTube becerileri: kesin kural (25 Aralık 2026, kanal sahibinin kararı)

**YouTube ile ilgili her işte `yt-*` becerileri kendiliğinden kullanılır; kanal sahibinin hatırlatması beklenmez.** Chesslab,
Tarih Tahtası ve bundan sonra kurulacak bütün kanallar için geçerlidir: kanal kurma, konu, senaryo, başlık, kapak, açıklama,
Short, kurgu ve yayın sonrası. İşin adımına uyan beceri, o adıma başlamadan **önce** Skill aracıyla açılır:

| Adım | Beceri |
|---|---|
| Niş, konu ve rakip araştırması | `yt-viral` |
| Haftalık ya da aylık plan | `yt-plan` |
| Senaryo, açılış cümlesi | `yt-script` (Chesslab'de ardından `dopamin`) |
| Başlık ve kapak | `yt-package` |
| Açıklama, etiketler | `yt-seo` |
| Uzun videonun bölümleri | `yt-chapters` |
| Uzun videodan Short çıkarma | `yt-shorts` |
| Kanal sahibinin kendi ses ya da görüntü kaydı | `yt-edit` |
| Yayın sonrası: izlenme eğrisi, yorumlar, kanalın geneli | `yt-retention`, `yt-comment`, `yt-audit` |

**Sıra (her becerinin açıldığı an):**
1. Konu belli değilse `yt-viral`.
2. Senaryodan önce `yt-script`. Senaryo işinde ilk açılan beceri budur.
3. Senaryo **yazılıp bittikten sonra** `dopamin`. Ortada yazılmış senaryo yokken açılmaz.
4. Senaryo onaylanınca `yt-package`, `yt-seo`, uzun videoda `yt-chapters`.

Teslimde hangi becerilerin kullanıldığı tek satırda söylenir. Bir beceri açılamazsa bu da söylenir.

**Çelişkide sıra:** kanal sahibinin o anki isteği, kanalın kendi kuralları (bu dosya ve kanalın kural dosyaları), en son `yt-*`.
- **Ses dosyası:** beceriler `~/.claude/youtube/voice.md` ister; onun yerine `kanal-sesi/<kanal>.md` okunur, kullanıcıdan üç video
  istenmez. Yeni kanal kurulurken önce aynı başlıklarla `kanal-sesi/<kanal>.md` yazılır.
- **Puanlar İngilizceye göre:** `hookscore.py` ve `title.py` Türkçe kelimeleri tanımaz. Açılış cümlesi, İngilizce çevirisiyle ve
  yalnızca seçenekleri karşılaştırmak için puanlanır; puan için cümle bozulmaz. `title.py`'nin uzunluk uyarısı Türkçede de geçerlidir.
  `yt-edit` ve `yt-chapters` Türkçe dolgu sözlerini ve konu değişimini kaçırabilir, çıktısı elle gözden geçirilir.
- **Süre:** becerideki dakikada 150 kelime İngilizce içindir; süre kanalın kendi ölçümüyle bulunur.
- **Soru ve çağrı:** becerilerin istediği kapanış çağrısı Chesslab'de yazılmaz. "Ship it, or change it?" sorusu Türkçe sorulur;
  kanal kuralının onay beklemeden ilerlemeyi söylediği yerde sorulmaz.
- Hiçbir beceri yayın yapmaz ve kanala bir şey göndermez.

Kaynak ve sürüm: `.claude/skills/yt-script/kaynak/KAYNAK.md`.

## Güncel plan (14 Aralık 2026 – 10 Ocak 2027)

İkinci kanal Tarih Tahtası'nın planı `tarih-tahtasi/` klasöründedir.
Chesslab için geçerli strateji, format dağılımı (deney %40, ders %35,
Türk satranç hikâyeleri %25), tempo, kapak kuralları ve 4 haftalık takvim `chess-shorts/DEVIR-NOTU.md` dosyasında.
Her oturumda önce onu, sonra `chess-shorts/YAYIN-PLANI.md`'yi oku (13 Aralık'ta güncellenen takvim, saatler, yeni
başlıklar). Aşağıdaki eski kurallarla çelişen yerde (yayın günleri, günde en fazla 1 Short, izleyiciye soru) bu iki
dosya geçerlidir. Hikâye videolarının hamleleri `chess-shorts/pgn/` klasöründeki gerçek kayıtlardan alınır; yeni
kayıtlar Lichess yayınlarından (`https://lichess.org/api/broadcast/<id>.pgn`) çekilir.

## Oturum başlangıcı

Kullanıcı **"Chesslab için shorts videosu yapalım."** (ya da benzeri) yazınca soru sorma, doğrudan başla:

0. **Önce `chess-shorts/SHORTS-STANDARDI.md`'yi oku (31 Aralık 2026, kanal sahibinin kararı):** her yeni Short **film tarzında**
   üretilir: `chess-shorts/film/` motoru, referans `film/videolar/olta-tuzagi/`. Her bölüm ayrı renk, koyu kırmızı yalnız matta;
   tek satır balon, kelimeye oturan hamleler. **Her Short'un konudan çıkan, daha önce kullanılmamış bir görsel işareti olur**
   (Olta Tuzağı'nda olta iğnesi). **Kamera Olta Tuzağı'ndaki gibi önemli yerlerde yaklaşır ve açı değiştirir**, uzaktan ve tepeden seyretmez; kalite hep önce gelir (1 Ocak 2027). Videonun içinde bir kez, maskotun kartından açılan sessiz, animasyonlu ABONE OL düğmesi çıkar. Eski krem masalı görünüm **silinmez** (31 Aralık 2026, kanal sahibinin kararı): iki stil
   izleyicilere oylatılacak, sonuca göre geri dönülebilir (`SHORTS-STANDARDI-ESKI.md`); o zamana kadar yalnız kanal sahibi isterse kullanılır. Kapaklar: `KAPAK-STILI.md` bölüm 3.2.
   **Senaryoyu ve kurguyu `chess-shorts/SENARYO-VE-KURGU.md`'ye göre yaz (29 Aralık 2026, kanal sahibinin kararı):** Shorts
   ve uzun videonun anlatım sırası, kalıpları ve sesten önceki kontrol listesi oradadır; bu konuda çelişen yerde o geçerlidir.
   **Anlatım dili (30 Aralık 2026, kanal sahibinin kararı, Shorts ve uzun video; kanalın tek anlatım dili):** tek anlatıcı
   maskot, gündelik dille anlatır; yerinde mizah, zekice dönüş ve argo var, küfür yok; taşlar ve rakip konuşmaz (aynı
   dosya, bölüm 1A). Eski anlatım tarzları kaldırıldı. Shorts soru ya da çelişkiyle açılır, sonuç sona
   saklanır (aynı dosya, bölüm 2A). **Hamleler çok basit olmaz (30 Aralık 2026, kanal sahibinin kararı):** konu seçilirken önce
   `node src/mekanik.js` ile ölçülür, puan izleyicinin düzeyine yetmiyorsa başka oyun ya da pozisyon seçilir (bölüm 2B).
   **Hamleler gerçekçi olur (30 Aralık 2026, kanal sahibinin kararı, atlanmaz):** iki tarafın her hamlesini gerçek bir insan oynar mı diye
   `node src/gercekcilik.js` ile puanla; 10 üzerinden 6'nın altında tek hamle bile kalmaz (bölüm 2C).
   **Her videonun (Shorts ve uzun) arka planında konuya göre seçilmiş müzik olur (29 Aralık 2026, kanal sahibinin kararı):**
   `muzik/README.md`. Müziği biz besteleriz (`muzik/bestele.py`), hazır parça ve yapay zekâ müzik modeli kullanılmaz.
   Müzik profesyonel duyulur, sahnenin duygusuna uyar ve en alt ses düzeyinde kalır (30 Aralık 2026, kanal sahibinin kararı).
   Orkestra ve opera havası yok; havayı sen seç, sorma. Uzun videoda onaylı üç parça kullanılır: Meydan, İntikam, Baskın (1 Ocak 2027).
1. `chess-shorts/FORMATLAR.md` (format havuzu, seçim kuralları, ev kuralları), `chess-shorts/GECMIS.md` ve
   `chess-shorts/YAYIN-PLANI.md` (takvim, hafta konusu, kredi bütçesi) dosyalarını oku.
2. Havuzdan bir format ve konu seç. **%20 ders, %80 normal video:** ardışık her 5 Shorts'tan en fazla 1'i ders
   formatı, gerisi normal formatlar (hikâye, sürpriz, gerilim; tür FORMATLAR.md tablosunda). İzleyiciye soru
   sorulabilir, "DÜŞÜN" sayacı yok. Son 3 videonun formatını ve işlenmiş konuları tekrar etme. Toplu üretimde en az 2 Shorts
   haftanın konusundan olsun ve `youtube.relatedVideo` alanına o haftanın uzun videosu yazılsın.
3. Seçtiğin formatı ve konuyu tek cümleyle söyle, onay beklemeden üretime geç.
4. Teslim: doğrulama raporu (`dogrulama/<id>.md`, hatasız), video, kapak, YouTube bilgileri (3 başlık, açıklama, hashtag'ler, etiketler, sabit yorum).
   **Kapakları Claude üretir (1 Ocak 2027, kanal sahibinin kararı):** her videoda iki bitmiş kapak (A/B) özenle hazırlanıp dosya olarak gönderilir;
   kanal sahibine kapak prompt'u verilmez, yalnız kendisi isterse verilir. Shorts kapağı: `chess-shorts/KAPAK-STILI.md` bölüm 3.2. **Yerleşim (2 Ocak 2027,
   kanal sahibinin kararı, kalıcı):** yazı çok büyük, maskot çok büyük ve arkasında yumuşak ışık; yazı, logo ve yüz, YouTube'un rafta bastığı başlığın üstünde
   kalır (1080x1920 kapakta y 1480'in üstü); kapak yazısı videonun başlığını tekrar etmez. Elleri görünür, yüz ifadesi ve hareketi konuya göre değişir.
   `GECMIS.md`'ye satır ekle (ekran başlığı ve 3 YouTube başlığıyla), `npm test` çalıştır, commit edip `main`'e gönder.

Kullanıcı formatı ya da konuyu söylerse onu kullan.

Kullanıcı **"Chesslab için uzun video yapalım."** yazınca önce `chess-shorts/UZUN-VIDEO-STANDARDI.md`'yi oku
(1 Ocak 2027, kanal sahibinin kararı: bütün uzun videolar onaylı "Budapeşte Tuzağı" demosunun görsel stiliyle, `uzun-stil/`
motoruyla yapılır). Eski lacivert 3B stil **silinmez** (`UZUN-VIDEO-STANDARDI-ESKI.md`, `chesslab-video/`): birkaç video sonra iki stil
izleyicilere oylatılabilir; kanal sahibi söyleyene kadar durur, yalnız o isterse kullanılır. Sonra aynı şekilde başla, ama uzun video formatlarından
(6, 29–42) seç, FORMATLAR.md'deki "Uzun videolar" kurallarına ve senaryoda `chess-shorts/SENARYO-VE-KURGU.md` bölüm 4–5'e uy:
selamlama ve yöntem anlatan giriş yok, sıralamada ilk madde 12. saniyeden önce, her bölümde bir dönüş, sonda özet yok.

**Uzun video süresi (30 Aralık 2026, kanal sahibinin kararı): en az 8 dakika kuralı kalktı; video, en iyi hâli ne kadarsa o kadardır.**
Süre 8 dakikanın çok altına da düşmesin: konu ve bölümler buna yetecek zenginlikte seçilir (ara reklam 8:00'de açılır),
ama süreyi tutturmak için cümle, sahne ya da bölüm eklenmez. 7 dakikanın altında araçlar yalnızca uyarır, video yine
üretilir; uyarı çıkarsa eksik kalan gerçek içerik var mı diye bir kez bakılır.

## Kısa kurallar (ayrıntısı FORMATLAR.md'de)

- **Motor:** Shorts, uzun videodan kesilenler dahil, three.js ile `chess-shorts/film/`'de (31 Aralık 2026); uzun videolar Blender ile
  `uzun-stil/`'de çizilir (1 Ocak 2027, kanal sahibinin kararı). Eski uzun video stili `chesslab-video/` three.js motorudur (`src/engine3.js`, varsayılan; eski WebGL2 motoru yalnızca `--engine old` ile eski bir
  videoyu yeniden üretmek için). Yeni videoda 2B ya da eski WebGL2 motoru kullanılmaz.
- Varsayılan olarak her seferinde tek video; kullanıcı tek mesajda birden fazla isterse hepsini yap; toplu üretimde her
  video farklı formattan olur.
- **Tekrar yok:** konu seçmeden önce `GECMIS.md`'deki konulara ve başlıklara bak; aynı konu, mat deseni ya da ana fikir
  başka kılıkta yeniden işlenmez. `verify.js` aynı başlangıç pozisyonunu, ekran başlığını ya da YouTube başlığını başka
  bir senaryoda bulursa hata verir (bilerek eski pozisyonları toplayan derleme videoda `"verify": { "allowRepeat": true }`).
- **Shorts'ta süre kuralı yok (18 Aralık 2026, kanal sahibinin kararı): anlatım ne kadar sürüyorsa video o kadardır; süreyi tutturmak için cümle, sahne ya da duraklama eklenmez, çıkarılmaz.** Uzun video yatay, dolgusuz; süresi en iyi hâli ne kadarsa o kadar (30 Aralık 2026). Yayın takvimi ve kredi bütçesi `YAYIN-PLANI.md`'de.
- Oyunlar açılıştan, gerçek maçtan ya da etütten kurulur ve Stockfish ile (derinlik ≥ 24) doğrulanır; hamleler `chess.js` ile geçerli olmalı.
- **Hata payı yok:** her video `node src/verify.js scripts/<id>.json` ile hamle hamle doğrulanır (hamleler, matlar,
  anlatımdaki "tek kare / çifte şah / d6'daki piyon" iddiaları, Stockfish'e göre en iyi hamleler). `render.js` bunu
  kendisi çalıştırır ve tek hata varsa video üretmez. Seslendirmeden önce doğrula; kontrol karelerine gözle de bak.
- **Senaryonun son kontrolü Dopamin (24 Aralık 2026, kanal sahibinin kararı):** Shorts ve uzun video senaryosu doğrulamadan
  geçince, seslendirmeden hemen önce `dopamin` skill'iyle (`.claude/skills/dopamin`) taranır: izleyicinin sıkılıp
  kaydırabileceği yerler zaman koduyla bulunur ve düzeltilir. **Çelişen yerde kanal kuralları geçerlidir:**
  abartı kelimesi, "görsel şok", dolgu cümle ve süreyi uzatmak için ekleme yapılmaz. Metin ya da hamle değiştiyse `verify`
  yeniden çalıştırılır. Adımlar: `SHORTS-STANDARDI.md` bölüm 3, `UZUN-VIDEO-STANDARDI.md` bölüm 4.
- **Anlatım dili:** yalnız `chess-shorts/SENARYO-VE-KURGU.md` bölüm 1A (ders ve normal formatlarda aynı).
- **Kurgu kuralları (FORMATLAR.md, "Shorts kuralları"):** ilk cümle Shorts'ta soru/çelişki kurar (sonuç söylenmez), uzun
  videoda sonucu/çelişkiyi söyler; ilk kare oyunun başladığı dolu tahtadır (başa sarma yok);
  %60 civarında kıvrım; her cümle ekranda bir değişiklik, 3–4 sn'den uzun durgunluk yok; vurgudan önce 0,5 sn sessizlik;
  video doruk anında biter, sesli "abone ol" ve özet yok. İzleyiciye soru
  serbesttir, cevabı videoda verilir.
  Program bunları uygular (`src/narration.js`): `verify.js` kural dışı anlatımı hata sayar (geniş zaman uyarıdır,
  bilerek kullanılırsa sahneye `"lintOk": ["tense"]`), `render.js` 4 sn'den uzun durgunluk varsa video üretmez.
  Yeni Shorts'ta ilk kare dolu, balon söylenen cümleyi kelime kelime ve **tek satırda** gösterir (17 Aralık 2026: ikinci
  satıra taşmaz; parça karta sığdığı kadar kelime alır, kelime hızı seslendirmenin gerçek zamanlarıdır), video doruk anında biter (film tarzında
  kapanış yazısı da yok); `"cta"` sahnesi yazılmaz. 14 Aralık'tan önceki videolar eski
  görünümüyle kalır.
- **Whisper (`src/align.js`):** `render.js` her seslendirmeyi Whisper'dan geçirir: altyazı gerçek kelime zamanlarıyla
  akar (`vo/<id>/NN.words.json`, depoya girer) ve ses metinden saparsa (kelimelerin %85'inden azı duyulursa) uyarı
  çıkar; o sahnenin sesi yeniden üretilmeden video yayınlanmaz.
- Seslendirme: ElevenLabs, ses **Batuhan Altınova – Warm** (`vwmWyMlmlJtiiXeCVRKn`; 17 Aralık 2026'da kanal sahibi kalıcı yaptı,
  kendi sesini klonlayana kadar değişmez), model `eleven_v4`, sahne başına tek üretim,
  **minimal duygu** (senaryoya `style` yazma; varsayılan `minimal`): satır başına en fazla bir hafif etiket,
  fısıltı ve aşırı heyecan yok. `node src/tts.js scripts/<id>.json --generate`.
  **Seslendirme metni hafif duygulu verilir (1 Ocak 2027, kanal sahibinin kararı):** `[curious]`, `[slightly amused]`, `[serious]`,
  `[warmly]`; aşırı duygu yok. Referans: `uzun-stil/senaryo/beyaz_hile_ses.txt` ve `chesslab-video/senaryo/seslendirme_st.md`.
  API "402 / Free users cannot use library voices" verirse (ücretsiz plan) aynı ses ve modelle ElevenLabs bağlayıcısının
  `creative_generate_speech` aracı kullanılır (sahne başına bir üretim, metin `node src/tts.js scripts/<id>.json` çıktısından),
  sesler `vo/<id>/NN.mp3` olarak indirilir.
  Kanal sahibi sesi ElevenLabs'te kendisi üretip tek ya da birkaç parça hâlinde gönderirse:
  `node src/splitvo.js scripts/<id>.json parca1.mp3 [parca2.mp3 ...]` sesi Whisper ile sahnelere böler (`vo/<id>/NN.mp3`). Ücretsiz planın kredisi düzenli yayına yetmez ve ticari kullanım hakkı yoktur;
  bunu kanal sahibine hatırlat.
- Ekrandaki metinle okunuşu farklı olması gereken satırlarda (yıllar, kısaltmalar) sahneye `"tts"` alanı yazılır.
  Bir cümle çıkarılacaksa ses yeniden üretilmez, mevcut ses kırpılır.
- `"pause"` yalnızca anlatım için kullanılır (vurgudan önce ~0,5 sn, mattan sonra en fazla 1 sn); süreyi uzatmak için eklenmez.
- Teslim edilen video ve kapaklar `output/` altındadır ve depoya girmez; kanal sahibine dosya olarak gönderilir. Sesler
  (`vo/`) depoda olduğu için video kredi harcamadan yeniden üretilebilir.
- Görsel değişiklikleri kanal sahibi kısa bir demo videodan ya da örnek görsellerden seçer; büyük görsel değişikliği
  uygulamadan önce demo göster.
- **Eski Shorts görünümü (14–31 Aralık 2026 arasındaki videolar, FORMATLAR.md ev kuralı 16; yeni Short'ta `SHORTS-STANDARDI.md` geçerli):** referans Short'taki
  masa düzeni, kanalın kendi "lab" stiliyle: üstte mavi-gri duvar bandında buzlu cam altyazı (söylenen kelime altın),
  krem masa, tahta ekranı doldurur, taşlar gerçek oranlarda. Kamera **orta hareketli** (her hamlede biraz farklı açı,
  yaylı ve yumuşak, sert kesme yok; bundan fazla artırılmaz), hamleler yavaş (taş 0,56 sn'de gider). Senin hamlen mavi,
  rakibinki mercan. Tehdit ve şahta taş kırmızıya boyanmaz: saldıran taştan kızgın "fitil" hattı, kızaran kare; şahta
  şok dalgası ve kısa titreme. Taşlarda gerçek satranç hamle simgeleri (kitap, ★, !!, !, ?!, ?, ??…; Stockfish ve
  Lichess açılış veritabanına göre otomatik). Sağ üstte sunucu maskot kartı (dudak senkronu, simgelere tepki).
  Tahtalar `adacayi`/`ceviz`/`arduvaz`, taşlar `klasik`/`ahsap`/`modern` (`board`, `pieces`; `renderer3d/looks.json`);
  taşlar tahtadan ayrışmalı. Aşağıdaki 2B kuralları eski videolar ve `"renderer": "2d"` içindir.
- (2B) Ekranda üstte yalnızca başlık, altında formatın adı (`subtitle`, ör. "Taktik Motif Dersi") büyük harfle çıkar;
  kapak çipi de format adıdır. "Ders 1", "Ders 2" gibi numaralar hiçbir yerde (başlık, kapak, YouTube başlığı,
  anlatım) kullanılmaz. Sol üstte logo ve altında küçük, saydam "CHESSLAB" yazısı.
- Mat anında şah devrilmez/dönmez (2B ve 3B). 3B'de şahın karesi kırmızı, kamera tahtanın tamamını gösterir ve
  kurdeleli altın çerçeveli "ŞAH MAT" amblemi ekrana çarparak girer. 2B'de: şah yerinde griye döner, karesi kırmızılaşır. Kamera (uzaksa önce mat eden taşa) şaha
  yakınlaşır; "ŞAH MAT" tahtanın altındaki sonuç çubuğunda animasyonla çıkar, tahtanın ortasına yazı gelmez.
- **Kanal adı Chesslab (25 Aralık 2026, kanal sahibinin kararı):** kanalın YouTube adı artık "Chesslab". Sohbette, anlatımda,
  başlık, açıklama ve sabit yorumda hep **Chesslab** yazılır ve söylenir ("Chess Lab" ve "ChessLab" değil). Ekranda, logoda,
  banner'da ve filigranda büyük harfle **CHESSLAB** ("CHESS LAB" değil). Yayınlanmış videoların kayıtları (`yayin/`, `scripts/`,
  `GECMIS.md`) yayınlandığı günkü hâliyle kalır.
- **YouTube bilgileri (25 Aralık 2026, kanal sahibinin kararı; Shorts ve uzun videoların hepsinde):** hashtag'lerde `#short` ve
  `#shorts` olmaz; etiketlerde her zaman "satranç nasıl oynanır" bulunur; açıklamada piyon emojisi (♟️) ve font satırı olmaz.
  `verify.js` ve `npm test` denetler (FORMATLAR.md, ev kuralı 8).
- (Eski Shorts görünümü) Tahta teması ve taş seti her videoda Claude seçer (formata ve havaya uygun; temalar: ceviz, mermer, bordo, lavanta, neon,
  kitap diyagramı, mercan karo, arduvaz, lacivert-altın, zümrüt, okyanus; taşlar: cburnett, merida, mpchess, celtic).
  Son hamle rengi tahtaya göre otomatik değişir; önemli tehditlerde `"threat"` ile taş kısa titrer (FORMATLAR.md, ev kuralı 12).
- (Eski Shorts görünümü ve uzun video) Ok renklerinin sabit anlamı var: kırmızı saldırı/tehdit, yeşil iyi hamle/koruma, mavi plan, sarı dikkat; oklar anlatımla
  aynı anda çizilir (`arrowsAt`). `verify.js` denetler (FORMATLAR.md, ev kuralı 13).
- (Eski Shorts görünümü) Hamle animasyonları: asıl anlarda ışık hüzmesi (`beams`), parlayan hat (`lanes`) ve spot ışığı (`spotlight`), okların
  renk anlamıyla; bir videoda 3–5 an. 2B'de kamera eğilmez; 3B'de aynı ışıklar tahta yüzeyinde (FORMATLAR.md, ev kuralı 14).
- (Eski Shorts görünümü) Kamera ve etiketler (FORMATLAR.md, ev kuralı 15): önemli anda yaklaşma (`focus`), yeni pozisyona
  kareye dalarak geçiş (`dive`), tahtanın üstünde bölüm etiketi (`tag`) ve altyazıda yeşil anahtar kelime (`keywords`).

## Kurulum (her yeni oturumda bir kez)

```bash
cd chess-shorts
npm install
sudo apt-get install -y stockfish   # ffmpeg ve Chromium ortamda hazır
python3 -m venv .venv && .venv/bin/pip install faster-whisper chess   # Whisper: altyazı ve ses kontrolü; chess: gerçekçilik ölçümü
python3 -m pip install numpy chess   # film motoru: ses, oklar, hamle değerleri
```

Gerçekçilik ölçümünün Maia-2 modeli (93 MB) ilk kullanımda indirilir ve imzası denetlenir. Whisper modeli (medium, ~1,5 GB) ilk kullanımda indirilir; ortamın ağında xethub kapalı olduğu için `src/align.py`
indirmeyi `HF_HUB_DISABLE_XET=1` ile yapar. Kurulum yapılmazsa video yine üretilir, altyazı zamanları tahmin edilir.
