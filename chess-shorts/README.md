# Satranç Shorts Üretici

Senaryo dosyasından (JSON) 1080x1920, 30 fps, seslendirmeli YouTube Shorts videosu üretir.

**Ekranda neler var:** animasyonlu kanal maskotu (mimikler, göz kırpma, sese göre ağız hareketi) ·
kelime kelime açılan konuşma balonu (vurgulu kelimeler) · Stockfish ile hesaplanan, kayan değerlendirme barı ·
taşların süzülerek oynaması, alma efekti, şah parlaması, mat olan şahın devrilmesi ·
`!!` `!` `★` `!?` `?!` `?` `??` rozetleri ve "MUHTEŞEM / BÜYÜK HATA" etiketleri ·
oklar ve kare vurguları · PAT!/MAT! damgaları · geri sayım · geri sarma · konfeti · kamera zoom ·
hamle şeridi · "Takip et" kapanışı · telifsiz, kodla üretilmiş ses efektleri ve fon.

## Kurulum

```bash
cd chess-shorts
npm install
sudo apt-get install -y stockfish ffmpeg   # Stockfish ve ffmpeg gerekli
# Chromium için: npx playwright install chromium   (bu ortamda hazır)
```

## Kullanım

```bash
node src/render.js scripts/saavedra.json                 # -> output/saavedra.mp4
node src/render.js scripts/englund.json --name "KANAL ADI" --handle @kanaliniz
node src/render.js scripts/saavedra.json --stills 3,20,45 # sadece kontrol kareleri (PNG)
node src/render.js scripts/x.json --music none            # fon müziği kapalı (veya --music muzik.mp3)
npm test
```

Önizleme: render bir kez çalıştıktan sonra `renderer/index.html?video=saavedra` dosyasını tarayıcıda aç
(oynat/ileri sar).

## Seslendirme

* `seslendirme/<video>.md` — her satırın zamanı, tonu ve ElevenLabs'e verilecek etiketli metni.
* Ses dosyalarını `vo/<video>/01.mp3, 02.mp3 ...` olarak koy. Varsa sahne süreleri sese göre ayarlanır,
  maskotun ağzı sesin şiddetine göre hareket eder. Yoksa okuma hızına göre tahmini süre kullanılır.
* `node src/tts.js scripts/<video>.json` — TTS komutlarını listeler (kare adları "ce sekiz" diye okunur).

## Yeni video yazmak

`scripts/` içindeki dosyaları kopyala. Sahne alanları:

| Alan | Açıklama |
|------|----------|
| `say` | Seslendirme metni (konuşma dili; kareleri `c8` yazabilirsin) |
| `caption` | Balondaki yazı. `*vurgu*` sarı işaretlenir. Notasyon Türkçe: Ş V K F A |
| `mood` | `neutral smile excited shock think smug worried sad` (maskot + ses tonu) |
| `move` / `moves` | İngilizce SAN (`Nf3`, `c8=R`); chess.js ile doğrulanır |
| `glyph` | Son hamleye rozet: `!!` `!` `★` `!?` `?!` `?` `??` |
| `arrows` | `[["c8","a8","red"]]` — renkler: green red yellow blue |
| `highlights` | `[["c6","green"]]` |
| `banner` | `{"text":"PAT!","color":"red"}` (red gold green blue) |
| `fx` | `["shake","flash","confetti"]` |
| `zoom` | `{"square":"c8","scale":1.15}` |
| `timer` | Saniye cinsinden "durdur ve düşün" sayacı |
| `mark` / `goto` | Pozisyonu işaretle / oraya geri sar (alternatif varyant göstermek için) |
| `cta` | `true` ise kapanış "Takip et" kartı |
| `tts` | Seslendirme komutunu elle yazmak için (isteğe bağlı) |

Başlık seviyesinde: `title`, `subtitle`, `fen`, `orientation` (white/black), `theme` (walnut/emerald/ocean),
`pieceSet` (cburnett/merida/chessnut), `channel: {name, handle}`.

## Lisanslar

* Taşlar: cburnett ve merida (GPLv2+), chessnut (Apache 2.0) — Lichess deposundan. Video açıklamasına
  "Satranç taşları: Colin M.L. Burnett (cburnett), GPLv2+" gibi bir atıf eklemen önerilir.
* Font: Poppins (SIL OFL) — `assets/fonts/OFL-Poppins.txt`.
* Ses efektleri ve fon: bu projede kodla üretilir, telif yok.
