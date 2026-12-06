# Chess Lab: yayın planı

*Başlangıç: 7 Aralık 2026 (Pazartesi). Bütün saatler Türkiye saati (UTC+3).*

Videolar oturumlarda toplu üretilir; kanal sahibi onları YouTube Studio'da **Zamanla** ile aşağıdaki saatlere kurar.
6 Aralık'ta kanal sahibi kanala yüklenmeye karar verdi: ilk günden itibaren haftada 3 uzun video ve günde 3 Shorts.

## Haftalık takvim (7 Aralık'tan itibaren)

| Gün | Shorts | Uzun video |
|---|---|---|
| Pazartesi, Salı, Perşembe, Cumartesi | 12:00, 17:00, 20:30 | — |
| Çarşamba | 12:00, 21:00 | **18:00** |
| Cuma | 12:00, 21:00 | **18:00** |
| Pazar | 11:00, 20:00 | **13:00** |

Haftada **18 Shorts + 3 uzun video**. Uzun video günlerinde 2 Shorts çıkar; o günün ana işi uzun videodur.

**4. Shorts** henüz yok; "Ölçüm ve karar kuralları"ndaki koşul sağlanınca Pazartesi, Salı, Perşembe ve Cumartesi
günlerine 14:30'da bir Shorts eklenir (haftada 22 Shorts).

## Para kazanma hedefi

Reklam geliri için 1.000 abone ve şunlardan biri gerekir: son 365 günde uzun videolarda **4.000 saat** izlenme ya da
son 90 günde **10 milyon** Shorts izlenmesi. Shorts izlenmeleri saat eşiğine sayılmaz.
Arama sonuçlarına göre **1 Şubat 2027'den itibaren** yeni başvurularda eşik **8.000 saat** ya da
**20 milyon** Shorts izlenmesi olacak (YouTube'un resmi duyurusundan teyit edilmeli).

* Asıl yol uzun videolardaki izlenme saati; Shorts abone kazandırır ve izleyiciyi uzun videoya taşır.
* Örnek hesap: 6 dakikalık ders ortalama 3 dakika izlenirse 8.000 saat ≈ 160.000 izlenme. Bunu tek tek videolar
  değil, birikmiş ders arşivi taşır.
* İlk gelir büyük olasılıkla alt seviyeden (kanal üyeliği, Super Thanks) gelir; Türkiye'de reklam geliri düşük
  olduğundan ileride sponsorluk, özel ders ve kurs da düşünülür.

## Üretim düzeni

* Haftada yaklaşık 5–6 oturum:
  * 3 oturumda birer uzun video ("Chess Lab için yeni video yapalım. Format: Uzun Ders (yatay).")
  * 2–3 oturumda toplu Shorts ("Chess Lab için 6 shorts videosu yapalım."), haftada toplam 18.
* **Shorts süresi: 55–60 sn** (en fazla 65 sn). Giriş ve kapanış cümleleri kısa tutulur, içerikten kesilmez.
  `render.js` 65 sn'yi aşan Shorts için uyarı verir.
* Aynı gün çıkacak Shorts'lar farklı formatlardan olur.
* Video sayısı artsa da kalite kuralları aynıdır: her video `verify.js` ile hatasız doğrulanır; aceleyle ders çıkmaz.

## Hafta konusu

Her haftanın bir konusu vardır. O haftanın uzun videolarının en az biri bu konudandır ve her toplu Shorts
üretiminde en az 2 Shorts bu konudan seçilir. Her Shorts'un YouTube bilgilerinde (`youtube.relatedVideo`) o
haftanın konuya en yakın uzun videosu yazılır (emin olunamazsa haftanın konu videosu); kanal sahibi yüklerken
bunu **İlgili video** alanına ekler. Böylece Shorts izleyicisi uzun videoya taşınır.

En çok izlenen Shorts konuları sonraki haftaların uzun dersleri olur. Yeni haftanın konusunu Claude önerir ve bu
tabloya yazar.

| Hafta | Tarih | Uzun videolar (Çarşamba, Cuma, Pazar) | Hafta konusu |
|---|---|---|---|
| 1 | 7–13 Aralık | Çarşamba: `yedi-mat-deseni`, hazır (konu videosu) · Cuma: belirlenecek · Pazar: belirlenecek | Mat desenleri |
| 2 | 14–20 Aralık | Belirlenecek | Belirlenecek |
| 3 | 21–27 Aralık | Belirlenecek | Belirlenecek |

## Kredi bütçesi (ElevenLabs Creator: ayda 121.214 kredi; yenilenme her ayın 10'u, 13:10)

| Kalem | Video başına | Ayda | Kredi |
|---|---|---|---|
| Shorts (55–60 sn) | ~900 | ~78 | ~70.000 |
| Uzun ders | ~5.300 | ~13 | ~69.000 |
| **Toplam** | | | **~139.000** |
| 4. Shorts eklenirse | ~900 | +~17 | **~155.000** |

**Bu plan Creator paketine sığmaz.** Paket 10 Aralık yenilenmesinden önce bir üst pakete yükseltilmelidir;
yükseltilmezse ayın kredisi yaklaşık 26 güne yeter. Toplu üretimden önce kalan kredi kontrol edilir;
yetmiyorsa kanal sahibine söylenir.

## Ölçüm ve karar kuralları

İlk hafta sonuca göre karar verilmez. 3. haftanın sonunda (27 Aralık) ve sonra ayda bir YouTube Studio'da bakılır:

* **Shorts:** ilk 48 saatteki izlenme ve "İzlemeyi seçti" oranı
* **Uzun video:** kapak tıklanma oranı, ortalama izleme süresi ve toplam izlenme saati
* **Saatler:** Analiz → Kitle → "İzleyicilerinizin YouTube'da olduğu zamanlar"; saatler buna göre kaydırılır.

İleri adım kuralı:

* **4. Shorts:** son 2 haftada Shorts başına 48 saatlik izlenme ve "İzlemeyi seçti" oranı düşmüyorsa ve kredi
  yetiyorsa günde 4 Shorts'a geçilir (yukarıdaki 14:30 yuvası).

Geri adım kuralları:

1. Shorts başına izlenme belirgin şekilde düşerse: günde 2 Shorts'a dönülür.
2. Uzun videoların kalitesi ya da izlenme süresi düşerse: haftada 2 uzun videoya (Çarşamba, Pazar) dönülür.
3. Kredi yetmezse: önce Shorts kısaltılır, sonra ElevenLabs paketinin yükseltilmesi önerilir.
