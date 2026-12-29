# Arka plan müziği (29 Aralık 2026, kanal sahibinin kararı)

**Her videonun arka planında müzik olur: Shorts ve uzun video.** Müziği konuya göre Claude seçer, kanal sahibine
sorulmaz; teslimde hangi havanın neden seçildiği bir satırla söylenir.

## Seçim

* **Orkestra, koro ve opera havası yok.** Kanal sahibi ilk örnekleri "hep opera müziği gibi" buldu; daha dramatik ve
  birbirinden farklı müzik istedi. Tarife `orchestra`, `choir`, `strings`, `cello`, `cinematic score` yazılmaz.
* Art arda iki videoda aynı hava kullanılmaz. Aynı havadaki iki video da aynı müziği almaz: ton, tempo, akor, ezgi ve
  ritim videonun adından türetilir. Yeni bir renk gerekirse `ruhlar.py`'ye yeni hava ya da kalıp yazılır.

| Hava (`--ruh`) | Müzik | Nerede |
|---|---|---|
| `gerilim` | Karanlık elektronik, derin bas, ağır vuruşlar | Mat tehdidi, son an, büyük hata |
| `sinsi` | Karanlık trap, gitar, parmak şıklatma | Açılış tuzağı, yem, av |
| `duygu` | Yalnız piyano, sıcak synth, lo-fi vuruş | Hikâye, kayıp, veda |
| `rekabet` | Synthwave, hızlı bas | Deney, kim kazanır, maç anlatımı |
| `gizem` | Kalimba, çan, sakin elektronik vuruş | Etüt, ilginç bilgi, yanlış bilinen |
| `zafer` | Epik hip hop, büyük davullar | Feda, geri dönüş, şampiyon |

## Üretim: müziği biz besteliyoruz

**Hazır parça, müzik sitesi ve yapay zekâ müzik modeli (ACE-Step dahil) kullanılmaz** (kanal sahibinin kararı: "ben sürekli
kontrol edemem, sen üreteceksin"). `bestele.py` akoru, ezgiyi, bası ve ritmi yazar; `calgi.py` her çalgının sesini sıfırdan
hesaplar. Yalnız `numpy` gerekir. Bir dakikalık müzik yaklaşık 8 saniyede çıkar. Bilinen bir ezgi elle yazılmaz.

* **Short:** `render.js` müziği kendiliğinden besteler. Havayı format seçer (`ruhlar.py` içindeki `FORMAT_RUHU`); konu başka
  bir duygu istiyorsa senaryoya `"muzik": "gerilim"` gibi yazılır. Müzik sakin başlar, dönüşe kadar yükselir. `"pause"` değeri
  0,4 sn ve üstü olan sahnenin sonunda susar; son iki sessizliğin (dönüş ve doruk) bittiği anda büyük vuruş gelir.
* **Uzun video:** senaryodaki `MUSIC` her bölüme yukarıdaki havalardan birini verir, 3–4 hava kullanılır, büyük dönüşte hava
  mutlaka değişir. `finish_gf.py` besteler. Aynı hava geri gelince aynı ezgi döner. Kesilen Short için `MUSIC_SHORT`.
* **Dinlemek için:** `python3 muzik/bestele.py --ruh sinsi --ad deneme --sure 60 --anlar 40,52 --cikti deneme.wav`
* **Test:** `python3 muzik/test_bestele.py`
* **Düzey:** müzik konuşurken sesin yaklaşık 18 dB altındadır. Konuşma her zaman öndedir.

## Telif

Müzik her video için yeni yazılır, içinde başkasına ait kayıt yoktur. Kanal sahibinden müzik için ek bir denetim istenmez.
"Hiç uyarı gelmez" diye söz de verilmez: YouTube'un otomatik taraması nadiren özgün müziği de yanlış eşleştirebilir. Böyle bir
bildirim gelirse itiraz edilir ve o videonun müziği yeniden bestelenir.
