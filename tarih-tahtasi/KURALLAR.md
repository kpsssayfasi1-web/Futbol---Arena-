# Kurallar ve kalite ölçütleri

Kanal sahibinin kararları (25-26 Aralık 2026). Çelişkide sıra: kanal sahibinin o anki isteği, bu dosya, `yt-*` becerileri.

## Kanal
1. İçerik tarih ve coğrafya karışımı. Her video tek bir gerçek olaydır; yer, olayı açıklar.
2. Yalnız sınır ya da coğrafya sorusu olan konu istenmedi. Olay hep vardır, harita onu anlatır.
3. Dil Türkçe. Önce Short; tutan konu uzun videoya çevrilir. Uzun video en az 11-12 dakika.
4. Konuyu kanal sahibi seçer.

## Senaryo
1. En çarpıcı an ilk cümlede. Büyük soru başta sorulur, cevabı sona saklanır.
2. Her birkaç saniyede yeni bir gerilim, risk ya da soru gelir. Ortada yeniden kanca vardır.
3. Kısa cümle, şimdiki zaman, az isim. Bilgi sıralayan rapor gibi metin onaylanmaz; aşırı sade metin de onaylanmadı.
4. Yazmadan önce aynı konudaki en iyi rakip Shorts'ların altyazısı okunur, farkımız yazılır.
5. Selam, kanal tanıtımı ve sesli "abone ol" yok. Sonda anlamlı bir kapanış sözü olabilir; kimseye ait olmayan söz birine atfedilmez.
6. Abartı sözü yok: efsane, şok, inanılmaz.
7. Metin onaylanınca **kilitlenir**, sonra değiştirilmez.

## Doğruluk
1. Bilgi yalnız resmî kaynaktan ya da hakemli makale ve tezden alınır. Kaynağı olmayan sayı, söz ve duygu girmez.
2. Metin, yazandan bağımsız en az iki kez denetlenir. Denetim bitmeden videoya geçilmez.
3. Kaynaklar ayrışıyorsa hangisinin neden seçildiği senaryo dosyasına ve video açıklamasına yazılır.
4. Net olmayan konuda görüş üretilmez. Başlık ve kapak, videonun kanıtladığından fazlasını söylemez.
5. Kaynağın aslı açılamadıysa bu söylenir.
6. Yayından sonra hata bulunursa sabit yorumda ve açıklamada düzeltilir.

## Görüntü
Ayrıntısı `GORSEL-STIL.md`. Kesin olanlar:
1. Krem tahta ve renkli tahta kalemi. **3B görünüş yok.** Maskot, sabit karakter ve gölgeli başlık yok.
2. Tahta yepyeni durur: silinmiş yazı izi, silgi izi ve toz yok. Kalem ya da el görünmez.
3. Yazı hiçbir çizginin ya da yazının üstüne binmez. Aynı anda ekranda az şey olur.
4. Bütün nesneler aynı kalitededir: harita, deniz, kâğıt ve patlama da gemiler kadar ayrıntılı çizilir.
5. Çizim, anlatımdaki kelimesiyle gelir.

## Ses
1. Seslendirmeyi kanal sahibi seçer ve gönderir. ElevenLabs'in **ücretli planıyla** üretilir; ücretsiz planın ticari hakkı yoktur.
2. Kalem sesi yok. Patlamadan ya da vurgudan önce yapay sessizlik eklenmez.
3. Müzik sahneye göre değişir ve konuşmanın altında kalır.
4. Efekt yalnız olayla ilgilidir ve gerçek kayıttır (CC0; liste videonun `README.md` dosyasında).

## Yayın
1. Açıklamada kaynaklar, ayrışan bilgiler ve "Seslendirme ve müzik yapay zekâ ile üretilmiştir" satırı bulunur.
2. "Değiştirilmiş içerik" bildirimi: müzik yapay zekâyla üretildiyse Evet.
3. Önce "Liste dışı" yüklenir, telefonda izlenir, sonra herkese açılır. Yayını kanal sahibi yapar.

## Teslimden önce
- [ ] Metin onaylı, kaynakları yazılı, iki bağımsız denetimden geçti
- [ ] Ses metinle karşılaştırıldı (`araclar/ses_denetim.py`), her fark elle bakıldı
- [ ] `denetim.py` sonucu: sorun 0
- [ ] Her sahneden kare alınıp gözle bakıldı; tahtadaki yazılar tek tek okundu
- [ ] Bitmiş videonun sesi baştan sona yeniden denetlendi
- [ ] Başlık, açıklama, etiketler, sabit yorum, kapak karesi ve altyazı hazır
- [ ] `GECMIS.md` güncellendi
