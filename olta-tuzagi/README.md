# Olta Tuzağı: stüdyo filmi

62 saniyelik dikey satranç Short'u (1080x1920, 60 fps): 16 sahne, 23 çekim, 18 hamle.

Anlaşılırlık kuralları (`npm test` denetler):
- Her hamle tek çekimde başlar ve biter; kamera hep siyahın tarafında durur, tahtanın yönü değişmez.
- Ana iskelet: hamleler geniş plandan izlenir. Kamera `IZLER` boyunca kesmeden yaklaşıp uzaklaşır; yakın çekim yalnız kancada ve vurucu anlardadır.
- Kalkış ve varış kareleri renklenir; ikisi de hamle boyunca kadrajdadır. Karelerin içine yazı yazılmaz, harf ve sayılar yalnız tahtanın kenarındadır.
- Duvarda oynayan taraf ve hamle yazar ("SEN OYNUYORSUN / AT g4"). Taş inince üstteki hap hamlenin amacına döner (`amac`).
- Etiketler (`etiket`) taşın rolünü söyler: saldırıyor, koruyor, korumasız. Test her birini satranç kurallarıyla denetler.
- Oynanmayan taşlar tepki verir (`tepki`, `tepki.mjs`): saldıran ve koruyan hedefine eğilir, hedefteki at saldırana döner, alınan taşın yanındakiler bir kez yaslanır, matta şah başını eğer ama devrilmez. Her tepki tek harekettir ve satranç kurallarıyla denetlenir.
- Her taşın alışı kendinedir: piyon omuz atar (`omuz`), vezir dönerek biçer (`bic`), fil kayarak keser (`kesme`). Alınan taş, iki gövde değdiği anda gider (`temas`).
- Matta şahın kaçamadığı kareler sırayla kararır (`kapali`).
- Taşlar titremez, iz ya da silüet bırakmaz.
- Fikir anlatılırken yalnızca ilgili kareler aydınlık kalır.
- Her taşın hareketi kendine özgüdür (`pose`); alınan taş kırılır ya da `dilim` ile kesilir.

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
node ciz.cjs --video --n 12 --aralik 16.8-23.6,49.6-54 --cikis taslak   # yalnız seçilen parçalar
node ciz.cjs --video --n 12          # cikti/olta-tuzagi.mp4 (4 çekirdekte yaklaşık 2,5 saat; yarıda kalırsa sürer)
```

Renkleri değiştirmek için `SETLER`, bir sahneyi değiştirmek için `SAHNE` içindeki satırı yeterlidir. Kısmi değişiklikte yalnızca o sahnenin karelerini `cikti/kareler` içinden silip videoyu yeniden çizdir.
Playwright ve ffmpeg gerekir. Anlatım sesi (`ses/`) yayınlanan videodandır; diğer sesler `ses.py` içinde üretilir.
