# Chess Lab: YouTube satranç kanalı

Bu depo "Chess Lab" YouTube kanalının Türkçe satranç Shorts videolarını üretir. Bütün proje `chess-shorts/`
klasöründe. Kanal sahibiyle Türkçe, sade bir dille konuş; teknik ayrıntı yerine neyin hazır olduğunu söyle.

## Oturum başlangıcı

Kullanıcı **"Chess Lab için shorts videosu yapalım."** (ya da benzeri) yazınca soru sorma, doğrudan başla:

1. `chess-shorts/FORMATLAR.md` (format havuzu, seçim kuralları, ev kuralları), `chess-shorts/GECMIS.md` ve
   `chess-shorts/YAYIN-PLANI.md` (takvim, hafta konusu, kredi bütçesi) dosyalarını oku.
2. Havuzdan bir format ve konu seç. **%20 ders, %80 normal video:** ardışık her 5 Shorts'tan en fazla 1'i ders
   formatı, gerisi normal formatlar (hikâye, sürpriz, gerilim; tür FORMATLAR.md tablosunda). İzleyiciye soru ve
   "DÜŞÜN" sayacı yok. Son 3 videonun formatını ve işlenmiş konuları tekrar etme. Toplu üretimde en az 2 Shorts
   haftanın konusundan olsun ve `youtube.relatedVideo` alanına o haftanın uzun videosu yazılsın.
3. Seçtiğin formatı ve konuyu tek cümleyle söyle, onay beklemeden üretime geç.
4. Teslim: doğrulama raporu (`dogrulama/<id>.md`, hatasız), video, kapak, YouTube bilgileri (3 başlık, açıklama, hashtag'ler, etiketler, sabit yorum).
   `GECMIS.md`'ye satır ekle, `npm test` çalıştır, commit edip `main`'e gönder.

Kullanıcı formatı ya da konuyu söylerse onu kullan.

Kullanıcı **"Chess Lab için uzun video yapalım."** yazınca aynı şekilde başla, ama uzun video formatlarından
(6, 29–42) seç ve FORMATLAR.md'deki "Uzun videolar" kurallarına uy: ilk 30 saniyede en çarpıcı an ve vaat,
selamlama yok, 4–8 bölüm, her bölüm sonunda köprü cümlesi.

**Uzun video süresi:** video en etkili hâli kadar sürer. Ara reklam 8 dakikada açıldığı için olabildiğince 8 dakika
ve üstü hedeflenir: konu ve bölümler 8+ dakikayı dolduracak zenginlikte seçilir. Ama 8 dakika kesin şart değildir;
anlatım 5–6 dakikaya sığıyorsa gereksiz cümle ya da bölümle uzatılmaz (alt sınır yaklaşık 5 dakika).

## Kısa kurallar (ayrıntısı FORMATLAR.md'de)

- Varsayılan olarak her seferinde tek video; kullanıcı tek mesajda birden fazla isterse hepsini yap.
- Shorts 55–60 sn (en fazla 65); uzun video yatay, olabildiğince 8 dk ve üstü ama dolgusuz (en az ~5 dk). Yayın takvimi ve kredi bütçesi `YAYIN-PLANI.md`'de.
- Pozisyonlar özgün kurgulanır ve Stockfish ile (derinlik ≥ 24) doğrulanır; hamleler `chess.js` ile geçerli olmalı.
- **Hata payı yok:** her video `node src/verify.js scripts/<id>.json` ile hamle hamle doğrulanır (hamleler, matlar,
  anlatımdaki "tek kare / çifte şah / d6'daki piyon" iddiaları, Stockfish'e göre en iyi hamleler). `render.js` bunu
  kendisi çalıştırır ve tek hata varsa video üretmez. Seslendirmeden önce doğrula; kontrol karelerine gözle de bak.
- Anlatım ders formatlarında eğitici ve adım adım, normal formatlarda hikâye gibi ("ders" sözü yok, kapanış "Daha fazlası için abone ol."); ikisinde de sakin; dolgu cümle, malzeme sayımı, "bu pozisyonu ben kurdum" ve mat sonrası özet yok.
- İzleyiciye soru yok; kapanış ve sabit yorum düz cümle.
- Seslendirme: ElevenLabs, ses `vwmWyMlmlJtiiXeCVRKn`, model `eleven_v4`, sahne başına tek üretim,
  **minimal duygu** (senaryoya `style` yazma; varsayılan `minimal`): satır başına en fazla bir hafif etiket,
  fısıltı ve aşırı heyecan yok. `node src/tts.js scripts/<id>.json --generate`.
- Ekranda üstte yalnızca başlık, altında formatın adı (`subtitle`, ör. "Taktik Motif Dersi") büyük harfle çıkar;
  kapak çipi de format adıdır. "Ders 1", "Ders 2" gibi numaralar hiçbir yerde (başlık, kapak, YouTube başlığı,
  anlatım) kullanılmaz. Sol üstte logo ve altında küçük, saydam "CHESSLAB" yazısı.
- Mat anında şah devrilmez/dönmez: yerinde griye döner, karesi kırmızılaşır. Kamera (uzaksa önce mat eden taşa) şaha
  yakınlaşır; "ŞAH MAT" tahtanın altındaki sonuç çubuğunda animasyonla çıkar, tahtanın ortasına yazı gelmez.
- Kanal adı ekranda, logoda, banner'da ve filigranda her zaman birleşik yazılır: **CHESSLAB** ("CHESS LAB" değil).
- Tahta teması ve taş seti her videoda Claude seçer (formata ve havaya uygun; temalar: ceviz, mermer, bordo, lavanta, neon,
  kitap diyagramı, mercan karo, arduvaz, lacivert-altın, zümrüt, okyanus; taşlar: cburnett, merida, mpchess, celtic).
  Son hamle rengi tahtaya göre otomatik değişir; önemli tehditlerde `"threat"` ile taş kısa titrer (FORMATLAR.md, ev kuralı 12).
- Ok renklerinin sabit anlamı var: kırmızı saldırı/tehdit, yeşil iyi hamle/koruma, mavi plan, sarı dikkat; oklar anlatımla
  aynı anda çizilir (`arrowsAt`). `verify.js` denetler (FORMATLAR.md, ev kuralı 13).

## Kurulum (her yeni oturumda bir kez)

```bash
cd chess-shorts
npm install
sudo apt-get install -y stockfish   # ffmpeg ve Chromium ortamda hazır
```
