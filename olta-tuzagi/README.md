# Olta Tuzağı: stüdyo filmi

63 saniyelik dikey satranç Short'u (9:16, 60 fps): 16 sahne, 18 hamle, siyahın gözünden.

Kurallar (`npm test` denetler):
- **Ana plan:** bütün hamleler aynı, kıpırdamayan plandan oynanır (yataydan 65 derece). 64 kare ve bütün taşlar kadrajdadır, tahta genişliğin %95'ini doldurur. Sürenin en az %80'i bu planda geçer.
- **Yakın plan** yalnız üç yerdedir (4...Ag4, 6.hxg4, mat), her biri en fazla 1,5 sn. Kesme yoktur; kamera süzülerek girer ve aynı yoldan çıkar. Kanca (ilk 5,75 sn) ayrıdır.
- **Renk dili:** kırmızı ok = tehdit, mavi ok = koruma, krem ok = açık hat, krem halka = kaçış karesi, kırmızı çarpı = kapanan kare. Son hamlenin iki karesi kendi renginin 18 puan açık tonudur. Işıma ve sarı kare yoktur.
- **Oklar elle yazılmaz:** `hikaye.mjs` yalnız soruyu verir (`isaret: [başla, bitiş, tür, kare]`), `isaret.py` cevabı python-chess ile hesaplayıp `isaretler.mjs` dosyasına yazar.
- **Hamle:** çıkış karesi açılır, taş kalkar, gider, konar; 0,45-0,55 sn. Konuş ile Ses C aynı karededir. Sonraki 0,6 saniyede hiçbir şey oynamaz.
- **Kırılma** yalnız 6.hxg4'tedir, 0,6 sn sürer. Öbür alınan taşlar sessizce silinir.
- **Zemin** üç renktir: hazırlık mavi, tuzak yeşil, mat koyu kırmızı.
- **Yazı** ekranın üst dörtte birindedir ve hiçbir taşa değmez. Karelerin içine yazı yazılmaz.
- **"??"** yalnız `motor.json`'da (Stockfish) ağır hata çıkan hamlelerde kullanılır.

Dosyalar:
- `hikaye.mjs`: sahneler, hamleler, kamera, renkler. Zamanlar sahnenin başına göredir
- `isaret.py`, `isaretler.mjs`, `isaret.mjs`: işaretlerin hesabı, sonucu, çizimi
- `motor.py`, `motor.json`: hamlelerin Stockfish değerlendirmesi
- `set.mjs`, `taslar.mjs`, `tepki.mjs`, `esya.mjs`: stüdyo ve tahta, taşlar ve kırıklar, şahın baş eğmesi, olta iğnesi
- `katman.mjs`, `maskot.js`: başlık, altyazı, hamle çizgisi, kanal maskotu
- `son.mjs`, `main.mjs`: son renk ve gren, kare çizimi (duran sahne bir kez çizilir)
- `ses.py`, `ses_c.py`: ses kurgusu; kanalın onaylı hamle sesi (main: `chesslab-video/audio/sfx.py`)
- `model/taslar.py`: taş takımını üretir (gerek: bpy, numpy, scipy, scikit-image)

```
npm install && pip install chess numpy
python3 isaret.py                    # hamle ya da işaret zamanı değişince
npm test
python3 ses.py                       # cikti/ses.wav, cikti/zarf.json
node ciz.cjs --kare 22,31.5,60       # kontrol kareleri
node ciz.cjs --video --n 16 --aralik 19.9166667-38.4 --cikis demo   # yalnız bir parça
node ciz.cjs --video --n 16 --kat 2  # tam video, 2160x3840 (--kat 1.3333: 1440x2560)
```

Kare klasörü yarıda kalan çizimi sürdürür; sahne değişince ilgili kareleri `cikti/` içinden sil. Playwright ve ffmpeg gerekir. Anlatım sesi (`ses/`) yayınlanan videodandır.
