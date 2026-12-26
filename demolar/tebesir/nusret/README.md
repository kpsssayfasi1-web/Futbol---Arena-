# Nusret Short'u: krem tahta anlatımı

Dikey, 1080 x 1920, 83,4 saniye. Bütün çizimler, harita ve efektler kodla üretilir; hazır görsel ya da müzik yok.

## Kanalın görsel anlatım dili

1. **Tek ders tahtası.** Video boyunca aynı tahta 3 x 3 göz olarak dolar, son karede bütün ders tek bakışta görünür.
2. **Renklerin anlamı sabittir.** Siyah: çizim. Mavi: düşman ve yolu. Kırmızı: mayın, tuzak ve Türk tarafı. Yeşil: "temiz" raporu.
3. **Büyüteç geçişi.** Büyük haritadan küçüğüne, çerçeveden çıkan iki çizgiyle inilir: Marmara, Boğaz, Erenköy Koyu.
4. **Çizim kelimeyle gelir.** Zamanlar sesin kelime dökümüne bağlıdır (`ders.py`).
5. **İlk çizim geri döner.** Açılıştaki zırhlı, "TEMİZ" raporu ve mayın, patlama anında aynı yerde durur.
6. **Tek sessizlik.** "Tam o koya…" sonrasında 0,9 saniye fon da kalem de susar.
7. Alt %20 ve kenarlar, Shorts düğmeleri için boş kalır.

## Doğruluk notları

- Kıyılar gerçektir (GSHHG, `basemap-data-hires` paketinden, `kiyi.json`). Boğaz haritası 46 derece çevrilmiştir; kuzey oku üstündedir.
- Nusret'in hattı Kumkale-Kepez doğrultusuna koşut çizildi (kaynak: senaryo dosyası). Mayın aralıkları görünsün diye **ölçek dışı**; sayı gerçekten 26. On hat, Kepez ile Çanakkale arasında.
- Gemiler sadeleştirilmiş çizimdir. Boy oranları yaklaşık 196 m (Queen Elizabeth), 120 m (Bouvet), 40 m (Nusret); bu üç sayı makalelerden değil genel bilgiden geldi, videoda yazılı değil.
- 7 Mart 1915 gecesi ay son dördüne yakındı (hesap); yarım ay bu yüzden.
- Rapor kâğıdı temsilîdir, gerçek bir belgenin kopyası değildir.

## Üretmek

```bash
pip install numpy numba opencv-python-headless shapely
PY=python3 ./uret.sh anlatim.mp3 cikti/Nusret-Short.mp4   # ~3 dakika; ses dosyası depoda değil
python3 bak.py                                            # bütün tahta tek görselde
python3 denetim.py                                        # ekrandan taşan yazı var mı
```

`kalemler.py` kalem ve boyama, `gemiler.py` gemiler ve nesneler, `harita.py` harita, `ders.py` sahneler ve kamera, `ses.py` ses. `motor/`, seçilen krem tahta motorunun kopyasıdır.
