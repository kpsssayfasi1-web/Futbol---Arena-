# Chesslab: yayın planı

*13 Aralık 2026'da devir notuna (`DEVIR-NOTU.md`) göre baştan yazıldı. Saatler Türkiye saati (UTC+3).*
*Bu dönem: 14 Aralık 2026 – 10 Ocak 2027. 4 hafta sonunda verilere göre yeniden ayarlanır (3 aylık taahhüt).*

## Haftalık düzen

| Gün | Uzun video | Short |
|---|---|---|
| Salı | **18:00** | 20:00 (o günün uzun videosundan kesit) |
| Perşembe | **18:00** | 20:00 (o günün uzun videosundan kesit) |
| Cumartesi | **13:00** | 20:00 (o günün uzun videosundan kesit) |
| Pazartesi, Çarşamba, Cuma, Pazar | — | 12:00 |

* Haftada 3 uzun video, günde **en fazla 1** Short (haftada 7).
* Uzun video günlerinde Short o videodan kesittir ve **İlgili video** alanına o video yazılır. Bağlantı çalışsın diye
  Short uzun videodan sonra, 20:00'de çıkar.
* Diğer günlerin Short türleri: "2 hamlede mat" bulmacası (çözüm videoda hemen gösterilir),
  "Bir Taş Eksik, Yine de Mat" serisi (#2–#5), "Sen olsan hangisini seçerdin?" (soru videoda sorulur, hemen cevaplanır; yorum çağrısı yok). İlgili video: yayında olan
  ve konusuna en yakın uzun video.
* **Uzun video en az 8 dakika (18 Aralık 2026, kanal sahibinin kararı).** Ara reklam 8:00'de açılır; dolgu eklenmez,
  içerik baştan 8+ dakikaya göre planlanır.

## Format dağılımı (üç sütun)

1. **Deney (~%40):** Stockfish ile kurulan, sonucu başka yerde olmayan deneyler.
2. **Bilmen gereken (~%35):** geniş kitle, arama trafiği; her birinde bir deney ya da Stockfish dokunuşu.
3. **Türk satranç hikâyeleri (~%25):** Ediz Gürel, Yağız Kaan Erdoğmuş, tarihi oyunlar. Gerçek fotoğraf yok;
   kapakta maskot ve tahta. Hamleler yalnızca gerçek kayıttan (`pgn/` klasörü, Lichess yayınları).

## Başlık ve kapak çeşitliliği

* Aynı başlık kalıbı bu takvimde iki kez kullanılmaz ("Stockfish'e … Oynattık", "Bunları Bilmeyen …",
  "X, Y'yi Nasıl Yendi?" gibi). Kapak yazıları da birbirini tekrar etmez.
* Kapak: en fazla 3 öğe, en fazla 4 kelime (sayı ve "vs" dahil), bir soru ya da iddia. Her videoda 2 kapak.
* **Deney başlıkları çalışma başlığıdır.** Deney önce çalıştırılır, kapak ve başlık sonuca göre kesinleşir.
  Kapak videoda olmayan bir şey vaat etmez.
* Deneylerde her maç farklı başlar (farklı açılış ya da güç seviyesi). Stockfish aynı ayarla aynı oyunu
  tekrarlar, "10 maç" bu yüzden 10 farklı oyun olmalıdır.

## Takvim (14 Aralık 2026 – 10 Ocak 2027)

| Tarih | Saat | Sütun | Çalışma başlığı | Kapak | Not |
|---|---|---|---|---|---|
| 15 Ara Sal | 18:00 | Ders | Damiano'dan Kırlangıç Kuyruğuna: 7 Mat Deseni Daha | 7 YENİ MAT | Damiano, Legal, Greco, Morphy, Pillsbury, Lolli, kırlangıç kuyruğu. İlk videonun 7 deseni, epolet ve opera matı tekrar edilmez. Kapanış kısa. |
| 17 Ara Per | 18:00 | Deney | Tek Vezir Sekiz Piyonu Durdurabilir mi? | VEZİR vs 8 PİYON | 10 farklı başlangıç. |
| 19 Ara Cmt | 13:00 | Hikâye | Semerkant'ta Tarih: Ediz Gürel, Dünya Şampiyonu Gukesh'e Karşı | ŞAMPİYON DÜŞTÜ | Grand Swiss 2025, 7. tur, 11 Eylül 2025, Caro-Kann, 1-0. Kayıt: `pgn/gurel-gukesh-2025.pgn`. Resmi oyunda görevdeki dünya şampiyonunu yenen ilk Türk. |
| 22 Ara Sal | 18:00 | Ders | Stockfish Puanladı: Yeni Başlayanların En Pahalı 7 Hatası | SEN DE YAPIYORSUN | |
| 25 Ara Cum (24'ünden kaydı) | 18:00 | Deney | Stockfish'i Taş Taş Soyduk: Nerede Kırılıyor? | KAÇ TAŞTA KIRILIR? | Handikap serisinin 2. videosu. `tas-tas`: 100 maç oynandı (`maclar/soyma/`), video hazır (8:03), 25 Aralık'ta teslim edildi. |
| 26 Ara Cmt | 13:00 | Deney | İki Fil mi, İki At mı? Asırlık Tartışmayı Stockfish Çözüyor | FİL Mİ, AT MI? | 13 Aralık'ta "8 At vs 8 Piyon" yerine geldi. |
| 29 Ara Sal | 18:00 | Ders | Lichess Verisiyle: En Çok Kurban Alan 5 Açılış Tuzağı | BU TUZAĞA DÜŞME | Lichess açılış istatistikleri. Englund tuzağı (Short) tekrar edilmez. |
| 31 Ara Per | **13:00** | Hikâye | 14 Yaşında 2700: Yağız Kaan, Topalov'a Karşı 6 Oyun | 14 YAŞINDA 2700 | Monte Carlo, Nisan 2026, 5-1 (4 galibiyet, 2 beraberlik). Kayıt: `pgn/topalov-erdogmus-2026.pgn`. Yılbaşı gecesi olduğu için 13:00. |
| 2 Oca Cmt | 13:00 | Deney | Beyazla Başlamak Hile mi? 20 Maçlık Test | BEYAZ HİLE Mİ? | Tam güçte çoğu oyun berabere biter; deney farklı güç seviyeleriyle kurulur. |
| 5 Oca Sal | 18:00 | Ders | Beraberlikten Kurtaran 5 Oyun Sonu | BERABERE KALMA | Philidor, kare kuralı, yanlış renkli fil, vezire karşı 7. yatay piyonu, üçgen manevrası. Lucena, opozisyon, pat tekrar edilmez. |
| 7 Oca Per | 18:00 | Deney | Sizin Seçtiğiniz Deney | SİZ SEÇTİNİZ | Yorumlar 3 Ocak'ta kapanır. Yeterli fikir gelmezse yedek: 8 At vs 8 Piyon. |
| 9 Oca Cmt | 13:00 | Hikâye | Ölümsüz Oyun (1851): Vezir, İki Kale ve Bir Fil Feda | HER ŞEYİNİ VERDİ | Anderssen – Kieseritzky, Londra. |

**Hazır yedek:** `kolaydan-imkansiza` (10 Seviye Mat) 8 Aralık'ta üretildi, henüz yüklenmedi. Bir video
yetişmezse onun yerine çıkar.

**Sonraki aylar için havuz** (kanal sahibi 13 Aralık'ta istedi): 8 At vs 8 Piyon ve başka taş kombinasyonları.
Hepsi tek tek video olmak yerine, puan tablosu olan bir **"Ordu Turnuvası"** serisi olarak planlanabilir.

## Her uzun videonun sonu

~~"Sıradaki deney ne olsun?" sorusu.~~ 14 Aralık'tan beri yorum sorusu yok: video doruk anında biter, izleyici yoruma
çağrılmaz. 7 Ocak'taki "Sizin Seçtiğiniz Deney" için kanal sahibine sorulacak (yorum toplanmazsa yedek: 8 At vs 8 Piyon).

## Para kazanma hedefi

1 Şubat 2027'den itibaren yeni başvurularda: 1.000 abone ve son 365 günde **8.000 saat** uzun video izlenmesi
(ya da 90 günde 20 milyon Shorts izlenmesi). Shorts izlenmesi saat eşiğine sayılmaz. Ara basamak: 500 abone ve
3.000 saat ile kanal üyeliği ve Süper Teşekkürler açılır.

8.000 saat ayda yaklaşık 670 saat uzun video izlenmesi demek. 7 dakikalık video ortalama 3,5 dakika izlenirse bu,
ayda yaklaşık 11.500 uzun video izlenmesi eder (12–13 videoyla video başına ~1.000).

## Seslendirme ve kredi

* Kanal sahibi kendi sesini klonlayacak; klon hazır olunca yeni `voice_id` CLAUDE.md'ye yazılır.
* Tahmini harcama: uzun video ~6.000–7.000 kredi, Short ~900. Her üretimden önce kalan kredi kontrol edilir,
  yetmiyorsa kanal sahibine söylenir.
* Ücretsiz paket ticari kullanıma izin vermez; para kazanan kanalda ücretli paket gerekir.

## Haftalık kontrol (her Pazar)

YouTube Studio'da (uzun videolar için "Uzun videolar" filtresiyle): tıklama oranı, ortalama izleme süresi, toplam
izlenme saati ve hangi sütunun tuttuğu. Şu an uzun video tıklama oranı %5,4. 4 hafta sonunda (10 Ocak) takvim
verilere göre yeniden ayarlanır.
