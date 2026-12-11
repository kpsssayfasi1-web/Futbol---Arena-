# Kanal kurallar kitabı

Animasyon tarih kanalının bütün videoları için geçerli kurallar. Son güncelleme: 11 Aralık 2026.

## 1. Değişmez kurallar

Bunlar her videoda aynıdır. Değiştirmek için kullanıcının açık kararı gerekir ve kararı bu kitabın sonundaki değişiklik kaydına yazarız.

- Görsel stil kilitli: referans videoya çok yakın el çizimi çizgi film (kalın siyah mürekkep çizgi, soluk toprak tonları, çok az yumuşak gölge, hafif kâğıt dokusu; mekânlar ve açık hava sahneleri çok sade, insan figürleri bu tarzda). Aşağıdaki sabit stil cümlesiyle; her videoda aynı.
- Renk paleti videoya göre değişir; stil değişmez.
- Kanalın kendi karakteri, maskotu ya da sunucusu yok. İnsanlar sahnelerde sade çizgi film figürleri olarak görünür; tekrar eden bir kahraman yok.
- Görsellerin içinde yazı, harf, rakam yok. Bütün yazıları montajda Claude ekler.
- Her video aynı imzayla açılır: geriye akan yıl sayacı ve hep aynı ses efekti.
- Video 8–10 dakika; 9 dakikada yaklaşık 140 sahne, ortalama 3,7 saniye.
- Niş: İnsanlığın ve Anadolu'nun cevapsız soruları. Başlık formülü: bir sır + Ne Oldu? / Neden? / Kim?

## 2. Görsel stil

Kaynak: kullanıcının referans videosu (Meraklı Çubuk, «Diğer İnsan Türlerine Ne Oldu?»). Çizim dili ona çok yakın tutulur; o kanalın imzası olan beyaz yuvarlak kafalı çöp adamlar ve kaşif kız kullanılmaz. 11 Aralık 2026'da kilitlendi.

**Stil cümlesi (sabit, her sahnenin başına)**

```
Hand-drawn digital cartoon illustration in a simple editorial webcomic style: bold black ink outlines with slightly varying line weight, muted desaturated earthy colors, minimal soft shading, faint paper grain and a soft vignette. Environments are very simplified: landscapes and outdoor scenery reduced to a few flat shapes and a few ink strokes, plain pale sky, only the essential objects, lots of calm empty space. Clear cinematic composition with the main subject large and centered. No main character; any people are simple cartoon figures with natural skin-tone round heads, simple dot eyes and simple hair, in period clothing.
```

**Son ek (sabit, her sahnenin sonuna)**

```
16:9, no text, no letters, no numbers, no watermark.
```

Bir sahne yazısı dört parçadır: **stil** + **sahne** + **videonun paleti** + **son ek**. Sahne listesinde Claude dördünü birleştirir; tek düğmeyle kopyalanır.

- Sahne kısmı İngilizce yazılır; görsel uygulamaları İngilizceyi daha iyi anlar.
- Her sahnede tek bir ana konu. Ana konu büyük ve ortada; mekân çok sade: açık hava manzarası birkaç düz şekil ve birkaç çizgi, düz soluk gökyüzü, sadece gerekli nesneler.
- Gökyüzü sade ve soluk ("soft sky"); parlak renk geçişi yok. Yeraltı ve iç mekân sahnelerinde gökyüzü yok; ışık kandil, meşale ya da açıklıktan gelir.
- Yatay 16:9, en az 1920×1080. Kamera gezintisi yapılacak büyük çizimler daha büyük istenir (sahne listesinde yazar).
- İnsanlar sade çizgi film figürleri: ten rengi yuvarlak kafa, nokta göz, basit saç; dönemine uygun giysiler. Beyaz yuvarlak kafa kullanılmaz.
- Haritalar eski parşömen harita gibi mürekkeple çizilir. Şehir noktaları, sınırlar, oklar ve adlar montajda Claude tarafından eklenir; böylece konumlar doğru olur.

**Kullanılmaz:**

- Gerçekçi, fotoğraf gibi ya da 3D görünüm; düz vektör, parlak renk geçişleri, doygun ya da neon renkler; aşırı sadeleştirilmiş boş sahneler.
- Kan, yara, ceset ya da açık şiddet. Savaş ve baskın gerilimi ima edilir: toz bulutu, gölgeler, boş köy, kapanan kapı. Reklam geliri için şart.
- Gerçek marka, logo, bayrak ya da bugünkü kişilerin yüzleri.
- Başka kanalların karakterleri: referans kanalın çöp adamları ve kaşif kızı dahil. Tarz yakın, karakterler bizim değilse kullanılmaz.

