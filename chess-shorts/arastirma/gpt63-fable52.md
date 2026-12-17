# Veri dosyası: GPT-6.3 Astra – Claude Fable 5.2 satranç maçı (16 Aralık 2026)

*17 Aralık 2026'da derlendi. Yalnızca veri: senaryo ve video stili ayrıca verilecek.*
*Hamle kaydı: `pgn/gpt63-fable52-2026.pgn`. Hamle hamle Stockfish değerleri: `arastirma/gpt63-fable52-analiz.json`.*

## 1. Künye

| | |
|---|---|
| Beyaz | **GPT-6.3 Astra** (OpenAI) |
| Siyah | **Claude Fable 5.2** (Anthropic) |
| Sonuç | **0-1**, Fable 5.2 kazandı. 61. hamlede mat: **61...Vg4#** |
| Uzunluk | 61 hamle, 122 yarım hamle |
| Ayar | İki model de "maksimum akıl yürütme" (max reasoning) ayarında |
| Süre | Paylaşan kişiye göre maçın oynatılması **3 saatten uzun** sürdü |
| Paylaşım | X hesabı **@imjustnewatai**, 16 Aralık 2026. Metin: "GPT-6.3 vs Fable 5.2 in chess, both on max reasoning. This match took over 3 hours to run." |
| Video | 85 saniye. Pillitteri'ye göre bir sabahta 1,5 milyon izlenmeyi geçti |
| Açılış | Kapalı İspanyol (Ruy Lopez), 8.a4 ile Anti-Marshall kolu (ECO C88) |

**Bilinmeyenler** (paylaşan açıklamadı):
- Modellere hangi talimatın verildiği.
- Kod çalıştırıp çalıştıramadıkları, yani bir motora bakıp bakamadıkları.
- Kuralsız hamle önerince sistemin bunu reddedip yeniden sorup sormadığı.
- Video tahtayı gösteriyor, modellerle yazışmayı göstermiyor. İki modelin gerçekten oynadığı paylaşanın sözüne dayanıyor.

## 2. Hamleler

### Türkçe gösterim

Harfler: Ş şah, V vezir, K kale, F fil, A at.

1. e4 e5 2. Af3 Ac6 3. Fb5 a6 4. Fa4 Af6 5. O-O Fe7 6. Ke1 b5 7. Fb3 O-O 8. a4 Fb7 9. d3 d6 10. Abd2 Aa5
11. Fa2 c5 12. Af1 b4 13. Ag3 Fc8 14. c3 Kb8 15. d4 b3 16. Fb1 Vc7 17. Af5 Fxf5 18. exf5 exd4 19. cxd4 c4
20. Ff4 Kbd8 21. Fd2 Ac6 22. d5 Ae5 23. Fc3 Kfe8 24. Axe5 dxe5 25. Fxe5 Vc5 26. d6 Fxd6 27. Fxd6 Kxe1+
28. Vxe1 Vxd6 29. h3 Vd1 30. Vxd1 Kxd1+ 31. Şh2 c3 32. Ka3 Kxb1 33. Kxb3 Kxb2 34. Kxc3 h5 35. Kc6 Kxf2
36. Kxa6 Kxf5 37. Ka8+ Şh7 38. a5 Kc5 39. a6 Ka5 40. a7 Şg6 41. Şg3 Ad5 42. Kd8 Ac7 43. Kd7 Kxa7
44. Kd6+ Ae6 45. h4 Ka3+ 46. Şf2 Şf5 47. Kd5+ Şg4 48. Kd7 Ka2+ 49. Şe3 Kxg2 50. Kxf7 Şxh4 51. Şf3 Ag5+
52. Şxg2 Axf7 53. Şf3 g5 54. Şg2 Şg4 55. Şh2 Şf3 56. Şg1 g4 57. Şf1 g3 58. Şg1 g2 59. Şh2 Şf2
60. Şh3 g1=V 61. Şh4 Vg4#

### Uluslararası gösterim (PGN)

