# Chess Lab: yayın planı

*Başlangıç: 7 Aralık 2026 (Pazartesi). Bütün saatler Türkiye saati (UTC+3).*

Videolar oturumlarda toplu üretilir; kanal sahibi onları YouTube Studio'da **Zamanla** ile aşağıdaki saatlere kurar.
6 Aralık'ta kanal sahibi kanala yüklenmeye karar verdi: ilk günden itibaren haftada 3 uzun video ve günde 3 Shorts.

## Haftalık takvim (7 Aralık'tan itibaren)

| Gün | Shorts | Uzun video |
|---|---|---|
| Pazartesi, Salı, Perşembe, Cumartesi | 12:00, 17:00, 21:00 | — |
| Çarşamba | 12:00, 21:00 | **18:00** |
| Cuma | 12:00, 21:00 | **18:00** |
| Pazar | 11:00, 21:00 | **13:00** |

Haftada **18 Shorts + 3 uzun video**. Uzun video günlerinde 2 Shorts çıkar; o günün ana işi uzun videodur.
Akşam Shorts'u her gün aynı saatte, 21:00'de çıkar.

Saatlerin dayanağı (6 Aralık araştırması): YouTube'a göre yükleme saati uzun vadede belirleyici değil; farklar
küçük (en iyi ve en kötü gün arası ~%8), düzenli paylaşım daha önemli. Genel verilerde en güçlü yükleme aralığı
21:00–00:00; Shorts için Cuma 16:00–19:00, uzun video için hafta sonu (özellikle Pazar) öne çıkıyor. 12:00 öğle
arasına, 17:00 okul ve iş çıkışına denk gelir; Pazar 13:00 akşam maçlarıyla çakışmaz.

**4. Shorts** henüz yok; "Ölçüm ve karar kuralları"ndaki koşul sağlanınca Pazartesi, Salı, Perşembe ve Cumartesi
günlerine 14:30'da bir Shorts eklenir (haftada 22 Shorts).

## Para kazanma hedefi

