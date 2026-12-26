# Nusret Short'u, üçüncü kurgu

`nusret/` içindeki ilk sürümün, kanal sahibinin altı düzeltmesine göre baştan kurulan hâli. Metin ve ses kaydı aynı. Üçüncü kurguda ses değişmedi; gemilerdeki çizim ayrıntısı videonun tamamına yayıldı.

## Kanal sahibinin kararları (sonraki videolar için de geçerli)
- Görsel tarz aynı: düz krem tahta, kalemle çizim. **3B görünüş yok.**
- Kalem sesi yok. Patlamadan önce eklenmiş sessizlik yok.
- Yazı hiçbir çizginin ya da yazının üstüne binmez; aynı anda ekranda az şey olur.
- Gemilerdeki çizim kalitesi her nesnede aynıdır: harita, deniz, mayın, rapor, takvim, patlama.
- Müzik sahneye göre değişir. Efekt yalnız olayla ilgili ve gerçek kayıttır.

## Nasıl çalışır
- `ders.py`: sahne planı. 22 ayrı temiz tahta; zamanlar doğrudan sesin saniyesidir.
- `video.py`: kareler. Tahtalar yana kayarak değişir, harita gemileri rotada süzülür.
- `modeller.py`, `cizgi.py`: gemilerin oranı için cetvel. Blender'da kurulan modelden yalnız düz yan görünüş çizgisi alınır (`cizgiler/`); videoya 3B hiçbir şey girmez.
- `nesneler.py`: gemi dışındaki nesnelerin cetveli (sekreterlik, takvim, dürbün, iğne, ağırlık, kaya, tabya, duman, patlamanın 12 evresi).
- `takim.py`: sahne takımı. Tepeli harita, dolu deniz, deniz dibi, harita gemileri, bayrak, güneş, ay, kare kare patlama.
- `yukselti.py`, `yukselti.npz`: haritadaki tepeler gerçek yükseltiden gölgelenir.
- `kalem3b.py`: bu çizgileri üç kalınlıkta kalem hamlesine çevirir.
- `ses.py`, `muzik_plan.py`, `muzik/`, `efekt/`: ses kurgusu.
- `denetim.py`: yazı çakışması, ekrandan taşma, geciken çizim. Sorun 0 olmadan video alınmaz.

`PY=python3 ./uret.sh anlatim.mp3 muzik efekt cikti/nusret.mp4` (ilk sürümdeki `kelime.json` ile `altyazi.py` altyazıyı verir.)

## Bilinmesi gerekenler
- Haritada mayınların aralığı ve gemilerin boyu şematiktir. Son sahnede iki gemi aynı ölçektedir.
- Tepeler: NASA SRTM yükselti verisi (kamu malı), AWS Terrain Tiles üzerinden. Kıyı çizgisi: GSHHG.
- Patlama 12 ayrı çizimden oluşur; hiçbir kare hazır görsel ya da video değildir.
- Müzik yapay zekâ ile üretildi: ACE-Step 1.5 XL turbo (MIT lisansı), `muzik_uret.py`.
- Efektlerin hepsi FSD50K / Freesound, CC0:

| No | Ad | Yükleyen |
|---|---|---|
| 161342 | Howitzer Artillery Gun Shot Sound Effect 02 | qubodup |
| 174884 | 110713_01 seagulls (4).wav | toiletrolltube |
| 182429 | Explosion | qubodup |
| 186925 | cannon_boom1.wav | ReadeOnly |
| 186951 | cannon_boom7.wav | ReadeOnly |
| 253606 | ship engine.wav | monotraum |
| 265625 | oil barrel explosion.wav | Veiler |
| 328615 | Diesel engine 1.WAV | Sandermotions |
| 343451 | Boom 1 | greenvwbeetle |
| 386213 | Steel - Chain drop | ldezem |
| 391948 | small splash | ssierra1202 |
| 391949 | splashy | ssierra1202 |
| 399453 | cemeterygate3.aif | celadon_noise |
| 411761 | Water Bubbles and Gurgles | Jamsponge |
| 417545 | Water splash, emptying a bucket 5 | wormer2 |
| 417752 | Water splash, emptying a bucket 6 | wormer2 |
| 418970 | explosion.wav | WhaTThes |
| 420716 | ship horn very close | tierrafilm@gmail.com |
| 423959 | Bubbling | Infernus2 |
| 425044 | Sound of the wind | ritacataludo |
| 425074 | sea 01.wav | hmilleo |
| 425704 | Woosh_Low_Short_01.wav | moogy73 |
| 426256 | Crumpling Paper.m4a | Clurky |
| 433749 | creaky hinge on the USS North Carolina | ChrisReierson |
