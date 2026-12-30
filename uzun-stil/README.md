# Uzun video görünümü (demo, onay bekliyor)

Budapeşte Tuzağı'nın son dört hamlesi, 26 sn, 1920x1080, 30 fps. Tahta ve taşlar Blender Cycles ile (bpy) çizilir. Uzun videoların three.js kuralının dışındadır; standart değişmedi.

- `hikaye.py`: hamleler, sözler, kamera, taş hareketi, kare renkleri, ok ve çerçevelerin zamanı. `sahne.py`: tahta, taşlar, ışık, yayılan sır, kakma oklar. `uret.py`: Cycles kareleri.
- `degerle.py`: Stockfish değerleri ve hamle hükümleri (`deger.json`). `katman.html`, `katman.cjs`: yazı katmanı ve kazanma barı. `birlestir.py`: birleştirme, video. `sfx.py`: onaylı tok ses (Ses C).

```
pip install bpy numpy pillow python-chess; apt-get install stockfish
python test/test_hikaye.py && python test/test_kamera.py
python degerle.py                                      # yalnız hamleler değişirse
python uret.py levha && python uret.py isaret && python uret.py kareler      # yarıda kalırsa kaldığı yerden sürer
python birlestir.py --veri && node katman.cjs && python birlestir.py --video     # cikti/uzun-stil-demo.mp4
```

Hareketi hızlı denemek için: `python uret.py kareler --yalniz 6.6,6.9 --ornek 5 --yuzde 45` (sonra `cikti/kare` silinir).
