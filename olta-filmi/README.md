# Olta Tuzağı — Chesslab filmi

1080×1920, 60 fps, 62,8 sn. Deniz kıyısında taş teras; gün sabahtan geceye dönerken tuzak kapanır.
Altın misina, filmin sonuna kadar hiç oynamayan h8 kalesinden çıkar ve h hattının açılmasını gösterir.

| Dosya | İşi |
|---|---|
| `hikaye.mjs` | Hamleler, replikler, kamera, oklar, rozetler, avantaj çubuğu (tek zaman kaynağı) |
| `gl.mjs`, `sahne.mjs` | Işık, taşlar, deniz, tahta, gölge, yansıma (three.js) |
| `arayuz.mjs`, `maskot.js` | Altyazı, hamle satırı, rozetler, maskot, başlıklar |
| `model/taslar.py` | Satranç takımının modeli (kendi tasarımımız, Blender `bpy`) |
| `ses/olaylar.mjs`, `ses/muzik.py`, `ses/ses.py` | Olay zamanları, orkestra düzenlemesi, bütün karışım |
| `ciz.cjs`, `birlestir.sh` | Kareleri çizer (yarıda kalırsa kaldığı yerden sürer), videoyu birleştirir |

```
npm install && node --test test/*.test.mjs
node ses/olaylar.mjs > cikti/olaylar.json && python ses/ses.py <malzeme klasörü>
for p in 0 1 2 3; do node ciz.cjs --parca $p --toplam 4 --n 5 & done; wait; bash birlestir.sh
```
`<malzeme klasörü>`: `vo/01..16.mp3` (anlatım) ve aşağıdaki npm paketleri (`npm/`).

## Satranç doğruluğu
Hamleler chess.js ile sınanır. Avantaj değerleri Stockfish 16, derinlik 24. "MAT 4→1" sayacı ayrı mat aramasıyla doğrulandı.

## Kaynaklar
- Müzik: Edvard Grieg, "Dağ Kralının Salonunda" (1875, kamu malı; nota nota kendimiz kurduk). Düzenleme bize ait; çalgılar VSCO-2-CE kayıtları (CC0), `@minicut/music-samples-1/2`.
- Tahtanın "tok" sesi: Kenney Impact Sounds (CC0), `game-sound-effects`. Dalga ve köpük aynı paketten (CC0).
- Geçiş sesleri: `fastmotion-sfx` (CC0). Misinanın tel sesi: kendi sentezimiz.
- Yazı tipleri: Poppins, Playfair Display (SIL OFL, `yazi/`).
