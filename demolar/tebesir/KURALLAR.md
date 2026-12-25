# Yeni kanalın yapım kuralları

## Kullanıcının koyduğu kurallar (25 Aralık 2026)
1. Uzun videolar en az 11-12 dakika; daha uzun olabilir.
2. Metin İngilizce, her cümlenin Türkçesi yanında verilir.
3. Metin en az 2-3 kez, yazandan bağımsız araçlarla denetlenir. Denetim bitmeden videoya geçilmez.
4. Bilgi yalnızca resmî kaynaktan ya da ona yakın yayınlardan (hakemli makale, tez) alınır.
5. Net olmayan konuda görüş üretilmez; belirsizlik ölçülü bir dille söylenir.

## Önerilen ek kurallar (onay bekliyor)
1. Kaynağı ya da hesabı olmayan sayı videoya girmez.
2. Hesapları kod yapar ve sınar (`senaryo/hesap_*.py`).
3. Makalenin özetine değil aslına bakılır.
4. Tahmin, model ve varsayım, videoda adıyla söylenir.
5. Başlık ve kapak, videonun kanıtladığından fazlasını söylemez.
6. Kaynaklar video açıklamasına yazılır.
7. Seslendirme bittikten sonra ses yeniden yazıya çevrilip metinle karşılaştırılır; tahtadaki yazılar da aynı denetimden geçer.
8. Yayından sonra hata bulunursa sabit yorumda ve açıklamada açıkça düzeltilir.
9. Her videoda bir ana soru, bir ters köşe ve bir büyük çizim olur; aynı kalıp art arda tekrarlanmaz.

## Denetim
`KONTROL_ARAC=<araç klasörü> python kontrol/kontrol.py senaryo/<video>.py rapor.json`, sonra `python kontrol/sayfa.py senaryo/<video>.py rapor.json senaryo/<video>.html`.

Araç klasöründe `lt/jar` (`kontrol/pom.xml` ile `mvn dependency:copy-dependencies -DoutputDirectory=jar`), `gec` (Hugging Face `Unbabel/gec-t5_small`) ve `opus` (`Helsinki-NLP/opus-mt-tc-big-en-tr`) bulunur; Python'da `torch`, `transformers`, `sentencepiece` gerekir.
Araçlar bozuk cümlelerin çoğunu yakalar, hepsini değil: 13 hatalı deneme cümlesinin 11'i yakalandı.
