# Ayrıntı — Yeni Oturum Hatırlatıcısı

*Son güncelleme: 3 Aralık 2026*

## 1. Yeni oturumda bunu kopyalayıp yapıştır

> Ayrıntı kanalı için çalışıyoruz. Depodaki `claude/amazing-feynman-ju5o0q` dalını al ve orada çalış. Önce `CLAUDE.md` ve `YENI-OTURUM.md` dosyalarını oku. Bölüm 1 testini onayladım. Şimdi 01 videosunun (Dünya haritası) tamamını üret: Bölüm 2–8 sahneleri, kapak görseli, altyazı, kaynaklar listesi ve YouTube paketi. Bitince bana sade bir dille ne hazır, benden ne bekleniyor, söyle.

## 2. Nerede kaldık

**01 — Dünya haritası neden bize yalan söylüyor?** (ses 7 dk 29 sn)

| İş | Durum |
|---|---|
| Kanal rehberi (CLAUDE.md), logo | Hazır |
| Kanal müziği (tema, açılış, kapanış) | Hazır, `marka/muzik/` |
| Üretim kodu (harita, gerçek boy efekti, müzik, ses karışımı, altyazı) | Hazır, `src/` |
| Görünüm: "Modern Kâğıt" renkleri, Archivo + Inter yazı tipleri | Hazır, bu videoya özel |
| Bölüm 1 test videosu | **Onaylandı** |
| Bölüm 2–8 sahneleri | Yapılacak (şu an yalnızca bölüm kartları var) |
| Kapak görseli (1280×720) | Yapılacak |
| Tam altyazı, `kaynaklar.txt` | Yapılacak |
| YouTube paketi (`youtube.md`) | Taslak hazır, bölüm zamanları tam videodan sonra kontrol edilecek |

## 3. Verilmiş kararlar (tekrar sorma)

- Her videoda **YouTube paketi** hazırlanır: 3 başlık (biri önerilen), açıklama, etiketler, hashtag'ler, sabit yorum.
- **Logo** videoda sağ üst köşede, küçük ve saydam.
- Önce **Bölüm 1 testi** yapılır, onay gelince tam video.
- **Renk ve yazı stili kalıcı değil**, videoya göre değişebilir (`videolar/NN-.../tema.json`).
- Video **durağan olmasın**: kamera hareketli, yazılar kelime kelime gelir, rakamlar sayarak çıkar.
- Haritada söz edilen ülke ya da kıta **asla kesik görünmesin**; harita gerçekçi dursun.
- **ECC eklentisi** her oturumda açık olsun (ortamın başlangıç ayarı kuruyor).
- Müzik ve ses efektleri için ayrı bir istek gelmedi: Bölüm 1 testindeki gibi kalıyor.

## 4. Senden beklenenler

- [ ] GitHub'dan eski 9 dalı elle sil: `amazing-gauss-btfh8s`, `confident-sagan-ol1hgo`, `cool-ritchie-th3th8`, `nifty-turing-imppqp`, `plugin-list-ecc-8cujsk`, `plugin-marketplace-ecc-fnz7o2`, `quirky-galileo-l1hutm`, `youtube-shorts-concept-7kcmob`, `youtube-video-remotion-kb67hs`. (Saklananlar: `intelligent-albattani-eficmo`, `meyve-kesme-folder-5twyhd`.)
- [ ] Karar ver: bu çalışma ana dala (main) geçirilsin mi? Geçirilirse yeni oturumlarda dal adını yazmana gerek kalmaz.
- [ ] Yeni video için şu üç dosyayı yükle: `NN-seslendirme.md`, `NN-gorsel-senaryo.md`, ses dosyası (mp3).

## 5. Dosyalar nerede

- **Kanal rehberi:** `CLAUDE.md`
- **Logo, yazı tipleri, müzik:** `marka/`
- **01 videosunun dosyaları:** `videolar/01-dunya-haritasi/`
  - seslendirme ve görsel senaryo
  - ses
  - sahneler
  - YouTube paketi
- **Üretilen videolar:** `cikti/` (depoya kaydedilmez, her oturumda yeniden üretilir)
