# CLAUDE.md — Chesslab video projesi

Bu depo, Türkçe satranç kanalı **Chesslab**'in 3D satranç videolarını kodla üretir.
Görsel dil, kullanıcıyla tek tek demo yapılarak **onaylandı ve kilitlendi**. Aşağıdaki kurallar
değiştirilmeden uygulanmalı. Kullanıcı açıkça istemedikçe bu kuralların dışına çıkma.

## Kilitli kurallar (DEĞİŞTİRME)

1. **Ses:** Her taş inişinde yalnızca **bir adet tok ses (Ses C)** çalar (`audio/sfx.py`).
   Şah sesi, mat patlaması, tık, çıt, hışırtı gibi **başka hiçbir ses efekti yok**. (Müzik için aşağıdaki
   18 Aralık kararına bak: uzun videolarda alçak arka plan müziği var.)
   `render/run.js` sesi her klibin `sfx()` listesinden otomatik üretir.
2. **Parlama yok:** Işıltı, ışık izi, parlayan halka, kıvılcım, flaş ve parlama geçişi kullanılmaz.
   Bütün işaretler mattır, yani tahtanın rengine karışır. Eski parlamalı fonksiyonlar `fx.js`
   içinde duruyor ama **kullanılmaz** (dosya başındaki listeye bak).
3. **Taş hareketi** (`scene.js`, fizik tabanlı):
   - Taş önce hafifçe çöküp güç alır, sonra kalkar (yükseklik `arc` 0.42–0.55).
   - Taşırken gittiği yöne eğilir.
   - Ağırlığıyla iner, ezilip sallanarak oturur. İnişte mat ve gri bir toz kalkar.
4. **Yol animasyonu** (`moveFx7`):
   - Hamleden önce varış karesinde mat altın bir halka esneyerek belirir. Alma hamlesinde halka koyu kırmızıdır.
   - Taşın arkasında, boyanmış gibi duran ince altın bir çizgi uzar.
   - Taşın geçtiği her karenin ortasına bir altın nokta bırakılır.
   - İnişten sonra noktalar sırayla küçülüp kaybolur, çizgi de silinir. Tahtada iz kalmaz.
5. **Alınan taş:** Mat kırmızıya döner, vurulduğu anda küçülüp kaybolur. **Tahtanın yanına düşmez.**
6. **Şah (asla devrilmez):**
   - Şah çekilince: şahın karesi mat kırmızı olur, şah titrer, saldırandan şaha kırmızı ok çizilir.
   - Mat olunca: şahın karesi kırmızı olur, kaçış kareleri sırayla kırmızıya döner, tahta hafifçe kararır,
     şah titreyip geriye hafifçe yaslanır (`slump`). Bunların hepsi `kingFx6` ile yapılır.
7. **ŞAH MAT grafiği:** Varyasyon 1, yani yayın bandı (`matBanner`). Flaş ve parlama yok.
   Mattan ~1.15 sn sonra girer, ~3.7 sn ekranda kalır.
8. **Maskot:** Her zaman sağ üstte durur (210 px). **Anlatım maskotun konuşma balonundadır:**
   - Balon tek satırdır, karaoke tarzında kelime kelime ilerler. Uzun cümleler otomatik parçalanır, ikinci satıra geçmez.
   - Önemli kelimeler `hi` ile renklenir. Şah ve mat anlarında `mood:'red'` kullanılır.
   - Hamle listesi maskotun altındadır, her hamlenin yanında rozeti vardır.
   - Ekranın altında altyazı bandı **yoktur**.
9. **Rozetler:** Taş indikten sonra taşın üstünde belirir. Tipleri:
   `brilliant (!!)`, `great (!)`, `best (★)`, `good (👍)`, `ok (✓)`, `blunder (??)`, `miss (✗)`,
   `mistake (?)`, `inacc (?!)`, `book (kitap)`.
10. **Kazanma barı:** Solda durur. Etiketler `M3 → M2 → M1 → 1-0` ya da `+0.4`, `+7.9` gibi olur.
    Değer, hamlenin iniş anında güncellenir.
11. **Oklar** (`beam7`, mat): Ok tahtaya çiziliyormuş gibi uzar, ucu hafifçe esneyerek oturur.
    Gövdesinde yön gösteren şeritler akar, kaybolurken hedefe doğru geri çekilir.
    Renk anlamları: **altın = plan**, **yeşil = koruma**, **kırmızı = tehdit veya şah**.
