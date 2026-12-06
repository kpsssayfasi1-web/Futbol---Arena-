# Chess Lab: yayın planı

*Başlangıç: 7 Aralık 2026 (Pazartesi). Bütün saatler Türkiye saati (UTC+3).*

Videolar oturumlarda toplu üretilir; kanal sahibi onları YouTube Studio'da **Zamanla** ile aşağıdaki saatlere kurar.

## 1. Aşama: düzeni kurma (1.–2. hafta: 7–20 Aralık)

| Gün | Shorts | Uzun video |
|---|---|---|
| Pazartesi–Cumartesi | 13:00, 19:00 | — |
| Pazar | 20:00 | **13:00** |

Haftada **13 Shorts + 1 uzun video**.

## 2. Aşama: hedef plan (3. haftadan itibaren: 21 Aralık ve sonrası)

| Gün | Shorts | Uzun video |
|---|---|---|
| Pazartesi, Salı, Perşembe, Cuma, Cumartesi | 12:00, 17:00, 20:30 | — |
| Çarşamba | 21:00 | **18:00** |
| Pazar | 20:00 | **13:00** |

Haftada **17 Shorts + 2 uzun video**. Uzun video günlerinde tek Shorts çıkar; uzun video o günün ana işidir.

## Üretim düzeni

* Haftada yaklaşık 4 oturum: 2 oturumda toplu Shorts ("Chess Lab için 7 shorts videosu yapalım."),
  2 oturumda birer uzun video ("Chess Lab için yeni video yapalım. Format: Uzun Ders (yatay).").
  1\. aşamada uzun video için haftada tek oturum yeter.
* **Shorts süresi: 55–60 sn** (en fazla 65 sn). Giriş ve kapanış cümleleri kısa tutulur, içerikten kesilmez.
  `render.js` 65 sn'yi aşan Shorts için uyarı verir.
* Aynı gün çıkacak Shorts'lar farklı formatlardan olur.

## Hafta konusu

Her uzun videonun bir konusu vardır ve o haftanın Shorts'larının bir kısmı (her toplu üretimde en az 2) bu konudan seçilir.
Her Shorts'un YouTube bilgilerinde (`youtube.relatedVideo`) o haftanın uzun videosu yazılır; kanal sahibi yüklerken
bunu **İlgili video** alanına ekler. Böylece Shorts izleyicisi uzun videoya taşınır.

En çok izlenen Shorts konuları sonraki haftaların uzun dersleri olur. Yeni haftanın konusunu Claude önerir ve bu
tabloya yazar.

| Hafta | Tarih | Uzun video(lar) | Hafta konusu |
|---|---|---|---|
| 1 | 7–13 Aralık | `yedi-mat-deseni` (Pazar), hazır | Mat desenleri |
| 2 | 14–20 Aralık | Belirlenecek (Pazar) | Belirlenecek |
| 3 | 21–27 Aralık | Belirlenecek (Çarşamba, Pazar) | Belirlenecek |

## Kredi bütçesi (ElevenLabs Creator: ayda 121.214 kredi; yenilenme her ayın 10'u, 13:10)

| Kalem | Video başına | Ayda | Kredi |
|---|---|---|---|
| Shorts (55–60 sn) | ~900 | ~74 | ~67.000 |
| Uzun ders | ~5.300 | ~9 | ~46.000 |
| **Toplam** | | | **~113.000** |

Yaklaşık 8.000 kredi pay kalır. Toplu üretimden önce kalan kredi kontrol edilir; yetmiyorsa kanal sahibine söylenir.

## Ölçüm ve karar kuralları

İlk hafta sonuca göre karar verilmez. 3. haftanın sonunda (27 Aralık) ve sonra ayda bir YouTube Studio'da bakılır:

* **Shorts:** ilk 48 saatteki izlenme ve "İzlemeyi seçti" oranı
* **Uzun video:** kapak tıklanma oranı ve ortalama izleme süresi
* **Saatler:** Analiz → Kitle → "İzleyicilerinizin YouTube'da olduğu zamanlar"; saatler buna göre kaydırılır.

Geri adım kuralları:

1. Shorts sayısı arttıkça video başına izlenme belirgin şekilde düşerse: günde 2 Shorts'a dönülür.
2. Uzun videoların kalitesi ya da izlenme süresi düşerse: haftada 1 uzun videoya dönülür.
3. Kredi yetmezse: önce Shorts kısaltılır, sonra ElevenLabs paketinin yükseltilmesi önerilir.
