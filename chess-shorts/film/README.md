# Film motoru: Chesslab Shorts'un standart görünümü

1080x1920, 60 fps. Görünümün kuralları `../SHORTS-STANDARDI.md` bölüm 1'dedir; bu dosya motorun nasıl kullanıldığını anlatır.

## Yeni Short

```bash
cd chess-shorts
node src/verify.js scripts/<ad>.json         # 1. senaryo doğrulanır, seslendirilir (vo/<ad>/), kelime zamanları çıkarılır (src/align.js)
cp -r film/videolar/ornek-kafes film/videolar/<ad>   # 2. sahneler (senaryo.mjs) ve görsel işaret (simge.mjs) yazılır; MOTOR_ORNEGI silinir
node film/uret.mjs <ad> --hazirla            # 3. doğrulama, oklar, hamle değerleri, kurallar, ses, kontrol kareleri (1-2 dakika)
node film/uret.mjs <ad>                      # 4. output/<ad>.mp4
node film/uret.mjs <ad> --4k                 #    ya da 4K: output/<ad>-4k.mp4 ve ondan küçültülmüş 1080p output/<ad>.mp4 (1 dakikalık video yaklaşık 2 saat)
```

Kapak: `videolar/<ad>/kapak/a.mjs` ve `b.mjs` yazılır (biçimi `kopyaci-bumerang/kapak/`, yerleşim `KAPAK-STILI.md` bölüm 3.2), sonra `VIDEO=<ad> node film/kapak.cjs [--taslak]` →
`output/<ad>-kapak-a.jpg`, `-b.jpg` ve güvenli alanı ve telefondaki raf hâlini gösteren `film/cikti/<ad>/kapak-kontrol.png` (1–2 dakika). `--referans`: ChatGPT için 2:3 örnek (`-referans.jpg`). Maskotun pozu `kapak/maskot-a.png` ve `maskot-b.png`'den alınır.

30 saniyelik video 4 çekirdekte yaklaşık 35 dakika sürer, 60 saniyelik yaklaşık 70 dakika; arka planda çalıştırılır. Yarıda kalırsa aynı
komut kaldığı yerden sürer. Senaryo ya da motor değiştiyse eski kareler kendiliğinden atılır.

Gerekenler: `npm install`, ffmpeg, Playwright, Stockfish, python3 (`numpy`, `chess`).

## Bir videonun klasörü (`videolar/<ad>/`)

| Dosya | Yazan | İçinde |
|---|---|---|
| `senaryo.mjs` | elle | sahneler, hamleler, renkler, kamera |
| `simge.mjs` | elle | görsel işaretin biçimi: `kur({ THREE, ekle, malzeme })`; istenirse `YON` (duruş açısı) |
| `isaretler.mjs` | `isaret.py` | oklar ve matta kapanan kareler (python-chess) |
| `degerler.mjs` | `deger.py` | hamle ikonları ve üstünlük çubuğu (Stockfish) |
| `kelimeler.mjs` | `kelime.cjs` | altyazı: yazı senaryodan, zaman Whisper'dan |
| `ozel.test.mjs` | elle, isteğe bağlı | yalnız bu videonun iddiaları |

## `senaryo.mjs`

* `FEN`, `SEN` (`'w'` ya da `'b'`: izleyicinin tarafı, kamera oradan bakar), `ACILIS_RENGI`
* `SIMGE = { ad, neden, ses }`: `ses` `'misina'` ya da `'metal'`. `ad` başka videoda kullanılmamış olmalı.
* `MUZIK = { hava }`: `../../muzik/README.md`'deki havalardan biri. `MUZIK = null`: müziksiz video, yalnız kanal sahibi isterse
* `SAHNE`: her öğe bir cümle. Zamanlar sahnenin başından saniyedir; bir sahnenin süresi değişince sonrası kendiliğinden kayar.