12. **Tahta temaları:** `THEMES.A` Chesslab lacivert, `B` klasik ceviz, `C` turnuva yeşili,
    `D` mermer & altın. Her bölüm farklı temayla açılabilir. Taşlar her temada aynı fildişi/abanozdur.
13. **Bölüm geçişi (onaylı, değiştirme):**
    - Tarama çizgisi tahtayı uzak taraftan yakına doğru geçer. Geçtiği yerde eski taşlar tahtaya gömülür,
      yeni pozisyonun taşları yükselir ve tahta yeni temaya döner.
    - Solda "02 / BÖLÜM ADI" kartı görünür.
    - Örnek: `CLIPS.lolli` (0–6 sn).
14. **Kamera (A+B):**
    - Anlatım sırasında geniş 3/4 açı kullanılır (`el` 0.7–0.8, `dist` 14–17).
    - Hamle ve mat anlarında aksiyon karesine yakın, alçak bir kamera kullanılır (`el` 0.4–0.46, `dist` 8.5–10).
    - **Beyaz her zaman altta kalır** (`az` −0.4…0.6). Kamera asla yan yatmaz (roll yok).
    - Hedefin `y` değeri ~1.2–1.35 olmalı ki tahta konuşma balonunun altında kalsın.
15. **Notasyon Türkçe:** Ş = şah, V = vezir, K = kale, F = fil, A = at, piyonun harfi yoktur.
    Örnekler: `Kh8+`, `Şxh8`, `Vh7#`, `... Vxb2`.

## Yeni bölüm / klip ekleme (src/clips.js)

`CLIPS.dam`'ı kopyalayıp şablon olarak kullan. Bir klip `{dur, init(), render(t,R,ctx,W,H), sfx()}` içerir.

```js
// 1) Pozisyon: renk(w/b) + İngilizce taş harfi (K Q R B N P) + kare
const POS=['wKg1','wQd1', ... ,'bKg8', ...];
// 2) Hamleler: move(başlangıç_sn, süre_sn, 'from', 'to', {arc})   iniş = başlangıç + süre
const s=new Scene(POS);
s.move(4.6,0.95,'h1','h8',{arc:.5});            // alma hamlesi otomatik algılanır
s.trem.push({t0:5.55,t1:6.3,sq:'g8',a:.026});  // şah çekilen şah titrer
s.slump.push({t0:14.25,sq:'g8',dir:norm2([0.35,-1])}); // mattan sonra şah yaslanır
this.S=s.build();
```

