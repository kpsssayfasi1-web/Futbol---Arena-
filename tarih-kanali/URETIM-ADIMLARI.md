# Video üretim adımları

**Durum: KİLİTLİ (13 Aralık 2026, kullanıcı onayı).** "Cevapsız Sorular kanalına video üretelim" denince Claude bu dosyayı açar ve 1. adımdan başlar. Değişiklik gerekirse kullanıcıyla birlikte düşünülür, karar verilir ve sondaki değişiklik kaydına yazılır.

Derinkuyu videosunda attığımız adımlardan çıkarıldı (kanal kurulumu ve efekt denemeleri hariç). ★ ile işaretli olanları Claude ekledi.

Her adımda kimin ne yaptığı ve ne çıktığı yazıyor. ✅ olan adımlarda devam etmeden önce senin onayın alınır.

---

## A. Hazırlık

**1. Konu seçimi** ✅
- Claude 3 konu önerir: neden izlenir, insanlar ne arıyor, cevapsız soru ne.
- Sen birini seçersin.
- Çıktı: `videolar/NN-konu/` klasörü (ör. `02-gobeklitepe`).

**2. Araştırma ve kaynaklar**
- Claude güvenilir kaynakları toplar (akademik yayın, müze, kazı raporu).
- Bilineni, tahmin edileni ve hâlâ cevapsız olanı ayırır.
- Çıktı: `kaynaklar.md`.

**3. Metin** ✅
- Claude yazar (KURALLAR 8, 10, 11): kanca, 4 bölüm, kapanış; en az ~1.300 kelime (8:30+); kısa cümleler, "sen" hitabı, rakamlar yazıyla.
- Sen telefondan okursun (`metin.html`), düzeltme istersin, onaylarsın.
- Çıktı: `metin.md`, `metin.html`.

**4. Başlık ve kapak fikri** ★
- Claude, metin onaylanınca başlığı ve kapak fikrini belirler. Kapak kancayla aynı soruyu sorar.
- Böylece kapak görselleri sahne görselleriyle aynı turda üretilebilir.

## B. Ses

**5. Seslendirme** ✅
- Claude önce ElevenLabs kredisini kontrol eder (9 dk ≈ 9–10 bin kredi).
- Claude ElevenLabs'te HAN sesiyle (eleven_v4) seslendirmeyi tek seferde üretir. Bir seferde en fazla 5.000 karakter gidebildiği için metin parçalara bölünür; parçalar birleştirilir.
- ★ Telaffuz kontrolü: özel adlar, yer adları, yıllar. Yanlış okunacak kelimeler metinde önceden düzeltilir.
- Sen dinlersin, onaylarsın.
- Çıktı: `ses/seslendirme.mp3`.

**6. Kelime zamanları**
- Claude sesi yazıya döker; her kelimenin hangi saniyede söylendiğini çıkarır.
- Sahne kesmeleri, etiketler ve animasyonlar bu zamanlara göre yerleşir.
- Çıktı: `kelime_zamanlari.json`.

## C. Görseller

**7. Palet ve deneme görselleri** ✅
- Claude videoya özel 5–7 renklik palet yazar (KURALLAR 5).
- ★ Sen 2 deneme görseli üretirsin. Palet ve stil doğruysa devam.
- Çıktı: palet `ortak/stil.md` ve KURALLAR'a eklenir.

**8. Sahne listesi**
- Claude her cümleye bir sahne yazar; ortalama 3,3–3,5 sn.
- Her sahnede şunlar var: zaman, anlatım, İngilizce görsel yazısı (stil + sahne + palet + son ek), yüz ifadesi, etiket, animasyon notu.
- Telefon sayfasında her yazı tek dokunuşla kopyalanır.
- Çıktı: `sahneler.md`, `sahneler.json`, `sahneler.html`.

**9. Görsel üretimi**
- Sen görsel uygulamanda üretirsin: yazısız, 16:9.
- Kapak görselleri de bu turda üretilebilir (4. adımdaki fikirle).

**10. Toplu yükleme**
- Sen hepsini **"Cevapsız Sorular · görsel yükleme"** sayfasından yüklersin: https://claude.ai/artifact/KmLtouGwWn1dCyCEY6TeUX
- Sayfaya önce video kodunu yazarsın (Claude söyler, ör. `02-gobeklitepe`).
- Bitince Claude'a "yükledim" yazarsın.

