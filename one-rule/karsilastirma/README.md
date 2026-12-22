# ONE RULE: karşılaştırma videosu (22 Aralık 2026)

Bir nesne her adımda ikiye katlanır ve o boydaki gerçek hayvan, yapı veya gök cismiyle **yan yana** durur.
Bu klasör üç sabit denemeyi üretir: `heykel` (altın taş, mermer heykeller), `dogal` (doğal renkler), `uzay` (Dünya ve Ay).

```bash
mkdir model && cd model && python ../model_indir.py street_rat carved_wooden_elephant concrete_cat_statue
# three-globe npm paketi model/globe/ içine açılır (Dünya dokusu)
cd .. && python kiyas.py heykel kare.exr 810 1440 40 && python etiket.py kare.exr kare.jpg 1080 1920 2.56 m .92
```

Hayvan modelleri Poly Haven (CC0), Dünya dokusu `three-globe` paketinden (MIT). Model dosyaları depoya konmadı.
Ölçüler 1 cm'den başlayıp ×2: 8. adım 2,56 m, 30. adım 10.737 km.
