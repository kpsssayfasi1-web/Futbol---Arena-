# Uzun video hazırlığı

Henüz uzun video üretilmedi. Buradakiler 25 Aralık 2026'da, kanalın adı konmadan önce hazırlandı ve kendi dalından alındı.

- `YAPI.md`: Türkçe uzun videolarda ne tutuyor, iskelet kuralları. Örnekleri Krikalev (uzay) konusundandır, o konu bırakıldı; kuralları geçerlidir.
- `senaryo/zigetvar.*`, `zigetvar_iskelet.md`: Zigetvar 1566 senaryosu, ikinci hâli. **Onaylanmadı.** Okunabilir hâli `zigetvar.html`.
- `kontrol/`: her cümleyi kaynağındaki alıntıyla sınayan denetim araçları.

## Denetim

`KONTROL_ARAC=<araç klasörü>` ile, `kontrol/` içinden:
- `python kontrol.py ../senaryo/zigetvar.py rapor.json`: alıntı, sayı, yazım, anlatım ve bağımsız çeviri denetimi.
- `python sure.py ../senaryo/zigetvar.py sure.json`: bölüm sürelerini ölçer; bu ses yalnız ölçüm içindir, yayında kullanılamaz.
- `python sayfa.py ../senaryo/zigetvar.py rapor.json sure.json ../senaryo/zigetvar.html`: okunabilir sayfa.

Araç klasöründe `opus-tr-en` (Hugging Face `Helsinki-NLP/opus-mt-tc-big-tr-en`) ve `ses/tr_TR-dfki-medium.onnx` (`rhasspy/piper-voices`) bulunur. Sistemde `hunspell-tr`, `pdftotext`, `piper`; Python'da `torch`, `transformers`, `sentencepiece`, `zemberek-python`, `markdown`, `setuptools<81` gerekir.
Alıntının bulunması, cümlenin onu doğru aktardığını kanıtlamaz; her cümle ayrıca okunur.
