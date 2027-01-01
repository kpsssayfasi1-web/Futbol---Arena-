# Uzun video motoru: Chesslab'in standart görünümü

Kullanıcının seçtikleri (2026-12-31): porselen taş takımı, pirinç kakma, onlu kazanma şeridi, solda hamle listesi, ŞAH MAT yayın bandı, hepsi büyük harf bölüm başlığı, her taş adı bir kez ve kısa. Klasik ahşap, figür ve siluet takımları denendi, seçilmedi (geçmişte: 24a5e1d). Kanal sahibi 10. demoyu 1 Ocak 2027'de onayladı; kurallar `../chess-shorts/UZUN-VIDEO-STANDARDI.md`'dedir, bu dosya motorun nasıl kullanıldığını anlatır.

**ABONE OL kartı** (`abone.js`, `abone_ses.py`; veri `hikaye.ABONE`): hamle listesinin altında yaklaşık 2,5 sn; Shorts'taki onaylı düğme, tık ve zil. Demoda bir kez. Tam videoda birkaç yerde: ilk tuzak bittiğinde, ortada ve son tuzaktan önce; hep tahtada hamle oynanmayan merak anında, her birinde sözü farklı. Sesli söylenmez.

**Kazanma şeridi** küçüktür (73x375): uçlarında küçük RAKİP ve SEN kartları, içlerinde o tarafın şahı durur. Ortadaki pirinç çentik denkliktir, mattan sonra kutuda MAT yazar.

**Geride kalan kare** varılan karenin renginin yumuşak tonunu alır: renkli ama geride.

Referans demo: Budapeşte Tuzağı'nın son dört hamlesi, 26 sn, 1920x1080, 30 fps. Tahta ve taşlar Blender Cycles ile (bpy) çizilir.

Taşlar ve ışık bir kez çizilir; kare renkleri, oklar, tehdit, şah ve engel sonradan boyanır. Bu yüzden renk, ok ya da zaman değişince **yeniden çizim gerekmez**: yalnız son satır çalıştırılır (birkaç dakika). Yeniden çizim yalnız taş hareketi, diziliş, ışık veya kamera değişince gerekir.

- `hikaye.py`: hamleler, sözler, kamera, taş hareketi, tozlaşma ve `OLAY` listesi (tehdit, niyet, sah, kapali, engel, red, bag).
- `ara.py`: kamera yavaş kayarken aradaki kareleri iki çizilmiş kareden derinlikle hesaplar (hızlı karelerin hepsi çizilir). Demoda mat sahnesinin çizilen kamera karesi 121'den 58'e indi; hesaplanan kareler gerçekleriyle karşılaştırıldı (ortalama fark 255'te 0,6-0,7).
- `sahne.py`, `uret.py`: tahta, taşlar, ışık ve ham kareler (EXR). `renk.py`: ham kareyi ekrana çevirir, tahtayı boyar. `isaret.py`: tahtadaki bütün animasyonlar.
- `takim.py`: satranç takımı (`model/takim.npz`). Her taşın tek bakışta tanınan bir işareti var: kalede burç, atta yandan profil, filde pirinç yarık, vezirde boncuklu taç, şahta haç, piyonda sade top.
- `sus.py`: hamle rozetleri, kazanma şeridi, listedeki küçük taşlar (`sus/*.png`, bir kez).
- `marka.py`: tahtanın sağ çerçevesindeki CHESSLAB. `kareler.py`: hamle karelerinin pirinç kakması; geride kalan karenin rengi `SOLUK` ile ayarlanır.
- ŞAH MAT yazısı yayın bandıdır (`katman.html` `matBant`; alt satırı açılışın adı ve hamle sayısı). Bölüm başlığı hepsi büyük harf (`BASLIK`). `AD`: taş adı etiketleri; her taş türü bölümde bir kez, söz onu ilk andığında, en çok 2,5 saniye.
- `katman.html`, `katman.cjs`: yazılar, bar, rozetler, maskot. `birlestir.py`: video. `sfx.py`: onaylı tok ses (Ses C).
- `degerle.py`: Stockfish değerleri ve hamle hükümleri (`deger.json`). "Harika hamle" (!!): motorun birinci tercihi ve gerçekten taş yemliyor.

```
pip install bpy numpy pillow scipy python-chess opencolorio OpenEXR pyoidn; apt-get install stockfish
for t in hikaye isaret kareler kamera bar ad; do python test/test_$t.py; done; node test/test_serit.cjs
python degerle.py                                      # yalnız hamleler değişirse
python uret.py levha && python uret.py kareler && python uret.py derinlik         # yarıda kalırsa kaldığı yerden sürer
python takim.py && python sus.py                       # yalnız taş ya da rozet değişirse (ardından bütün kareler yeniden çizilir)
python birlestir.py --veri && node katman.cjs && python birlestir.py --video     # cikti/uzun-stil-demo.mp4
```

Hareketi hızlı denemek için: `python uret.py kareler --yalniz 6.6,6.9 --ornek 6 --yuzde 50` (sonra `cikti/kare` silinir).

## Yeni bölüm

`hikaye.py` bir bölümün tamamıdır: açılış (`ONCE`), hamleler ve iniş anları (`HAMLE`), sözler (`SOZ`), tahtadaki olaylar (`OLAY`), taş adları (`AD`), abone kartı (`ABONE`), mat bandı ve kamera. Motor şimdilik tek bölüm çizer; çok bölümlü ilk videoda bu dosya bölüm başına ayrılır ve geçiş eklenir.

## Müzik (`muzik/`, 1 Ocak 2027'de onaylandı)

`baskin` (heyecan, kovalamaca; en beğenilen), `meydan` (mücadele, ağır gitar), `intikam` (karanlık piyano ve 808 bas). Nota nota elle yazıldı. Dördüncü parça `akin` seçilmedi (geçmişte: 7f44ac4). Nerede hangisi: `../muzik/README.md`.
`cal.py` notaları gerçek çalgı kayıtlarıyla çalar (MuseScore General, MIT lisanslı tek tek notalar); gitarın temiz sesini kendi amfisinden geçirir. `elektronik.py` elektronik sesleri hesaplar. Hazır parça, döngü ve yapay zekâ müziği yoktur.
Kurulum: `apt install fluidsynth musescore-general-soundfont`, `pip install mido numpy pillow`. `python muzik/parcalar.py <ad>` çalar (ikiden fazlasını aynı anda çalıştırma, bellek yetmez), `python muzik/test_parcalar.py` denetler, `python muzik/ornek.py <ad>` seslendirmesiz tanıtım videosunu yapar.
