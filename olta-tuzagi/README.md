# Olta Tuzağı: "Stüdyo Film" görsel dilinin ikinci demosu

33 saniyelik dikey satranç Short'u (1080x1920, 60 fps). İlk demonun (19,9 sn) renk değiştiren sinema görünümünü korur, hamlelerin izlenebilirliğini düzeltir. Onaylanmış standart değildir, demodur.

Oyun: `4...Ag4 5.h3 h5 6.hxg4 hxg4 7.Ae1 Vh4 8.Fxc6 Vh1#`. Hiçbir hamle atlanmaz.

Kurallar (`npm test` denetler):
- Film tek, kesintisiz çekimdir. Kamera hep siyahın tarafında kalır; tahtanın yönü değişmez.
- Her hamlenin kalkış ve varış karesi hamle boyunca kadrajdadır.
- Her perdenin rengi vardır: safran (yem), kırmızı (hata), zümrüt (açık hat), kobalt (vezir), bordo (mat). Yeni renk, vuruşun olduğu kareden daire olarak yayılır.
- Büyük sözler taşlara değmez. Karelerin içine yazı yazılmaz.
- Kareler hamleyi anlatır (`boya.mjs`): taşın geçtiği kareler kısa süre aydınlanır, çıkış karesi koyu bir yuvaya döner (ortasında taban halkası), arkada hedefe toplanan bir çizgi kalır (atta L), varış karesi taşın geldiği yönden dolar. Dolan renk hamlenin değeridir; sıradan hamlede setin açık tonudur.
- Oklar (`ok.mjs`) tahtaya oturan krem kenarlı mat plakalardır: kırmızı tehdit, mavi koruma. Matta kaçış kareleri kırmızıya döner. Hedefe değince hedef karesi okun renginde dolar. Yerleri python-chess ile hesaplanır.
- Değer ikonları (`!! ! !? ?! ? ?? #`, `ikon.mjs`) her hamlede değil, `ikon` yazılan hamlede çıkar. Hangi ikon olduğunu Stockfish belirler (`deger.py`), elle yazılmaz.
- Her taşın hareketi kendine özgüdür (`HAREKET`); inişte önce kenarı değer, sonra düz oturur. Alınan taş önce çatlar, sonra dağılır.
- Üstünlük çubuğu (`katman.mjs`) "sen" tarafının Stockfish kazanma ihtimalidir.
- Ses katmanları konuşmaya göre ayarlanır (`ses.py`): müzik 27, efektler 17, taş sesi 13 LU geride.
- Taşlar titremez, iz ya da silüet bırakmaz; şah devrilmez.

Dosyalar:
- `hikaye.mjs`: sahneler, renkler (`SETLER`, `RENKLER`), hamleler, kamera yolu (`YOL`)
- `set.mjs`, `taslar.mjs`, `tepki.mjs`: stüdyo ve tahta, taşlar ve kırıklar, komşu taşların tepkisi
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
