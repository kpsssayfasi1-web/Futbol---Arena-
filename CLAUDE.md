# Ayrıntı — Video Üretim Rehberi

Bu depo, "Ayrıntı" YouTube kanalının uzun (yatay) videolarını üretir. Kanal sahibi kod bilmiyor ve telefondan çalışıyor: ona teknik terimlerle değil, sade Türkçeyle yaz; her işin sonunda neyin hazır olduğunu ve ondan ne beklediğini tek paragrafta söyle.

Kanalın vaadi: "Bildiğin şeylerin bilmediğin hikâyeleri." Slogan: "Asıl hikâye ayrıntıda gizli."

## Dosya düzeni

Kullanıcı dosyaları telefondan, depo köküne karışık yükleyebilir. İlk iş olarak onları bu düzene taşı:

```
CLAUDE.md
marka/logo.png
videolar/01-dunya-haritasi/
    seslendirme.md        (kullanıcının yüklediği 01-seslendirme.md)
    gorsel-senaryo.md     (kullanıcının yüklediği 01-gorsel-senaryo.md)
    sesler/bolum1.mp3 … bolum8.mp3   (ya da tek dosya: sesler/tam.mp3)
src/                      (yeniden kullanılabilir üretim kodu)
cikti/                    (üretilen videolar; git'e ekleme, .gitignore'a yaz)
```

Sonraki her video `videolar/NN-kisa-ad/` klasörüne aynı adlarla gelir. Kod (src/) bir kez kurulur ve her videoda yeniden kullanılır; yeni videoda yalnızca o videoya özel sahneler eklenir.

## Görsel kimlik

- Format: 1920×1080, 16:9, 30 kare/sn; H.264 (yuv420p) + AAC 192k, MP4.
- Renk ve yazı stili kalıcı değil, videoya göre değişebilir (kanal sahibinin isteği). Her videonun stili videolar/NN-kisa-ad/tema.json dosyasında seçilir ({"tema": "<ad>"}); dosya yoksa marka/tema.json'daki varsayılan kullanılır. Yeni bir videoda kanal sahibi farklı bir görünüm isterse src/ayrinti/stil.py içine yeni bir tema ekle; eski videoların görünümü değişmesin. Logo, bölüm kartı düzeni, hareket dili ve kapanış her videoda aynı kalır.
- Varsayılan stil "Modern Kâğıt" (01. videoda seçildi): zemin kırık beyaz #F3EFE6 (çok hafif kâğıt dokusu), denizler açık turkuaz #A9CFCB, karalar #FFFDF8, ana vurgu mercan #E4572E, metin ve logo koyu petrol #14303A, ikincil vurgu #0F6E6E. Kodda renkler görev adıyla kullanılır (ZEMIN, VURGU, METIN …); sahnelere sabit renk kodu yazma.
- Varsayılan yazı tipleri: başlıklar Archivo (kalın, hafif geniş), diğer ekran yazıları Inter (ikisi de Google Fonts, OFL lisanslı; marka/fonts/). Türkçe karakterleri (ı, İ, ğ, ş, ç, ö, ü, â) mutlaka doğru göster. Modern yazı dili: kelimeler sırayla yükselerek belirir, anahtar kelimelerin arkasına vurgu rengi süpürülür, kısa bilgiler yuvarlak köşeli renkli etiketlerde büyük harfle yazılır.
- Logo: marka/logo.png (asıl dosya). Videoda arka planı saydam sürümü kullanılır: marka/logo-saydam.png. Video boyunca sağ üst köşede küçük (yükseklik ~90 px) ve %70 opak; böylece haritanın ya da çizimin üstünde de temiz durur. Kanal sahibi köşede yazı yerine logoyu tercih ediyor.
- Hareket dili: video durağan kalmasın (kanal sahibinin isteği). Kamera sürekli hafif hareket eder ve söylenen yere uçar (yakınlaşır, takip eder); öğeler hafif yaylanarak gelir; rakamlar sayarak belirir; sahneler arasında içinden geçiyormuş gibi yakınlaşarak geçilir; zeminde çok hafif süzülen toz zerreleri olur. Ani ve sert kesme, göz alan parlak efekt ve emoji yok.
- Her bölümün başında 2 sn bölüm kartı: küçük "BÖLÜM N" etiketi, altında iri Archivo başlık kelime kelime yükselir, altında vurgu çubuğu.
- Kapanış: logo + "Asıl hikâye ayrıntıda gizli." ve 15 sn bitiş ekranı (iki video kutusu + abone alanı için boş yer).

## Ses

