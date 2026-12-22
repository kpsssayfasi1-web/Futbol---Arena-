# ONE RULE: stil denemesi (22 Aralık 2026)

Global, neredeyse sözsüz kısa video serisi: sıradan küçük bir şey tek bir kuralla büyür. Bu klasör, ilk bölümün (Domino, ×1.5)
aynı anını dört görsel stilde gösterir: A gerçekçi sinema, B maket dünya, C karanlık stüdyo, D karışım (A şehri + C yanan taşı, alacakaranlık). Stil konuya göre seçilir. D, hareketli taslaktan sonra beğenilmedi; yerine `looks.py` içindeki üç aydınlık görünüm denendi, seçim bekleniyor.

* `chain.py` ölçüler ve yaslanma açıları (tek başına çalıştırınca kendini sınar) · `geo.py` prosedürel modeller
* `scene.py` sahne, ışık, kamera (Blender Cycles) · `post.py` renk, ışıma ve ekran yazısı

```bash
pip install bpy pillow numpy opencv-python-headless     # Python 3.13, Inter yazı tipi
python chain.py
python scene.py A A.exr 1080 1920 72 && python post.py A.exr stil-A.png A
```

`gorseller/stil-D2.jpg` D stilinin ikinci sürümüdür ve `scene.py D` artık bunu üretir: ateş taşa çarpma noktasından yayılır (`burning`, `REACH`),
ıslak zemin, ışıklı tekneler, yuvarlak kuleler, uyarı ışıkları ve projektörlü helikopter eklendi. `stil-D.jpg` ilk sürümdür.

## Hareketli taslak (10 sn)

`story.py` zamanlama, taş açıları, ateş ve kamera (tek başına çalıştırınca kendini sınar) · `film.py` bütün sahnenin kareleri ·
`film_post.py` renk ve değişen ölçü yazısı · `sound.py` ses (hazır kayıt yok, hepsi hesapla üretilir) · `mux.sh` mp4

```bash
pip install scipy OpenEXR
for k in 0 1 2 3; do THREADS=1 python film.py kareler 360 640 12 $k/4 & done; wait
bash mux.sh kareler taslak.mp4 720 1280
```

`LOOK=altin|oyuncak|kagit` aynı sahneyi gündüz görünümüyle üretir (hem `film.py` hem `film_post.py`/`mux.sh` için verilmeli);
boşsa eski alacakaranlık görünümü çıkar. Örnekler: `gorseller/gorunum-*.jpg`.
