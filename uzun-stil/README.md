# Uzun video görünümü (demo, onay bekliyor)

Budapeşte Tuzağı'nın son dört hamlesi, 26 sn, 1920x1080, 30 fps. Tahta ve taşlar Blender Cycles ile (bpy) çizilir. Uzun videoların three.js kuralının dışındadır; standart değişmedi.

- `hikaye.py`: hamleler, sözler, oklar, kartlar, kamera. `sahne.py`: tahta, taşlar, ışık. `uret.py`: Cycles kareleri.
- `katman.html`, `katman.cjs`: yazı katmanı. `birlestir.py`: tahtaya serili oklar, birleştirme, video. `sfx.py`: onaylı tok ses (Ses C).

```
pip install bpy numpy pillow python-chess
python test/test_hikaye.py
python uret.py levha && python uret.py kareler      # yarıda kalırsa kareler kaldığı yerden sürer
python birlestir.py --veri && node katman.cjs && python birlestir.py --video     # cikti/uzun-stil-demo.mp4
```
