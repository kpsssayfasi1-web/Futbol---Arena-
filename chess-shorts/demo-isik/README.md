# demo-isik: "Işık anlatıyor" (26 Aralık 2026)

`shirov-fili` ("Bedava Fil") Short'unun ilk 14,6 saniyesinin yeni görsel stille denemesi. Kanal sahibi "görsel stili değiştirmek
isteseydin videoyu nasıl yapardın?" diye sordu, demo istedi. **Onaylanana kadar standart değildir** (`SHORTS-STANDARDI.md` geçerli).

* **İlke:** karanlıkta tek tahta; dikkat edilecek şeyi ok, halka ya da simge değil ışık gösterir. Engel filin gölgesidir:
  fil e4'ün üstüne gölge düşürür, kalkınca kare aydınlanır.
* **Kurgu:** fil havadayken açılır, "Bir hamle önce" ile geri sarılır, aynı hamleyle biter ve ilk kareye kusursuz bağlanır (döngü).
* **Değişmeyenler:** maskot, tek satırlık balon, yazı tipi, taş modelleri, at logosu.
* **Motor:** three.js. Kare = mercek, ışık kaynağı ve zaman kaydırılarak çizilen 24 alt karenin ortalaması (alan derinliği,
  yumuşak gölge, hareket bulanıklığı). Taşlardaki mavi ve turuncu kontur ışığı yalnızca taş malzemesindedir, tahtayı boyamaz.
* **Ses:** `vo/shirov-fili` kayıtları (yeni seslendirme yok) ve sentezlenmiş efektler; inişten önce kısa sessizlik.

`story.mjs` zaman, kamera, ışık · `main.js` sahne ve çizim · `ses.py` ses · `ciz.js` çizim aracı · test: `test/demo-isik.test.js`

```bash
python3 demo-isik/ses.py                        # build/isik/mix.wav ve dudak zarfı (yalnız numpy ve ffmpeg)
node demo-isik/ciz.js --kare 0,1.4,5.6,10.5     # kontrol kareleri: build/isik/kontrol.png
node demo-isik/ciz.js --video                   # output/demo-isik.mp4 (kaldığı yerden devam eder)
```
