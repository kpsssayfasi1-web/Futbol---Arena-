# Chesslab görsel dili (öneri, 30 Aralık 2026)

Durum: **kanal sahibi seçmedi.** Seçilene kadar `chess-shorts/SHORTS-STANDARDI.md` geçerlidir.
Bu klasör örnek kareleri çizer; henüz video üretmez.

| Konu | Kural |
|---|---|
| Ton merdiveni | Siyah taş, koyu kare, açık kare, beyaz taş: dört ayrı açıklık. Tahta hiç değişmez |
| Hava | Yalnız zemin rengi taşır: lacivert (oyun), koyu kırmızı (mat) |
| Kamera | Dik duran, yana yatmayan tek ana plan; 64 kare hep görünür. Yakın plan yalnız dorukta |
| İşaret | Aynı anda tek işaret grubu, mat: kırmızı tehdit, mavi koruma, krem açık hat ve hamle yolu. Işıma, dalga, rozet yok |
| Son hamle | Karenin kendi renginin açığı; sarı kare yok |
| Yazı | Tek yazı tipi (Poppins), kutusuz tek satır, tek vurgu kelimesi. Taşa değmez |
| Kimlik | Maskot dairesi ve CHESSLAB, hep aynı yerde |
| Taşlar | Tek takım; pirinç yalnız şahın haçı, vezirin topu ve bilezikte |
| Uzun video | Aynı tahta ve taşlar; solda bölüm adı, sayaç ve altyazı |

```
npm install && node konum-uret.mjs
node ciz.cjs --kare kanca,donus,hamle,mat,yakin,uzun --palet gece,zumrut --n 48   # cikti/
```

`kareler.mjs`: palet ve kareler · `sahne.mjs`: ışık, tahta, işaret · `taslar.mjs`: taş takımı · `katman.mjs`: yazı ve maskot.
At modeli `olta-tuzagi` dalındaki kendi modelimizdir.