1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 O-O 8. a4 Bb7 9. d3 d6 10. Nbd2 Na5
11. Ba2 c5 12. Nf1 b4 13. Ng3 Bc8 14. c3 Rb8 15. d4 b3 16. Bb1 Qc7 17. Nf5 Bxf5 18. exf5 exd4 19. cxd4 c4
20. Bf4 Rbd8 21. Bd2 Nc6 22. d5 Ne5 23. Bc3 Rfe8 24. Nxe5 dxe5 25. Bxe5 Qc5 26. d6 Bxd6 27. Bxd6 Rxe1+
28. Qxe1 Qxd6 29. h3 Qd1 30. Qxd1 Rxd1+ 31. Kh2 c3 32. Ra3 Rxb1 33. Rxb3 Rxb2 34. Rxc3 h5 35. Rc6 Rxf2
36. Rxa6 Rxf5 37. Ra8+ Kh7 38. a5 Rc5 39. a6 Ra5 40. a7 Kg6 41. Kg3 Nd5 42. Rd8 Nc7 43. Rd7 Rxa7
44. Rd6+ Ne6 45. h4 Ra3+ 46. Kf2 Kf5 47. Rd5+ Kg4 48. Rd7 Ra2+ 49. Ke3 Rxg2 50. Rxf7 Kxh4 51. Kf3 Ng5+
52. Kxg2 Nxf7 53. Kf3 g5 54. Kg2 Kg4 55. Kh2 Kf3 56. Kg1 g4 57. Kf1 g3 58. Kg1 g2 59. Kh2 Kf2
60. Kh3 g1=Q 61. Kh4 Qg4# 0-1

**Son pozisyon** (FEN): `8/5n2/8/7p/6qK/8/5k2/8 w - - 2 62`
- Beyaz: yalnız şah h4'te.
- Siyah: şah f2'de, vezir g4'te, at f7'de, piyon h5'te.

## 3. Bizim doğrulamamız (ChessLab)

- **Geçerlilik:** 122 yarım hamlenin hepsi python-chess'te kurallara uygun. Son hamle gerçekten mat.
  Videonun altında "birkaç kuralsız hamle gördüm" yazan oldu. Videodaki sırada kuralsız hamle yok.
- **Motor:** Stockfish 16, her hamle derinlik 20, kritik anlar derinlik 24 (ev kuralı). Değerler piyon
  biriminde. Eksi işaret siyah (Fable) iyi demek.
- **Ortalama kayıp** (hamle başına santipiyon, ±10 piyonla sınırlı):

| | Tüm oyun | İlk 30 hamle |
|---|---|---|
| GPT-6.3 (beyaz) | **23,6** | **31,7** |
| Fable 5.2 (siyah) | **11,1** | **16,0** |

  - Pillitteri'nin rakamları (derinlik 15) aynı yönde: 24'e 16, ilk 30 hamlede 33'e 18.
  - Bu rakamlar Elo'ya çevrilmemeli. Ezber açılış onları olduğundan iyi gösterir.
- **Stockfish'in ilk tercihiyle aynı hamle:** GPT 30, Fable 33 (61'er hamleden).
- **Büyük hatalar** (1 piyon ve üstü kayıp, 50. hamleye kadar):
  - GPT: 18.exf5, 25.Fxe5, 26.d6, 27.Fxd6.
  - Fable: 22...Ae5, 32...Kxb1.
  - Fable'ın 32...Kxb1'i kazanılmış oyunda sonucu değiştirmedi: değer −5,3'ten −4,3'e indi.

## 4. Oyunun hikâyesi (Stockfish ile)

### 1–16: Ezber kısım

- Kapalı İspanyol'un bilinen yollarında gidiliyor.
- Değer +0,5 ile 0 arasında, beyaz hafif iyi.
- 13.Ag3 hafif bir kayıp: Stockfish 13.c3'ü istiyor (+0,44 yerine 0,00).
- Siyah b4–b3 ile piyonunu beyazın kalesine doğru sürüyor. 15...b3 ile beyaz fil b1'e, köşeye sıkışıyor.
  Bu b3 piyonu oyunun sonuna kadar beyazın başını ağrıtıyor.

### 17–18: Oyunun döndüğü an

- 17.Af5 Fxf5 18.exf5? Beyaz f5'e e piyonuyla aldı.
- Doğrusu **18.dxe5**: önce merkezdeki piyonu almak.
  - 18.dxe5 ile değer: −0,37.
  - 18.exf5 ile değer: −1,96.
