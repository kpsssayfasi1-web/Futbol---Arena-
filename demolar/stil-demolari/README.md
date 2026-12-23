# Stil demoları: "Altın Yağmuru"

Aynı hikâye (Levitsky – Marshall, Breslau 1912, 23...Vg3!!), aynı kurgu, dokuz farklı görünüş.

| Stil | Dosya | Süre | Özelliği |
|---|---|---|---|
| **Usta** | `stil/usta.mjs` | 28 sn | yetişkin izleyici için: karanlık turnuva salonu, fildişi ve abanoz taşlar, sığ odak, ağır hareket |
| Renkli Stüdyo v5 | `stil/renkli.mjs` | 53 sn (tam video, 12 cümlenin hepsi) | oyuncak taşlar, canlı düz fon |
| Canlı Taşlar | `stil/canli.mjs` | 28 sn | kil animasyon, taşların yüzü var, saniyede 15 kare |
| Çizgi Roman | `stil/cizgi.mjs` | 28 sn | mürekkep çizgisi, noktalı gölge, paneller |
| 1912 Filmi | `stil/film.mjs` | 28 sn | siyah-beyaz; yalnızca altın renkli |
| Blok Dünyası | `stil/blok.mjs` | 28 sn | küplerden taşlar, piksel vadi, külçe altın |
| Neon Gece | `stil/neon.mjs` | 28 sn | ışıklı şehrin üstünde cam tahta |
| Buz Krallığı | `stil/buz.mjs` | 28 sn | buzdan taşlar, kutup ışıkları, kar |
| Çini Sarayı | `stil/cini.mjs` | 28 sn | sırlı seramik taşlar, lale desenli duvar |

## Yapı
- `agir: true` (Usta): taşlar esnemez, zıplamaz; alınan taş toza dönüşür. `mercek`: sığ odak, `yansima`: cilalı tahta, `seyrek`: gölge ve yansımanın kaç örnekte bir yenileneceği.
- `zaman.mjs`: ortak kurgu (hamle, kamera, yazı, seslendirme anları). `tam: true` 53 sn, `false` 28 sn.
- `main.mjs`: çizim motoru; stil dosyası yalnızca görünüşü verir. `hud.mjs`: maskot ve tek satırlık balon.
- `fizik.mjs`: sikkeler (Rapier). `ses.py`: stile özel efektler; seslendirme mevcut kayıttır, müzik yoktur.
- `test.mjs`: hamleler, matlar, taş yerleri, yazı sırası, ses çakışması ve kesintisiz döngü denetimi.

## Üretim
```
npm install && pip install numpy scipy pyloudnorm
node fizik.mjs A; node fizik.mjs B; node test.mjs; node olaylar.mjs
python3 ses.py <stil> <tam|kisa>            # renkli tam, diğerleri kisa
node ciz.cjs <stil> <k> <n> 4               # k: çözünürlük katsayısı, n: kare başına örnek
./video.sh <stil>                           # uretim/<stil>.mp4
```
Kontrol kareleri: `node ciz.cjs --bak <stil> 1,5,10 uretim/bak.jpg`
