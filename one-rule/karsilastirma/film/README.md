# Domino: 1 cm'den evrene (karşılaştırma filmi)

Tek plan, yaklaşık 28 saniye, 9:16. Altın domino her adımda ikiye katlanır (`1 cm × 2^n`, 96 adım);
o boydaki gerçek şey yanına gelir. Sondaki evren küresi, ilk karedeki 1 cm'lik bilyenin kendisidir; video böyle döner.

| Dosya | İş |
|---|---|
| `zaman.py` | Liste, süreler, kadraj ve sayı yazımı. `python zaman.py` kendini sınar (sığma, geri gitmeme, döngü). |
| `yapilar.py` | Kendi modellerimiz: piramit, Eyfel, Burç Halife, Everest, galaksi dokusu. |
| `film.py` | Sahne ve kareler. `olc` seçeneği model en/boy oranlarını `olc.json` dosyasına yazar. |
| `boya.py` | Renk, ışıma, büyük sayı, `×2` rozeti, etiketler. |
| `ses.py` | Tamamen üretilmiş efektler; müzik ve anlatım yok. |
| `birlestir.sh` | Kareler + ses → −14 LUFS mp4. |

```bash
for k in 0 1 2 3; do python film.py kare 432 768 8 $k/4 & done; wait
bash birlestir.sh kare domino.mp4 720 1280
```

Gerekenler (depoya konmadı): `../model/ph/` içinde `model_indir.py` ile inen Poly Haven modelleri (CC0:
`street_rat food_apple_01 concrete_cat_statue plastic_monobloc_chair_01 carved_wooden_elephant bronze_whale_statue jacaranda_tree dutch_ship_large_01`),
`doku/` içinde Solar System Scope gezegen dokuları (**CC BY 4.0, video açıklamasında adı geçmeli**) ve `yapilar.galaxy_image("galaksi.png")` çıktısı.

Taslak notları: fare, sıçan modelinin küçültülmüş hâli; Everest gerçek arazi verisi değil, benzetme.