- Seslendirme ElevenLabs'te üretilip sesler/ klasörüne konur. Bölüm başlıkları seslendirilmez: ses dosyaları yalnızca metni içerir; bölüm adları ekranda bölüm kartıyla gösterilir. Seslendirme metnindeki köşeli parantezli etiketler ([pause], [curious] …) seslendirme yönergesidir: ekrana ve altyazıya asla yazma.
- Bölüm sesleri ayrıysa sırayla birleştir. Bölümler arasına ~2,2 sn müzikli boşluk koy: bölüm kartı bu boşlukta başlar ve izleyici başlığı seslendirme başlamadan ~2 sn okur (kanal sahibinin isteği; 01'de sahneler.py BOSLUK/KART_ONCE). Seslendirmenin kendisi asla kesilmez ya da hızlandırılmaz. Tek dosya geldiyse sahne sürelerini ona göre böl.
- Sahne zamanlaması: görsel senaryodaki her satır, seslendirmedeki bir cümleye karşılık gelir. Sürelerini ses dosyasından çıkar: kurulu ise kelime zamanlı bir konuşma tanıma aracı (ör. faster-whisper) kullan; değilse bölüm süresini cümlelerin karakter sayısına oranla dağıt ve sessizlik algılama (ffmpeg silencedetect) ile düzelt.
- Müzik: fon müziğini kendin besteleyip üret; internetten müzik indirme. Kanal için bir kez "Ayrıntı teması" oluştur ve her videoda kullan: sakin, merak uyandıran, belgesel havasında; 60–70 BPM, piyano ağırlıklı, altında yumuşak yaylı/pad; minör ya da modal akorlar; davul yok ya da çok hafif. Notaları kodla yaz (ör. MIDI) ve bir General MIDI ses bankasıyla (FluidSynth + soundfont kurulabiliyorsa) ya da kendi sentezinle sese çevir. 2–3 dakikalık, ucu ucuna eklenebilen (döngü) bir parça olsun; intro (1.6) ve kapanış (8.3) için kısa açılış/kapanış varyasyonları da üret. Konuşmanın altında yaklaşık −22 dB, konuşma sırasında hafifçe kısılarak (ducking) kullan; görsel senaryodaki "müzik bir an kesilir / susar / yükselir" notlarına uy. Müzik dosyalarını marka/muzik/ altında sakla. Kullanıcı ileride kendi muzik.mp3 dosyasını verirse onu kullan.
- Ses efektleri isteğe bağlıdır; telifsiz kaynak yoksa koyma. Toplam ses −14 LUFS civarına normalize edilsin.

## Görseller

- Haritalar: Natural Earth (kamu malı) ülke sınırları, 1:50m. Projeksiyonlar için pyproj/shapely kullan. Harita gerçekçi görünsün: denizde soluk enlem-boylam ağı, kıyı boyunca açık renkli sığ su bandı. Söz edilen ülke ya da kıta ekranda asla kesik kalmasın: kamerayı onun tamamını (biraz payla) gösterecek şekilde ayarla, yakınlaşma sırasında da kontrol et.
- Harita karşılaştırmaları canlı olmalı, durgun haritada kamera gezdirmek yetmez (kanal sahibinin isteği). src/ayrinti/karsilastirma.py hazır hareket dilini kullan: konuşulmayan yerler söner (spot), ülke haritadan kalkar (gölge), kesikli iz ve solan yankılarla uçar, inişte halka yayılır, "N kat" karşılaştırmasında kopyalar tek tek düşer ve sayaç bir bir artar; kamera hedefi tam çerçeveler (cerceve/ucus).
- Kanalın imza efekti "gerçek boy": bir ülkeyi Mercator haritasında başka bir enleme taşırken gerçek boyunu göstermek için, ülke şeklini küre üzerinde döndürüp (merkezini hedef enlem/boylama götürerek) sonra Mercator ile yeniden çiz. Böylece ülke ekvatora yaklaştıkça doğru oranda küçülür. Bu animasyonu düzgün ve akıcı yap; videonun en önemli görseli bu.
- Çizim gereken sahneler (portakal, gemi, sınıf duvarı, telefon vb.): kodla çizilmiş sade, düz renkli illüstrasyonlar; aynı renk paletinde, ince koyu petrol kontur.
- Tarihî portreler (Mercator, Gauss) ve eski haritalar için yalnızca kamu malı görseller kullan (ör. Wikimedia Commons'taki eski gravürler); kaynak bağlantılarını cikti/kaynaklar.txt dosyasına yaz. Bulamazsan gravür tarzı bir siluet çiz.
- Sayılar ve tarihler seslendirme metnindekilerle birebir aynı olmalı.

## Çıktılar (her video için)

1. cikti/NN-video.mp4 — tam video
2. cikti/NN-altyazi.srt — seslendirmeden, etiketler temizlenmiş Türkçe altyazı (videoya gömme; YouTube'a ayrı yüklenecek)
3. cikti/NN-kapak.png — 1280×720 kapak görseli, görsel senaryonun sonundaki tarife göre
4. videolar/NN-kisa-ad/youtube.md — YouTube paketi (her videoda sabit istek): üç güçlü başlık önerisi (biri önerilen olarak işaretli), video açıklaması (bölüm zaman damgaları, videodaki önemli sayılar, kaynaklar, abone çağrısı; sonunda 3 hashtag), etiket listesi (500 karakterin altında, virgülle ayrılmış), hashtag listesi ve sabit yorum metni (videoya sığmayan doğru bir ek ayrıntı + izleyiciye soru). Bölüm zamanlarını tam video üretildikten sonra kontrol et. Aynı dosyayı cikti/ klasörüne de kopyala.
5. Kısa bir özet: video süresi, eksik kalan ya da kullanıcının vermesi gereken şeyler
6. İstenirse Shorts (kanal sahibi 01'de 3 tane istedi): cikti/NN-shorts-K-ad.mp4, dikey 1080×1920, 30–60 sn. Uzun videonun kendi içinden, tek başına anlaşılan bir hikâye seçilir (kanca + çarpıcı sayı + merak bırakan son). Tanım videolar/NN-kisa-ad/shorts.py (SHORTS listesi: başlık satırları, uzun video zaman aralıkları), yayın metinleri videolar/NN-kisa-ad/shorts.md (başlık #shorts ile, açıklama + uzun video bağlantısı yeri, 3 hashtag, sabit yorum). Görünüm src/ayrinti/shorts.py: koyu zemin, üstte iri kanca başlığı, ortada uzun videonun görüntüsü, altında kelime kelime iri altyazı (Shorts'ta altyazı görüntüye gömülür), "TAMAMI KANALDA" etiketi.

Kullanıcı videoyu telefonuna indirecek: dosya boyutunu makul tut (10 dakikalık video için ~200–400 MB üst sınır).

## Kurulum ve komutlar

- Gerekenler: `bash src/kurulum.sh` (FluidSynth + GM ses bankası, skia, pyproj, shapely …). Yazı tipleri marka/fonts/, harita verisi veri/ altında depoda.
- Test: `python3 src/uret.py NN --bolum 1` · Tam video: `python3 src/uret.py NN` · Tek kare: `python3 src/uret.py NN --kare 12.5` · Shorts (tam videodan sonra): `python3 src/uret.py NN --shorts`
- Her videonun sahneleri `videolar/NN-kisa-ad/sahneler.py` içinde; ortak kod `src/ayrinti/`.
- Kanal müziği marka/muzik/ altında hazır (tema, açılış, kapanış); yeniden üretmeye gerek yok.
- ECC eklentisi (ecc@ecc, .claude/settings.json) kanal sahibinin isteğiyle her oturumda açık; ortamın başlangıç betiği onu kurar. Video işlerinde işe yarayanlar: YouTube başlık/açıklama/etiket için seo ve marketing-agent, metin için content-engine ve article-writing, src/ kodu değişince code-reviewer ve python-reviewer. Eklentinin kodlama kuralları (.claude/rules/ecc/) bu dosyayla çelişirse bu dosya geçerlidir.
- Kelime zamanları: faster-whisper (medium) ile çıkar; model indirmesi için ortamda HF_HUB_DISABLE_XET=1 gerekir. Sonucu videolar/NN/kelimeler.json olarak kaydet (her öğe {"w", "s", "e"}); motor bunu otomatik kullanır. Yoksa sessizlik algılama + harf oranı yöntemine düşer. Sonuç videolar/NN/zamanlama.json.

## Çalışma sırası

1. Dosyaları düzene taşı, eksikleri kontrol et (ses dosyaları, logo). Eksik varsa üretime başlamadan kullanıcıya sade bir dille söyle.
2. Üretim kodunu src/ altında kur.
3. Önce yalnızca Bölüm 1'in test videosunu üret (yaklaşık 30–40 sn) ve kullanıcının onayını bekle. Onaydan sonra tüm videoyu üret.
4. Kullanıcı bir sahneyi beğenmezse sadece o sahneyi değiştir; her şeyi baştan yapma.
5. Kod değişikliklerini commit'le ki bir sonraki video aynı şablonla çıksın.
