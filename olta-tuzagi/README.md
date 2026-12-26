# Olta Tuzağı: stüdyo filmi

20 saniyelik dikey satranç Short'u (1080x1920, 60 fps).

Anlaşılırlık kuralları (`npm test` denetler):
- 3,5 saniyelik kancadan sonra tek çekim: kamera hep siyahın arkasında, tahta bütün görünür.
- Hamleler tek tek oynanır; her hamleden sonra en az 0,7 saniye durulur.
- Kalkış ve varış kareleri altın rengidir. Duvarda oynayan taraf ve hamle yazar ("SEN OYNUYORSUN / AT g4").
- Fikir anlatılırken yalnızca ilgili kareler aydınlık kalır.

- `hikaye.mjs`: hamleler, replik zamanları, duvardaki sözler, odak, kamera, renkler
- `set.mjs`, `taslar.mjs`, `esya.mjs`: stüdyo ve tahta, taşlar ve kırıklar, sözler ve olta iğnesi
- `katman.mjs`, `maskot.js`: konuşma balonu, hamle çizgisi, kanal maskotu
- `son.mjs`, `main.mjs`: son renk, kare çizimi
- `model/taslar.py`: taş takımını üretir (gerek: bpy, numpy, scipy, scikit-image)

```
npm install
npm test
python3 ses.py                       # cikti/ses.wav, cikti/zarf.json
node ciz.cjs --kare 0,6.1,18.5       # kontrol kareleri
node ciz.cjs --video --n 12          # cikti/olta-tuzagi.mp4 (4 çekirdekte yaklaşık 1 saat; yarıda kalırsa sürer)
```

Renkleri değiştirmek için `SETLER`, sözleri değiştirmek için `SOZLER` yeterlidir.
Playwright ve ffmpeg gerekir. Anlatım sesi (`ses/`) yayınlanan videodandır; diğer sesler `ses.py` içinde üretilir.
