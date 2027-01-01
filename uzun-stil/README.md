# Uzun video motoru: Chesslab'in standart görünümü

Kullanıcının seçtikleri (2026-12-31): porselen taş takımı, pirinç kakma, onlu kazanma şeridi, solda hamle listesi, ŞAH MAT yayın bandı, hepsi büyük harf bölüm başlığı, her taş adı bir kez ve kısa. Klasik ahşap, figür ve siluet takımları denendi, seçilmedi (geçmişte: 24a5e1d). Kanal sahibi 10. demoyu 1 Ocak 2027'de onayladı; kurallar `../chess-shorts/UZUN-VIDEO-STANDARDI.md`'dedir, bu dosya motorun nasıl kullanıldığını anlatır.

**ABONE OL kartı** (`abone.js`, `abone_ses.py`; veri senaryodaki `{abone söz}`): hamle listesinin altında yaklaşık 2,5 sn; Shorts'taki onaylı düğme, tık ve zil. Demoda bir kez. Tam videoda birkaç yerde: ilk tuzak bittiğinde, ortada ve son tuzaktan önce; hep tahtada hamle oynanmayan merak anında, her birinde sözü farklı. Sesli söylenmez.

**Kazanma şeridi** küçüktür (73x375): uçlarında küçük RAKİP ve SEN kartları, içlerinde o tarafın şahı durur. Ortadaki pirinç çentik denkliktir, mattan sonra kutuda MAT yazar.

**Geride kalan kare** varılan karenin renginin yumuşak tonunu alır: renkli ama geride.

Referans demo: Budapeşte Tuzağı'nın son dört hamlesi, 26 sn, 1920x1080, 30 fps. Tahta ve taşlar Blender Cycles ile (bpy) çizilir.

Taşlar ve ışık bir kez çizilir; kare renkleri, oklar, tehdit, şah ve engel sonradan boyanır. Bu yüzden renk, ok ya da zaman değişince **yeniden çizim gerekmez**: yalnız son satır çalıştırılır (birkaç dakika). Yeniden çizim yalnız taş hareketi, diziliş, ışık veya kamera değişince gerekir.

- `filmler/<ad>.py`: filmin senaryosu, işaretli metin olarak (hamle, ok, taş adı, kart, bant, abone; işaretler dosyanın başında anlatılır). `ses/<ad>.mp3` seslendirme, `ses/<ad>.words.json` Whisper kelime zamanları.
- `kurgu.py`: senaryo ve kelime zamanlarından filmin zaman çizelgesi (`cikti/film.json`): sahneler, hamleler, olaylar, balonlar, sese eklenecek susmalar. Hamle söze yetişmiyorsa `GEÇ KALDI` yazar.
- `hikaye.py`: çizelgeyi okur; kameranın, taşın ve tozun hareket kuralları.
- `pencere.py`: bir karenin yalnız değişen yerlerini bulur. Kare önce 1/5 boyda bütünüyle çizilir, taşsız tahtadan farkı ölçülür; gölge, yansıma ve öteki taşların parlak yerleri de böylece hesaba girer. Aynı konumdaki aynı hamle bir kez çizilir.
- `karistir.py`: seslendirme, taş sesi, abone tıkı ve müzik tek dosyada (-14 LUFS).
- `ara.py`: yalnız deneme için (`uret.py --ara`): kamera yavaş kayarken aradaki kareleri iki çizilmiş kareden hesaplar. Filmde kullanılmaz; mat yakın çekiminin bütün kareleri çizilir (kalite kararı, 1 Ocak 2027).
- `sahne.py`, `uret.py`: tahta, taşlar, ışık ve ham kareler (EXR). `renk.py`: ham kareyi ekrana çevirir, tahtayı boyar. `isaret.py`: tahtadaki bütün animasyonlar.
- `takim.py`: satranç takımı (`model/takim.npz`). Her taşın tek bakışta tanınan bir işareti var: kalede burç, atta yandan profil, filde pirinç yarık, vezirde boncuklu taç, şahta haç, piyonda sade top.
- `sus.py`: hamle rozetleri, kazanma şeridi, listedeki küçük taşlar (`sus/*.png`, bir kez).
- `marka.py`: tahtanın sağ çerçevesindeki CHESSLAB. `kareler.py`: hamle karelerinin pirinç kakması; geride kalan karenin rengi `SOLUK` ile ayarlanır.
- ŞAH MAT yazısı yayın bandıdır (`katman.html` `matBant`; alt satırı açılışın adı ve hamle sayısı). Bölüm başlığı hepsi büyük harf. Taş adı etiketleri (`{ad kare AD yer}`): her taş türü bölümde bir kez, söz onu ilk andığında, en çok 2,5 saniye.
- `katman.html`, `katman.cjs`: yazılar, bar, rozetler, maskot. `birlestir.py`: video. `sfx.py`: onaylı tok ses (Ses C).
- `degerle.py`: Stockfish değerleri ve hamle hükümleri (`filmler/<ad>.deger.json`). "Harika hamle" (!!): motorun birinci tercihi ve gerçekten taş yemliyor.