**11. Görsel kontrolü**
- Claude her görseli kendi yazısıyla eşleştirir; yükleme sırasına güvenmez, gözle bakar.
- Stil kontrolü:
  - yüz ifadesi doğru mu;
  - kare kenardan kenara dolu mu;
  - görselde yazı var mı;
  - ışık döneme uygun mu;
  - hayvan yüzü doğal mı;
  - alt kenar sade mi.
- Sorunlu görsellerin listesi ve düzeltilmiş yazıları sana gelir; sen yeniden üretirsin.
- Çıktı: `gorsel_eslesme.json`.

## D. Kurgu

**12. Animasyon planı** ★
- Claude ikon, ok, harita, etiket ve sayı isteyen sahneleri listeler.
- Her biri için yazar: ne hareket ediyor, hangi kelimede başlıyor, kaç saniye sürüyor. Aşağıdaki "Animasyon kuralları"na göre.

**13. Animasyon önizlemesi** ✅ ★
- Claude sadece animasyonlu sahnelerden 30–60 sn'lik bir klip yapar.
- Sen beğenirsen tam montaja geçilir. Böylece 40 dakikalık render boşa gitmez.

**14. Montaj**
- Görseller tamamen durağan, sahneler düz kesmeyle değişir.
- Üstüne şunlar eklenir:
  - bölüm kartları (büyük harf);
  - taş tablet etiketler;
  - ikon ve harita animasyonları;
  - altyazı (koyu şerit üstünde);
  - çok kısık ortam müziği ve 6–10 anlamlı ses efekti;
  - 12 sn bitiş ekranı.
- Ses seviyesi −14 LUFS.
- Çıktı: `cikti/video.mp4`.

**15. Son kontrol** ✅
- Claude kontrol eder:
  - kare örneklerinden bir kontrol sayfası;
  - ses seviyesi ve süre;
  - altyazı-ses senkronu;
  - Türkçe harfler ve yazım.
- Video sana gönderilir (400 MB altına sıkıştırılır). Sen izler, onaylarsın.

## E. Yayın paketi

**16. Kapak**
- Claude 4 kapak yazısı verir; sen üretirsin.
- Claude kalın başlığı ekler (Türkçe harfler kusursuz çıkar).
- 2 kapak seçilir: 1. kapak ve test kapağı. YouTube'un "Test ve karşılaştırma" aracıyla denenir.
- **Kapaklar sohbette ayrı dosya olarak gönderilir** (1280×720 JPG, 2 MB altı).
- Çıktı: `cikti/kapak_*.jpg`.

