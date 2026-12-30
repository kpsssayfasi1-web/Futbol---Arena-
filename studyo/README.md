# Renkli stüdyo: Shorts ve uzun video için tek görsel dil (demo)

Arka planda eşya, manzara ya da dev yazı yok; fon, tahtayla aynı tonda dikişsiz tek renktir. Renk oyunla değişir: yeşil senin anın, mavi sakin oyun, safran tehlike.
Kırmızı (saldırı) ve mavi (koruma) oklar her renkte aynı anlamdadır.

| | Shorts | Uzun video |
|---|---|---|
| Kadraj | 1080x1920 (`--kadraj dikey`) | 1920x1080 (`--kadraj yatay`) |
| "Neden" kartı | tahtanın altında | tahtanın solunda |
| Yalnız uzun videoda | | bölüm satırı, hamle listesi |

- `hikaye.mjs`: hamleler, oklar, kartlar, renkler, kamera yolu, taş hareketi. `set.mjs`, `taslar.mjs`, `tepki.mjs`: stüdyo, taşlar ve kırılma, oynanmayan taşların tepkisi (`olta-tuzagi` filminden uyarlandı).
- `oklar.mjs`, `katman.mjs`: oklar; altyazı, etiket ve kartlar. `son.mjs`, `main.mjs`, `ciz.cjs`: son renk ve çizim. `ses.py`: ses ve müzik.

```
node --test test/*.test.mjs
python3 ses.py
node ciz.cjs --kadraj dikey --kare 0.45,4,11.8
node ciz.cjs --kadraj dikey --video     # cikti/studyo-dikey.mp4, yarıda kalırsa sürer
```

Yeşil, mavi ve safran renkli ilk hâli kanal sahibi istemedi (30 Aralık 2026). `stil.mjs` içinde seçim için dört aydınlık görünüm var; `--stil ahsap|porselen|mercan|metal` ile çizilir.