| Alan | Biçim |
|---|---|
| `sure` | sahnenin süresi |
| `ses` | `['04']`: `vo/<ad>/04.mp3`. Süre ve kelimeler kendiliğinden gelir; `['04', süre, [[kelime, başla, bitir], …]]` elle yazılmış halidir |
| `hamle` | `[no, san, nereden, nereye, kalkış, iniş, { takes, ruzgar, ikon }]`. `takes`: alınan taşın karesi, `ruzgar`: tozun aktığı boş kare, `ikon`: `'sol'`, `'sag'`, `'ust'` |
| `soz` | duvardaki söz: `[başla, bitiş, yazı]`; `-1` baştan, `99` sona kadar |
| `renk` | `[renk, başla]`: `safran`, `mor`, `zumrut`, `kobalt`, matta `bordo`. Sahnenin ilk hamlesinin karesinden yayılır; üçüncü değer başka kare |
| `isaret` | `[başla, bitiş, tür, kare, ek]`: `tehdit` (kareye kim saldırıyor), `koruma`, `kapali` (matta şahın çevresi). `ek`: boş kareye bakan taraf |
| `simge` | görsel işaret: `[kare, sağ, ön, yükseklik, başla, in, çekil, bit, ölçek]` |
| `abone` | animasyonlu ABONE OL: `[başla, bas, bit]`, videoda yalnız bir sahnede. `bas`: düğmeye basılan an (açılıştan 0,8 sn sonra), bütünü 2 sn |
| `isik` | açık hat: `[taşın karesi, başla, git, son, bit]`; hat, taştan ileri doğru aydınlanır |
| `odak` | `[başla, bitiş, kareler]`: öbür kareler hafif kararır |
| `mood` | maskot: `[başla, 'smile' \| 'smug' \| 'worried' \| 'shock' \| 'excited' \| 'neutral']` |

* `YOL`: kamera, `[sahne, saniye, [x, y, z, uzaklık, yön, yükseklik açısı, dikey kaydırma]]`. x sağa, z izleyiciye doğru artar, tahtanın ortası 0.
  Kamera kuralı ve ölçüleri: `../SHORTS-STANDARDI.md` bölüm 1, "Ekran"; `VIDEO=<ad> node film/test/kamera-olcu.mjs` eksikleri söyler.
  Bütün tahta: `[0, 0, 0, 38, ±3, 47, 0.165]`. Bir kanat: `[±1.72, 0, 0, 26, ±7, 48, 0.25]`. Yakın plan: uzaklık 9–14, açı 12–24.
* `KISALTMA`: film, `scripts/<ad>.json`'daki oyunun kısaltılmış halidir. Yeni videoda kullanılmaz; film ile doğrulanmış senaryo aynı olmalıdır.

Rok, geçerken alma ve terfi doğru oynanır. **Sınır:** bir filmde tek başlangıç pozisyonu vardır. Birden çok pozisyon gösteren bir format
("5 hızlı mat" gibi) seçilirse önce motora pozisyon geçişi eklenir.

## Motorun parçaları

- `hikaye.mjs`: zaman, kamera, taşların yolu, renkler. Her şey zamanın saf fonksiyonudur, aynı kare her zaman aynı çizilir.
- `set.mjs`, `taslar.mjs`, `alis.mjs`: stüdyo ve tahta, taşlar, taş alışı; `boya.mjs`, `ok.mjs`: kareler, oklar; `ikon.mjs`, `not.mjs`: hamle ikonları, çubuk
- `esya.mjs`: duvardaki sözler, görsel işaretin gelişi ve gidişi; `katman.mjs`, `maskot.js`: balon, hamle hapı, çubuk, maskot; `abone.mjs`: ABONE OL düğmesi
- `main.mjs`, `son.mjs`, `ciz.cjs`: kare çizimi, son renk, video; `ses.py`: ses kurgusu ("Ses C" `chesslab-video/audio/sfx.py`'den, müzik `muzik/`den)
- `model/taslar.py`: taş takımını üretir (bpy, numpy, scipy, scikit-image)
- Denetim: `chess-shorts` içinde `npm test`; tek video `cd film && VIDEO=<ad> node --test test/ortak.test.mjs`
