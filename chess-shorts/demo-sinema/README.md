# demo-sinema: "Camın Altındaki Mayın" (21 Aralık 2026)

`carlsen-anand-gaf` Short'unun 20,8 saniyelik sinema demosu. Kanal sahibinin isteğiyle ("beni şaşırt") yapılan bir stil denemesidir;
onaylanana kadar Shorts standardı değildir (`SHORTS-STANDARDI.md` geçerli).

* **Motor:** three.js. Her kare, mercek/ışık/zaman kaydırılarak çizilen 14 alt karenin ortalamasıdır: gerçek alan derinliği,
  hareket bulanıklığı, yumuşak gölge ve cam yansıması buradan gelir.
* **`story.mjs`** hamleler, zamanlar ve tek plan kamera · **`main.mjs`** sahne ve çizim · **`shards.mjs`** kırılma (geri sarılabilir) ·
  **`hud.mjs`** altyazı, etiket, logo · **`ses.py`** seslendirme kesitleri (`vo/carlsen-anand-gaf`) ve sentezlenmiş efektler.
* Hamleler gerçek kayıttan; kaçan yol 26...Axe5 27.Kxg8 Axc4+ (sonunda siyah iki piyon önde). Test: `test/demo-sinema.test.js`.

## İkinci sürüm (22 Aralık 2026, kanal sahibi "daha iyi hale getir" dedi)

* **Kamera:** mayına yakın planla açılır; "Rakibi bunu görmüyor" ve "Ama Anand mayını görmüyor" aynı kadrajdır (Anand'ın omzunun
  arkasından mayına bakış). Kaçan yol yukarıdan izlenir, kaleler hamleyi kapatmaz. Dönüş hızı 140°/sn altında kalır (test eder).
* **Yazılar:** cümlecik baştan ortalı durur, söylenen kelime yanar. Yeni: `??` hata işareti, "1. PİYON / 2. PİYON" sayacı,
  "KALELER DEĞİŞİYOR" etiketi. "2 PİYON" ve "1–0" yazılarını artık taş kapatmaz.
* **Görüntü:** gök ve cilalı zemin aynı pişmiş dokuyu okur (ufukta çizgi yok), ayrıntılı ateş ve duman, hızlı kamerada fazladan alt kare.
* **Ses:** hata notası, piyon çanı, fitile doğru büyüyen alçak nabız. Seslendirme aynı kayıttır.

## Üçüncü sürüm (22 Aralık 2026, kanal sahibi sinema stilini seçti, "biraz daha geliştir" dedi)

Kanal sahibiyle konuşulan ilke: **görünüm sabit, sahnedeki olay konuya göre değişir** (bu videoda mayın).

* **Kanalın kimliği:** sunucu maskot sağ üstte (`renderer/mascot.js`; `hud.mjs` → `MOODS` olaya göre ruh hâli, dudaklar `zarf.json`
  ses eğrisiyle), tek satırlık konuşma balonu maskota yaslanır, söylenen kelime altın ve altı çizili, at logosu sol üstte.
  Büyük kapanış logosu yok; balonda sessiz "CHESSLAB · ABONE OL" (en fazla 1,5 sn).
* **Mekân (`salon.mjs`):** karanlık turnuva salonu; basamaklarda seyirciler, perde, balkon lambaları.
* **Işık:** tepeden tek sıcak ışık havuzu (`POOL`), gölge haritasını okuyan hafif huzme, kamerayı izleyen mavi kontur.
* **Tahta:** damarlı mermer ve siyah cam; mayının üstündeki cam berrak, mayın çelik yuvasında bütünüyle görünür.
* **Kamera:** mayına yakın planla açılır; kale değişiminde bütün hamle kadrajdadır; patlamada şah alevin üstündedir.

```bash
cd chess-shorts && npm install && pip install numpy scipy
node demo-sinema/onizle.js 2.7,7.0,12.6 /tmp/kareler.png          # kontrol kareleri
node demo-sinema/kareler.js /tmp/fin 0.85 12 4                    # bütün kareler (4 çekirdekte uzun sürer, kaldığı yerden devam eder)
python3 demo-sinema/ses.py vo/carlsen-anand-gaf /tmp/mix.wav 2.6
ffmpeg -framerate 30 -i /tmp/fin/%04d.jpg -i /tmp/mix.wav -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 256k output/demo-sinema.mp4
```
