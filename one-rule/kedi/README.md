# ONE RULE: büyüyen yavru kedi

Kedi her adımda ikiye katlanır ve o boydaki şeyle oynar. Her şey kodla yapılır; ücretli araç yoktur.
Bu klasör ilk oyunculuk denemesidir: 6,4 saniyelik çilek sahnesi, 4 cm'den 8 cm'ye.

| Dosya | İş |
|---|---|
| `kedi.py` | Tüylü 3D kedi ve çilek. `pose(...)` baş, göz, kapak, kulak, pati, kuyruk ve ezilmeyi oynatır. |
| `oyun.py` | Zamanlama ve pozlar. `python oyun.py` kendini sınar. |
| `sahne.py` | Masa, ışık, kamera, kareler (`python sahne.py kare 432 768 10 0/4`). |
| `yazi.py`, `ses.py` | Boy yazısı ve üretilmiş sesler. |

```bash
mkdir -p hdri doku && python indir.py hdri comfy_cafe && python indir.py doku oak_wood_planks   # Poly Haven, CC0
```
