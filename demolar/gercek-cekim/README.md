# "Gerçek Çekim" stil demosu (22 Aralık 2026)

`altin-yagmuru` Short'unun (Levitsky – Marshall, Breslau 1912, 23...Vg3!!) 28,6 saniyelik görsel stil denemesi.
Dikey 1080×1920, 30 fps, kesintisiz döngü. Kanal sahibi onaylayana kadar standart değildir; `SHORTS-STANDARDI.md` geçerlidir.

**Fikir:** oyun fragmanı değil, gerçek bir tahtanın kamerayla çekilmiş hâli.

- Görünüm sabit: ceviz ve akçaağaç tahta, tek sıcak lamba, sığ netlik, arkada netlik dışı salon ışıkları.
- Konuya göre yalnızca sahnedeki olay değişir (bu videoda altın yağmuru).
- İşaretler neon değil: saldıran taş kıpırdar ve ince bir çizgi çıkar; mat karesi kızarır.
- Maskot, tek satır balon, CHESSLAB yazısı ve söylenen kelimenin altın olması aynen durur.
- Müzik yok. Seslendirme mevcut kayıttır (`assets/vo`); 02, 06, 07, 08 ve 11. cümleler demoya alınmadı.

| Dosya | İş |
|---|---|
| `story.mjs` | Hamleler, zamanlar, geri sarmalar, kamera |
| `fizik.mjs` | 150 sikkenin gerçek çarpışma benzetimi (Rapier) |
| `main.mjs` | three.js çizimi; her kare 12 alt karenin ortalaması |
| `hud.mjs` | Maskot, balon, etiketler; `wide=1` ile yatay düzen |
| `doku.py` | Ahşap ve sikke dokuları (kodla üretilir) |
| `ses.py`, `olaylar.mjs` | Ahşap ve altın sesleri; sikke sesleri çarpma anlarına oturur |
| `test.mjs` | Hamleler, matlar, taş yerleri, balon sırası, döngü |

`mascot.js`, `util.js`, taş modelleri ve seslendirme Chess Lab dallarından değiştirilmeden alındı. Poppins SIL OFL lisanslıdır.

## Yeniden üretme

```bash
npm install && pip install numpy scipy opencv-python-headless pillow pyloudnorm   # ayrıca ffmpeg ve playwright (Chromium)
python3 doku.py && node fizik.mjs && node olaylar.mjs && python3 ses.py && node test.mjs
node ciz.cjs --bak 0,7.5,15.8 kontrol.jpg 0.45 8 400 3              # dikey kontrol kareleri
node ciz.cjs --bak 7.6,24.5 yatay.jpg 0.5 10 1200 1 '&wide=1'       # yatay (uzun video) kareleri
node ciz.cjs uretim/kare 0.8 12 4                                   # bütün kareler; yarıda kalırsa sürer
ffmpeg -framerate 30 -i uretim/kare/%04d.jpg -i uretim/mix.wav -c:v libx264 -crf 16 -preset slow \
  -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a aac -b:a 256k -movflags +faststart -shortest uretim/gercek-cekim.mp4
```
