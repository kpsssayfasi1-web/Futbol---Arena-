# Kanal kurulumu

Durum (26 Aralık 2026): kanal sahibi adı **Tarih Tahtası** olarak seçti; içerik tarih ve coğrafya karışımı. Logo ve banner'ı ChatGPT'de kendisi hazırladı (`PROMPTLAR.md`), ölçüleri burada ayarlandı. Kanalı kanal sahibi açar; buradan YouTube'a bir şey gönderilmez.

## Adres

`@tarihtahtasi` dolu: aynı adda 3 aboneli bir kanal var. 26 Aralık 2026'da boş görünenler: **@tarihtahtasitr** (öneri), @tarih.tahtasi, @tarih_tahtasi, @tarihtahtasiyt. Kesin sonucu YouTube kayıt sırasında verir.

## Dosyalar

| Dosya | Boyut | Nereye |
|---|---|---|
| `logo-800.png` | 800×800 | Profil resmi; yuvarlak kesimde hiçbir yeri gitmiyor |
| `banner-2560x1440.png` | 2560×1440 | Banner; ad, slogan ve düğme 1544×422 güvenli alanın içinde |
| `onizleme.png` | - | Bilgisayar, telefon ve yuvarlak profil görünümü |
| `kaynak/` | - | Kanal sahibinin ChatGPT'de hazırladığı asıl görseller |

Yeniden üretim: `python gorsel.py` (nusret2 ile aynı Python ortamı). `marka.py` ve `profil.png` ilk denemedir, kullanılmıyor.

## Kanal açıklaması (508 karakter, sınır 1.000)
```
Tarih Tahtası'nda geçmişi ve dünyayı çizerek keşfediyoruz. Tarih ve coğrafya, haritalarla ve adım adım çizimlerle.

Savaşlar, keşifler, şehirler, boğazlar, sınırlar...
Ne oldu? Nerede oldu? Neden tam orada oldu?

Her videoda tek bir gerçek olay var ve onu baştan sona tahtaya çiziyoruz.

• Bilgiler akademik yayınlardan ve resmî kaynaklardan alınıyor.
• Kaynaklar her videonun açıklamasında yazıyor.
• Kaynaklar birbiriyle çelişiyorsa bunu da söylüyoruz.

Tarihi haritanın üstünde görmek istiyorsan abone ol.
```

## Anahtar kelimeler
```
tarih tahtası, tarih, coğrafya, türk tarihi, osmanlı tarihi, dünya tarihi, savaş tarihi, haritalarla tarih, harita, çizimle anlatım, tarih belgeseli, tarihi olaylar, çanakkale savaşı, genel kültür, tarih shorts, coğrafya shorts
```

## Ayarlar

| Yer | Ayar | Değer |
|---|---|---|
| Özelleştirme → Profil | Ad / adres | Tarih Tahtası / @tarihtahtasitr |
| | Resim / banner | `logo-800.png` / `banner-2560x1440.png` |
| | İletişim e-postası | Kişisel adres değil, kanala özel yeni bir adres; şimdilik boş kalabilir |
| | Bağlantılar | Şimdilik boş |
| | Filigran | Şimdilik gerek yok; Shorts'ta görünmediği bildiriliyor (üçüncü taraf kaynak) |
| Ayarlar → Kanal → Temel bilgiler | Ülke | Türkiye |
| | Anahtar kelimeler | Yukarıdaki liste |
| Ayarlar → Kanal → Gelişmiş ayarlar | Kitle | Hayır, çocuklara özel değil |
| | Otomatik dublaj | Kapalı; yabancı dildeki çeviriyi denetleyemiyoruz |
| Ayarlar → Kanal → Özellik uygunluğu | Telefon doğrulama | Yapılacak; bir numara yılda en çok iki kanala |
| Ayarlar → Yükleme varsayılanları | Görünürlük | Liste dışı |
| | Kategori / video dili | Eğitim / Türkçe |
| | Lisans | Standart YouTube Lisansı |
| | Yorumlar | Açık, uygunsuz olabilecekler incelemeye |
| Ayarlar → Topluluk | Engellenen kelimeler | Aşağıdaki liste |

Yükleme varsayılanları yalnız bilgisayardan yüklenen videolarda geçerlidir. Menü adları YouTube'un sürümüne göre değişebilir.

### Varsayılan video açıklaması
```
[Videonun ilk cümlesi: ne oldu?]
[İkinci cümle: nerede ve ne zaman?]

Kaynaklar:
• 

Notlar:
• Haritalar ve çizimler anlatım için sadeleştirilmiştir.
• Seslendirme ve müzik yapay zekâ ile üretilmiştir.

#tarih #coğrafya #tarihtahtası
```

### Engellenen kelimeler
```
telegram, whatsapp, bahis, casino, iddaa, kripto, forex, takipleşelim, karşılıklı abone, abone kazan, kanalıma bak, profilime bak, ek gelir
```

## Adımlar
1. Bilgisayarda youtube.com/channel_switcher adresini aç, "Kanal oluştur" de. Aynı Google hesabında ayrı bir kanal açılır, Chesslab'e dokunulmaz.
2. Sağ üstte Tarih Tahtası'nın seçili olduğuna bak.
3. Tablodaki ayarları sırayla gir.
4. Google hesabında iki adımlı doğrulamanın açık olduğuna bak.
5. Nusret Short'unu `../nusret2/YAYIN.md` metinleriyle "Liste dışı" yükle, telefonda izle, sonra "Herkese açık" yap.

## Ses lisansı
Seslendirme dosyası ElevenLabs'ten. ElevenLabs Yardım'a göre ücretsiz planın ticari lisansı yok; ücretli planların var, ama lisans yalnız ücretli abonelik sürerken üretilen sesi kapsıyor: https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform . Kanaldan gelir hedeflendiği için yayından önce sesin hangi planla üretildiği kanal sahibine soruldu.

## Doğrulanan kurallar (26 Aralık 2026)

`support.google.com` bu ortamda kapalı; bilgiler web aramasının aktardığı YouTube Yardım sayfalarından.
- Yeni kanal ayrı bir marka hesabı olarak açılır: https://support.google.com/youtube/answer/1646861
- Adres 14 günde iki kez değiştirilebilir (YouTube Yardım; aramada sayfa adresi netleşmedi, muhtemelen https://support.google.com/youtube/answer/2657964)
- Banner en çok 6 MB, güvenli alan 2048×1152'de 1235×338; profil resmi en çok 15 MB: https://support.google.com/youtube/answer/10456525
- Yapay zekâyla üretilen müzik bildirilir; bildirim erişimi ve geliri azaltmaz: https://support.google.com/youtube/answer/14328491
- Otomatik dublaj ayarı: https://support.google.com/youtube/answer/15569972
- Short'un kapak karesi YouTube uygulamasından seçilir: https://support.google.com/youtube/answer/10343433
- Para kazanma: 1.000 abone ve 90 günde 10 milyon geçerli Shorts izlenmesi (ya da 4.000 saat). 1 Şubat 2027'den sonra başvuranlar için 20 milyon (ya da 8.000 saat): https://support.google.com/youtube/answer/72851
