# Kırlangıç Kuyruğu: sinema sürümü (9:16, 1080×1920, 30 fps, 51 sn)

Var olan CHESSLAB kısa videosunun aynı konum, aynı hamleler ve aynı seslendirmeyle sıfırdan yeniden kurulmuş hâli.
Tahta, desenin ikinci adındaki gibi gerçek bir *guéridon*un üstünde durur; altın kırlangıcın kuyruğu iki kaleye oturur.

Konum: `q2rkr2/pp2b1pp/8/3P4/8/7Q/PPP2PPP/4R1K1 w - - 0 1`
Asıl yol: 1.Kxe7+!! Şxe7 2.Ve6#. Yanlış sıra: 1.Ve6? Kd7.

| Dosya | İş |
|---|---|
| `story.mjs` | Hamleler, zamanlar, kamera, ışıklar |
| `main.mjs`, `taslar.mjs`, `kus.mjs` | three.js çizim motoru, taşlar, kuş |
| `hud.mjs` | Altyazı, başlıklar, işaretler, kapanış |
| `ses.py` | Özgün müzik, efektler, seslendirme karışımı |
| `salon.py`, `doku.py` | Salon ışığı (Blender Cycles) ve yüzey dokuları |
| `ciz.js` | Kareleri çizer; yarıda kalırsa kaldığı yerden sürer |
| `test.mjs` | Satranç, sahnedeki taş yerleri, altyazı metni, Stockfish |

`mascot.js` ve `util.js`, main dalındaki `chess-shorts/renderer/` klasöründen değiştirilmeden alındı.
`assets/` içindeki seslendirme de aynı videonun kaydıdır. Yazı tipleri SIL OFL lisanslıdır.

## Yeniden üretme

```bash
npm install && pip install bpy numpy scipy opencv-python-headless pyloudnorm pillow
# ayrıca: ffmpeg, fluidsynth, fluid-soundfont-gm, playwright (Chromium)
mkdir -p uretim
python3 salon.py uretim/salon.exr 3072 26 && python3 doku.py uretim/salon.npy all
python3 ses.py uretim/mix.wav            # önce ses: maskotun ağzı bundan beslenir
npm test
GLB=mesa node ciz.js uretim/kare 1 12 4  # 1080p, kare başına 12 örnek, 4 işçi
ffmpeg -framerate 30 -i uretim/kare/%04d.jpg -i uretim/mix.wav -c:v libx264 -crf 15 -preset slow \
  -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a aac -b:a 320k -movflags +faststart -shortest uretim/kirlangic-kuyrugu.mp4
```

`story.mjs` içindeki `bishopFly` değişirse `ses.py` içindeki `bounces()` de değişmeli: fil sesleri aynı fizikten hesaplanır.
