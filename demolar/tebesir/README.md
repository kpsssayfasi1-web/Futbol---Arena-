# Tebeşir tahtası denemesi (25 Aralık 2026)

Renkli tebeşirle anlatım fikrinin ilk görsel denemesi. Her şey kodla üretilir (three.js), hazır görsel ya da ücretli araç yok.

## Stil kararları (kullanıcı onayı, 25 Aralık 2026)

- Siyah tahta ve renkli tebeşir: evet
- Çizimin tahtadan 3B çıkması: hayır. Çizimler tahtada düz kalır, hareket düz çizimle verilir
- Çizimler kalın kontürlü
- Yazı kanala özgü olacak: `harf.js` (hazır font değil). Başlık seçeneği (1/2/3) henüz onaylanmadı

## Dosyalar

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
