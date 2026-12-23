# "Renkli Stüdyo" stil demosu (22 Aralık 2026)

Kanal sahibi "Gerçek Çekim" stilini beğenmedi ve başka bir stil istedi. Bu demo aynı hikâyeyi (`altin-yagmuru`, 28,6 sn, dikey,
kesintisiz döngü) aydınlık ve renkli bir oyuncak dünyasında anlatır. Onaylanana kadar standart değildir.

- Düz, canlı fon; bölüm değişince rengi döner (mor, turkuaz, lacivert).
- Tombul oyuncak taşlar, ayrı ayrı oynayan 64 karo: inişte dalgalanır, saldıran taşın karesi sarı olup yükselir, matta kızarır.
- Alınan taş toplara ayrılıp patlar; varyantlar arasında tahtadan dalga geçer ve taşlar yerine zıplar.
- Dev yazılar taşların arkasında durur. Beyaz balonda söylenen kelimenin arkası sarı olur. Maskot sarı kartta.
- 2. sürüm (23 Aralık, kullanıcı stili beğendi ve geliştirilmesini istedi): iki renkli taşlar (turuncu / pembe vurgu) ve oyuncak at,
  taşların üstünden geçen kavisli oklar, matta kırmızı ok ve şahın kaçamadığı karelerin pembeleşmesi, "!!" rozeti, iniş halkası,
  konfeti, fonda ışın demeti, kalın dev yazılar, temiz döngü. Efektler `efekt.mjs` içindedir.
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