```
pip install bpy numpy pillow scipy python-chess opencolorio OpenEXR pyoidn numba; apt-get install stockfish
python kurgu.py <ad> && python degerle.py                 # zaman çizelgesi ve Stockfish değerleri (--isci 0/4 … 3/4: dört süreç)
for t in hikaye ad pencere isaret kareler ara kamera bar; do python test/test_$t.py; done; node test/test_serit.cjs
python uret.py                                            # Blender çizimi, uzun sürer; yarıda kalırsa kaldığı yerden sürer. --isler: ne kadarı bitti
python test/denet.py 8                                    # kalite: bir hamleyi baştan, bütünüyle çizip filmdekiyle karşılaştırır
python karistir.py && python birlestir.py --veri && node katman.cjs && python birlestir.py --video        # cikti/<ad>.mp4
python takim.py && python sus.py                          # yalnız taş ya da rozet değişirse (taş değişirse bütün kareler yeniden çizilir)
```

Kısa deneme: `node katman.cjs 36-55 && python birlestir.py --video --ara 36,55 --cikis cikti/deneme.mp4`. Bölüm geçişi, tahtayı soldan sağa geçen ince ışık çizgisidir (`birlestir.gecir`).

## Kapak (`kapak/`)

`PY=<python> sh kapak/uret.sh` iki kapağı baştan çizer (`chess-shorts/output/`). `maskot.py` onaylı maskotu eliyle keser (sonucu `parca/`'da), `sapka.py` kumaş benzetimi ve
kürkle şapkayı, `tahta.py` videonun tahtasını ve eldeki piyonu, `baslik.py` eski stilin kabartmalı yazısını çizer, `birlestir.py` hepsini birleştirir. Kurallar: `chess-shorts/KAPAK-STILI.md` bölüm 3.3.

## Müzik (`muzik/`, 1 Ocak 2027'de onaylandı)

`baskin` (heyecan, kovalamaca; en beğenilen), `meydan` (mücadele, ağır gitar), `intikam` (karanlık piyano ve 808 bas). Nota nota elle yazıldı. Dördüncü parça `akin` seçilmedi (geçmişte: 7f44ac4). Nerede hangisi: `../muzik/README.md`.
`cal.py` notaları gerçek çalgı kayıtlarıyla çalar (MuseScore General, MIT lisanslı tek tek notalar); gitarın temiz sesini kendi amfisinden geçirir. `elektronik.py` elektronik sesleri hesaplar. Hazır parça, döngü ve yapay zekâ müziği yoktur.
Kurulum: `apt install fluidsynth musescore-general-soundfont`, `pip install mido numpy pillow`. `python muzik/parcalar.py <ad>` çalar (ikiden fazlasını aynı anda çalıştırma, bellek yetmez), `python muzik/test_parcalar.py` denetler, `python muzik/ornek.py <ad>` seslendirmesiz tanıtım videosunu yapar.
