# Chesslab: yayın planı

*13 Aralık 2026'da devir notuna (`DEVIR-NOTU.md`) göre baştan yazıldı. Saatler Türkiye saati (UTC+3).*
*Bu dönem: 14 Aralık 2026 – 10 Ocak 2027. 4 hafta sonunda verilere göre yeniden ayarlanır (3 aylık taahhüt).*
*29 Aralık 2026'da kanal sahibinin onayıyla güncellendi: kalan uzun video konuları, haftalık Shorts dağılımı, konu puanlaması ve tempo.*

## Haftalık düzen

| Gün | Uzun video | Short |
|---|---|---|
| Salı | **18:00** | 20:00 |
| Perşembe | **18:00** | 20:00 |
| Cumartesi | **13:00** | 20:00 |
| Pazartesi, Çarşamba, Cuma | — | 12:00 (ana) ve 20:00 (hafif) |
| Pazar | — | 12:00 |

* Haftada 3 uzun video ve 10 Short: her gün 1 ana Short, haftada 3 gün buna ek 1 hafif Short.
* **7 ana Short'un dağılımı (29 Aralık 2026):** 3 açılış tuzağı, 2 terfi, pat ya da mat pozisyonu,
  1 "kim kazanır" deneyi, 1 boş yer (o haftanın patlayan konusu).
* Uzun videodan kesit artık zorunlu değil. Konusu Shorts'a uygunsa yapılır; o zaman uzun videodan sonra, 20:00'de
  çıkar ve **İlgili video** alanına o uzun video yazılır. Diğer Shorts'ta İlgili video, konusuna en yakın yayındaki
  uzun videodur.
