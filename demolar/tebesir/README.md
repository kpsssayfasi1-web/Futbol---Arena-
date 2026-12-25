# Tebeşir tahtası denemesi (25 Aralık 2026)

> Yeni oturumda önce `DEVAM.md` okunur. Seçilen iki stilin örnek kareleri `stil-ornekleri/` içinde.

Renkli tebeşirle anlatım fikrinin ilk görsel denemesi. Her şey kodla üretilir (three.js), hazır görsel ya da ücretli araç yok.

## Stil kararları (kullanıcı, 25 Aralık 2026)

- Son seçim: krem tahta ve renkli tahta kalemi. Güçlü aday: siyah tahta ve parlak tahta kalemi. Aşağıdaki maddelerde "tebeşir" geçen yerler kalem için de geçerlidir
- Ders anlatan öğretmen tahtası gibi görünür (görsel stil; anlatım dili ayrıca seçilecek). Çizgi film gibi hareket yok
- Yazı ve başlık gerçek tebeşir hissi verir; gölgeli başlık yok
- Maskot ya da sabit karakter yok. Konu gerektirirse kişi çizilir, ama iyi çizilir
- Kalın kontür, çok iyi çizim, elle çiziliyor hissi
- 3B çıkış yok
- Tebeşir çubuğu görünmez (ancak gerçekçi bir el tutuyorsa olurdu; açık lisanslı el modeli yetersiz kaldı)
- Yazı kalın ve net
- Tahta yepyeni durur: silinmiş eski yazı, silgi izi ve toz bulutu yok
- Çizim hızlı: her çizim anlatımdaki kelimesiyle gelir, cümleden cümleye geçilir

## Geçerli sürüm: `ders/`

Gerekenler: `pip install numpy numba opencv-python-headless piper-tts` ve ffmpeg.

- `motor.py`: tebeşir izi ve tahta; `harf.py`: el yazısı alfabemiz (`buyuk.json` büyük harfler)
- `gemi.py`: gerçek oranlı 3B modelden tebeşir çizimi; `kesit.py`: enine kesit
- `anlatim.py`: geçici yerel ses ve kelime zamanları. **Ses modeli (piper tr_TR-dfki, CC BY-NC-SA) yalnız taslak içindir, yayında kullanılamaz**
- `ders2.py`: tahta planı, kelimeye bağlı zamanlar ve kamera; `video.py`: kareler; `ses.py`: ses karışımı

- `kalem.py`, `ders3.py`: ikinci stil adayı, **beyaz tahta ve renkli tahta kalemi**. Aynı ders, ses, zaman ve kamera; yalnız malzeme değişir. Üretmek için `DERS=ders3 ./uret.sh cikti/kalem.mp4`. Tebeşir mi kalem mi, ikisi `temiz.py` içinde birleştirildi

- `temiz.py`, `ders4.py`: temiz tebeşir. Kontür çevresinde ince siyah boşluk, toz yerine ışığa göre kalınlaşan tarama, daha canlı renk ve sakin tahta. Son kadrajda alt %18 Shorts yazıları için boş. Üretmek için `DERS=ders4 ./uret.sh cikti/video.mp4`

- `parlak.py`, `ders5.py`: siyah tahtada parlak tahta kalemi, yedek stil. Tane ve toz yok, çizgi pürüzsüz ve opak. Üretmek için `DERS=ders5 ./uret.sh cikti/video.mp4`

- `net.py`, `ders6.py`: **net tebeşir**. Çizginin biçimi ve kenarı kalemle aynı, tebeşir hissi yalnız içindeki ince taneden gelir (`DERS=ders6`).
- `ders7.py`: koyu gri tahtada parlak kalem (`DERS=ders7`, tahta ve renkler `parlak.py` içinde)

- `krem.py`, `ders8.py`: **SEÇİLEN STİL: krem tahta ve renkli tahta kalemi**. `DERS=ders8 TON=krem ./uret.sh cikti/video.mp4` (ton: kirik, krem, kum, gri). `python3 tonlar.py` dört tonu yan yana koyar

```bash
cd ders && mkdir -p cikti/ses-model
U=https://huggingface.co/rhasspy/piper-voices/resolve/main/tr/tr_TR/dfki/medium/tr_TR-dfki-medium.onnx
curl -L -o cikti/ses-model/dfki.onnx $U; curl -L -o cikti/ses-model/dfki.onnx.json $U.json
python3 anlatim.py && python3 bak.py     # ses + bütün tahta tek görselde
./uret.sh cikti/video.mp4                # bütün video, ~1 dk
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
