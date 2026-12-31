# Uzun video görünümü (demo, onay bekliyor)

Budapeşte Tuzağı'nın son dört hamlesi, 26 sn, 1920x1080, 30 fps. Tahta ve taşlar Blender Cycles ile (bpy) çizilir. Uzun videoların three.js kuralının dışındadır; standart değişmedi.

Taşlar ve ışık bir kez çizilir; kare renkleri, oklar, tehdit, şah ve engel sonradan boyanır. Bu yüzden renk, ok ya da zaman değişince **yeniden çizim gerekmez**: yalnız son satır çalıştırılır (birkaç dakika). Yeniden çizim yalnız taş hareketi, diziliş, ışık veya kamera değişince gerekir.

- `hikaye.py`: hamleler, sözler, kamera, taş hareketi, tozlaşma ve `OLAY` listesi (tehdit, niyet, sah, kapali, engel, red, bag).
- `sahne.py`, `uret.py`: tahta, taşlar, ışık ve ham kareler (EXR). `renk.py`: ham kareyi ekrana çevirir, tahtayı boyar. `isaret.py`: tahtadaki bütün animasyonlar.
- `sus.py`: hamle rozetleri ve üç kazanma göstergesi (`sus/*.png`, bir kez).
- `baslik.py`: masanın üstünde duran ŞAH MAT harfleri (`cikti/baslik/`, yalnız mat anının kareleri; videodan önce bir kez). `marka.py`: tahtanın sağ çerçevesindeki CHESSLAB.
- Seçenekler: geride kalan kare `isaret.py` `KARE_STILI` (`kareler.py`: `mine`, `kadran`, `mozaik`, `kakma`, `panjur`, `murekkep`, `elmas`); gösterge `hikaye.py` `BAR_STILI` (`lamel`: kutular %10'luk ve doluluk yazan yüzdeyle birebir, `kadran`, `boru`); başlığın altı `SOL` (`liste`, `kart`, `bos`).
- `katman.html`, `katman.cjs`: yazılar, bar, rozetler, maskot. `birlestir.py`: video. `sfx.py`: onaylı tok ses (Ses C).
- `degerle.py`: Stockfish değerleri ve hamle hükümleri (`deger.json`). "Harika hamle" (!!): motorun birinci tercihi ve gerçekten taş yemliyor.

```
pip install bpy numpy pillow scipy python-chess opencolorio OpenEXR pyoidn; apt-get install stockfish
for t in hikaye isaret kareler kamera bar; do python test/test_$t.py; done; node test/test_serit.cjs
python degerle.py                                      # yalnız hamleler değişirse
python uret.py levha && python uret.py kareler         # yarıda kalırsa kaldığı yerden sürer
python baslik.py                                       # yalnız ŞAH MAT harfleri
python birlestir.py --veri && node katman.cjs && python birlestir.py --video     # cikti/uzun-stil-demo.mp4
```

Hareketi hızlı denemek için: `python uret.py kareler --yalniz 6.6,6.9 --ornek 6 --yuzde 50` (sonra `cikti/kare` silinir).
