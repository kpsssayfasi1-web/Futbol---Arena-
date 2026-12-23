# "Renkli Stüdyo" stil demosu (22 Aralık 2026)

Kanal sahibi "Gerçek Çekim" stilini beğenmedi ve başka bir stil istedi. Bu demo aynı hikâyeyi (`altin-yagmuru`, 28,6 sn, dikey,
kesintisiz döngü) aydınlık ve renkli bir oyuncak dünyasında anlatır. Onaylanana kadar standart değildir.

- Düz, canlı fon; bölüm değişince rengi döner (mor, turkuaz, lacivert). Önemli anlarda fonda ışın demeti parlar.
- Tombul, tek renk oyuncak taşlar. Hamlede zıplar, inişte esner; alınan taş toplara ayrılıp patlar.
- Tehdidi taşlar anlatır: sırası gelen zıplayıp vezire eğilir, vezir titrer. Matta şah titrer (devrilmez), konfeti patlar.
- Kalın dev yazılar taşların arkasında durur. Beyaz balonda söylenen kelimenin arkası sarı olur. Maskot sarı kartta.
- "!!" rozeti ve temiz döngü. Efektler `efekt.mjs` içindedir.
- **İstenmeyenler (kullanıcı, 23 Aralık):** hamle okları, taşlarda renkli halkalar, hamlede oynayan ya da dalgalanan kareler,
  karelerin renk değiştirmesi. 3. sürümde hepsi kaldırıldı; tahta tamamen sabittir.
- Müzik yok; seslendirme mevcut kayıttır.

`../gercek-cekim/` klasöründeki seslendirme, yazı tipleri, maskot, hamle ve zaman listesi, sikke dokusu ve npm paketleri kullanılır:
önce orada `npm install`, `python3 doku.py`, `node fizik.mjs`, `node olaylar.mjs`, `python3 ses.py` çalıştırılır. Sonra burada:

```bash
node fizik.mjs && node olaylar.mjs && python3 ses.py && node test.mjs
node ciz.cjs --bak 0.4,7.6,15.9 kontrol.jpg 0.45 8 400 3          # yatay düzen için sonuna '&wide=1'
node ciz.cjs uretim/kare 0.9 10 4
EK='&wide=1' node ciz.cjs uretim/yatay 0.9 10 4 4.0 11.6            # uzun video düzeninde hareketli örnek
ffmpeg -framerate 30 -i uretim/kare/%04d.jpg -i uretim/mix.wav -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 256k -shortest uretim/renkli-studyo.mp4
```
