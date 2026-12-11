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
1. **Format:** Uzun video, 8-10 dakika (8 dakika üstü = video ortasına reklam). Shorts sadece uzun videolardan kesilmiş fragmanlar.
2. **Niş:** "İnsanlığın ve Anadolu'nun cevapsız soruları." Konuların ~%60'ı Anadolu, ~%40'ı dünya. İlk 10-15 video bu nişte kalır, sonra izlenme verisine göre genişler.
3. **Başlık formülü:** Bir sır + "Ne Oldu? / Neden? / Kim?"
4. **Çizim stili: KİLİTLİ (2026-12-11 gece, kullanıcı: "Tamam bu, bu stil tarzını kilitle").** Stil cümlesi `ortak/stil.md`deki haliyle bütün videolarda aynen kullanılır; yalnızca palet değişir. Referans videoya (Meraklı Çubuk) çok yakın el çizimi dijital çizgi film: kalın siyah mürekkep çizgi, soluk toprak tonları, çok az yumuşak gölge (tarama yok), hafif kâğıt dokusu ve kenar kararması, mekânlar ve açık hava sahneleri çok sade (birkaç düz şekil, birkaç çizgi, düz soluk gökyüzü, sadece gerekli nesneler), ana konu büyük ve ortada, haritalar eski parşömen. Stil cümlesi referans karelerine bakılarak yazıldı. Referans kanalın beyaz yuvarlak kafalı çöp adamları ve kaşif kızı kullanılmaz (bizim figürler ten rengi kafalı); kanalın kendi karakteri yok. **Renk paleti videoya göre değişir**, stil değişmez. Ayrıntı `ortak/stil.md`, `KURALLAR.md`. Geçmiş: düz vektör reddedildi → adaylar (kağıt kesik / boya / kil) seçilmedi → referansa yakın el çizimi: "istediğim bu değil" → aşırı basitleştirilmiş: "aşırı sadeleşti, referans videodaki gibi olsun" → referans karelerinden yazılan stil: "olmuş ama biraz daha sade" → tarama çıktı, gölge azaldı, arka plan sadeleşti → "insan figürleri bu tarzda kalsın, dış mekân ve sahneler biraz daha sade" → mekânlar sadeleşti, figürler aynı (şimdiki hali). Kullanıcının görmeden karar veremediği açık: yeni stil hep önce 2 deneme görseliyle sınanır.
5. **Karakter:** Yok.
6. **İmza efekti:** Her video, yılların geriye doğru hızla aktığı bir geçişle açılır (ör. "2026 → MÖ 9600"), her seferinde aynı ses efektiyle.
7. **Küçük resim:** Dramatik tek sahne, büyük soru yazısı, dikkat çeken ok ya da çember.
8. **Kanal adı:** Sonraya bırakıldı. Adaylar: Kayıp Sayfa (Claude'un tercihi), Toprak Altı, Bin Yıl, Kadim.
9. **Sahne temposu (2026-12-11):** Referans video 8:20'de 136 sahne, ortalama 3,7 sn, en uzunu 6 sn. Bizde 9 dakikaya ~140 sahne: ~130 ayrı görsel + ~10 sahne büyük tek bir çizim üzerinde kamera hareketi (ör. Derinkuyu kesiti). Kancada 2-3 sn, önemli cevaplarda 5-6 sn. Kullanıcının sözü: "Kaç görsel gerekiyorsa o kadar üretelim, video kusursuz olsun." Görsel sayısını kullanıcının zamanına göre kısma.
10. **Görsellerde yazı yok:** Uygulamalar Türkçe harfleri bozar; etiket, çember ve okları Claude montajda ekler.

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
- **Stil kilitlendi (2026-12-11 gece).** Kullanıcı Derinkuyu görsellerini (s001…s132) sahne listesi sayfasından üretmeye başladı. Sıradaki: görsellerin Claude Code'a aktarılması (`videolar/01-derinkuyu/gorseller/`, dosya köprüsü henüz denenmedi), seslendirme (ses-1 … ses-6), imza sesi ve müzik, sonra montaj.
- Sıradaki: kullanıcı seslendirir (ses-1 … ses-6) ve görselleri üretir; dosyalar Claude Code'a gelince montaj. Açık işler: imza sesi ve müzik, dosya köprüsünün (telefon ↔ Claude Code) denenmesi.
