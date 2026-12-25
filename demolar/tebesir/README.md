# Tebeşir tahtası denemesi (25 Aralık 2026)

Renkli tebeşirle anlatım fikrinin ilk görsel denemesi. Her şey kodla üretilir (three.js), hazır görsel ya da ücretli araç yok.

## Stil kararları (kullanıcı, 25 Aralık 2026)

- Siyah tahta ve renkli tebeşir
- Ders anlatan öğretmen tahtası gibi görünür (görsel stil; anlatım dili ayrıca seçilecek). Çizgi film gibi hareket yok
- Yazı ve başlık gerçek tebeşir hissi verir; gölgeli başlık yok
- Maskot ya da sabit karakter yok. Konu gerektirirse kişi çizilir, ama iyi çizilir
- Kalın kontür, çok iyi çizim, elle çiziliyor hissi
- 3B çıkış yok

## Geçerli sürüm: `ders/` (Python: numpy, numba, opencv-python-headless)

- `motor.py`: tebeşir izi ve tahta; `harf.py`: el yazısı alfabemiz (`buyuk.json` büyük harfler)
- `gemi.py`: gerçek oranlı 3B modelden tebeşir çizimi; `kesit.py`: enine kesit
- `ders1.py`: tahta planı, zaman ve kamera; `video.py`: kareler; `ses.py`: ses

```bash
cd ders && mkdir -p cikti && python3 bak.py          # bütün tahta, tek görsel
python3 video.py olay && python3 ses.py
python3 video.py parca 0 230                         # kare aralığı; 4 parça yan yana ~1 dk
```

## Eski denemeler (bırakıldı)

- `harf.js`: kendi alfabemiz; `duz`, `golge`, `kontur` başlıkları
- `gemi2.js`: kalın kontürlü gemi, deniz ve karakter
- `duz-demo.js`: ikinci deneme (14,5 sn), sesi `ses-duz.mjs`
- `stil-yazi.js`, `stil-uzun.js`: yazı seçenekleri ve uzun video görünümü

İlk (3B) denemeden kalanlar:

- `tebesir.js`: çizgi, tarama ve yazı (basınç haritası; tane, tahtanın pürüzünden gelir)
- `gemi.js`: Vasa çizimi, katman katman
- `sahne.js`: 3B tahta, ışık, tahtadan çıkış, silgi. Temalar: `siyah`, `yesil`
- `dikey-siyah.js` (14 sn deneme), `dikey-yesil.js`, `yatay-siyah.js`, `yatay-yesil.js`: sahne ayarları
- `ses.mjs` + `ses.py`: tebeşir, rüzgâr, su ve silgi sesi (kodla)

```bash
npm install
node cek.mjs yatay-siyah.js --kare 1              # tek kare -> cikti/yatay-siyah/
node cek.mjs dikey-siyah.js --aralik 0,14         # bütün kareler (4 parçaya bölünürse ~2 dk)
node ses.mjs && python3 ses.py
node ses-duz.mjs && python3 ses.py cikti/olay-duz.json cikti/ses-duz.wav
ffmpeg -framerate 30 -i cikti/dikey-siyah/%05d.jpg -i cikti/ses.wav -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -shortest cikti/tebesir-deneme.mp4
```

Not: gemi denemede burnundan batıyor; gerçek Vasa yan yattı. Asıl videoda düzeltilmeli.
