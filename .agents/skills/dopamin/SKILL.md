---
name: dopamin
description: Videoları ve taslak senaryoları kumarhane belirsizlik kuralıyla analiz eder; izleyicinin kaçıncı saniyede sıkılıp kaydıracağını kırmızıyla çıkarır, Risk + Büyük Soru + Ters Köşe + Re-Hook yapısıyla baştan kurgular ve zaman kodlu kurgu/HyperFrames sahne kodu üretir.
---

# Dopamin — Yüksek İzlenme Tutma (Retention) Motoru

Bu skill, ham videoyu veya taslak senaryoyu **Kumarhane Belirsizlik Kuralı** (insan beyni ödüle değil, sonucu belirsiz olana en yüksek dopamini salgılar) ile analiz eder ve izleyicinin videoyu sonuna kadar izlemesi için yeniden kurgular.

## Çalışma Adımları

### 1. Saniye Saniye Sıkılma & Kaydırma Tarayıcısı (Kırmızı Bayraklar)
Kullanıcı ham video veya taslak metin verdiğinde:
- İlk 3 saniyedeki kancayı (hook), her 5–8 saniyelik ritim değişimini ve bilgi yoğunluğunu tara.
- İzleyicinin sıkılıp kaydıracağı (swipe-away) zayıf anları tam zaman koduyla **🔴 KIRMIZI RİSK** olarak listele:
  - `[00:00 - 00:03]` Kanca belirsizlik/merak yaratıyor mu?
  - `[00:XX]` Tekdüze anlatım, gereksiz giriş veya ölü sessizlik var mı?
  - `[00:XX]` Yeni bir merak döngüsü (open loop) açılmadan 8+ saniye geçiyor mu?

### 2. Dört Adımlı Dopamin Yeniden Kurgusu
Zayıf kısımları şu 4 temel sütunla baştan yaz:
1. **Başa Risk Koy:** Tutulacak bir karakter/hedef, kaybedilecek somut bir şey ve aciliyet (süre/bedel) ekle.
2. **Hemen Arkasına Büyük Soruyu At:** İzleyicinin zihninde kapanmayan bir *"Başaracak mı? / Ne olacak?"* sorusu aç.
3. **Ortaya Ters Köşe (A → B):** İzleyiciye A sonucunu bekletip beklenmedik B kırılımını göster.
4. **Aralara Yeniden Kanca (Re-Hook):** Her 7–10 saniyede bir yeni küçük merak/soru veya görsel şok yerleştir.

### 3. Zaman Kodlu Yönetmen & Kurgu Planı
Sadece metin verip bırakma; her sahne için zaman kodlu kurgu tablosu çıkar:
- `MM:SS.s` — **Kamera Zoom** (`1.00 → 1.15×` vurgu anları)
- `MM:SS.s` — **Müzik Kesimi (Hard Drop)** (kritik cümlede 0.5–1.0 sn tam sessizlik)
- `MM:SS.s` — **Ekrana Girecek Grafik / Prop / Altyazı Vurgusu**
- Kullanıcı isterse doğrudan **HyperFrames (`index.html` + GSAP)** sahne kodunu üret.
