# Konudan yayına

| Adım | Ne yapılır | Beceri | Kim onaylar |
|---|---|---|---|
| 1. Konu | 3-5 aday, izlenme ölçümü, rakip Shorts altyazıları | `yt-viral` | Kanal sahibi |
| 2. Senaryo | Kaynaklar okunur, metin ve sahne tablosu yazılır | `yt-script`, bitince `dopamin` | Kanal sahibi |
| 3. Denetim | Her cümle kaynağıyla iki kez sınanır, metin kilitlenir | - | - |
| 4. Ses | Seslendirme metni verilir, kaydı kanal sahibi gönderir | - | Kanal sahibi |
| 5. Video | Sahne planı, çizimler, müzik, denetim, 10 saniyelik demo, video | - | Kanal sahibi |
| 6. Yayın metni | Başlık, kapak karesi, açıklama, etiket, sabit yorum | `yt-package`, `yt-seo` | Kanal sahibi |
| 7. Yayın | Liste dışı yükle, izle, herkese aç | - | Kanal sahibi yapar |
| 8. Sonra | İzlenme eğrisi, yorumlar | `yt-retention`, `yt-comment` | - |

`dopamin` ve `yt-*` İngilizceye göre puanlar; puan için Türkçe cümle bozulmaz. Süre hesabı: Nusret'te 82,6 saniyeye 155 kelime sığdı, saniyede yaklaşık 1,9 kelime.

## Yeni videonun klasörü

`videolar/<ad>/` açılır: `SENARYO.md`, `SESLENDIRME.txt`, `ses/anlatim.mp3`, `ses/kelime.json`, `ders.py` (sahne planı), `YAYIN.md`, `README.md`.
`video.py`, `denetim.py`, `ses.py`, `altyazi.py`, `uret.sh` Nusret'ten kopyalanır. İçlerinde Nusret'e özgü yerler vardır, yeni videoda değişir:
`ders.py` bütünüyle, `ses.py` içindeki `SURE`, `PATLAMA` ve efekt zamanları, `muzik_plan.py`, `altyazi.py` içindeki sayı ve ad çevirileri, `uret.sh` içindeki dosya adları.
Yeni nesne ve harita `cizim/` klasörüne eklenir ki sonraki videolar da kullansın.

## Kurulum

```bash
python3 -m venv .venv && .venv/bin/pip install numpy numba opencv-python-headless shapely scipy faster-whisper
```
ffmpeg ortamda hazırdır. Yalnız yeni nesne çizmek için ayrı bir ortamda `bpy` (Blender), yeni müzik için `diffusers` ve ACE-Step 1.5 XL turbo modeli gerekir.

## Komutlar

```bash
# Komutlar tarih-tahtasi/ içinden başlar. Ses: kelime zamanları ve metinle karşılaştırma
python3 araclar/yaziya_cevir.py videolar/nusret/ses/anlatim.mp3 videolar/nusret/ses/kelime.json
python3 araclar/ses_denetim.py videolar/nusret/ses/kelime.json videolar/nusret/SESLENDIRME.txt

cd videolar/nusret && mkdir -p cikti
python3 denetim.py                    # yazı çakışması, taşma, geciken çizim: sorun 0 olmalı
python3 video.py kare 4.8,28.6,59.5   # seçilen saniyelerin kareleri, yaklaşık yarım dakika
PY=python3 ./uret.sh cikti/nusret.mp4 # bütün video
python3 altyazi.py SESLENDIRME.txt ses/kelime.json cikti/nusret.srt

python3 cizim/cizgi.py tabya          # nesne çizgisini Blender'dan yeniden çıkarır (tarih-tahtasi/ içinden)
```

Bitmiş video (`cikti/`) depoya girmez, kanal sahibine dosya olarak gönderilir. Ses kaydı depoda olduğu için video her zaman yeniden üretilebilir.

## Çizim takımı (`cizim/`)

| Dosya | Görevi |
|---|---|
| `takim.py` | Sahne takımı: tepeli harita, deniz, deniz dibi, bayrak, takvim yaprağı, patlama, güneş, ay, etiket |
| `kalem3b.py` | Hazır çizgileri kalem hamlesine çevirir: `cizim('nusret', x, y, en)` |
| `kalemler.py` | Temel kalem: çizgi, boya, yazı, ok, halka |
| `harita.py`, `kiyi.json`, `kiyi_al.py` | Kıyı çizgisi; yeni bölge `kiyi_al.py` ile eklenir |
| `yukselti.py`, `yukselti.npz` | Gerçek yükseltiden tepe gölgesi |
| `modeller.py`, `nesneler.py`, `cizgi.py`, `cizgiler/` | Ölçülü modeller ve onlardan çıkan çizgiler |
| `motor/` | Krem tahta, kalem izi ve el yazısı |

Hazır nesneler: Nusret, Bouvet, İngiliz zırhlısı, Queen Elizabeth, balıkçı gemisi, mayın, mermi, tabya, pano, takvim, dürbün, harita iğnesi, ağırlık, kaya, duman, 12 evreli patlama.
Hazır haritalar: Çanakkale Boğazı ve Marmara.