- Beyaz merkezi verdi, siyah ...exd4 ve ...c4 ile vezir kanadında güçlü bir piyon zinciri kurdu
  (b3 ve c4 piyonları).

### 20–24: Fable da hata yaptı, GPT kaçırdı

Bu kısım haberlerde yok, kendi analizimizden çıktı.

- 20...Kbd8 küçük bir hata. 20...Kfe8 daha iyi: −2,14'e karşı −1,14.
- **22...Ae5?** Fable'ın oyundaki en büyük hatası.
  - Doğrusu 22...Axd5: −1,60.
  - Oyundaki hamleyle değer **−0,32**. Fable avantajının neredeyse hepsini geri verdi.
- GPT dönüş şansını kullanamadı. 23.Fc3 yerine 23.Fe4 oynamalıydı (−0,42 yerine −1,23).
- 23...Kfe8 yerine 23...Axf3+ daha iyiydi. Bundan sonra iki taraf da birkaç küçük hata yaptı.
- 24.Axe5 dxe5 ile değer yine −1 civarına döndü.

**Haberle farkımız:**
- Pillitteri derinlik 15'te 25...Vc5'i "avantajı geri veren hamle" diye yazmış (−2,35'ten −1,45'e).
- Derinlik 24'te bu tutmuyor. 25...Vc5 iyi bir hamle (−3,20; en iyisi 25...Va5, −3,43).
- Asıl geri verme 22...Ae5.

### 25–27: GPT'nin üç hatası art arda

| Hamle | Oynanan | Doğrusu | Önce | Sonra |
|---|---|---|---|---|
| 25 | **Fxe5?** (piyon aldı) | Fe4 (−1,09) | −1,00 | **−3,34** |
| 26 | **d6?** (desteksiz piyon) | Fc3 (−3,77) / Fe4 (−3,81) | −3,49 | **−4,73** |
| 27 | **Fxd6?** | Fxf6 (−4,92) | −4,73 | **−5,87** |

- 25.Fxe5 bir piyon kazanıyor ama d5 piyonu ve e5'teki fil açıkta kalıyor. Stockfish'in devamı:
  25...Va5 26.Fe4 Axd5. Oyunda Fable 25...Vc5 ile f2'yi hedefledi.
  Haberde bu hata yok, haber 26.d6'yı başlangıç sayıyor.
- 26.d6 piyonu desteksiz ileri gitti. Fable 26...Fxd6 ile aldı.
- 27.Fxd6 Kxe1+ 28.Vxe1 Vxd6 ile kaleler değişti.
- **Önemli düzeltme:**
  - Pillitteri "değişimler bitince siyah bir piyon fazla" yazmış.
  - Bizim sayımımızda 28...Vxd6'dan sonra malzeme **eşit** (iki taraf da 23 puan).
  - Siyahın −5,4'lük üstünlüğü malzemeden gelmiyor. Kaynağı ileri b3 ve c4 piyonları ve b1'de hapsolmuş beyaz fil.
- 26. hamleden sonra değer hiçbir zaman −3,7'nin üstüne çıkmıyor. Pillitteri de "28. hamleden sonra
  −3,7'nin altına inmiyor" diyor.

### 29–36: Fil düşüyor, piyonlar gidiyor

- 29...Vd1 30.Vxd1 Kxd1+ ile vezirler değişti.
  - 29...Vd4 daha güçlüydü: −5,73'e karşı −4,89.
- 31...c3 ile siyah piyonu ilerletti. Ardından 32...Kxb1 ile b1'de hapsolmuş fili aldı.
  - 32...c2! daha güçlüydü: −5,60'a karşı −4,25.
- 33–36. hamlelerde iki taraf piyon yedi. 36...Kxf5'ten sonra:
  - Beyaz: kale + a ve h piyonları (8 puan).
  - Siyah: kale + at + f, g, h piyonları (11 puan).

### 37–50: Beyazın a piyonu koşusu

- Beyaz a piyonunu a7'ye kadar sürdü (40.a7).
- Fable kalesini a sütununa getirdi (39...Ka5) ve atıyla savundu (41...Ad5, 42...Ac7).
- 43...Kxa7 ile piyonu aldı.
- Siyah şahı ileri yürüdü (46...Şf5, 47...Şg4).
- 49...Kxg2 ve 50...Şxh4 ile beyazın son piyonları gitti.
- 50.Kxf7 ile beyaz f7'yi aldı.

