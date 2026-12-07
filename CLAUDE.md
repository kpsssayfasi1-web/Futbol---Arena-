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
(6, 29–36) seç ve FORMATLAR.md'deki "Uzun videolar" kurallarına uy: en az 8 dakika (ara reklam için; hedef 8–12), ilk 30 saniyede en
çarpıcı an ve vaat, selamlama yok, 4–8 bölüm, her bölüm sonunda köprü cümlesi.

## Kısa kurallar (ayrıntısı FORMATLAR.md'de)

- Varsayılan olarak her seferinde tek video; kullanıcı tek mesajda birden fazla isterse hepsini yap.
- Shorts 55–60 sn (en fazla 65); uzun video yatay, **en az 8 dk** (ara reklam için; hedef 8–12). Yayın takvimi ve kredi bütçesi `YAYIN-PLANI.md`'de.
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

## Kurulum (her yeni oturumda bir kez)

```bash
cd chess-shorts
npm install
sudo apt-get install -y stockfish   # ffmpeg ve Chromium ortamda hazır
```
