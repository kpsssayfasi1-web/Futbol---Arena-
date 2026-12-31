# Olta Tuzağı: "Stüdyo Film" görsel dilinin ikinci demosu

33 saniyelik dikey satranç Short'u (1080x1920, 60 fps). İlk demonun (19,9 sn) renk değiştiren sinema görünümünü korur, hamlelerin izlenebilirliğini düzeltir. Onaylanmış standart değildir, demodur.

Oyun: `4...Ag4 5.h3 h5 6.hxg4 hxg4 7.Ae1 Vh4 8.Fxc6 Vh1#`. Hiçbir hamle atlanmaz.

Kurallar (`npm test` denetler):
- Film tek, kesintisiz çekimdir. Kamera hep siyahın tarafında kalır; tahtanın yönü değişmez.
- Her hamlenin kalkış ve varış karesi hamle boyunca kadrajdadır.
- Renk düzeni: her videonun tek ana rengi vardır (`ANA_RENK`, burada zümrüt; safran ve kobalt başka videolar için hazırdır). Kırmızı yalnızca hatada (`??`), bordo yalnızca matta gelir. Yeni renk, hamlenin indiği kareden daire olarak yayılır. Koruma oku mavi olduğu için, ok kullanan videoda kobalt ana renk seçilmez.
- Büyük sözler taşlara değmez. Karelerin içine yazı yazılmaz.
- Kareler hamleyi anlatır (`boya.mjs`): çıkış karesinin kenarında iki çizgi koşup taşın gittiği yanda birleşir, sonra içi o yandan dolar; varış karesi taşın geldiği yönden dolar. Dolan renk hamlenin değeridir; sıradan hamlede setin vurgu rengidir (`set.mjs`).
- Oklar (`ok.mjs`) tahtaya boyalı ve mattır, kuyruğu siliktir: kırmızı tehdit, mavi koruma. Hedef taşın çevresinde aynı renkte halka kapanır. Matta kaçış kareleri kırmızıya döner. Yerleri python-chess ile hesaplanır.
- Değer ikonları (`!! ! !? ?! ? ?? #`, `ikon.mjs`) her hamlede değil, `ikon` yazılan hamlede çıkar. Hangi ikon olduğunu Stockfish belirler (`deger.py`), elle yazılmaz.
- Her taşın hareketi kendine özgüdür (`HAREKET`); taşlar her zaman dimdik durur, eğilmez ve gerilmez. Alınan taş ince toza dönüşür, toz `ruzgar` karesine doğru akar (`alis.mjs`).
- Üstünlük çubuğu (`katman.mjs`, yeri `not.mjs`): solda dikey, üstte rakibin, altta "sen" tarafının Stockfish kazanma ihtimali. 8 puandan büyük değişimde fark (+39) kısa süre görünür. Matta sola çekilir.
- Ses katmanları konuşmaya göre ayarlanır (`ses.py`): müzik 27, efektler 17, taş sesi 13 LU geride.
- Taşlar titremez, iz ya da silüet bırakmaz; şah devrilmez.

Dosyalar:
- `hikaye.mjs`: sahneler, renkler (`SETLER`, `RENKLER`), hamleler, kamera yolu (`YOL`)
- `set.mjs`, `taslar.mjs`, `alis.mjs`: stüdyo ve tahta, taşlar, taş alışı
- `esya.mjs`: sözler ve olta iğnesi
- `isaret.py` → `isaretler.mjs`, `deger.py` → `degerler.mjs`: konumdan hesaplanan oklar ve hamle değerleri; `not.mjs`: ikon ve renk eşlemesi
- `katman.mjs`, `maskot.js`: konuşma balonu, hamle hapı, ilerleme çizgisi, maskot
- `son.mjs`, `main.mjs`: son renk ve renk dairesi, kare çizimi
- `ses.py`, `ses_c.py`, `muzik/`: ses kurgusu, onaylı "Ses C", kendi bestemiz
- `model/taslar.py`: taş takımını üretir (gerek: bpy, numpy, scipy, scikit-image)

```
npm install
npm test
python3 isaret.py && python3 deger.py   # hamleler değişince (gerek: python-chess, stockfish)
python3 ses.py                    # cikti/ses.wav, cikti/zarf.json
node ciz.cjs --kare 0,6.1,18.5    # kontrol kareleri
node ciz.cjs --video --n 6        # cikti/olta-tuzagi.mp4 (4 çekirdekte yaklaşık 35 dakika; yarıda kalırsa sürer)
```

Sahne değişirse o sahnenin karelerini `cikti/kareler` içinden silip videoyu yeniden çizdir. Playwright ve ffmpeg gerekir. Anlatım (`ses/`) önceki videodandır.
