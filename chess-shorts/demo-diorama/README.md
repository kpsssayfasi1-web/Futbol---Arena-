# Demo: "Toprağın Altındaki Mayın" (yüzen ada stili)

Carlsen – Anand (Soçi 2014, 26. hamle) hikâyesinin 20,8 saniyelik stil demosu. Metin, hamleler ve seslendirme
`demo-sinema` ile aynıdır; dünya, kamera, yazı dili, efektler ve müzik farklıdır.

- **Dünya:** gökyüzünde yüzen bir ada. Her kare çimenli bir toprak sütunudur ve çekmece gibi inebilir. d1 inince
  şahın altındaki oyuk ve mayın kesitte görünür; d5–d3 basamak gibi inince Anand'ın omzundan da görünür.
- **Zaman:** oyun gündüz, kaçan fırsat gün batımında geçer. Patlamadan sonra geri sarılır ve gündüz döner.
- **Yazı:** Baloo 2; tek satır altyazı, söylenen kelime sarı, tehlike mercan rengi.

| Dosya | İş |
|---|---|
| `story.mjs` | konum, hamle zamanları, sütunların inişi, tek plan kamera (yalnızca `t`'ye bağlı) |
| `main.mjs` | three.js sahnesi, taşlar, patlama, ışık, alan derinliği ve hareket bulanıklığı |
| `dunya.mjs` | dağlar, bulut denizi, adacıklar, bulutlar |
| `hud.mjs` | altyazı, etiketler, logo |
| `ses.py` | seslendirme kesitleri + sentezlenmiş müzik ve efektler (kredi harcamaz) |

```bash
cd chess-shorts
DEMO=demo-diorama node demo-sinema/onizle.js 0.3,6.4,12.7 onizleme.png 0.4 4   # hızlı bakış
DEMO=demo-diorama node demo-sinema/kareler.js kareler 0.85 12 4                 # bütün kareler (~30 dk, kaldığı yerden sürer)
python3 demo-diorama/ses.py vo/carlsen-anand-gaf mix.wav 3
ffmpeg -framerate 30 -i kareler/%04d.jpg -i mix.wav -c:v libx264 -crf 15 -pix_fmt yuv420p -c:a aac -b:a 256k -shortest output/demo.mp4
node --test test/demo-diorama.test.js
```
