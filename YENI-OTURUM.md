# Ayrıntı — Yeni Oturum Hatırlatıcısı

*Son güncelleme: 3 Aralık 2026*

## 1. Yeni oturumda bunu kopyalayıp yapıştır

> Ayrıntı kanalı için çalışıyoruz. Önce `CLAUDE.md` ve `YENI-OTURUM.md` dosyalarını oku. 01 videosu (Dünya haritası) tamamlandı. [Buraya yeni isteğini yaz: ör. "01'de şu sahneyi değiştir" ya da "02 videosuna başla, dosyalarını yükledim".] Bitince bana sade bir dille ne hazır, benden ne bekleniyor, söyle.

## 2. Nerede kaldık

**01 — Dünya haritası neden bize yalan söylüyor?** (ses 7 dk 29 sn)

| İş | Durum |
|---|---|
| Kanal rehberi (CLAUDE.md), logo | Hazır |
| Kanal müziği (tema, açılış, kapanış) | Hazır, `marka/muzik/` |
| Üretim kodu (harita, gerçek boy efekti, müzik, ses karışımı, altyazı) | Hazır, `src/` |
| Görünüm: "Modern Kâğıt" renkleri, Archivo + Inter yazı tipleri | Hazır, bu videoya özel |
| Bölüm 1 test videosu | **Onaylandı** |
| Bölüm 2–8 sahneleri | Hazır (`b2_4.py`, `b5_8.py`, ortak parçalar `b_ortak.py`) |
| Tam video (8 dk 3 sn, fon müziğiyle; animasyonlar ve bölüm başlıkları yenilendi) | Hazır, `cikti/01-video.mp4` (her oturumda `python3 src/uret.py 01` ile yeniden üretilir) |
| Kapak görseli (1280×720, koyu zeminli yeni tasarım) | Hazır, `cikti/01-kapak.png` |
| Tam altyazı, `kaynaklar.txt` | Hazır |
| YouTube paketi (`youtube.md`) | Hazır, bölüm zamanları tam videoyla kontrol edildi |
| 3 Shorts (Harita yalan söylüyor, Türkiye, Kuzey neden yukarıda) + metinleri (`shorts.md`) | Hazır, `cikti/01-shorts-*.mp4` (`python3 src/uret.py 01 --shorts`) |

## 3. Verilmiş kararlar (tekrar sorma)

- Her videoda **YouTube paketi** hazırlanır: 3 başlık (biri önerilen), açıklama, etiketler, hashtag'ler, sabit yorum.
- **Logo** videoda sağ üst köşede, küçük ve saydam.
- Önce **Bölüm 1 testi** yapılır, onay gelince tam video.
- **Renk ve yazı stili kalıcı değil**, videoya göre değişebilir (`videolar/NN-.../tema.json`).
- Video **durağan olmasın**: kamera hareketli, yazılar kelime kelime gelir, rakamlar sayarak çıkar.
- **Harita karşılaştırmaları canlı olsun** (yalnızca kamera gezdirmek yetmez): ülke haritadan kalkar, iz bırakarak uçar, iner; "N kat" denince kopyalar tek tek düşer ve sayaç bir bir artar (`src/ayrinti/karsilastirma.py`).
- **Bölüm başlıklarının hepsi kalır, numaralı**; her başlık seslendirmeden önce ~2 sn okunur (bölümler arasına ~2,2 sn müzikli boşluk). Seslendirme kesilmez.
- Yazı tipi (Archivo + Inter) kanal sahibinin hoşuna gitti.
- Haritada söz edilen ülke ya da kıta **asla kesik görünmesin**; harita gerçekçi dursun.
- **ECC eklentisi** her oturumda açık olsun (ortamın başlangıç ayarı kuruyor).
- **Fon müziği** video boyunca çalar (kanal teması, konuşmanın altında kısık); bölüm başlarında hafif ses efektleri var.

## 4. Senden beklenenler

- [ ] GitHub'dan eski 9 dalı elle sil: `amazing-gauss-btfh8s`, `confident-sagan-ol1hgo`, `cool-ritchie-th3th8`, `nifty-turing-imppqp`, `plugin-list-ecc-8cujsk`, `plugin-marketplace-ecc-fnz7o2`, `quirky-galileo-l1hutm`, `youtube-shorts-concept-7kcmob`, `youtube-video-remotion-kb67hs`. (Saklananlar: `intelligent-albattani-eficmo`, `meyve-kesme-folder-5twyhd`.)
- [ ] 01 videosunu YouTube'a yükle: `01-video.mp4`, kapak `01-kapak.png`, altyazı `01-altyazi.srt` (Altyazılar → Dosya yükle → Zamanlamalı, Türkçe). Başlık, açıklama, etiketler ve sabit yorum `youtube.md` içinde.
- [ ] 3 Shorts'u yükle (başlık, açıklama, sabit yorum `shorts.md` içinde); her birinde "İlgili video" olarak uzun videoyu seç.
- [ ] YouTube Studio'da bitiş ekranına iki video kutusu ve abone düğmesi ekle (son 15 sn'de yerleri boş bırakıldı).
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
