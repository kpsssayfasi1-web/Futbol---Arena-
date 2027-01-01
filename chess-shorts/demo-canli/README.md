# demo-canli: "Canlı Tahta" (26 Aralık 2026)

Kanal sahibi `demo-isik` için "daha iyisini üret; hamle hareketlerini ve karelerin renklenmesini de geliştir" dedi. Aynı oyundan
(Topalov – Shirov, 1998) 15 saniyelik bütün bir hikâye. **Onaylanana kadar standart değildir** (`SHORTS-STANDARDI.md` geçerli).

* **Tahta:** 64 ayrı taş blok. Renk karenin üstüne boyanmaz; içeriden yanar, taşın değdiği noktadan damarlara yayılır.
  Siyahın hamlesi mavi, beyazınki mercan, hedef ve doruk altın.
* **Hamle:** hazırlık, eğilerek süzülme, çarparak iniş. İnişte blok çöker, dalga komşu blokları sırayla oynatır, suya kadar yayılır.
* **Alma:** taş kaybolmaz; kenarından yanıp köze döner ve hamle yönünde savrulur.
* **Kurgu:** fil fedası → alma → şahların yarışı → e4 (doruk) → hızlı sarım (oyunun gerçek hamleleri) → terk → her şey başa sarar (döngü).
* **Teknik:** three.js, 60 fps. Her kare 14 alt karenin ortalaması; bütün durum zamanın saf fonksiyonu (`storyTime` başa sarmayı sağlar).

`story.mjs` hamle, zaman, kare durumu, kamera · `board.js` tahta ve su · `main.js` taş, ışık, parçacık, çizim · `post.js` ışıma ve renk ·
`ses.py` ses · `ciz.js` çizim aracı · test: `test/demo-canli.test.js`

```bash
python3 demo-canli/ses.py                       # build/canli/mix.wav ve dudak zarfı
node demo-canli/ciz.js --kare 1.5,4.05,9.8      # kontrol kareleri: build/canli/kontrol.png
node demo-canli/ciz.js --video                  # output/demo-canli.mp4 (kaldığı yerden devam eder)
```
