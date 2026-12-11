# Bilim Anatomisi – Video Üretim Rehberi

> Her video bu rehbere göre üretilir. Yeni bir şey öğrendikçe (izlenme verisi, hata, iyi çalışan bir yöntem) bu dosyaya eklenir.
> Sürüm 1 – 10.12.2026

---

## 0. Kanal kimliği (sabit değerler)

| Öğe | Değer |
|---|---|
| Kanal adı | **Bilim Anatomisi** |
| Slogan / alt başlık | BİLİM • TEKNOLOJİ • İNSAN • EVREN |
| Konu alanı | Beden, zihin, hayvanlar, fizik, uzay, tarih – yalnızca kanıtlanmış bilim |
| Ton | Belgesel tadında, sakin, ciddi ama sıkmayan; yetişkin izleyici |
| Logo | Beyin + çark, atom yörüngeleri, cyan elektronlar (`marka/`) |
| Renkler | Siyah `#000`, lacivert `#0E2236`, cyan `#00C4FB`, krem `#F2E8D5`, amber `#E0913A` |
| Yazı tipleri | Başlık: Audiowide · Metin/altyazı: Sora |
| Anlatıcı | ElevenLabs **Han** (sen üretirsin) |
| Görsel stil | **C2.5 Sade Çizim**: basit şekiller, kalın çizgiler, sade yüzler, düz renk, birkaç büyük şekilden oluşan sade arka plan – bkz. `STIL_KARTI.md` |
| Filigran | Sağ üst köşe, %80 görünürlük, logo + kanal adı |
| Format | Yatay 16:9, 1920×1080, 8–12 dakika |

---

## 1. Yol haritası – bir videonun 9 aşaması

```
 [1] KONU ─► [2] ARAŞTIRMA ─► [3] SENARYO ─► [4] SAHNE LİSTESİ ─┬─► [5] SESLENDİRME ─┐
  Claude+Sen     Claude           Claude          Claude         │      Sen           ├─► [7] MONTAJ ─► [8] KONTROL ─► [9] YAYIN ─► [10] ANALİZ
   ✔ onay        ✔ onay           ✔ onay          ✔ onay         └─► [6] GÖRSELLER ───┘      Claude       Claude+Sen      Claude+Sen   Claude+Sen
                                                                        Sen
```

Her "✔ onay" bir kapıdır: sen onaylamadan bir sonraki aşamaya geçilmez.

