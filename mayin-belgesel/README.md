# Mayın: Carlsen – Anand, 2014 belgesel Short'u

`carlsen-anand-gaf` Short'unun sıfırdan yeniden yapımı (1080x1920, 30 fps, 74 sn). Seslendirme `main` dalındaki orijinal
kayıttır; hamleler gerçek oyundan gelir ve `timeline.py` içinde python-chess ile doğrulanır.

| Dosya | Görev |
|---|---|
| `timeline.py` | Tek zaman kaynağı: ses parçaları, dallar (oynanan oyun, "şah c1'de kalsaydı", kaçan varyant), geri sarmalar |
| `shots.py` | Kamera senaryosu |
| `scene.py` | Blender sahnesi: tahta, mayın, kırılma, izler, ışık |
| `render.py` | Cycles kareleri (kaldığı yerden devam eder) |
| `esitle.py` | Kareler arası ton farkını giderir |
| `sound.py` | Özgün müzik, efektler, miks |
| `post.py` | Işıma, renk, altyazı, hamle künyesi, kapanış |

```bash
export CHESSLAB=<main dalının klasörü>
pip install bpy scipy pillow numpy opencv-python-headless fonttools python-chess mido
apt-get install -y ffmpeg fluidsynth fluid-soundfont-gm
python timeline.py                                   # hamle ve zaman denetimi
python render.py kare 1080 1920 4 0 0/1              # 4 çekirdekte yaklaşık 5 saat
python sound.py ses
python esitle.py kare duz                            # her 6. karenin ton farkını giderir
for k in 0 1 2 3; do python post.py duz parca $k/4 & done; wait
printf "file '%s'\n" parca_{0..3}.mkv > liste.txt
ffmpeg -f concat -safe 0 -i liste.txt -i ses/ses.wav -c:v libx264 -preset slow -crf 15 -pix_fmt yuv420p \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 320k -movflags +faststart film.mp4
```
