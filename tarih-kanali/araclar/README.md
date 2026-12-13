# Montaj araçları

Bir videonun seslendirmesi ve görselleri hazır olunca Claude bu araçlarla videoyu kurar. Video üretiminde dış servis (ElevenLabs vb.) kullanılmaz; hareketlerin hepsi kodla üretilir.

## Ses ve zamanlama
1. `transcribe.py <ses> <çıktı.json> medium`: seslendirmeyi kelime kelime zamanlar (faster-whisper; `HF_HUB_DISABLE_XET=1` gerekir). `medium` modeli cümle başlarında `small`'dan belirgin şekilde daha isabetli.
2. `align.py <sahneler.json> <kelimeler.json> <hizalı.json>`: metnin kelimelerini zamanlarla eşler.
3. `onset.py <hizalı.json> <hizalı_o.json>`: duraklamadan sonra gelen kelimelerin başlangıcını sesin gerçek enerji başlangıcına oturtur (yazı ve kartlar sesten önce çıkmasın diye).
4. `build.py`: ses düzeltmesi, sahne zamanları, uzun çekimlerin bölünmesi, bilgi kartlarının anahtar kelimeye göre zamanlanması (LABELS), altyazı, efektler, müzik ve −14 LUFS miks. `plan.json` yazar.

## Görüntü
- **v3 (Derinkuyu son hali):** her sahne maket kamerasıyla çekilir; alev, toz, kar gibi ortam efektleri ve odak bulanıklığı kapalıdır (dof=0) (`parallax.Shot(isim, {}, kamera)`). Kamera hareketi sahneden sahneye değişir (içeri itme, geri çekilme, sağa/sola kayma, yükselme); pan/zoom gereken sahnelerde bunun üstüne 2B kamera hareketi eklenir.
- `ikon.py`: taş tablet tarzında ikonlar: köşeli 3D kabartma ok şeridi (lacivert kenar, gölge, çizilerek ilerler), kesikli sınır, düşüp yere oturan konum iğnesi ve yer halkası, altıgen rozet, yuvarlanan taş kapı, saat dilimi, yön okçukları, küçük taş tablet harita etiketleri. İkonlar kameradan sonra çizilir; `render.Cam` görsel koordinatını derinliğe göre ekrandaki yerine taşır, böylece ikonlar haritaya yapışık kalır ve net görünür.
- `parallax.py`: "maketi gerçek kamerayla çekme": Depth Anything (ONNX) derinliği, iki katman + LaMa (ONNX) ile açılan boşluk dolgusu, kamera itme/kaydırma, el kamerası kıpırtısı, ışık parlaması, gren.
- `derinlik.py`, `lama.py`: derinlik haritası ve boşluk doldurma (CPU, önbellekli). `prepass.py`: render öncesi derinlik/dolguları paralel hazırlar.
- `grafik.py` (v2, artık kullanılmıyor): belgesel hareketli grafikleri: ışıldayan rotalar, rota üzerinde akan ışık parçacıkları, nabız atan konum noktaları, kesikli sınır, ışık halkası vurgusu, saat dilimi.
- Figür kaydırma ve eklemli yürütme (kukla) denendi, gerçekçi bulunmadı; kullanılmıyor. Figürlerde yalnız nefes; ortamda alev, ışık, toz, kar, su, duman.
- `canli.py`: görselleri canlandıran motor. SlimSAM ile kişi/nesne maskeleri, arka plan doldurma, katman hareketleri (nefes, yürüme, sallanma, çekiç vuruşu, sarkaç, yuvarlanma, bayrak dalgası…), alev titremesi ve ışık, toz, kar, kül, duman, kıvılcım, su, kuş, yıldız, şimşek gibi efektler. Her şey zamanın saf fonksiyonu; paralel render güvenli.
- `hareket.py`: her görselin hareket tarifi (koordinatlar 1920×1080 görsel uzayında).
- `sam.py`: SlimSAM ONNX nokta-istemli maske (modeller `scratchpad/models/sam/onnx/`).
- `tablet.py`: taş tablet bilgi kartı (lacivert çerçeve, terrakota yüzey, güçlü gölge); çok parçalı kartlar parça parça belirir.
- `render.py plan.json <çıktı.mp4> [baş] [son] [noaudio]`: kare üretimi; kamera, harita okları/iğneleri, taş kapı simgeleri, bölüm kartı, altyazı.
- `par.py plan.json <çıktı.mp4> 4 [baş] [son]`: 4 parça paralel render, birleştirme ve sesi tek seferde ekleme.

## Kontrol
- `kareler.py <çıktı.jpg> <saniye>...`: son videodan istenen anların karelerini tek sayfada gösterir. `demo_maket_ikon.py <n>`: maket kamerası + ikon demosu.
- `gridsheet.py`, `maskcheck.py`, `sheetall.py`, `testclip.py`, `still.py`: koordinat ızgarası, maske kontrolü, sahne karelerinin toplu önizlemesi, kısa deneme klibi.
- `muzik.py`, `sfx.py`: telifsiz, kodla üretilmiş ortam müziği ve ses efektleri.

Sahneye özel animasyonlar (harita yolları, kesit katları, hareket tarifleri) Derinkuyu'ya göre yazılı; yeni videoda `build.py` içindeki ANIM/LABELS, `render.py` içindeki koordinatlar ve `hareket.py` güncellenir.

## kanal_gorselleri.py

Kanal görsellerini (profil 800×800, banner 2560×1440, filigran 150×150) kodla üretir. Profil: video etiketleriyle aynı taş tablet stili ve soru işareti. Banner: s027 sahnesi, ortada koyu şerit, kanal adı ve slogan güvenli alanın (1546×423) içinde. Çıktı: `kanal/gorseller/`.

## banner_yazi.py

Kullanıcının ürettiği banner'a (`kanal/gorseller/ham/banner.png`) kanal adını ve alt metni dört stilde yazar: A yüzeyli altın + turkuaz taş levha, B krem-altın + yıldız ayraçlı kelimeler, C ışıltılı krem + lacivert cam kapsül, D altın gradyan + turkuaz çerçeveli kapsül. Yazılar telefon güvenli alanına (1546×423) sığdırılır. Çıktı: `kanal/gorseller/banner-secenek/`.

## banner_son.py

Kanalın son banner'ı: A'nın yüzeyli altın başlığı + B'nin konu kelimeleri (TARİH, GİZEM, BİLİM, UZAY), lacivert yüzeyli, altın kenarlı levhada, turkuaz taş ayraçlarla (`V2`). V1 ve V3 denenen diğer levhalar. Çıktı: `kanal/gorseller/banner_2560x1440.jpg`.

## filigran.py

`python3 filigran.py logo.png filigran_150.png`: logodaki soru işaretini arka plandan ayırır, lacivert kenar ve hafif gölge ekler, şeffaf 150×150 PNG kaydeder.

## logo_netlestir.py

`python3 logo_netlestir.py ham/logo.png cikti.png`: uygulamanın ürettiği logodaki yumuşak, parlamalı kenarları netleştirir. Arka planı temiz yumuşak geçişle yeniden çizer, soru işaretinin dış hattını keskin keser, yüzeyleri hafifçe keskinleştirir; ışıltı ve gölgeyi geri ekler. Profil (800) ve filigran (150, altın halkalı rozet) bu çıktıdan tek adımda küçültülür.
