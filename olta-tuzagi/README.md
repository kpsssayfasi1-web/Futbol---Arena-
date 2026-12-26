# Olta Tuzağı: stüdyo filmi

19,9 saniyelik dikey satranç Short'u (1080x1920, 60 fps). Her bölüm tek renk bir stüdyoda geçer, geçişler sert kesmedir.

- `hikaye.mjs`: hamleler, replik zamanları, çekimler (kamera, renk, duvardaki söz)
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

Renkleri değiştirmek için `SETLER`, sözleri değiştirmek için `CEKIM` yeterlidir.
Playwright ve ffmpeg gerekir. Anlatım sesi (`ses/`) yayınlanan videodandır; diğer sesler `ses.py` içinde üretilir.