## 3. Renk paleti

Her video kendi paletini alır; stil cümlesi aynı kalır.

- 5–7 renk: en az bir açık zemin, bir koyu gölge rengi ve tek bir vurgu rengi.
- Prompta İngilizce renk adlarıyla girer ("Color palette: ..."). Hex kodları Claude'un montajdaki etiketler ve grafikler içindir.
- Vurgu rengi sahnede sadece tek önemli şeyi işaret eder.
- Her yeni videonun paleti `ortak/stil.md` dosyasına ve buraya eklenir.

### 01 · Derinkuyu

```
Color palette: warm tuff cream, apricot ochre, terracotta red, earth brown, deep night blue, turquoise accents, warm candle-light yellow.
```

- Tüf kreması `#EFE3CC`: gökyüzü, açık zemin, gün ışığı
- Kayısı okeri `#E0A458`: toprak, kaya yüzeyi, sıcak ışık
- Kapadokya kızılı `#C0603A`: kaya gölgeleri, kiremit, giysi
- Toprak kahvesi `#6B3E26`: derin kaya, ahşap, koyu gölge
- Gece mavisi `#1F2A44`: yeraltı karanlığı, gece, gölge
- Turkuaz `#2A9D8F`: vurgu: önemli nesne, su, tek nokta
- Kandil sarısı `#F4C95D`: kandil ve meşale ışığı, parıltı

## 4. Ekrandaki yazılar

Görsellerde yazı olmadığı için bütün yazılar montajda eklenir; Türkçe harfler (ş, ğ, ı, İ) hep doğru çıkar.

- Etiketler: Montserrat ExtraBold, büyük harf, kısa (en fazla 5 kelime). Videonun paletinden koyu renk plaka üstünde açık yazı, köşeler yuvarlak.
- Daire ve oklar: düz, kalın, videonun vurgu renginde; çizilerek belirir.
- Altyazı: videoya gömülü, alt ortada, en fazla 2 satır, beyaz yazı ince koyu kenarlı, Montserrat SemiBold.
- Aynı anda ekranda en fazla bir etiket ve altyazı. Etiket konuşulan şeyle aynı anda çıkar.
- Metinde etiketler lacivert kutularda yazar; seslendirmede okunmaz.

## 5. Hareket ve tempo

Referans: 8:20'lik referans videoda 136 sahne, ortalama 3,7 saniye, en uzunu 6 saniye.

