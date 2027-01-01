# Chesslab – Devir Notu (13 Aralık 2026)

Bu not, claude.ai sohbetinde verilen kararları Claude Code'a taşımak içindir. Kanal sahibinin TEK ve ANA kanalı Chesslab'dir. Başka kanal projesi yok.

## Kanal
- Türkçe satranç kanalı "Chesslab", 5 Aralık 2026'da açıldı. Instagram: chesslab_tr.
- Hedef: YouTube Partner Programı (sadece reklam geliri). 1 Şubat 2027'den itibaren yeni başvurularda şart: 1.000 abone + son 12 ayda 8.000 saat uzun video izlenmesi (ya da 90 günde 20 milyon Shorts izlenmesi, bu bizim için gerçekçi değil). Bu yüzden asıl motor UZUN VİDEOLAR.
- Üretim: videoları Claude Code üretiyor, seslendirme ElevenLabs, 8-9 tahta tasarımı ve 3-4 taş stili karışık kullanılıyor.
- Kanal sahibi telefondan çalışıyor, Python bilmiyor. Her adım basit anlatılmalı.

## 13 Aralık itibarıyla veriler
- Son 28 gün: 73,1 bin görüntüleme (68,9 bini Shorts), 703 saat, 136 abone.
- Shorts: "Bir Kale Eksik, Yine de Mat!" tek başına ~30 bin (Shorts'un %43'ü). İkinci: "Opozisyon nedir?" ~4,8 bin. Shorts abone getirmiyor (1.000 izlenmede 2'den az).
- Uzun videolar (3 tane):
  - "7 Temel Mat Deseni: Bunları Bilmeyen Kaybeder" – 5,2 bin izlenme, 5:49, ortalama izleme %54 (3:07). 30. saniyede izleyicinin %61'i kalıyor, ortası neredeyse düz, sadece son 20 saniyede düşüş var (kapanış kısaltılmalı).
  - "Morphy vezirini verdi: Opera Oyunu (1858)" – 1 günde 358.
  - "Stockfish'i taş eksik başlattık: Handikap" – 13 Aralık'ta yüklendi. Güçlü Stockfish (beyaz) her maçta bir taşı eksik: 1. maç at, 2. maç kale, 3. maç vezir. Rakip daha zayıf Stockfish, tam kadro. Kapak "EKSİK TAŞLA YENER Mİ?" olarak değiştirildi.
- Uzun video tıklama oranı %5,4 ve yükseliyor.

## Format kararı (üç sütun)
1. Laboratuvar deneyleri, ~%40: Stockfish ile kurulan, sonucu başka yerde olmayan deneyler. Kanalın adı (Chesslab) bunun sözü.
2. "Bilmen gereken" dersler, ~%35: geniş kitle, aramadan izleyici getirir. Her birine bir deney/Stockfish dokunuşu eklenir (genel tekrar içerik özgünlük riski taşır).
3. Türk satranç hikâyeleri, ~%25: Ediz Gürel, Yağız Kaan Erdoğmuş oyunları; tarihi oyunlar. Gerçek fotoğraf kullanılmaz, kapakta maskot + tahta.

## Özgünlük (YouTube "inauthentic content" kuralı)
- Tahta/taş varyasyonu tek başına yetmez. Her video ayrı bir soru, hikâye akışı ve sonuç sunmalı.
- Açılışlar, hikâye ve anlatım her videoda farklı olmalı; aynı kalıp cümleler tekrar etmemeli.
- ~~Her uzun videonun sonunda "Sıradaki deney ne olsun?" sorusu.~~ 14 Aralık'tan beri yorum sorusu yok (kanal sahibinin kararı): video doruk anında, soru sormadan biter.

## Tempo
- Uzun video: Salı, Perşembe, Cumartesi (haftada 3). Süre yavaş yavaş 7-8 dakikaya çıkarılır, dolgu eklenmez.
- Short: günde EN FAZLA 1. Uzun video günlerinde o videodan kesit + "İlgili video" bağlantısı.

## Kapak kuralları
- **15 Aralık'tan beri bütün kapaklar `KAPAK-STILI.md` stilinde** (referans: `branding/kapak-referans.jpg`; maskotun ve başlığın yeri değişebilir, logo maskotun olmadığı alt köşeye konur). 1 Ocak 2027'den beri kapakları Claude üretir.
- Maskot: kıvırcık koyu saç, yuvarlak gözlük, at logolu yeşil kapüşonlu. Lacivert + altın renkler.
- En fazla 3 öğe (maskot, tek kahraman nesne/sahne, yazı), en fazla 4 kelime, bir soru ya da iddia.
- Maskotun yüz ifadesi her kapakta farklı. Kapak videoda olmayan bir şey vaat etmemeli.
- Her yeni videoda YouTube "Test ve karşılaştırma" ile 2 kapak.
- Kapaktaki yazı Türkçe. Kanal sahibine prompt verilmez, iki bitmiş kapak gönderilir.

## 4 haftalık takvim (14 Aralık 2026 – 10 Ocak 2027)

> 13 Aralık'ta gözden geçirildi: başlıklar çeşitlendirildi, 26 Aralık "İki Fil mi, İki At mı?" oldu, saatler eklendi.
> Güncel takvim `YAYIN-PLANI.md`'de; aşağıdaki tablo ilk hâlidir.
Tam tablo (Short'lar ve durum sütunuyla): https://claude.ai/artifact/8iJfXcL33ZNrPDvrNMY2tL

| Tarih | Uzun video | Sütun | Kapak yazısı |
|---|---|---|---|
| 15 Ara Sal | Bilmen Gereken 7 Mat Deseni Daha (2. Bölüm) | Ders | 7 MAT DAHA |
| 17 Ara Per | Vezir mi Kazanır, 8 Piyon mu? Stockfish'e 10 Maç Oynattık | Deney | VEZİR vs 8 PİYON |
| 19 Ara Cmt | Ediz Gürel Dünya Şampiyonu Gukesh'i Nasıl Yendi? (Semerkant, Eylül 2025) | Hikâye | ŞAMPİYONU YENDİ! |
| 22 Ara Sal | Yeni Başlayanların En Çok Yaptığı 7 Hata (Stockfish Puanladı) | Ders | SEN DE YAPIYORSUN |
| 24 Ara Per | Stockfish Handikap 2: Güçlü Bot Kaç Taş Eksikle Kaybeder? | Deney | KAÇ TAŞTA KIRILIR? |
| 26 Ara Cmt | 8 At vs 8 Piyon: Stockfish'e Oynattık, Kim Kazandı? | Deney | 8 AT vs 8 PİYON |
| 29 Ara Sal | Herkesin Düştüğü 5 Açılış Tuzağı (Stockfish'e Sorduk) | Ders | BU TUZAĞA DÜŞME |
| 31 Ara Per | Yağız Kaan Eski Dünya Şampiyonu Topalov'u Nasıl Yendi? (Monako, Nisan 2026) | Hikâye | EFSANEYİ YENDİ |
| 2 Oca Cmt | Beyaz Gerçekten Avantajlı mı? Stockfish'e 20 Maç Oynattık | Deney | BEYAZ HİLE Mİ? |
| 5 Oca Sal | Bilmen Gereken 5 Oyun Sonu: Bunları Bilmeyen Berabere Kalır | Ders | BERABERE KALMA |
| 7 Oca Per | Sizin Seçtiğiniz Deney (yorumlardan en çok beğenilen fikir) | Deney | SİZ SEÇTİNİZ |
| 9 Oca Cmt | Ölümsüz Oyun (1851): Her Şeyini Feda Edip Kazandı | Hikâye | HER ŞEYİNİ VERDİ |

Short türleri: uzun videodan kesit, "2 hamlede mat" bulmacası (çözüm videoda hemen gösterilir), "Bir Taş Eksik, Yine de Mat" serisi (#2–#5), "Sen olsan hangisini seçerdin?" (soru videoda sorulur, hemen cevaplanır; yorum çağrısı yok). 14 Aralık Short'u: 13 Aralık Stockfish videosundan kesit.

## Hikâye videoları için hamle kayıtları (PGN)
- Oyun kayıtları Lichess (lichess.org) ya da Chess.com'dan alınır. Bulut ortamının ağ ayarında bu alan adlarına izin yoksa, kanal sahibi PGN'i telefondan indirip yükler.
- Hamleler mutlaka gerçek kayıttan alınmalı, tahminle yazılmamalı.

## Haftalık kontrol
Her Pazar YouTube Studio: tıklama oranı, ortalama izleme süresi, hangi sütun tutuyor. 4 hafta sonunda takvim verilere göre yeniden ayarlanır. 3 aylık taahhüt var.
