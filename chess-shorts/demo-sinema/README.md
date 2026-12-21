# demo-sinema: "Camın Altındaki Mayın" (21 Aralık 2026)

`carlsen-anand-gaf` Short'unun 20,8 saniyelik sinema demosu. Kanal sahibinin isteğiyle ("beni şaşırt") yapılan bir stil denemesidir;
onaylanana kadar Shorts standardı değildir (`SHORTS-STANDARDI.md` geçerli).

* **Motor:** three.js. Her kare, mercek/ışık/zaman kaydırılarak çizilen 14 alt karenin ortalamasıdır: gerçek alan derinliği,
  hareket bulanıklığı, yumuşak gölge ve cam yansıması buradan gelir.
* **`story.mjs`** hamleler, zamanlar ve tek plan kamera · **`main.mjs`** sahne ve çizim · **`shards.mjs`** kırılma (geri sarılabilir) ·
  **`hud.mjs`** altyazı, etiket, logo · **`ses.py`** seslendirme kesitleri (`vo/carlsen-anand-gaf`) ve sentezlenmiş efektler.
* Hamleler gerçek kayıttan; kaçan yol 26...Axe5 27.Kxg8 Axc4+ (sonunda siyah iki piyon önde). Test: `test/demo-sinema.test.js`.

```bash
cd chess-shorts && npm install && pip install numpy scipy
node demo-sinema/onizle.js 2.7,7.0,12.6 /tmp/kareler.png          # kontrol kareleri
node demo-sinema/kareler.js /tmp/fin 0.75 14 4                    # bütün kareler (~40 dk, 4 çekirdek)
python3 demo-sinema/ses.py vo/carlsen-anand-gaf /tmp/mix.wav 2.6
ffmpeg -framerate 30 -i /tmp/fin/%04d.jpg -i /tmp/mix.wav -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 256k -shortest output/demo-sinema.mp4
```