- 9 dakikada yaklaşık 140 sahne: yaklaşık 130 ayrı görsel ve yaklaşık 10 sahne büyük tek bir çizimin üzerinde gezen kamerayla.
- Kancada (ilk 60 saniye) 2–3 saniyede bir yeni sahne; anlatımda yaklaşık 4 saniye; önemli cevaplarda 5–6 saniye. 6 saniyeyi geçen sahne yok.
- Her sahnede yavaş, hafif bir hareket: yaklaşma ya da kayma (görüntünün yüzde 3–6'sı kadar).
- Sahne geçişleri düz kesme. Zaman atlamalarında küçük bir yıl sayacı kullanılabilir.
- Görsel sayısı kullanıcının zamanına göre kısılmaz: "Kaç görsel gerekiyorsa o kadar üretelim, video kusursuz olsun."

## 6. İmza açılış

Kanalın tanınma anı. Her videoda aynı kurgu, aynı ses.

- 2026'dan videonun ilk sahnesinin yılına hızla geriye akan rakamlar (ör. Derinkuyu: 2026 → 800).
- Süre 4–6 saniye; büyük Montserrat ExtraBold rakamlar; arka planda videonun paletinden bir geçiş rengi.
- Her videoda aynı imza ses efekti (`ortak/imza-sesi.mp3`, henüz seçilmedi).
- Video bir canlandırmayla (cold open) başlıyorsa sayaç o sahnenin yılında durur.

## 7. Ses

- Anlatım her videoda aynı ElevenLabs sesi ve aynı ayarlarla. Bölüm bölüm ayrı dosya: ses-1.mp3 … ses-6.mp3.
- Sakin, biraz yavaş belgesel anlatımı; kısa cümleler arasındaki duraklar korunur.
- Müzik telifsiz; anlatım sırasında kısılır, cümle aralarında hafifçe yükselir.
- Ses efektleri seyrek: kapanan taş kapı, rüzgâr, kalabalık uğultusu gibi anlamlı anlarda.

## 8. Anlatım kuralları

Derinkuyu metninde onaylanan YouTube belgesel tarzı.

- Kanca en fazla 60 saniye: bir canlandırmayla açılır ("Seksen beş metre aşağıdasın."), ardından gerçek olay ve ana soru gelir.
- Kancada iki merak ipi açılır; cevapları videonun ortasında ve sonunda verilir.
- Kanca + 4 bölüm + kapanış. Her bölüm bir soruyla biter, sonraki bölüm o soruyla açılır.
- Kısa, vurucu cümleler; arada tempoyu kıran cümleler ("Ama dur. Burada bir sorun var.").
- İzleyiciye "sen" diye hitap edilir; en az iki yerde onu hikâyeye katan bir an ("Kendini onların yerine koy...").
- Kesin olmayan bilgi temkinli yazılır: "düşünülüyor", "tahmin ediliyor", "anlatılır". Uydurma ayrıntı yok; canlandırmalar canlandırma olarak sunulur.
- Rakamlar ve yıllar yazıyla yazılır (seslendirme doğru okusun).
- Kapanış: baştaki sorulara cevap, hâlâ cevapsız kalanlar, yorum sorusu ve sonraki videoya kısa bir işaret.
- Uzunluk: 1.100–1.200 kelime, yaklaşık 8.000 karakter (= ElevenLabs kredisi). Kaynaklar metnin sonunda.

## 9. Başlık ve küçük resim

- Başlık: bir sır + Ne Oldu? / Neden? / Kim? Ör. "Yerin 85 Metre Altındaki Şehri Kim, Neden Kazdı?"
- Küçük resim: aynı el çizimi stilde dramatik tek sahne, büyük soru yazısı (2–4 kelime), dikkat çeken bir ok ya da daire.
- Küçük resmin yazısını ve okunu Claude ekler (Montserrat ExtraBold).

## 10. Dosyalar

| Ne | Nerede |
|---|---|
| Bu kitap | `tarih-kanali/KURALLAR.md` |
| Stil ve paletler | `tarih-kanali/ortak/stil.md` |
| Bir videonun klasörü | `tarih-kanali/videolar/NN-konu/` |
| Metin | `metin.md` |
| Sahne listesi | `sahneler.md` |
| Sesler | `ses/ses-1.mp3 …` |
| Görseller | `gorseller/s001.png, s002.png …` |
| Çıktılar | `cikti/video.mp4, kapak.png, shorts-1.mp4 …` |

## 11. Değişiklik kaydı

- 11 Aralık 2026: Stil kilitlendi (kullanıcının ilk düz vektör promptu, karaktersiz). Palet videoya göre değişir. El çizimi tarzı düşünüldü, düz vektörde kalındı.
- 11 Aralık 2026: Sahne temposu referans videoya göre 140 sahne / 9 dk olarak belirlendi.
- 11 Aralık 2026 (akşam): Kullanıcı düz vektörü beğenmedi. Stil, referans videoya çok yakın basit, sade el çizimi çizgi film tarzına çevrildi. Referans kanalın karakterleri kullanılmaz; palet videoya göre değişir.
- 11 Aralık 2026 (akşam, 2): Kullanıcı: "Aşırı basitleştirilmiş olsun." Stil cümlesi aşırı sade karalama çizime çevrildi: az çizgi, gölgesiz düz renk, boş zemin, birkaç temel nesne, minik yüzsüz figürler.
- 11 Aralık 2026 (akşam, 3): Kullanıcı: "Aşırı sadeleştirme olmuş biraz düzelt. Referans videodaki gibi olsun." Stil cümlesi referans videonun karelerine bakılarak yeniden yazıldı: çizgi roman havası, soluk toprak tonları, yumuşak gölge, kâğıt dokusu, orta ayrıntılı arka plan.
- 11 Aralık 2026 (akşam, 4): Kullanıcı: "Olmuş ama biraz daha sade olması gerekiyor." Tarama çıkarıldı, gölge azaltıldı, arka planlar sadeleştirildi (birkaç çizgi, sakin boşluk).
- 11 Aralık 2026 (akşam, 5): Kullanıcı: "İnsan silüetleri bu son verdiğin görsel stil tarzında olsun, ancak dış mekan ortamlar ve sahneler biraz daha sadeleşsin." İnsan figürleri aynen kaldı; mekânlar, özellikle açık hava, birkaç düz şekle ve birkaç çizgiye indirildi.
- 11 Aralık 2026 (gece): Kullanıcı: "Tamam bu, bu stil tarzını kilitle." Stil kilitlendi; bundan sonraki bütün videolarda bu stil cümlesi aynen kullanılır, sadece palet değişir.