`render()` içindeki sıra şöyledir (`CLIPS.dam`'daki gibi):
1. `st={pieces:S.state(t),hl:[],rings:[],pts:[],fx:[]}`
2. Açıklama okları: `beam7(st.fx,'e2','h5',t,t0,t1,COL.gold)`. Tehdit altındaki taş için `threatTint(st,t,'b2',t0,t1,S)`.
3. `moveFx7(S,t,st)`, ardından `kingFx6(t,st,[{t0,t1,sq:'g8'}],null,MAT_ZAMANI,'g8',['h8','f8',...])`.
4. Kamera: `camAt([{t,az,el,dist,tgt:[x,y,z],fov:30},...],t)`, `shake(...)`, ardından `R.render(st,cam,THEMES.A)`.
5. Arayüz: `vignette`, `brand`, `evalBar`, `pieceBadges`, `narrate`, `moveList3`, `matBanner`.
6. `sfx(){return sfxFromScene(this.S,MAT_ZAMANI);}`

**Zamanlama kuralları:**
- Rozet, hamle listesi satırı ve kazanma barı değişimi **iniş anında** (`t+d`) gelir.
- Bir anlatım satırı bitmeden sonraki başlamaz.
- ŞAH MAT bandı ekrandayken balonda uzun metin olmasın, bant ile balon çakışmasın.
- Geçişli klipte eski sahne `T1` anında dondurulur. Eski taşların `sinkT` ve yeni taşların `riseT` değerleri
  `swTime(z)` ile hesaplanır (`CLIPS.lolli.init`'e bak).

**Seslendirme:** ElevenLabs sesi ayrı üretilir. Balon metni, sesin cümle zamanlarına göre `t0/t1` ile
eşlenir. Seslendirme dosyası `ffmpeg` ile tok ses kanalının üstüne karıştırılabilir
(tok sesler ses yatağının altında kalmasın).

**Kontrol:** Her yeni klipte önce `--stills` ile en kalabalık anların karelerini çıkarıp bak, sonra
tam render al. Pozisyonların ve hamlelerin kurallara uygun olduğunu doğrula (mümkünse python-chess ile).

## Kanal sahibinin sonradan verdiği kararlar

- **17 Aralık 2026 – Kanal adı:** sol üstteki marka yazısı (`brand()`, `scene.js`) **CHESSLAB** (tek kelime).
  GPT-6.3 – Fable 5.2 uzun videosu da düzeltilmiş hâliyle CHESSLAB yazısıyla yeniden çizildi.
- **17 Aralık 2026 – Uzun video standardı:** bütün uzun videolar GPT-6.3 – Fable 5.2 videosunun görsel stilindedir
  (`chess-shorts/UZUN-VIDEO-STANDARDI.md`). Tek oyun anlatan videoda tek tema; birkaç farklı pozisyon ya da taktik
  işleyen videoda her yeni pozisyona tarama geçişiyle girilir ve tahta teması değişir (A → B → C → D).
- **30 Aralık 2026 – Süre (18 Aralık'taki en az 8 dakika kuralının yerine geçer):** video, en iyi hâli ne kadarsa o
  kadardır; 8 dakikanın çok altına düşmez, dolgu eklenmez (`chess-shorts/UZUN-VIDEO-STANDARDI.md`).
  `tools/build_gf.py` sesle tahmini süreyi yazar, 7 dakikanın altında yalnızca uyarır.
- **18 Aralık 2026 – Müzik:** kanal sahibi arka plan müziği istedi. Uzun videolarda (GPT videosu hariç) özgün,
  kodla bestelenmiş, telifsiz müzik çalar (`audio/music.py`): bölüm havası senaryodaki `MUSIC` sözlüğünden gelir,
  konuşmanın ~21 dB altında durur ve konuşurken kısılır (`tools/finish_gf.py`, `--no-music` ile kapanır). Shorts müziksiz.
- **29 Aralık 2026 – Müzik (öncekinin yerine geçer):** Shorts dahil her videoda müzik var. Müziği `../muzik/bestele.py` besteler,
  hazır parça ve yapay zekâ müzik modeli kullanılmaz. Senaryoda `MUSIC` = bölüm -> gerilim, sinsi, duygu, rekabet, gizem, zafer;
  Short kesitinde `MUSIC_SHORT`. Kurallar: `../muzik/README.md`, test: `python3 ../muzik/test_bestele.py`. 18 ve 19 Aralık tarihli müzik maddeleri yalnız eski videolar içindir.
- **19 Aralık 2026 – Rekabetçi müzik, bitiş:** `audio/music_rekabet.py` (`duello`, `saat`, `arena`, `saat_arena`);
  senaryoda `MUSIC_STYLE` varsa `finish_gf.py` onu `MUSIC` havalarından gelen yoğunluk eğrisiyle çalar. Bitiş ekranı
  **yok** (kanal sahibi istemedi). Ortada bir kez sessiz abone etiketi: satıra `fx="abone"` (`src/gfcards.js`).
- **19 Aralık 2026 – three.js motoru (kesin kural, kanal sahibinin kararı):** bundan sonraki **bütün videolar** (uzun video
  ve Shorts) three.js ile çizilir. `src/engine3.js` (`Renderer3`) eski motorla aynı arayüzde (`render(st,cam,theme)`), aynı taş
  geometrisi, sahne ve efektlerle çizer; fiziksel malzeme, yumuşak gölge ve ekran uzayı yansıması three.js'ten gelir.
  `render/page.html` varsayılan olarak three.js'i yükler; `run_gf.js` ve `run.js` ek bayrak istemez. Eski WebGL2 motoru
  (`src/engine.js`) yalnızca eski bir videoyu birebir yeniden üretmek için `--engine old` ile açılır. Taş geometrisi ve
  `scene.js`/`fx.js` iki motorda ortaktır; görsel bir değişiklik iki motorda da aynı görünmelidir.
- **19 Aralık 2026 – Gürel–Gukesh müziği:** `MUSIC_STYLE = "saat_arena_sakin"` (2+3 karışımı, "aşırı hareketli olmasın").
- **18 Aralık 2026 – Seslendirme metni:** tek parça verilir, kesme işaretsiz Türkçe okunuşla (`tools/tts_tr.py`:
  d3'e -> de üçe, Ediz'e -> Edize). Ses tek dosya (ya da sırayla `parca1.mp3`, `parca2.mp3` ...) gelir; `align_gf.py` böler.
- **17 Aralık 2026 – Ses:** ElevenLabs **Batuhan Altınova – Warm** (`vwmWyMlmlJtiiXeCVRKn`, `eleven_v4`),
  kanal sahibi kendi sesini klonlayana kadar kalıcı.
- **Shorts:** 31 Aralık 2026'dan beri kesitler de film tarzında çizilir (`../chess-shorts/SHORTS-STANDARDI.md`). Aşağısı eski kesitler içindir.
- **Eski Shorts (dikey 1080x1920):** uzun videonun kesiti aynı (three.js) motorla dikey çizilir: maskot ve tek satır balon üstte,
  tahta ortada, kartlar ve ŞAH MAT bandı tahtanın altında; ilk kare dolu (siyahtan açılma yok), video matta biter,
  son 1,5 sn sessiz "CHESSLAB · ABONE OL" yazısı. Örnek: `senaryo/gf_short.py`
  (`python3 tools/build_gf.py --short --audio`, `node render/run_gf.js --vertical --data gfs_data.js --name gfs --range a,b`,
  `python3 tools/finish_gf.py --short`). Kesitte yeni seslendirme yok: cümleler ve ses uzun videodan alınır.
  Her uzun videonun kesiti kendi modülündedir: uzun senaryoda `SHORT = "<modül>"` (ör. `gurel_gukesh_short.py`, META,
  OVERRIDE ve BOOK_PLIES uzun videodan alınır); dosyalar `<ID>s_*` (`ggs_data.js`, `timing_ggs.json`, `out/ggs.mp4`):
  `GF_SENARYO=gurel_gukesh python3 tools/build_gf.py --short --audio` ... `GF_SENARYO=gurel_gukesh python3 tools/finish_gf.py --short`.
- **22 Aralık 2026 – Çok pozisyonlu uzun video:** birkaç farklı pozisyon işleyen videoda senaryoya `MULTI = True` yazılır (örnek ve alanların
  açıklaması: `senaryo/yedi_hata.py`). Hamleler SAN ile satırda durur (`mv`), `back` tahtayı geri sarar, `fiyat` fiyat etiketini, `fis` faturayı
  gösterir. Sıra: `tools/eval_multi.py` (Stockfish değerleri) → `tools/build_gf.py` → `render/run_gf.js --data yh_data.js --name yh`. Oynatıcı
  `src/gfm.js`, hamle ve fiyat denetimi `tools/multi.py`. `--short` bu modda henüz yok. python-chess gerektiği için
  `../chess-shorts/.venv/bin/python` kullanılır.
- **22 Aralık 2026 – Ok düzeltmesi:** `engine3.js`'te okların gövdesi çizilmiyordu (yalnız uç görünüyordu), düzeltildi. Bundan önce
  three.js ile çizilen videolarda (ör. Gürel–Gukesh kesiti) oklar eksiktir; yeniden çizilirse tam çıkar.
- **25 Aralık 2026 – Deney videosu (taş soyma):** kayıtlı maçlardan kurulan çok pozisyonlu video (`senaryo/tas_tas.py`, ID `tt`). Konum ve hamleler
  `chess-shorts/maclar/soyma/` kaydından okunur (`tools/soyma.py`), kayıtta olmayan hamle hatadır. Ek alanlar: bölümde `oyun`, `big`, `etiket`; satırda
  `ileri` (kayıttaki başka ana geçiş), `soy` (taş tahtaya gömülür), `skor` (on maç kartı), `merdiven` (puan tablosu, `LADDER`). Çizim `src/gfm_soyma.js`,
  deney `tools/soyma_deneyi.py`, test `../chess-shorts/.venv/bin/python tools/test_soyma.py`.
  Ses akıcılığı: senaryodaki `TEMPO` ve `PAUSE_MAX` konuşmasız araları kısaltır (`UZUN-VIDEO-STANDARDI.md` bölüm 4),
  test `../chess-shorts/.venv/bin/python tools/test_ses.py`.
