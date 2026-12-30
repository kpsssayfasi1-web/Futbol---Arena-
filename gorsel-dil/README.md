# Chesslab görsel dili (öneri, 30 Aralık 2026)

**REDDEDİLDİ (30 Aralık 2026, kanal sahibi):** "Çok sıradan kalmış, eski stilimiz daha iyiydi, daha da geliştirmek gerekiyor." Yeni videoda
kullanılmaz; geliştirilen stil `chess-shorts/renderer3d/sinema.js` (`"kalite": 3`, demo). Bu klasör örnek kareleri ve hareketli demoyu üretir.

| Konu | Kural |
|---|---|
| Ton merdiveni | Siyah taş, koyu kare, açık kare, beyaz taş: dört ayrı açıklık. Tahta hiç değişmez |
| Hava | Yalnız zemin rengi taşır: lacivert (oyun), koyu kırmızı (mat) |
| Kamera | Dik duran, yana yatmayan tek ana plan; 64 kare hep görünür. Yakın plan yalnız dorukta |
| İşaret | Aynı anda tek işaret grubu, mat: kırmızı tehdit, mavi koruma, krem açık hat ve hamle yolu. Işıma, dalga, rozet yok |
| Son hamle | Karenin kendi renginin açığı; sarı kare yok |
| Yazı | Tek yazı tipi (Poppins), kutusuz tek satır, tek vurgu kelimesi. Taşa değmez |
| Kimlik | Maskot dairesi ve CHESSLAB, hep aynı yerde |
| Hamle | 0,5 sn, hafif kalkış, sonra en az 0,6 sn durgun. Alınan taş saydamlaşmaz (silüet yok), karesine gömülür |
| Taşlar | Tek takım; pirinç yalnız şahın haçı, vezirin topu ve bilezikte |
| Uzun video | Aynı tahta ve taşlar; solda bölüm adı, sayaç ve altyazı |

```
npm install && node konum-uret.mjs
node ciz.cjs --kare kanca,donus,hamle,mat,yakin,uzun --palet gece,zumrut --n 48   # cikti/
```

`kareler.mjs`: palet ve kareler · `sahne.mjs`: ışık, tahta, işaret · `taslar.mjs`: taş takımı · `katman.mjs`: yazı ve maskot.
At modeli `olta-tuzagi` dalındaki kendi modelimizdir.

## Hareketli demo ("Kopyacı rakip", son beş hamle, 19 sn)

```
node film.cjs ciz                      # 3B parçalar → cikti/film/ (kesilirse kaldığı yerden sürer; 3 işçiyle ~12 dk)
node film.cjs birlestir --anlar 6,15   # tek kareyle kontrol
node film.cjs birlestir                # cikti/sessiz.mp4
python3 ses.py cikti/ses.wav           # onaylı hamle sesi + kendi müziğimiz
```

`demo.mjs`: hamle, işaret, yazı ve kamera zamanları · `film.mjs`: hareket ve birleştirme. Duran görüntü bir kez çizilir, hamlede yalnız
taşın geçtiği bölge kare kare çizilir. Hamle ya da konum değişirse `cikti/film/` boşaltılır; yalnız yazı ya da zaman değişirse gerekmez.
Seslendirme yok: ElevenLabs'in ücretsiz planı kanalın sesini API'den vermiyor. Yazı, konuşma hızına göre akar.
