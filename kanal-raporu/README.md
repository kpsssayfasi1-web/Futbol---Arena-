# Chesslab günlük kanal raporu

`python3 rapor.py` herkese açık YouTube verilerini toplar, ham raporu yazar ve o anki izlenmeleri `gecmis/` klasörüne kaydeder.
Sonraki çalıştırma artışları bu kayda göre hesaplar. `--kaydetme` kayıt bırakmadan dener. Rakipler ve aramalar `ayarlar.json` içindedir.

- Anahtar burada yoktur; "Youtube" bulut ortamı onu istek çıkarken ekler.
- Günlük kullanım: 8 arama ve yaklaşık 35 birim (sınır: 100 arama ve 10.000 birim).
- Short ayrımı süreye göredir (en çok 180 saniye); YouTube bunu ayrıca söylemez.
- Sınama: `python3 -m unittest test_hesap`

## Studio verileri (`apps-script/`)

`Kod.gs` ve `appsscript.json`, kanal sahibinin Google E-Tablosuna bağlı Apps Script projesine yapıştırılır. İzlenme saati, abone,
trafik ve izlenme eğrisini her akşam 19.30 civarında tabloya yazar. Yalnız okuma izni ister. Tıklama oranı bu yoldan
gelmiyor (29 Aralık 2026'da denendi, "query is not supported"); "Durum" sayfasındaki o hata beklenir, öteki sayfalar etkilenmez.
Tablo özeldir; günlük rapor onu Google Sheets bağlantısıyla okur, kimliği depoda tutulmaz.