| # | Aşama | Kim | Ne yapılır | Çıktı (dosya) |
|---|---|---|---|---|
| 1 | **Konu** | Claude önerir, sen seçersin | 3–5 aday, puanlama (aşağıda) | Konu kartı (ARASTIRMA.md'nin başı) |
| 2 | **Araştırma** | Claude | Her bilgi kaynaklı, kanıt seviyesi işaretli; kullanılmayacak efsaneler listelenir | `ARASTIRMA.md` |
| 3 | **Senaryo** | Claude | Kanca + bölümler + final; seslendirmeye hazır metin; her cümlenin kaynağı işaretli | `SENARYO.md` + `seslendirme_metni.txt` |
| 4 | **Sahne listesi** | Claude | Her 6–8 saniyeye bir görsel; her görsel için hazır ChatGPT promptu | `SAHNELER.md` |
| 5 | **Seslendirme** | Sen | ElevenLabs'te Han ile, `seslendirme_metni.txt`'yi okut | `ses/anlatim.mp3` |
| 6 | **Görseller** | Sen | ChatGPT'de stil kartı + sahne promptları | `gorseller/S001.png …` |
| 7 | **Montaj** | Claude | Ses-görsel eşleme, kamera hareketi, altyazı, filigran, müzik, bölümler | `cikti/video_1080p.mp4` + `altyazi.srt` |
| 8 | **Kontrol** | Birlikte | Kontrol listesiyle izleme, düzeltme turu | Onaylı final video |
| 9 | **Yayın** | Claude hazırlar, sen yüklersin | Başlık, açıklama + kaynaklar, bölümler, etiketler, kapak | `YAYIN.md` + `kapak.png` |
| 10 | **Analiz** | Birlikte | 48. saat ve 7. gün verileri; öğrenilenler bu rehbere eklenir | `ANALIZ.md` |

**Paralel çalışma:** 5 ve 6 aynı anda yapılabilir. Görselleri birkaç güne yaymak normaldir (ChatGPT'nin günlük sınırı olabilir).

---

## 2. Konu seçimi kuralları

Her aday 5 ölçüte göre 1–5 puan alır; **en az 18/25** olmayan konu seçilmez.

1. **Merak:** Başlığı okuyan biri "bunu bilmiyordum / merak ettim" der mi?
2. **Kitle genişliği:** Yetişkin, bilimle arası olmayan biri de tıklar mı?
3. **Kanıt gücü:** Konunun omurgası hakemli çalışmalarla desteklenebiliyor mu?
4. **Görsellenebilirlik:** Kanal stilinde 60+ farklı sahne çıkar mı?
5. **Seri potansiyeli:** Devam videoları doğar mı?

Yasak alanlar: referans kanalın konusu (insan türlerinin evrimi) ve tarzı; komplo teorileri; kanıtı zayıf "mucize" sağlık iddiaları; güncel siyaset.

---

## 3. Doğruluk kuralları (en önemli bölüm)

1. **Her bilgi bir kaynağa dayanır.** Öncelik: hakemli birincil makale (PubMed, Nature, Science, Sleep, NEJM…), sistematik derleme, resmî kurum (NIH, WHO, NASA, AASM…). Haber sitesi ya da blog **tek başına kaynak sayılmaz**; sadece makaleye ulaşmak için kullanılır.
2. **Kanıt seviyesi** her bilgi için işaretlenir ve senaryodaki dili belirler:

   | Seviye | Anlamı | Senaryodaki dil |
   |---|---|---|
   | **A** | Birden çok çalışma, derleme ya da uzman uzlaşısı | Düz cümle: "Uykusuzluk tepki süresini uzatır." |
   | **B** | Tek veya küçük çalışma, anekdot, tanık anlatımı | Kaynağı söyleyen dil: "Bir çalışmada…", "Kendi anlatımına göre…" |
   | **C** | Bilim dünyasında tartışmalı | Ya hiç kullanılmaz ya da açıkça "bilim insanları hâlâ tartışıyor" denir |

3. **Hayvan çalışması insana genellenmez.** "Sıçanlarda", "farelerde" mutlaka söylenir. (Not: *rat* = **sıçan**, *mouse* = **fare**.)
4. **Korelasyon nedensellik gibi anlatılmaz.** Gözlemsel çalışmada "ilişkili", "daha sık görülüyor" denir; "yol açıyor" denmez.
5. **Sayılar** kaynaktaki gibidir; yuvarlama anlamı değiştirmez; aralık varsa aralık söylenir ("11 ile 32 gün arasında").
6. **İnternet efsaneleri** ancak "efsane" olduğu açıkça söylenerek kullanılır.
7. **Tıbbi tavsiye verilmez.** Sağlık videolarının açıklamasına bilgilendirme notu eklenir.
8. **Kaynak listesi** her videonun açıklamasında yer alır.
9. **Hata düzeltme:** Yayından sonra hata bulunursa sabitlenmiş yorum + açıklamada düzeltme notu.
10. **Gerçek kişiler:** Hayattaki kişiler birebir portre olarak çizilmez; "temsili" çizilir. Kişi hakkında yalnızca kaynaklı bilgi söylenir.

---

## 4. Senaryo kuralları

**Yapı (8–12 dk):**

| Bölüm | Süre | Görevi |
|---|---|---|
| Kanca | 0:00–0:30 | Çarpıcı bir sahne/olay → başlıktaki soruyu sor → videonun neyi cevaplayacağını vaat et |
| Bölümler (4–6 adet) | her biri 90–120 sn | Her bölüm tek bir fikir; sonunda bir sonraki bölüme **merak köprüsü** |
| Yeniden kanca | her 60–90 sn | "Ama asıl şaşırtıcı olan…" tipi geçişler |
| Final | 45–60 sn | Toparlayan tez cümlesi + izleyiciye pratik bir çıkarım |
| Kapanış | son 20 sn | Kısa abone/sonraki video cümlesi; ekranda bitiş kartları için boşluk |

**Dil:**
- İzleyiciye **"siz"** diye hitap edilir; sade, sohbet eden bir belgesel dili.
- Cümleler kısa: ideal 8–18 kelime, en fazla 25.
- Her soyut bilgi bir **benzetmeyle** somutlaştırılır ("…tıpkı…").
- Rakamlar seslendirme metninde **yazıyla** yazılır (TTS doğru okusun): "yüzde on sekiz", "iki yüz altmış dört saat".
- Yabancı isimler için telaffuz notu: *Randy Gardner (Rendi Gardnır)*.
- Başlığın vaadi videoda mutlaka karşılanır; boş vaat (clickbait) yok.
- Uzunluk: dakikada ~130–140 kelime → 10 dakika ≈ 1.300–1.400 kelime. (İlk videodan sonra Han'ın gerçek hızıyla güncellenecek.)

**Omurga ve izlenme (Video 01'den çıkan ders):**
- **Tek omurga:** Video bir ana karakter/olay ve başlıktaki tek soru üzerine kurulur. Her bilgi ya o hikâyeyi ilerletir ya da o soruyu cevaplar. İlerletmeyen bilgi, ne kadar ilginç olursa olsun **çıkarılır** ve "ileride video konusu" listesine yazılır.
- **Karakter sonuna kadar kalır:** Ana karakter ortada kaybolmaz; bilimsel bilgi onun yaşadığı ânı açıklamak için gelir ("önce an, sonra bilim").
- **Açık döngüler:** Kancada 2–3 soru açılır, her biri videonun farklı bir noktasında kapanır. Hepsi senaryonun başında tabloyla yazılır.
- **Bölüm sonu = köprü:** Her bölüm bir soru, çelişki ya da "ama…" ile biter; düz bir bilgiyle bitmez.
- **Gerçek ayrıntı kurgudan güçlüdür:** Sahne kurmak için kaynakta geçen somut anlar aranır (Video 01'de yazı tura, pinball, geri sayma). Kaynakta olmayan duygu ya da ayrıntı uydurulmaz.
- **Tek benzetme, geri dönüş:** Videoya bir ana benzetme seçilir ve finalde ona geri dönülür; her paragrafa yeni benzetme eklenmez.
- **Senaryo kontrol sorusu:** "Bu paragrafı çıkarsam izleyici bir şey kaybeder mi, yoksa sadece video kısalır mı?" Sadece kısalıyorsa paragraf çıkar.

---

## 5. Görsel kuralları

- Her prompt **STIL_KARTI.md**'deki stil bloğuyla başlar; her video ayrı ChatGPT sohbeti.
- İlk iyi görsel **referans** olarak saklanır; tutarlılık kayarsa yeni sohbet + referans görsel.
- Görselde **yazı yok**; altyazı ve başlıklar montajda eklenir.
- **Alt 1/5 boş** (altyazı alanı), ana konu ortada ve kenarlarda pay (kamera hareketi için).
- Bir görsel ≈ 6–8 saniye → 10 dakikalık video için **70–90 görsel**.
- Dosya adları sahne numarasıyla: `S001.png`, `S002.png`… (SAHNELER.md'deki numaralar).
- Her görselde bilimsel kontrol: organ konumu, hayvan anatomisi, dönem kıyafeti ve aletler.
- Kan, yara, ölüm sahneleri gösterilmez; ima edilir (YouTube reklam uygunluğu).

---

## 6. Seslendirme kuralları (senin aşaman)

- Ses: **Han** – ElevenLabs.
- Metin: `seslendirme_metni.txt` (rakamlar yazıyla, telaffuz notları uygulanmış).
- Uzun metinlerde bölüm bölüm üretmek daha kontrollüdür: `ses/01_kanca.mp3`, `ses/02_….mp3`. Tek parça da olur.
- Yanlış okunan kelime olursa sadece o cümleyi yeniden üret; bana hangi cümle olduğunu yaz.
- Biçim: MP3 (128 kbps veya üstü) ya da WAV, 44.1 kHz.

---

## 7. Montaj kuralları (benim aşamam)

| Konu | Kural |
|---|---|
| Zamanlama | Ses kelime kelime yazıya dökülür; her görsel kendi cümlesine oturtulur |
| Kamera | Her görselde yavaş yakınlaştırma/kaydırma; yön değişir, tekrar etmez |
| Geçiş | Yumuşak kesme veya kısa çapraz geçiş (≤0,4 sn); kesmelerde sessizlik boşluğu yok |
| Altyazı | Sora yazı tipi, yarı saydam koyu kutu içinde, alt ortada, en fazla 2 satır; ayrıca `.srt` dosyası |
| Filigran | Sağ üst, %80 görünürlük; ilk 3 sn kancada gizli, sonra yumuşakça belirir |
| Müzik | Telifsiz (YouTube Ses Kütüphanesi), sakin belgesel altlığı; konuşmanın 18–22 dB altında |
| Ses seviyesi | Final −14 LUFS (YouTube standardı), tepe −1 dBTP |
| Bölümler | Açıklamadaki zaman damgaları senaryodaki bölümlerle aynı |
| Bitiş | Son 20 sn sakin görsel; bitiş ekranı kartları için alan |
| Çıktı | 1920×1080, 30 fps, H.264, yüksek bit hızı |

---

## 8. Kontrol listesi (yayın öncesi)

- [ ] Bütün bilgiler ARASTIRMA.md'deki kaynaklarla aynı mı? B/C seviye dili doğru mu?
- [ ] Görsellerde yazı, anatomik hata, dönem hatası var mı?
- [ ] Altyazıda yazım hatası var mı? (Referans videodaki "Denizovalılar" hatası gibi)
- [ ] Ses ve altyazı senkron mu? Ses seviyesi tutarlı mı?
- [ ] Filigran hiçbir sahnede önemli bir öğenin üstüne gelmiyor mu?
- [ ] Kapak görseli videonun içeriğiyle tutarlı mı? (Referans kanaldaki "erectus" hatası gibi bir tutarsızlık yok mu?)
- [ ] Açıklamada kaynaklar, bölümler ve bilgilendirme notu var mı?

---

## 9. Yayın kuralları

- **Başlık:** 45–60 karakter, merak + net vaat. 3 seçenek hazırlanır, sen seçersin.
- **Kapak:** En fazla 3 öğe ve 3 kelime, yüksek kontrast, telefonda okunur. Kapaktaki her şey videoda doğrudur.
- **Açıklama:** İlk 2 satır videoyu özetler → bölümler → kaynaklar → bilgilendirme notu → kanal sloganı.
- **Etiketler ve hashtag:** 3 hashtag (#bilim #belgesel + konu).
- **Altyazı:** `.srt` YouTube'a ayrıca yüklenir.
- **Bitiş ekranı:** Bir sonraki video + abone ol.

---

## 10. Analiz ve öğrenme

- **48. saatte:** Gösterim tıklama oranı (CTR) ve ilk 30 saniyede kalma oranı.
- **7. günde:** Ortalama izlenme süresi, izleyici tutma grafiğindeki düşüş noktaları, yorumlar.
- Düşüş noktaları senaryoyla karşılaştırılır; öğrenilen ders **bu rehbere** madde olarak eklenir.

---

## 11. Dosya düzeni

```
bilim-anatomisi/
├── REHBER.md            ← bu dosya
├── STIL_KARTI.md        ← görsel stil
├── marka/               ← logo, banner, filigran
└── videolar/
    └── 01-hic-uyumasaydiniz/
        ├── ARASTIRMA.md
        ├── SENARYO.md
        ├── seslendirme_metni.txt
        ├── SAHNELER.md
        ├── ses/
        ├── gorseller/
        ├── cikti/
        ├── YAYIN.md
        └── ANALIZ.md
```
