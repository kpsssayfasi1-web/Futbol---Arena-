# Arka plan müziği (29 Aralık 2026, kanal sahibinin kararı)

**Her videonun arka planında müzik olur: Shorts ve uzun video.** Müziği konuya göre Claude seçer, kanal sahibine
sorulmaz; teslimde hangi havanın neden seçildiği bir satırla söylenir.

## Seçim

* **Orkestra, koro ve opera havası yok.** Kanal sahibi ilk örnekleri "hep opera müziği gibi" buldu; daha dramatik ve
  birbirinden farklı müzik istedi. Tarife `orchestra`, `choir`, `strings`, `cello`, `cinematic score` yazılmaz.
* Art arda iki videoda aynı parça ve aynı hava kullanılmaz. Tablo başlangıçtır; konu isterse `--ek` ile renk eklenir
  ya da `uret.py`'ye yeni bir hava yazılır.

| Hava (`--ruh`) | Müzik | Nerede |
|---|---|---|
| `gerilim` | Karanlık elektronik, derin bas, ağır vuruşlar | Mat tehdidi, son an, büyük hata |
| `sinsi` | Karanlık trap, gitar, parmak şıklatma | Açılış tuzağı, yem, av |
| `duygu` | Yalnız piyano, sıcak synth, lo-fi vuruş | Hikâye, kayıp, veda |
| `rekabet` | Synthwave, hızlı bas | Deney, kim kazanır, maç anlatımı |
| `gizem` | Kalimba, çan, sakin elektronik vuruş | Etüt, ilginç bilgi, yanlış bilinen |
| `zafer` | Epik hip hop, büyük davullar | Feda, geri dönüş, şampiyon |

## Üretim

Kaynak: ACE-Step 1.5 XL turbo (Hugging Face, MIT lisansı). Model yaklaşık 11 GB iner; bir dakikalık müzik 4 çekirdekte
yaklaşık 2 dakikada çıkar.

```bash
python3 -m venv /tmp/muzik && /tmp/muzik/bin/pip install torch diffusers transformers accelerate soundfile
/tmp/muzik/bin/python muzik/uret.py --ruh sinsi --sure 64 --cikti chess-shorts/muzik/<id>.ogg
```

* **Short:** tek parça, `chess-shorts/muzik/<id>.ogg`. Süre = video süresi + 2 sn. `render.js` onu kendiliğinden koyar;
  dosya yoksa uyarır. `"pause"` değeri 0,4 sn ve üstü olan sahnenin sonunda (dönüş ve doruktan önce) müzik susar.
* **Uzun video:** 3–4 hava, her biri 90–180 sn, `chesslab-video/audio/parca/<ID>/<hava>.ogg`. Senaryodaki `MUSIC`
  her bölüme hava adı verir. Hava bölüm değişince değişir, büyük dönüşte mutlaka değişir. Uzun videodan kesilen Short'un
  parçası `chesslab-video/audio/parca/<ID>s/short.ogg`.
* **Düzey:** müzik konuşurken sesin yaklaşık 18 dB altındadır. Konuşma her zaman öndedir.

## Telif ve yayın

* ACE-Step'in üreticisi çıkan müziğin ticari kullanımına izin veriyor. Yine de hiçbir müzik için "uyarı gelmez" denemez:
  video önce **liste dışı** yüklenir, telif uyarısı yoksa herkese açılır.
* YouTube yapay zekâ müziğinin bildirilmesini istiyor: yüklerken "değiştirilmiş ya da sentetik içerik" sorusuna **Evet**.
  Bu, para kazanmayı ve izlenmeyi kısıtlamaz. Teslimde kanal sahibine hatırlatılır.
* Şarkıcı, grup, film ya da eser adı tarife yazılmaz.