* **Uzun videoda en az 8 dakika kuralı kalktı (30 Aralık 2026, kanal sahibinin kararı).** Video, en iyi hâli ne kadarsa o kadardır;
  8 dakikanın çok altına düşmez (ara reklam 8:00'de açılır), dolgu eklenmez.

## Tempo basamakları (29 Aralık 2026, kanal sahibinin onayıyla)

| Dönem | Uzun | Shorts |
|---|---|---|
| 29 Aralık – 10 Ocak | Haftada 3 | Haftada 10 (3 gün çift) |
| 11 Ocak – 7 Şubat | 2 günde 1 | Haftada 10–14 |
| Şubat sonrası | 2 günde 1, büyük olayda ek video | Günde 2 |

Bir üst basamağa ancak üç şart birden tutarsa geçilir:

1. Son 10 Short'un ortalama izlenme yüzdesi en az %70.
2. Shorts'un ortanca izlenmesi düşmüyor.
3. En az 3 video önceden hazır.

* **Ana Short:** tam kalite. **Hafif Short:** tek pozisyon, tek fikir, hazır sahneyle.
* Aynı gün çıkan iki Short'un arasında en az 6 saat bırakılır (tahmin; sonuçlarla ölçülecek).
* Her gün uzun video ve günde 3 Short şimdilik yok.

## Üretim düzeni (29 Aralık 2026, kanal sahibinin onayıyla)

**Üretim takvime göre yapılır; günlük rapor takvimi düzeltmek içindir.** Filtre konuyu bulur, takvim sıraya koyar,
günlük sonucu gösterir.

| Ne zaman | Ne yapılır |
|---|---|
| Her gün | Takvimdeki video üretilir; günlük rapora yalnız olağan dışı bir şey var mı diye bakılır. |
| Her pazar | Haftanın verisi ve filtre aramasıyla gelecek haftanın konuları ayarlanır. |
| 10 Ocak | Bütün dönem değerlendirilir, yeni takvim kurulur. |

Takvimi hafta içinde yalnız şunlar değiştirir; değişiklik nedeniyle birlikte tek cümleyle söylenir:

1. Bir video patlarsa benzeri birkaç gün içinde haftanın boş yerine konur.
2. Büyük bir satranç olayı olursa o konu öne alınır.
3. Aynı tür video 3 kez üst üste zayıf kalırsa o türe ara verilir.

## Konu nasıl seçilir? (29 Aralık 2026)

Her pazar kilitli filtrelerle arama yapılır (`claude/wonderful-pascal-4rwtr4` dalında `kanal-raporu/ARAMA-FILTRELERI.md`).
3 Ocak 2027'den itibaren aramayı pazar akşamı günlük rapor görevi yapar ve sonucu puanlarıyla rapor sayfasına yazar.
Çıkan konular puanlanır:

| Soru | En çok puan |
|---|---|
| En az 2 farklı kanalda patlamış mı? | 30 |
| Türkçede az mı yapılmış? | 20 |
| Benzeri bizde tuttu mu? | 20 |
| Tek kare ve tek cümleyle anlaşılıyor mu? | 20 |
| Üretimi kolay mı? | 10 |

70 ve üstü takvime girer, 50–69 yedekte bekler, 50 altı yapılmaz.

## Format dağılımı (üç sütun)

1. **Deney (~%40):** Stockfish ile kurulan, sonucu başka yerde olmayan deneyler.
2. **Bilmen gereken (~%35):** geniş kitle, arama trafiği; her birinde bir deney ya da Stockfish dokunuşu.
3. **Türk satranç hikâyeleri (~%25):** Ediz Gürel, Yağız Kaan Erdoğmuş, tarihi oyunlar. Gerçek fotoğraf yok;
   kapakta maskot ve tahta. Hamleler yalnızca gerçek kayıttan (`pgn/` klasörü, Lichess yayınları).

29 Aralık 2026'dan beri takvimde sıralama ve kural videoları da var. Oranlar 10 Ocak'taki kontrolde yeniden belirlenir.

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
| 30 Ara Çar (29'undan kaydı) | 18:00 | Sıralama | Kolaydan imkânsıza 10 mat bulmacası: sonuncusu çok zor | 10 SEVİYE MAT | Hazır yedek `kolaydan-imkansiza` (7:05; uzatılmadan yayınlanır, 30 Aralık 2026, kanal sahibinin kararı). Aynı gün tek Short çıkar (12:00); hafif Short atlanır. 5 Açılış Tuzağı'nın yerine; tuzak konusu 31 Aralık'a taşındı. |
| 31 Ara Per | **13:00** | Sıralama | En Acımasız 8 Açılış Tuzağı | EN ACIMASIZ 8 | Yağız Kaan – Topalov üretilmediği için yerine geldi. Lichess açılış istatistikleri kullanılabilir. Yılbaşı gecesi olduğu için 13:00. Topalov videosu bitmişse o çıkar. |
| 2 Oca Cmt | 13:00 | Deney | Beyazla Başlamak Hile mi? 20 Maçlık Test | BEYAZ HİLE Mİ? | Tam güçte çoğu oyun berabere biter; deney farklı güç seviyeleriyle kurulur. |
| 5 Oca Sal | 18:00 | Kural | Satrançta !! ? ?? İşaretleri Ne Demek? | !! NE DEMEK? | Beraberlikten Kurtaran 5 Oyun Sonu'nun yerine. Oyun sonları Shorts'a taşındı. |
| 7 Oca Per | 18:00 | Deney | 8 At, 8 Piyona Karşı | 8 AT vs 8 PİYON | "Sizin Seçtiğiniz Deney"in yerine (yoruma çağrı yok). |
| 9 Oca Cmt | 13:00 | Sıralama | Tarihin En Büyük 8 Fedası | HER ŞEYİNİ VERDİ | Ölümsüz Oyun (Anderssen – Kieseritzky, Londra 1851) 1 numara. |

**Yedek konular:** 14 Yaşında 2700: Yağız Kaan – Topalov (`pgn/topalov-erdogmus-2026.pgn`), Beraberlikten Kurtaran
5 Oyun Sonu, Ölümsüz Oyun. Hazır yedek video kalmadı; `kolaydan-imkansiza` 30 Aralık'ta kullanılıyor.

**Sonraki aylar için havuz** (kanal sahibi 13 Aralık'ta istedi): 8 At vs 8 Piyon ve başka taş kombinasyonları.
Hepsi tek tek video olmak yerine, puan tablosu olan bir **"Ordu Turnuvası"** serisi olarak planlanabilir.

## Her uzun videonun sonu

~~"Sıradaki deney ne olsun?" sorusu.~~ Video doruk anında biter: soruyla kapanmaz, izleyici yoruma çağrılmaz.
Videonun içinde izleyiciye soru sorulabilir (30 Aralık 2026).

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
