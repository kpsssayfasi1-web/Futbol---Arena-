# Montaj araçları

Bir videonun seslendirmesi ve görselleri hazır olunca Claude bu araçlarla videoyu kurar.

1. `transcribe.py <ses> <çıktı.json> small`: seslendirmeyi kelime kelime zamanlar (faster-whisper; `HF_HUB_DISABLE_XET=1` gerekir).
2. `align.py <sahneler.json> <kelimeler.json> <hizalı.json>`: metnin kelimelerini zamanlarla eşler.
3. `build.py`: ses düzeltmesi, sahne zamanları (kesme cümle başında), uzun çekimlerin bölünmesi, altyazı parçaları, efekt yerleri, müzik ve −14 LUFS miks. `plan.json` yazar.
4. `still.py <saniye> ...`: tek kare önizleme.
5. `render.py plan.json <çıktı.mp4>`: 1920×1080 30 fps video.
6. `muzik.py`, `sfx.py`: telifsiz, kodla üretilmiş ortam müziği ve ses efektleri.

Yollar ve sahneye özel animasyonlar (harita yolları, kesit katları) şimdilik Derinkuyu'ya göre yazılı; yeni videoda `build.py` içindeki ANIM listesi ve `render.py` içindeki koordinatlar güncellenir.
