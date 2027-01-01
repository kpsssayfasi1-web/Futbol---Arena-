# Eski Shorts stili: krem masalı "lab" görünümü (17–31 Aralık 2026)

> **Bu stil silinmez (31 Aralık 2026, kanal sahibinin kararı).** Yeni Shorts film tarzındadır (`SHORTS-STANDARDI.md`). Film tarzındaki ilk Short
> yayınlanınca kanal sahibi iki stili izleyicilere oylatacak; izleyiciler eskisini isterse Shorts bu dosyayla sürer.
> Aşağısı eski standardın değişmemiş metnidir. "Bundan sonraki bütün Shorts" sözü o günkü karardır.

Kanal sahibi `vezir-sekiz-piyon` Short'unu ("Tek Vezir, Sekiz Piyon") onayladı ve bundan sonraki bütün Shorts'un
**bu kalitede ve bu görünümde** üretilmesini istedi. Bu dosya o videoda uygulanan her şeyi toplar. FORMATLAR.md'deki
kurallar geçerliliğini korur; bu dosya onların üstüne bu videonun ayarlarını ve iş akışını ekler. Çelişen yerde bu
dosya geçerlidir.

* **Referans senaryo:** `scripts/vezir-sekiz-piyon.json` (görünüm ve teknik alanlar için şablon; anlatım sırası `SENARYO-VE-KURGU.md` bölüm 3'ten)
* **Referans kareler:** `branding/shorts-video-referans-1.jpg` (tek satır balon, ok, maskot kartı), `branding/shorts-video-referans-2.jpg` (doruk matı)
* **Referans kapak promptları:** `KAPAK-STILI.md`, bölüm 3.1

> **Senaryo ve kurgu (29 Aralık 2026):** ilk cümle, sahne sırası, dönüş ve bitiş `SENARYO-VE-KURGU.md`'dedir ve orada
> yazan geçerlidir. Bu dosya görünümü, seslendirmeyi, zamanlamayı ve teslimi anlatır. Referans senaryo görünüm için
> örnektir; açılışı (doruk karesiyle başlayıp başa dönmesi) artık örnek alınmaz.

## 1. Video görünümü

* **Motor three.js (19 Aralık 2026, kanal sahibinin kararı):** bütün Shorts three.js ile çizilir. Masa görünümlü Shorts
  `renderer3d/` (three.js) ile; uzun videodan kesilen Shorts `chesslab-video/` three.js motoruyla (`src/engine3.js`,
  uzun videonun stiliyle, örnek `senaryo/gurel_gukesh_short.py`). Eski 2B ve WebGL2 motorları yeni videoda kullanılmaz.
* 3B "lab" masa görünümü (FORMATLAR.md ev kuralı 16), dikey 1080x1920.
* **Tahta `adacayi`, taşlar `klasik`** (Staunton, fildişi–siyah). Bu kombinasyon Shorts'un standardıdır. `ahsap` sette şah
  ile vezir birbirine çok benzedi; klasik sette şahın haçı onu vezirden açıkça ayırır. Başka bir kombinasyon yalnızca
  kanal sahibi isterse kullanılır.
* Sol üstte saydam logo, sağ üstte sunucu maskot kartı. Ekranda başlık yazısı yok.
* **Konuşma balonu tek satır** (kanal sahibinin kuralı): bir parçaya balona sığdığı kadar kelime girer, ikinci satıra
  asla taşmaz. Kelimeler seslendirmenin gerçek kelime zamanlarıyla (Whisper) ilerler. Söylenen kelime altın, tehlike
  kelimeleri mercan, kare ve taş adları mavi, `keywords` yeşil.
* Yeni pozisyona geçiş (yalnız ilk deneme ya da ilk madde bittikten sonra) **kareye dalış** (`dive`): sahne, yeni pozisyonun asıl taşının karesine dalarak açılır.
* Her bölümün ilk sahnesinde tahtanın üstünde koyu **bölüm etiketi** (`tag`, en fazla 22 harf): Shorts'ta 3–5 tane.
* Önemli kareler **halka** (`rings` + `ringsAt`), hatlar `lanes`, oklar `arrows`; renklerin anlamı sabit (ev kuralı 13).
* **Tek doruk:** büyük "ŞAH MAT" amblemi yalnızca videonun sonundaki matta çıkar. Videonun ortasındaki ara matlarda
  sahneye `"banner": false` ve onun yerine kısa bir `"label"` ("Vezir kazandı", "Berabere") yazılır.
* Video doruk anında biter, ardından 1,5 sn sessiz "CHESSLAB · ABONE OL" yazısı.

## 2. Kurgu ve anlatım

* **12 sahne civarı.** Shorts'ta süre kuralı yok (18 Aralık 2026, kanal sahibinin kararı): anlatım ne kadar sürüyorsa video o kadardır; süreyi tutturmak için cümle, sahne ya da duraklama eklenmez, çıkarılmaz. Metin anlatılacak şey kadar yazılır; ses sonradan kırpılmaz.
* **Anlatım dili (30 Aralık 2026, kanal sahibinin kararı):** `SENARYO-VE-KURGU.md` bölüm 1A, Shorts'a özgü ekler bölüm 2A.
* **Hamleler çok basit olmaz (30 Aralık 2026, kanal sahibinin kararı):** konu, `node src/mekanik.js` ile ölçülerek seçilir (bölüm 2B).
* **Hamleler gerçekçi olur (30 Aralık 2026, kanal sahibinin kararı):** iki tarafın her hamlesi `node src/gercekcilik.js` ile puanlanır, en düşük
  puan 6'dır (bölüm 2C). Teslimde en düşük ve ortalama puan söylenir.
* **İlk cümle soru ya da çelişki kurar, sonucu söylemez; ekranda oyunun başladığı tahta durur.** Doruk
  pozisyonu başta gösterilmez, başa sarılmaz. Son cümle ilk cümledeki nesneye bağlanır. Ayrıntı ve dört kalıp:
  `SENARYO-VE-KURGU.md` bölüm 3.
* **Kıvrım ~%60'ta** ("Ama piyonları bir kare daha ilerlet.") ve vurgudan önceki sahneye `"pause": 0.5`.
* **Arka plan müziği her Short'ta var (29 Aralık 2026, kanal sahibinin kararı):** konuya göre Claude seçer, orkestra ve
  opera havası olmaz. Seçim tablosu, üretim ve telif: `../muzik/README.md`.
* **Deney videolarında** maçlar gerçekten oynatılır ve bir kez oynanır: kayıtlar `maclar/<ad>-*.json`, ayarlar
  `source` alanına ve YouTube açıklamasına yazılır. Videoda gösterilmeyen maç açıklamanın "Videoda" listesine girmez.
* Normal formatlarda `"verify": {"mode": "result"}` (deney) ya da formatın kendi doğrulama modu; rapor hatasız olmalı.

## 3. Seslendirme ve zamanlama (sırasıyla)

1. Senaryo `SENARYO-VE-KURGU.md`'ye göre `yt-script` becerisiyle yazılır (`CLAUDE.md`, "YouTube becerileri"), o dosyanın bölüm 7'deki listesi işaretlenir, `node src/verify.js scripts/<id>.json` hatasız geçer.
2. **Dopamin kontrolü (24 Aralık 2026'dan beri, senaryonun son kontrolü):** `dopamin` skill'iyle senaryo baştan sona taranır.
   * Bakılan yerler: ilk 3 saniye merak uyandırıyor mu, 8 saniyeden uzun süre yeni bir merak ya da gelişme olmadan geçiyor
     mu, kıvrım (~%60) yerinde mi, tekdüze ya da gereksiz cümle var mı.
   * Bulunan her zayıf yer zaman koduyla yazılır ve düzeltilir: cümle sıkılaştırılır, sırası değişir, çıkarılır ya da
     ekrandaki olay öne alınır.
   * Kanal kuralları skill'den önce gelir: "Büyük Soru" ve "Re-Hook" soruyla da düz cümleyle de kurulabilir, cevabı videoda
     verilir; abartı kelimesi ve "görsel şok" yok, süre için ekleme yok, doğru olmayan iddia yok.
     Skill'in kamera ve müzik önerileri bölüm 1 ve 2'ye uyuyorsa alınır.
   * Bir şey değiştiyse 1. adım yeniden çalıştırılır; hatasız geçmeden sese geçilmez.
   * Sonuç kanal sahibine teslimde 1–3 satırla söylenir (ne bulundu, ne düzeltildi; sorun yoksa "sorun yok").
3. Ses: `node src/tts.js scripts/<id>.json --generate`. API 402 verirse kanal sahibine **tek blok hâlinde, satır satır
   metin** verilir (ses Batuhan Altınova – Warm, `eleven_v4`); gelen dosya `node src/splitvo.js scripts/<id>.json <ses>.mp3`
   ile sahnelere bölünür.
4. `node src/align.js scripts/<id>.json` ile her sahnenin kelime zamanları çıkarılır (`vo/<id>/NN.words.json`).
5. **Hamleler, halkalar, oklar ve etiketler anlatıldıkları kelimeye oturtulur** (`movesAt`, `ringsAt`, `arrowsAt`,
   `lanesAt`, `label.at`; sahne başından saniye). Hamleler arası en az ~0,95 sn.
6. **Yeni pozisyonla açılan (geçişli) sahnede hamleler 0,9 sn geç başlar:** o sahnelerde `movesAt` = istenen an − 0,9.
   Halka, ok ve etiket zamanları kaydırılmaz.
7. Müzik: `render.js` konuya göre kendiliğinden besteler (`muzik/bestele.py`). Formatın havası konuya uymuyorsa senaryoya
   `"muzik": "gerilim"` gibi yazılır.
8. Whisper uyarısı: sayılar rakamla duyulursa ("yirmi beşinci" → "25.") uyarı yanlış alarmdır; kelime zamanlarında
   o yer görünüyorsa ses yeniden üretilmez.

## 4. Kontrol (teslimden önce)

* `node src/render.js scripts/<id>.json --stills ...` ile kontrol kareleri; sonra tam render. `render.js` 4 sn'den uzun
  durgunluk bulursa video üretmez: o aralığa halka, ok ya da hamle eklenir.
* Bitmiş videodan kareler çıkarılıp gözle bakılır: balon tek satır, taşlar ayırt ediliyor, her hamle dalıştan önce
  yerine iniyor, ara matlarda amblem yok, doruk matında amblem var, kapanış yazısı var.
* `npm test` geçer.

## 5. Teslim

* Video `output/<id>.mp4` ve `yayin/<id>.md` kanal sahibine dosya olarak gönderilir.
* `yayin/<id>.md`: 3 başlık, açıklama ("Videoda" listesinde yalnızca gösterilenler), hashtag'ler (`#short`/`#shorts` yok), etiketler
  ("satranç nasıl oynanır" her zaman var), açıklamada piyon emojisi ve font satırı yok, sabit yorum (soru değil, düz cümle), **İlgili video** (yalnızca yayında olan, konuya en yakın uzun video) ve **iki kapak promptu
  (A ve B), `KAPAK-STILI.md` bölüm 3.1'deki referans promptların yapısıyla**.
* `GECMIS.md`'ye satır, commit, `main`.
