# Görsel stil

Onaylı örnek: Nusret Short'u, üçüncü kurgu (26 Aralık 2026). Kareler: `stil-ornekleri/`. Yeni video bu karelerle yan yana konunca aynı kanaldan görünmelidir.

## Tahta
- Krem zemin, yaklaşık RGB (241, 231, 209); sol üstten yumuşak ışık, çok hafif doku.
- Her sahne kendi temiz tahtasındadır; tahtalar yana kayarak değişir. Nusret'te 82,6 saniyede 22 tahta var.
- Kamera sakindir: yavaş yaklaşma, sert kesme yok.

## Çizim
- Düz, elle çizilmiş kalem çizimi: kalın siyah dış hat, orta kalınlıkta parçalar, ince ayrıntı; içi kalemle taranır.
- Çizim sırası: dış hat, ayrıntı, boya. Çizimler hızlıdır ve kelimeyle biter.
- Blender yalnız cetveldir: gerçek ölçülü modelden düz görünüş çizgisi alınır, kalem hamlesine çevrilir. Videoya 3B görüntü girmez.
- Haritada kıyı (GSHHG) ve tepeler (NASA SRTM) gerçektir. Çerçeve, pusula, kıyı su çizgileri ve beyaz etiket bulunur.
- Hareket azdır ve olayla ilgilidir: gemi rotada süzülür, takvim yaprağı düşer, patlama 12 ayrı çizimle oynar.

## Renklerin anlamı

| Renk | RGB | Anlamı |
|---|---|---|
| Siyah | 30, 32, 38 | Çizim, nötr yazı |
| Mavi | 20, 92, 196 | Karşı taraf ve yolu |
| Kırmızı | 218, 34, 44 | Türk tarafı, tuzak, asıl vurgu |
| Yeşil | 16, 142, 84 | "Temiz", onay |
| Gece mavisi | 58, 74, 128 | Gece sahnesi |
| Toprak, su mavisi, gri | takımda hazır | Boya; anlam taşımaz |

Bu anlamlar Nusret içindir. Türklerin geçmediği videoda kırmızı ana kahramana, mavi karşı tarafa verilir.

## Yazı
- Kanalın kendi el yazısı (`cizim/motor/harf.py`). Kalın ve net; hazır yazı tipi kullanılmaz.
- Ekranda yalnız anahtar söz, sayı, ad ve tarih olur; cümle yazılmaz.
- Aynı anda en çok üç yazı bloğu.

## Kadraj
- Dikey, 1080×1920, saniyede 30 kare. Tahta 1440×2560 çizilir.
- Alt %16, üst %5 ve yanlarda %2,5 yazısız kalır; Shorts düğmeleri buraya gelir. `denetim.py` ölçer.
- Uzun video yatay olur. Yatay düzen henüz denenmedi, önce demo gösterilir.

## İstenmeyenler (denendi, geri çevrildi)
3B çıkış ve 3B görünüş, tebeşir, siyah ya da yeşil tahta, bütün dersi tek tahtaya doldurmak, üst üste yazı, gölgeli başlık, çizgi film gibi batan gemi, silgi izi, görünen kalem.
