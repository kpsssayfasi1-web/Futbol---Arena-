# Chesslab günlük kanal raporu

`python3 rapor.py` herkese açık YouTube verilerini toplar, ham raporu yazar ve o anki izlenmeleri `gecmis/` klasörüne kaydeder.
Sonraki çalıştırma artışları bu kayda göre hesaplar. Günlük görev kayıtları depoda değil rapor sayfasında (`gecmis/`) saklar; önce oradan indirir, sonra yenisini ekler. `--kaydetme` kayıt bırakmadan dener. Rakipler ve aramalar `ayarlar.json` içindedir.

- Anahtar burada yoktur; "Youtube" bulut ortamı onu istek çıkarken ekler.
- Rakipler iki grupta: Türkçe (13) ve Dünya (28; dil adın yanında). Aramalar `[söz, dil]` biçimindedir.
- Raporun 5. bölümü listede olmayan kanalları önerir; liste elle büyütülür.
- Günlük kullanım: 16 arama ve yaklaşık 100 birim (sınır: 100 arama ve 10.000 birim).
- Short ayrımı süreye göredir (en çok 180 saniye); YouTube bunu ayrıca söylemez.
- `python3 filtre.py`: kilitli filtrelerle (`ARAMA-FILTRELERI.md`, sayılar `filtreler.json`) YouTube genelinde arama; pazar raporunda çalışır.
  22 arama. "Kat" = izlenme / kanalın son 50 videosunun aynı türdeki ortancası; Studio'nun outlier puanıyla birebir aynı değildir.
- Sınama: `python3 -m unittest test_hesap`

## Studio verileri (`apps-script/`)

`Kod.gs` ve `appsscript.json`, kanal sahibinin Google E-Tablosuna bağlı Apps Script projesine yapıştırılır. İzlenme saati, abone,
trafik ve izlenme eğrisini her akşam 19.30 civarında tabloya yazar. Yalnız okuma izni ister. Tıklama oranı bu yoldan
gelmiyor (29 Aralık 2026'da denendi, "query is not supported"); "Durum" sayfasındaki o hata beklenir, öteki sayfalar etkilenmez.
Tablo özeldir; günlük rapor onu Google Sheets bağlantısıyla okur, kimliği depoda tutulmaz.

## Rapor sayfası (`sayfa/`)

`index.html` kanal sahibine özel bir claude.ai sayfasıdır; her günün raporunu `gun/YYYY-AA-GG.json` dosyasından, gün listesini
`gunler.json` dosyasından okur. Bu iki dosya özel veri taşır, depoya girmez, yalnız sayfaya yüklenir. Biçim: `ornek.json`.
Yayından önce: `python3 kontrol.py gun/YYYY-AA-GG.json`
