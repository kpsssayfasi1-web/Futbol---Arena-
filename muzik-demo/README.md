# Arka plan müziği denemesi (29 Aralık 2026)

Shorts ve uzun video için konuya göre duygusu değişen müzik. Kanal sahibinin onayını bekliyor.

- Kaynak: ACE-Step 1.5 XL turbo (`ACE-Music/acestep-v15-xl-turbo-diffusers`, Hugging Face, MIT lisansı).
- Kurulum: `pip install torch diffusers transformers accelerate soundfile`; indirirken `HF_HUB_DISABLE_XET=1`.
- `ses.py` seslendirmeyi dizer, `uret.py` müziği üretir (`ham/`), `karistir.py` ikisini birleştirir.
- Müzik konuşurken sesin yaklaşık 18 dB altında; dönüşten ve mattan önce yarım saniye susar.
- Bir dakikalık müzik 4 çekirdekte yaklaşık 2 dakikada üretilir.

## İkinci tur (orkestrasız)

Kanal sahibi ilk turu "hep opera müziği gibi" buldu. Yeni parçalar: `gerilim`, `sinsi`, `duygu`, `rekabet`.
Kurallar ve üretim aracı artık ana dalda: `muzik/README.md`, `muzik/uret.py`.
