# Olta Tuzağı: stüdyo filmi

62 saniyelik dikey satranç Short'u (1080x1920, 60 fps): 16 sahne, 31 çekim (4'ü bütün tahta), 18 hamle.

Anlaşılırlık kuralları (`npm test` denetler):
- Her hamle tek çekimde başlar ve biter; kamera hep siyahın tarafında durur, tahtanın yönü değişmez.
- Kalkış ve varış kareleri renklenir ve adları karenin köşesinde yazar; ikisi de hamle boyunca kadrajdadır.
- Duvarda oynayan taraf ve hamle yazar ("SEN OYNUYORSUN / AT g4").
- Taşlar titremez, iz ya da silüet bırakmaz.
- Fikir anlatılırken yalnızca ilgili kareler aydınlık kalır.
- Fikir çekimleri alçak ve yakındır; hamle çekimlerinde yazının ve iki karenin önü açıktır.

- `hikaye.mjs`: `SAHNE` listesi. Her sahne bir anlatım cümlesidir: ses, hamle, duvar yazısı, odak, ışık, olta, kamera. Zamanlar sahnenin başına göredir.
- `set.mjs`, `taslar.mjs`, `esya.mjs`: stüdyo ve tahta, taşlar ve kırıklar, sözler ve olta iğnesi
- `katman.mjs`, `maskot.js`: konuşma balonu, hamle çizgisi, kanal maskotu
- `son.mjs`, `main.mjs`: son renk, kare çizimi
- `model/taslar.py`: taş takımını üretir (gerek: bpy, numpy, scipy, scikit-image)

```
npm install
npm test
python3 ses.py                       # cikti/ses.wav, cikti/zarf.json
node ciz.cjs --kare 0,6.1,18.5       # kontrol kareleri
node ciz.cjs --video --n 12          # cikti/olta-tuzagi.mp4 (4 çekirdekte yaklaşık 2,5 saat; yarıda kalırsa sürer)
```

Renkleri değiştirmek için `SETLER`, bir sahneyi değiştirmek için `SAHNE` içindeki satırı yeterlidir. Kısmi değişiklikte yalnızca o sahnenin karelerini `cikti/kareler` içinden silip videoyu yeniden çizdir.
Playwright ve ffmpeg gerekir. Anlatım sesi (`ses/`) yayınlanan videodandır; diğer sesler `ses.py` içinde üretilir.