Reklam geliri için 1.000 abone ve şunlardan biri gerekir: son 365 günde uzun videolarda **4.000 saat** izlenme ya da
son 90 günde **10 milyon** Shorts izlenmesi. Shorts izlenmeleri saat eşiğine sayılmaz.
Arama sonuçlarına göre **1 Şubat 2027'den itibaren** yeni başvurularda eşik **8.000 saat** ya da
**20 milyon** Shorts izlenmesi olacak (YouTube'un resmi duyurusundan teyit edilmeli).

* Asıl yol uzun videolardaki izlenme saati; Shorts abone kazandırır ve izleyiciyi uzun videoya taşır.
* Örnek hesap: 10 dakikalık video ortalama 4 dakika izlenirse 8.000 saat ≈ 120.000 izlenme (6 dakikalık ders
  ortalama 3 dakika izlenirse ≈ 160.000). Uzun videolar 2026-12-07'den beri olabildiğince 8 dakika ve üstü (8 dakikadan sonra ara reklam açılır), ama dolgusuz. Bunu tek tek videolar
  değil, birikmiş ders arşivi taşır.
* İlk gelir büyük olasılıkla alt seviyeden (kanal üyeliği, Super Thanks) gelir; Türkiye'de reklam geliri düşük
  olduğundan ileride sponsorluk, özel ders ve kurs da düşünülür.

## Üretim düzeni

* Haftada yaklaşık 5–6 oturum:
  * 3 oturumda birer uzun video ("Chess Lab için uzun video yapalım."); format havuzu ve YouTube kuralları
    `FORMATLAR.md`, "Uzun videolar" (olabildiğince 8+ dk ama dolgusuz, ilk 30 sn kuralı, bölümler).
  * 2–3 oturumda toplu Shorts ("Chess Lab için 6 shorts videosu yapalım."), haftada toplam 18.
* Her toplu Shorts teslimi bir **yayın sırası tablosu** içerir: hangi Shorts hangi gün, saat kaçta çıkacak ve
  İlgili video alanına ne yazılacak. Kanal sahibi Studio'da bu tabloya göre zamanlar.
* **Saatlere format dağıtımı:** bir format hep aynı saate düşmez; aynı format sırayla 12:00, 17:00 ve 21:00'e
  verilir. Örnek: Mat Deseni Dersi bu hafta 12:00'de çıktıysa bir sonrakinde 17:00'de, sonra 21:00'de çıkar.
  Böylece bir saatin iyi görünmesi, o saate hep güçlü bir format düştüğü için olmaz; saatler adil karşılaştırılır.
* **Shorts süresi: 55–60 sn** (en fazla 65 sn). Giriş ve kapanış cümleleri kısa tutulur, içerikten kesilmez.
  `render.js` 65 sn'yi aşan Shorts için uyarı verir.
* Aynı gün çıkacak Shorts'lar farklı formatlardan olur.
* Video sayısı artsa da kalite kuralları aynıdır: her video `verify.js` ile hatasız doğrulanır; aceleyle ders çıkmaz.

## Hafta konusu

Her haftanın bir konusu vardır. O haftanın uzun videolarının en az biri bu konudandır ve her toplu Shorts
üretiminde en az 2 Shorts bu konudan seçilir.

**İlgili video kuralı:** Her Shorts'un YouTube bilgilerine (`youtube.relatedVideo`) yalnızca o Shorts'un yayın
anında **zaten yayında olan** ve konusuna en yakın uzun video yazılır; kanal sahibi yüklerken bunu **İlgili video**
alanına ekler. Henüz yayınlanmamış uzun videoya bağlantı kurulmaz (bağlantı çalışmaz ve Shorts izleyiciyi hiçbir
yere taşımaz). Bu yüzden haftanın ana bağlantısı genellikle bir önceki haftanın uzun videolarıdır. Yayında uygun
uzun video yoksa alan boş bırakılır ve yayın sırası tablosuna "uzun video çıkınca ekle: <video>" diye not düşülür;
kanal sahibi o uzun video yayına girince bağlantıyı Studio'dan sonradan ekler.

En çok izlenen Shorts konuları sonraki haftaların uzun dersleri olur. Yeni haftanın konusunu Claude önerir ve bu
tabloya yazar.

| Hafta | Tarih | Uzun videolar (Çarşamba, Cuma, Pazar) | Hafta konusu |
|---|---|---|---|
| 1 | 7–13 Aralık | Çarşamba: `yedi-mat-deseni`, hazır (konu videosu) · Cuma 11 Aralık: `opera-oyunu`, hazır (opera matı) · Pazar 13 Aralık: `kolaydan-imkansiza`, hazır (konu videosu) | Mat desenleri (Çarşamba 18:00'den önceki Shorts'lara bağlantı, video yayına girince eklenir) |
| 2 | 14–20 Aralık | Çarşamba 16 Aralık: `handikap-maclari`, hazır (maçlar terfi ve oyun sonuyla bitiyor) · Cuma: belirlenecek · Pazar: belirlenecek | Terfi ve oyun sonu (öneri; ilgili video: `handikap-maclari` yayına girince, önceki Shorts'lara `kolaydan-imkansiza`) |
| 3 | 21–27 Aralık | Belirlenecek | Belirlenecek |

## Kredi bütçesi (ElevenLabs Creator: ayda 121.214 kredi; yenilenme her ayın 10'u, 13:10)

| Kalem | Video başına | Ayda | Kredi |
|---|---|---|---|
| Shorts (55–60 sn) | ~900 | ~78 | ~70.000 |
| Uzun video (8–12 dk) | ~8.000 | ~13 | ~104.000 |
| **Toplam** | | | **~174.000** |
| 4. Shorts eklenirse | ~900 | +~17 | **~190.000** |

Uzun video başına kredi, dakikada ~880 kredi üzerinden hesaplanır (6 dakikalık ders ~5.300 kredi tuttu); 10 dakikalık
video ~8.800 kredi.

**Bu plan Creator paketine sığmaz.** Paket 10 Aralık yenilenmesinden önce bir üst pakete yükseltilmelidir;
yükseltilmezse ayın kredisi yaklaşık 21 güne yeter. Toplu üretimden önce kalan kredi kontrol edilir;
yetmiyorsa kanal sahibine söylenir.

## Ölçüm ve karar kuralları

İlk hafta sonuca göre karar verilmez. 3. haftanın sonunda (27 Aralık) ve sonra ayda bir YouTube Studio'da bakılır:

* **Shorts:** ilk 48 saatteki izlenme ve "İzlemeyi seçti" oranı
* **Uzun video:** kapak tıklanma oranı, ortalama izleme süresi ve toplam izlenme saati
* **Saatler:** her paylaşım saatinin (12:00, 17:00, 21:00) Shorts'larının ilk 48 saatlik ortalama izlenmesi
  karşılaştırılır. Bir saat diğerlerinden ~%20'den fazla geride kalırsa o saat kaydırılır; küçük farklara göre
  değişiklik yapılmaz.
* **Kitle saatleri:** Analiz → Kitle → "İzleyicilerinizin YouTube'da olduğu zamanlar" raporu yeterli izleyici
  birikince görünür (beklenen: Ocak ortası). Saatlerle ilgili asıl karar bu rapora göre verilir.

İleri adım kuralı:

* **4. Shorts:** son 2 haftada Shorts başına 48 saatlik izlenme ve "İzlemeyi seçti" oranı düşmüyorsa ve kredi
  yetiyorsa günde 4 Shorts'a geçilir (yukarıdaki 14:30 yuvası).

Geri adım kuralları:

1. Shorts başına izlenme belirgin şekilde düşerse: günde 2 Shorts'a dönülür.
2. Uzun videoların kalitesi ya da izlenme süresi düşerse: haftada 2 uzun videoya (Çarşamba, Pazar) dönülür.
3. Kredi yetmezse: önce Shorts kısaltılır, sonra ElevenLabs paketinin yükseltilmesi önerilir.