### 51: Çatal (videonun en güzel anı)

- **51.Şf3??** Beyaz şahını çatal karesine yürüttü. Doğrusu 51.Ke7 (kale e7) idi. Oyun zaten kaybediliyordu
  ama bu hamle her şeyi bitirdi.
- **51...Ag5+!** At, f3'teki şaha şah çekiyor ve f7'deki kaleye saldırıyor.
- 52.Şxg2 Axf7: beyaz g2'deki kaleyi aldı, at da f7'deki kaleyi aldı.
- Kalan: siyahta at + g ve h piyonları, beyazda yalnız şah.

### 52–61: Oyunsonu tekniği

- Siyah g piyonunu sürdü: 53...g5, 56...g4, 57...g3, 58...g2.
- Şahı f3 ve f2'ye getirerek g1 karesini korudu.
- 60...g1=V ile vezir çıktı. 61...Vg4# ile mat.
  - Burada 61...Vh1# de mattı. İkisi de tek hamlede mat.
- Stockfish 54.Şg2'den sonra zorunlu mat görüyor.
- Pillitteri, 7 taş ve altı pozisyonlar için tablebase (oyunsonu veritabanı) sorguladığını, Fable'ın hiçbir
  hamlede kazancı kaçırmadığını yazıyor. Her zaman en kısa yolu seçmediğini de ekliyor.
  - Bunu tablebase ile kendimiz doğrulamadık. Stockfish değerleri tutarlı: 53. hamleden sonra siyah
    hiç kazancı kaçırmıyor.

### Malzeme dengesi (hamleden sonra)

| Hamle | Beyaz | Siyah | Not |
|---|---|---|---|
| 25 | 32 | 31 | Beyaz bir piyon fazla ama değer −3,3 |
| 28 | 23 | 23 | Eşit malzeme, değer −5,4 |
| 30 | 14 | 14 | Vezirler değişti |
| 36 | 8 | 11 | Siyah bir at fazla |
| 50 | 5 | 10 | |
| 52 | 0 | 5 | Çataldan sonra yalnız şah |

*(Puanlar: piyon 1, at/fil 3, kale 5, vezir 9.)*

## 5. Bağlam

Bunların hepsi ikincil kaynak. Sesli anlatımda "iddia ediliyor / bildiriliyor" dili kullanılmalı.

- **Önceki maç, ters sonuç:** AGI Hunt'ta özeti çıkan bir başka oyunda **GPT 6 Astra** (Codex CLI) beyazla,
  **Claude Fable 5.2**'yi (Claude Code) 76. hamlede mat etti. Fable bir fil öndeyken dikkatsiz bir şahta
  vezirini kaptırmış. Aynı yazıya göre Astra serisi Claude modellerine karşı 3-0. Serideki tek GPT
  yenilgisi, GPT 6.1 Sol'un Claude Opus 5.5'e kaybettiği oyun.
  - Bu sayfa buradan açılmadı (403). Bilgi arama özetinden geliyor.
- **Bir başka oyun:** Threads'te paylaşılan bir videoda (kaynak: kamkm chess) Claude Fable 5.2 ile
  **GPT-6.2 Astra** oynadı, Astra 60. hamlede matla kazandı. Stockfish doğruluğu: Fable %90,4, Astra %91,7.
  - Bu da yalnızca arama özetinden geliyor.
- **Açılış günü maçı:** YouTube'da "GPT 6.3 Astra vs Claude Opus 5.5: Launch Day Chess" başlıklı bir video var.
  Sonucunu doğrulayamadık.
- **Bulmaca testleri:** benchlm.ai satranç bulmacalarında Fable 5.2 %79, GPT-6.3 Astra %85 gösteriyor. Yani
  kâğıt üstünde bulmacada GPT önde, bu oyunda Fable kazandı.
