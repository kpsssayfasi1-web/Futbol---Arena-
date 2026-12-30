# Stil demoları (30 Aralık 2026)

"Çoban avı"nın aynı 10 saniyesi üç ayrı görsel stilde. Kanal sahibi birini seçene kadar Shorts standardı değişmez.

| Stil | Görünüm |
|---|---|
| 1 Afiş | Bütün sahne tek renk, duvarda dev söz; renk hamleye göre değişir (sakin mavi, tehdit kırmızı, cevap yeşil) |
| 2 Siyah cam | Yansımalı siyah cam tahta, porselen beyaz ve altın taşlar |
| 3 Güneş | Sıva duvar, palmiye gölgesi, kiremit rengi tahta, lacivert taşlar |

Hepsinde ortak: 64 kare her an ekranda, oklar ve etiketler kimin saldırdığını ve kimin koruduğunu gösterir, alttaki kart
sayıyı söyler (f7: 2 saldırıyor, 1 koruyor). `test/` bunları gerçek pozisyonla karşılaştırır.

Önceki denemeler (reddedildi): `gorsel-dil/` (düz, sabit kamera), lab görünümünün `"kalite": 3` sürümü, "Kulüp gecesi" (yeşil çuha masa, ahşap tahta).

```bash
ln -s ../chess-shorts/node_modules node_modules   # bir kez
node --test test/*.mjs
python3 ses.py
node ciz.cjs --stil 1 --kare 9,12.6      # cikti/kontrol-1.jpg
node ciz.cjs --stil 1 --video            # cikti/stil-1.mp4
```
