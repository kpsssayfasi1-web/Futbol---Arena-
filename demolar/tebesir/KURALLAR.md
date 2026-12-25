# Yeni kanalın yapım kuralları

Onaylandı: 25 Aralık 2026.

## Video
1. Uzun videolar en az 11-12 dakika; daha uzun olabilir.
2. Video Türkçe.
3. Senaryo yazılmadan önce konunun izlenme durumu araştırılır, iskelet çıkarılır, metin iskelete göre yazılır (`YAPI.md`).
4. Her videoda bir ana soru, bir ters köşe ve bir büyük çizim olur; aynı kalıp art arda tekrarlanmaz.

## Doğruluk
1. Bilgi yalnızca resmî kaynaktan ya da ona yakın yayınlardan (hakemli makale, tez) alınır.
2. Kaynağı ya da hesabı olmayan sayı videoya girmez. Hesapları kod yapar ve sınar (`senaryo/hesap_*.py`).
3. Makalenin özetine değil aslına bakılır; aslı açılamazsa bu söylenir ya da bilgi kullanılmaz.
4. Net olmayan konuda görüş üretilmez. Tahmin, model ve varsayım, videoda adıyla söylenir.
5. Başlık ve kapak, videonun kanıtladığından fazlasını söylemez.
6. Kaynaklar video açıklamasına yazılır.

## Denetim
1. Metin en az 2-3 kez, yazandan bağımsız araçlarla denetlenir. Denetim bitmeden videoya geçilmez.
2. Seslendirme bittikten sonra ses yeniden yazıya çevrilip metinle karşılaştırılır; tahtadaki yazılar da aynı denetimden geçer.
3. Yayından sonra hata bulunursa sabit yorumda ve açıklamada açıkça düzeltilir.

### Araçlar
`kontrol/` klasöründe, `KONTROL_ARAC=<araç klasörü>` ile:
- `python kontrol.py ../senaryo/<video>.py rapor.json`: alıntı, sayı, yazım, anlatım ve bağımsız çeviri denetimi.
- `python sure.py ../senaryo/<video>.py sure.json`: metni Piper'a okutup bölüm sürelerini ölçer. Bu ses yalnızca ölçüm içindir.
- `python sayfa.py ../senaryo/<video>.py rapor.json sure.json ../senaryo/<video>.html`: okunabilir sayfa.

Araç klasöründe `opus-tr-en` (Hugging Face `Helsinki-NLP/opus-mt-tc-big-tr-en`) ve `ses/tr_TR-dfki-medium.onnx` (`rhasspy/piper-voices`) bulunur. Sistemde `hunspell-tr`, `pdftotext`, `piper`; Python'da `torch`, `transformers`, `sentencepiece`, `zemberek-python`, `markdown`, `setuptools<81` gerekir. Python 3.13'te `antlr4` paketindeki `from typing.io import` satırları `from typing import` yapılmalıdır.

Denetim, içine 10 hata konmuş deneme metninde 10'unu da yakaladı. Yine de alıntının bulunması, cümlenin onu doğru aktardığını kanıtlamaz; her cümle alıntısıyla ayrıca okunur.
