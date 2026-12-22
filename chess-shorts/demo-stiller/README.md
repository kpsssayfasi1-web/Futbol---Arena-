# demo-stiller: aynı Short, üç görsel stil (22 Aralık 2026)

`gecerken-mat` Short'unun 23,2 saniyelik üç stil demosu. Kanal sahibi görsel stili bunlardan (ve `demo-sinema/`dan) seçecek;
seçim yapılana kadar standart değildir (`SHORTS-STANDARDI.md` geçerli). Hepsi three.js; ses `vo/gecerken-mat` kayıtlarından, kredi harcanmaz.

| Stil | Görüntü | Ses | Bir kare için örnek sayısı |
|---|---|---|---|
| `cizgi` Çizgi Roman | `cizgi.mjs` | `ses_cizgi.py` | 3 |
| `kagit` Kâğıt Dünya | `kagit.mjs`, `katman.mjs` | `ses_kagit.py` | 8 |
| `dev` Dev Heykeller | `dev.mjs` | `ses_dev.py` | 5 |

* **`hikaye.mjs`** ortak hikâye: konum, hamleler, bütün zamanlar (her şey yalnızca `t`'ye bağlı) · **`altyazi.mjs`** kelime zamanları
  (`altyazi_uret.py` üretir) · **`kit.mjs`** ortak çizim araçları · **`ses_ortak.py`** ortak ses araçları.
  `ses_ortak.py` içindeki `T`, `hikaye.mjs` ile aynı kalmalı.
* **`tam/`** Çizgi Roman'ın 51,6 saniyelik tam sürümü (yedek; çalıştırmak için dosyalar bu klasöre kopyalanır).
* Test: `test/demo-stiller.test.js` (konum, tek yasal hamle, geçerken alma matı, altyazı = senaryo cümleleri).

```bash
cd chess-shorts && npm install && pip install numpy scipy && cd demo-stiller
STIL=kagit SW=400 node onizle.js 6.9,11.6,20.5 /tmp/kontrol.png 0.4 4     # kontrol kareleri
STIL=kagit node kareler.js /tmp/fin_kagit 1 8 3                           # bütün kareler (3 işçi; kalınan yerden sürer)
python3 ses_kagit.py ../vo/gecerken-mat /tmp/ses.wav
sh birlestir.sh /tmp/fin_kagit /tmp/ses.wav ../output/demo-kagit.mp4
```