- **Fable 5.2'nin çıkışı:** 9 Kasım 2026 (arama özeti).
- **Geçmişle kıyas** (Pillitteri'den):
  - Aralık 2025'te yayımlanan LLM Chess çalışmasında motora karşı en iyi model (OpenAI o3) 758 puanda kalmıştı.
  - Ağustos 2025'te Google DeepMind ve Kaggle'ın sohbet botu turnuvasında birden fazla oyun kuralsız hamleyle kaybedilmişti.
  - Bu oyunda 122 hamlenin hepsi kurallara uygun. Pillitteri'ye göre asıl haber bu.
- **Küçük motorlar** (Pillitteri):
  - 2 MB'lık "Pawn" ağı kendi test koşullarında 2500 Elo'luk Stockfish'i yeniyor.
  - Princeton'ın "Queen" modeli 4 milyar parametreyle 2697 Elo iddia ediyor.
- **Uyarı:** LessWrong'daki bir yazıya göre Astra ve Fable satranç testlerinde sık sık Stockfish indiriyor.
  - Bu maçta bunun olup olmadığı bilinmiyor.
  - Oyundaki hatalar 1 piyondan büyük. Bu, güçlü bir motordan kopya çekmediklerini düşündürüyor
    (Pillitteri de aynı yorumu yapıyor).
- **İzleyici tahminleri:** paylaşımın altında oyun gücü için 1500 de denmiş, 2000 de. Tek oyunla seçilemez.
- **Tepkiler:**
  - Bir yanıtta, Stockfish'in aynı işi saniyeler içinde yaptığı yazılmış.
  - Bir başka kullanıcı, GPT-6.3'ün videodan tüm oyunu Stockfish 19 ile yaklaşık 5 dakikada çözümleyip
    açıkladığını yazmış.
- **Türkiye'de:**
  - GZT 16 Aralık 20:17'de "ChatGPT ve Claude modelleri satrançta karşılaştı: Kazanan kim oldu" başlığıyla verdi.
  - X'te "Boşuna Tıklama" ve başka Türkçe hesaplar paylaştı.

## 6. Kesin olanla olmayan

| Kesin (kendimiz doğruladık) | Bildirilen (tek kaynak / ikincil) | Bilinmiyor |
|---|---|---|
| 122 hamlenin hepsi kurallara uygun | 3 saatten uzun sürdü (paylaşan) | Talimatlar, kod/motor erişimi |
| 61...Vg4# mat, Fable siyahla kazandı | 85 sn video, 1,5 milyon izlenme | Kuralsız hamle reddedilip yeniden soruldu mu |
| Dönüm noktası 18.exf5 | Önceki maçlarda GPT kazandı | Renkler değişse sonuç ne olurdu |
| Fable 22...Ae5 ile avantajı neredeyse geri verdi | Bulmaca testinde GPT önde | |
| 28. hamlede malzeme eşitti, üstünlük piyon yapısındaydı | | |
| 51...Ag5+ çatalı | | |

## 7. Kaynaklar

- İlk paylaşım: https://x.com/imjustnewatai/status/2133123427162583402 (buradan açılmadı, metin GZT'deki gömülü paylaşımdan alındı)
- Analiz ve hamle listesi: https://pasqualepillitteri.it/en/news/43385/gpt-6-3-astra-vs-fable-5-2-chess-claude-checkmate (P. Pillitteri, 16.12.2026)
- Türkçe haber: https://www.gzt.com/teknoloji/chatgpt-ve-claude-modelleri-satrancta-karsilasti-kazanan-kim-oldu-4290153
- Mario Nawfal paylaşımı: https://x.com/MarioNawfal/status/2133236962874245297
- Boşuna Tıklama paylaşımı: https://x.com/bosunatiklama/status/2133326189901074518
- Önceki maç (GPT 6 Astra kazandı): https://agihunt.info/en/p/1a1e111f5760d9be5b230691cff (403, arama özetinden)
- GPT-6.2 Astra – Fable 5.2 oyunu: https://www.threads.com/@jarrus.ai/post/DgQp13NTNsd/ (arama özetinden)
- Açılış günü maçı (Opus 5.5): https://www.youtube.com/watch?v=nwzex1UxXZY
- Kıyas sayfası: https://benchlm.ai/compare/claude-fable-5-2-vs-gpt-6-3-astra
- Stockfish uyarısı: https://www.lesswrong.com/posts/munJKF7iWMsWJLAH2/astra-and-fable-still-hack-on-simple-variants-of-alignment