**17. YouTube yükleme kiti**
- **Önce bütün dosyalar sohbette, her biri ayrı dosya olarak gönderilir.** Telefona doğrudan inerler:
  - video;
  - 2 kapak;
  - Türkçe altyazı (`_tr.srt`);
  - İngilizce altyazı (`_en.srt`).
  Kit sayfasındaki indirme düğmelerine güvenilmez (Derinkuyu'da sayfadan dosya inmedi).
- Sonra telefon sayfası: **sadece metinler**, her alanda "kopyala" düğmesi. İçinde:
  - başlık ve 2 alternatif;
  - açıklama;
  - bölüm zamanları;
  - kaynaklar;
  - etiketler;
  - ayarlar tablosu;
  - İngilizce başlık ve açıklama;
  - bitiş ekranı ve kart planı;
  - sabitlenmiş yorum;
  - oynatma listesi;
  - yayın saati.
- Kitte **adım adım yükleme sırası** var: uygulamada yapılanlar ve masaüstü sitesinde yapılanlar (kapak testi, altyazı, bitiş ekranı) ayrı ayrı, menü adlarıyla. Ortak rehber: `ortak/kapak-testi-ve-yukleme.md`.
- Kit gönderilince Claude sorar: "Dosyaların hepsi telefonuna indi mi?" İnmeyen olursa hemen başka biçimde yeniden gönderir.
- Çıktı: `yukleme-kiti.md` ve yeni bir telefon sayfası.

**18. Yükleme**
- Sen videoyu "Özel" olarak yüklersin, kiti uygularsın, hafta içi 19:00'a planlarsın.

**19. Shorts** ★
- Claude videonun en çarpıcı 3 anından dikey (9:16) Shorts yapar: 30–55 sn, kendi altyazısı, sonda uzun videoya yönlendirme.
- Uzun videodan 1–3 gün sonra, arayla yayınlanır.
- Çıktı: `cikti/shorts-1.mp4 …`.

## F. Yayından sonra ★

**20. İlk 48 saat**
- Sen ilk yorumlara cevap verirsin (algoritma etkileşimi sever).
- Kapak testinin sonucuna birlikte bakarız.

**21. 7. gün raporu**
- Sen Studio'dan 3 ekran görüntüsü atarsın:
  - izleyici tutma grafiği;
  - gösterim ve tıklama oranı;
  - trafik kaynakları.
- Claude izleyicinin nerede düştüğünü bulur ve ders notu yazar (`ders-notlari.md`). Ders bir sonraki videonun metninde ve kurgusunda uygulanır.

---

## Montaj görünümü (12/13 Aralık 2026 kararı)

- Görseller referans belgeseldeki gibi **tamamen durağan**. Şunların hiçbiri yok:
  - maket kamerası (derinlik/parallax);
  - yakınlaşma ya da kayma;
  - bulanıklık;
  - alev, toz, kar;
  - parıltı (bloom), kumlanma (grain), kenar karartma.
- Sahneler düz kesmeyle değişir.
- Hareket sadece kurgu öğelerinden gelir: ikon, ok, harita yolu, etiket, sayı.

## Animasyon kuralları (profesyonel kurgu)

1. **Her animasyon bir cümleye hizmet eder.** Anlatımda ilgili kelime söylendiği anda başlar. Süs için animasyon yok.
2. **Aynı anda tek ana hareket.** İzleyicinin gözü nereye bakacağını hep bilir.
3. **Tek görsel dil:**
   - yüzeyli, lacivert kenarlı, gölgeli ikonlar;
   - taş tablet etiketler;
   - renkler videonun paleti artı kanalın altın ve turkuaz vurgusu;
   - her videoda aynı ikon ailesi.
4. **Yumuşak ve kısa hareket:**
   - giriş 0,3–0,6 sn, yavaşlayarak oturur (gerekirse çok hafif sekme);
   - çıkış hızlı ve sade;
   - sürekli dönen, titreyen, zıplayan süs yok.
5. **Haritalarda sıra:** harita → konum iğnesi düşer → ad belirir → yol ya da ok çizilir → bölge vurgulanır. Her adım bir cümleye bağlı.
6. **Sayılar sayar** (0 → 85 metre). Karşılaştırmalar ölçekle gösterilir (ör. 20 katlı apartman yanında yeraltı şehri).
7. **Görselle bütünleşir:** haritada haritanın üstüne, kesitte kesitin içine oturur. Önemli yeri, yüzleri ve altyazı alanını kapatmaz; ekran kenarına yapışmaz.
8. **Temiz kesme:** kesme anında ekranda yarım kalmış animasyon olmaz. Öğe ya tamamlanmış durur ya da kesmeden önce sade söner.
9. **Doz:** her bölümde en az bir harita ya da şema animasyonu; toplamda sahnelerin yaklaşık %15–20'si. Fazlası dikkati dağıtır.
10. **Önizleme şart:** animasyonlar tam montajdan önce 13. adımda sana gösterilir.

## Her videoda tekrar kullanılanlar

| Ne | Nerede |
|---|---|
| Görsel yükleme sayfası (her video için video kodu yazılır) | https://claude.ai/artifact/KmLtouGwWn1dCyCEY6TeUX |
| Yükleme kiti sayfası | Her videoya yenisi yapılır (Derinkuyu örneği: https://claude.ai/artifact/Y5TV5VXRSK8fy868GC8esA) |
| Kapak testi ve telefondan yükleme rehberi | `ortak/kapak-testi-ve-yukleme.md` |
| Kurallar kitabı | `KURALLAR.md` |
| Stil ve paletler | `ortak/stil.md` |
| Montaj araçları | `araclar/` (README'de) |
| Kanal görselleri ve kurulum | `kanal/` |

## Onay noktaları (özet)

| Onay | Adım |
|---|---|
| Konu | 1 |
| Metin | 3 |
| Ses | 5 |
| Palet ve deneme görselleri | 7 |
| Animasyon önizlemesi | 13 |
| Bitmiş video | 15 |

Bunların dışında Claude kararı kendisi verir ve sebebini kısaca söyler.

## Değişiklik kaydı

- 13 Aralık 2026: İlk sürüm kilitlendi. Kullanıcı: "Kilitle. Değişiklik olursa zaten beraber düşünür karar veririz."
- 13 Aralık 2026: Kullanıcı Derinkuyu kit sayfasından altyazıları ve kapakları indiremedi. Karar (kullanıcının isteğiyle): dosyalar her videoda sohbette ayrı ayrı gönderilir; kit sayfası sadece metinler içindir; kitte adım adım yükleme sırası ve kapak testi rehberi (`ortak/kapak-testi-ve-yukleme.md`) bulunur.
