# Animasyon Tarih Kanalı – Devir Notu

Yeni bir oturumda önce bu dosyayı, sonra `KURALLAR.md` dosyasını (kanalın kurallar kitabı) oku. Kullanıcıyla Türkçe konuş. Kurallar kitabındaki "Değişmez kurallar" kullanıcının açık kararı olmadan değiştirilmez.

## Rol paylaşımı
- Claude kanalı bir YouTuber gibi kurar: fikirleri bulur, ana kararları verir, gerekçesini açıklar ve kullanıcıya danışır.
- Kullanıcı fikrini söyler, görselleri kendi uygulamasında üretir, seslendirmeyi ElevenLabs'te yapar.
- Kullanıcı telefondan çalışıyor ve Python bilmiyor. Her adım basit ve adım adım anlatılmalı.

## Hedef
- YouTube'dan yan gelir (YPP reklam geliri), mümkün olduğunca kısa sürede.
- 3-4 ay boyunca haftada 2-3 uzun video, toplamda en az 30 video.

## Kilitlenen kararlar
1. **Format (2026-12-12, kullanıcı):** Uzun video, en az 8:30, hedef 9:00 ve üstü; konu derinse 10, 15, hatta 20+ dakika (dolgu yok, süreyi konu belirler). Shorts sadece uzun videolardan kesilmiş fragmanlar.
2. **Niş:** "İnsanlığın ve Anadolu'nun cevapsız soruları." Konuların ~%60'ı Anadolu, ~%40'ı dünya. İlk 10-15 video bu nişte kalır, sonra izlenme verisine göre genişler.
3. **Başlık formülü:** Bir sır + "Ne Oldu? / Neden? / Kim?"
4. **Çizim stili: KİLİTLİ (2026-12-11 gece, kullanıcı: "Tamam bu, bu stil tarzını kilitle").** Stil cümlesi `ortak/stil.md`deki haliyle bütün videolarda aynen kullanılır; yalnızca palet değişir. Referans videoya (Meraklı Çubuk) çok yakın el çizimi dijital çizgi film: kalın siyah mürekkep çizgi, soluk toprak tonları, çok az yumuşak gölge (tarama yok), hafif kâğıt dokusu ve kenar kararması, mekânlar ve açık hava sahneleri çok sade (birkaç düz şekil, birkaç çizgi, düz soluk gökyüzü, sadece gerekli nesneler), ana konu büyük ve ortada, haritalar eski parşömen. Stil cümlesi referans karelerine bakılarak yazıldı. Referans kanalın beyaz yuvarlak kafalı çöp adamları ve kaşif kızı kullanılmaz (bizim figürler ten rengi kafalı); kanalın kendi karakteri yok. **Renk paleti videoya göre değişir**, stil değişmez. Ayrıntı `ortak/stil.md`, `KURALLAR.md`. Geçmiş: düz vektör reddedildi → adaylar (kağıt kesik / boya / kil) seçilmedi → referansa yakın el çizimi: "istediğim bu değil" → aşırı basitleştirilmiş: "aşırı sadeleşti, referans videodaki gibi olsun" → referans karelerinden yazılan stil: "olmuş ama biraz daha sade" → tarama çıktı, gölge azaldı, arka plan sadeleşti → "insan figürleri bu tarzda kalsın, dış mekân ve sahneler biraz daha sade" → mekânlar sadeleşti, figürler aynı (şimdiki hali). Kullanıcının görmeden karar veremediği açık: yeni stil hep önce 2 deneme görseliyle sınanır. **2026-12-12 (kullanıcı stili Claude'a bıraktı):** Stil korundu; iki ekleme: figürlerde duygu taşıyan basit kaşlar, görselin alt kenarı sade (altyazı için).
5. **Karakter:** Yok.
6. **Açılış (2026-12-11 gece, Claude kararı, kullanıcı kararları Claude'a bıraktı):** Yıl sayacı ve imza sesi kaldırıldı. Referanstaki gibi anlatım ilk saniyede başlar; ilk karede olayın yılı el yazısıyla görünür. Jenerik, logo, müzik yok.
7. **Küçük resim:** Videoyla aynı stilde tek büyük konu, 2–4 kelimelik büyük el yazısı soru ya da rakam, tek daire ya da ok. Referansın küçük resmi indirilemedi (erişim kapalı); kullanıcı ekran görüntüsü gönderirse incelenecek.
8. **Kanal adı:** Sonraya bırakıldı. Adaylar: Kayıp Sayfa (Claude'un tercihi), Toprak Altı, Bin Yıl, Kadim.
9. **Sahne temposu (2026-12-11 gece, referans incelemesiyle güncellendi):** Neredeyse her cümle bir sahne; ortalama 3,7 sn, en fazla 6 sn; kesme yeni cümlenin başında; görseller durağan (en fazla %2–3 çok yavaş yaklaşma); her sahne yeni görsel, istisna bilinçli geri dönüşler ve harita/kesit animasyonları. Konuşma hızı referansta ölçüldü: 5,8 hece/sn. Kullanıcının sözü: "Kaç görsel gerekiyorsa o kadar üretelim, video kusursuz olsun." **2026-12-12 (kullanıcı: "referans en az olan ölçek olsun, gerektiğinde artır"):** 3,7 sn ortalama artık tavan; hedef 3,3–3,5 sn. Uzun cümleler bölünür, listelerde her öge ayrı görsel, gerilimde 2 sn kesmeler; uzun videolarda dakikada ~18 sahne.
10. **Görsellerde yazı yok:** Uygulamalar Türkçe harfleri bozabilir; etiket, çember ve okları Claude montajda el yazısı görünümüyle ekler (referanstaki etiketler el yazısı). Etiketli sahnelerin görsel yazısı üst kısmı boş bırakır.
11. **Ses (2026-12-12, Claude kararı):** Anlatım önde; altında çok kısık (~20 dB) tek bir sakin ortam müziği, videoda 6–10 anlamlı ses efekti. Referans kuru ve kısıktı (−23,7 LUFS); biz −14 LUFS. Altyazı arkasında koyu yarı saydam şerit (referansta 136 sahnenin 51'inde altyazı açık zeminde okunmuyordu).
12. **Kapanış:** Sözlü abone/beğen/yorum çağrısı yok, sonraki video anlatımda tanıtılmaz. Son cümle kısa ve başa döner (Derinkuyu: "Tek bir duvarın arkasında."). Ardından 12 sn bitiş ekranı; yorum sorusu açıklamada ve sabitlenmiş yorumda.

## Rakip ve referans
- Meraklı Çubuk, "Diğer İnsan Türlerine Ne Oldu?" (~780 bin izlenme). Başarı nedenleri: sır vaat eden başlık, konuyu izleyiciye bağlama, her bölümün kendi küçük gizemi, ekranda yazılı etiketler, eskimeyen konu.
- İnsan türleri konusu bilerek kopyalanmayacak.

## İlk video
"Yerin 85 Metre Altındaki Şehri Kim, Neden Kazdı?" (Derinkuyu). Katman katman inen kesit çizimi, aşağı kayan kamera.

## Konu havuzu
Göbeklitepe, Hititlerin çöküşü, Derinkuyu, Truva, Çatalhöyük, Lidyalılar ve para, Tunç Çağı çöküşü, Ani, mamutlar, Paskalya Adası.

## Üretim hattı
Ayrıntılı şema: `uretim-hatti.html`. Özet:
1. Konu ve başlık (Claude önerir, kullanıcı seçer)
2. Araştırma ve metin (Claude) → `metin.md`, ~1.200 kelime
3. Aynı anda: seslendirme (kullanıcı, ElevenLabs) → `ses-N.mp3` ve sahne yazıları (Claude) → `sahneler.md`, ~140 sahne
4. Görseller (kullanıcı) → `s001.png` …, ~130 adet, 16:9, en az 1920×1080, yazısız
5. Montaj (Claude Code, ffmpeg) → `video.mp4`, `kapak.png`, 3 dikey Shorts
6. Yayın (kullanıcı, YouTube Studio); başlık, açıklama, bölümler Claude'dan

## Durum (2026-12-11)
- Üretim hattı şeması çizildi (140 sahne planı kullanıcı tarafından onaylandı).
- Derinkuyu metni yazıldı ve kullanıcı 2. taslağı onayladı: `videolar/01-derinkuyu/metin.md` (+ kopyala düğmeli sayfa `metin.html`). 2. taslak (belgesel/YouTube tarzı, kullanıcının isteğiyle): ~1.140 kelime, ~8.040 karakter, tahmini 8,5-10,4 dk anlatım. Kanca bir canlandırmayla açılır (800 civarı baskın), yıl sayacı 2026 → 800.
- Stil kullanıcı tarafından kilitlendi (2026-12-11): kanalın bütün videolarında aynı. Kurallar kitabı yazıldı: `KURALLAR.md` (+ sayfa `kurallar.html`).
- Bu oturuma bağlı ElevenLabs hesabı ücretsiz planda (10.000 kredi/ay, 10 Ocak'ta yenilenir). Bir video ~9-10 bin kredi.
- Derinkuyu sahne listesi yazıldı: `videolar/01-derinkuyu/sahneler.md` (+ kopyala/işaretle sayfası `sahneler.html`, montaj verisi `sahneler.json`). 172 sahne, 132 yeni görsel (s001…s132, 4'ü büyük boy: kesit, volkanlar, Kapadokya haritası, Anadolu haritası), 40 sahne önceki görsele kamera hareketiyle döner. Her sahne metindeki bir cümle parçasına bağlı; parçalar art arda metnin tamamını verir. Tahmini anlatım 9:23 (saniyede 5 hece), sahne başına ortalama ~3,3 sn.
- **Stil kilitlendi (2026-12-11 gece).**
- **Referans incelemesi (2026-12-11 gece):** Kullanıcı bütün kararları Claude'a bıraktı ("Sana bırakıyorum"). Referans baştan sona incelendi: 136 sahnenin kareleri, anlatımın tam dökümü (faster-whisper ile), ses ölçümü (−23,7 LUFS, müzik yok, cümle arası ~0,4 sn sessizlik, kesmeler cümle başında), kamera ölçümü (durağan). Sonuçlar `KURALLAR.md` "Referans analizi" bölümünde. Buna göre: metin düzenlendi (yol haritası cümlesi, çocuk/keçi cümlesi, kandil nişleri, "tek bir güne sığdırsak" benzetmesi, CTA çıkarıldı, son cümle "Tek bir duvarın arkasında."; 1.190 kelime, 8.366 karakter, ~8:25); sahne listesi yeniden kuruldu: 137 sahne, 112 yeni görsel (s001…s112), 25 geri dönüş. Stil cümlesi değişmedi. Kullanıcı yeni listeden görsel üretmeye başlayacak; ses dosyaları yeni metinden alınmalı.
- **Referanstan daha iyi (2026-12-12):** Kullanıcı stili ve iyileştirmeleri Claude'a bıraktı. Stil korunur, iki ekleme: figürlerde basit kaşlar (duygu), görselin alt kenarı sade. KURALLAR'a "Referanstan daha iyi" ve "Yayın" bölümleri eklendi (okunur altyazı, ortam müziği + efekt, çizilerek beliren etiketler, izleyiciye soru, açıklamada bölümler ve kaynaklar, sabit yorum, iki küçük resim denemesi, 3 Shorts, İngilizce altyazı). Metne "Sen olsan hangisini seçerdin?" eklendi: 138 sahne, 113 görsel, ~8:27.
- **Süre ve tempo (2026-12-12):** Derinkuyu metni 1.311 kelime, 9.280 karakter, ~9:21 (tüf depoları, ayak sesleri gerilimi, isli tavanlar, içeriden açılan taşlar, Kaymaklı tüneli eklendi). Sahne listesi 167 sahne, 136 görsel, ortalama 3,36 sn. ElevenLabs ücretsiz paketi (ayda 10.000 karakter) ancak bir videoya yetiyor.
- Sıradaki: kullanıcı seslendirir (ses-1 … ses-6) ve görselleri üretir; dosyalar Claude Code'a gelince montaj. Açık işler: imza sesi ve müzik, dosya köprüsünün (telefon ↔ Claude Code) denenmesi.
