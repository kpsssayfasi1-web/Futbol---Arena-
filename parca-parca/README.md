# Parça Parça: deneme (1 Ocak 2027)

Sessiz, ritimle kurulan makine videoları için deneme. Kanal kurulmadı, karar verilmedi. Chesslab ve Tarih Tahtası'ndan ayrıdır.

**`saat/`: "Eksik parça" denemesi, 15 sn, 1080x1920, 30 kare/sn, 128 vuruş/dk (32 vuruş).**
Saat 130 parçadan kurulur, çalıştırılınca boşalır, çünkü çapa (kaçış mekanizmasının parçası) eksiktir. Çapa oturunca tik-tak başlar.
Son kare ilk kareye bağlanır. Model, doku, müzik ve sesler koddan üretilir; hazır model ya da müzik yoktur.

| Dosya | Görevi |
|---|---|
| `mekanik.mjs` | Diş sayıları, millerin yeri, zaman çizelgesi, kamera (test edilir) |
| `sekil.mjs`, `model.mjs` | Dişli, plaka, rakam şekilleri ve 131 parça |
| `sahne.mjs` | Işık, hareket bulanıklığı, sayaç |
| `ses.py` | Müzik ve vuruşlar (`muzik/calgi.py` çalgılarıyla) |
| `ciz.cjs` | Kontrol karesi ve video |

```bash
npm install && npm test
node saat/ciz.cjs --kare 1,8.5,19,24.5          # kontrol kareleri (vuruş numarasıyla); parcalar.json'u da yazar
python3 saat/ses.py
node saat/ciz.cjs --video --w 360 --n 6 --isci 4 --cikis taslak   # 2 dakikada taslak
node saat/ciz.cjs --video --n 16 --isci 4                          # tam kalite
```

Gerçekte sadeleştirilenler: saat hızlandırılmıştır (sarkaç 128 vuruş/dk), parçaların takılış sırası gösteri içindir, sarkaç açısı büyütülmüştür.

**`kaan/`: "Makinenin kalbi" denemesi, 30 sn, 120 vuruş/dk (60 vuruş).** Kanal sahibi saat yerine referans videolardaki (F-22, uçak gemisi) havayı istedi:
gri stüdyo, dev makine, içten dışa kurulum, kesintisiz kamera, alevli final. Bize özgü olan: uçak, vuruşla atan kor bir **kalbin** etrafına kurulur;
her parça takılınca kızarıp soğur; son kapak kalbi örtünce ses susar, ışık panel aralarından yayılır ve motorlar ateşlenir. 763 gerçek parça.

| Dosya | Görevi |
|---|---|
| `zaman.mjs` | Zaman çizelgesi, kalp atışı, kamera (test edilir) |
| `govde.mjs` | Gövde, kanat, kuyruk yüzeyleri, gerçek ölçülerle (20,3 x 13,4 x 5 m; test edilir) |
| `depo.mjs`, `model.mjs` | Parça üretici ve bütün parçalar |
| `malzeme.mjs`, `sahne.mjs` | Yüzeyler, ışık, kalp, alev, pist |
| `ses.py`, `ciz.cjs` | Müzik ve vuruşlar; kontrol karesi ve video (`saat/` ile aynı seçenekler) |

Gövde, açık kaynaktaki ölçülerle ve genel görünüşe göre elle modellendi; iç parçalar temsilidir, gerçek iç düzen değildir.
