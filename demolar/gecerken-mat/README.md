# "Geçerken Alarak Mat" stil demoları (21 Aralık 2026)

`main` dalındaki `gecerken-mat` Short'unun kısaltılmış (23,6 sn) üç farklı görsel dünyası. Pozisyon ve hamleler
aynıdır: 1.Fb3+ d5 2.exd6#. Ses, `main` dalındaki mevcut seslendirmeden kesilir; müzik ve efektler sentezlenir.

| Demo | Stil | Motor |
|---|---|---|
| A | Obsidyen: karanlık sinema, ağır çekimde parçalanan piyon | Blender (Cycles), 24 fps |
| B | Pop-up kitap: kâğıt taşlar, stop-motion | Blender (Cycles), 12 fps kare, 24 fps video |
| C | Hologram: kesmesiz tek çekim, parçacıklar | three.js, 60 fps |

## Yeniden üretme

```bash
git worktree add ../chesslab origin/main && (cd ../chesslab/chess-shorts && npm ci)
export CHESSLAB=$(realpath ../chesslab)      # main dalının klasörü
pip install bpy scipy pillow numpy opencv-python-headless fonttools   # Python 3.13
cd demolar/gecerken-mat
python sound.py                              # A/B/C ses.wav
node B/tex.js && python B/trace.py           # yalnızca B: kâğıt dokuları ve kesimler
python render.py A A/f 648 1152 7 0 0/1      # ya da B; işleri bölmek için k/n
node C/cap.js C/f 1080 1920 60 0/1           # C
./birlestir.sh A demo-a.mp4                  # altyazı, logo, renk, ses
```

Zaman çizelgesi (cümleler ve kelime zamanları) `timeline.py` içindedir. A yaklaşık 1–1,5 saat, B yaklaşık yarım
saat, C birkaç dakika sürer (4 çekirdek, ekran kartı yok).
