# Ediz Gürel – Gukesh D., FIDE Grand Swiss 2025, 7. tur (araştırma notu)

Uzun video senaryosu: `chesslab-video/senaryo/gurel_gukesh.py`. Bu dosya senaryodaki her olgunun kaynağıdır.

## Kayıt

* Hamleler: `chess-shorts/pgn/gurel-gukesh-2025.pgn` (Lichess yayını, round-7/xtmbmvSP/HNmvWspp).
  Semerkant, 11 Eylül 2025, B12 Caro-Kann, ilerleme varyantı, Tal varyantı (4.h4 h5). 52. Kb1, 1-0 (siyah terk).
* Değerler: `gurel-gukesh-analiz.json`, Stockfish 16, derinlik 22, her yarım hamle (beyaz gözünden, santipiyon).
* Saatler: kayıttaki `[%clk]` değerleri (hamleden sonra kalan süre).

## Süre kontrolü (chess.com 5., 6., 7. tur haberleri)

"100 minutes/40 moves + 50 min/20 + 15 min, with a 30-second increment from move 1". Turnuva 4–15 Eylül 2025,
11 tur, Semerkant. 7. tur 11 Eylül Perşembe.

## Bağlam (chess.com)

* 7. tur: Gukesh "lost a topsy-turvy third game in a row, to another 16-year-old, Turkish GM Ediz Gurel".
  "For a second day in a row, Gukesh got involved in a pawn race where his opponent emerged on top."
  Gukesh 2767, Gürel 2631 (fark 136).
* 5. tur: Gukesh, Abhimanyu Mishra'ya (16, 2611) yenildi; Mishra "the youngest player ever to defeat a reigning
  champion in a game of classical chess".
* 6. tur: Gukesh (beyaz), Nikolas Theodorou'ya (Yunanistan, 2646) yenildi.
* "Gukesh's decision to play the Grand Swiss despite not needing to has backfired, so far."
* Gürel'in maç sonrası sözleri: "a crazy tough game." … "I actually blundered at some point and I got very miserable
  and I didn't see a move. And then I thought my position was very bad, but I just thought I had to give my best,
  maybe he makes some mistake and I just pull things through, and luckily it happened!"
  Videodaki çeviriler: "pozisyonumun çok kötü olduğunu düşündüm", "bir hata yaptım, bir hamleyi görmedim",
  "belki o da hata yapar dedim". Videoda hatanın hangi hamle olduğunu Ediz söylemiyor; 27. Vd1 Stockfish'e göre
  beyazın oyundaki tek büyük hatası (+1,15 → −1,23) ve Lichess kaydında da "??".
* Gukesh Aralık 2024'te 18 yaşında dünya şampiyonu oldu (tarihin en genç dünya şampiyonu).
* Grand Swiss'te ilk iki oyuncu Adaylar Turnuvası'na katılır.
* Kullanılmayan iddia: "görevdeki dünya şampiyonunu yenen ilk Türk" (yalnızca tek bir Türk haber kaynağında; İngilizce
  kaynakta doğrulanamadı, videoda söylenmiyor).

## Stockfish bulguları (derinlik 22, beyaz gözünden)

| Yarım hamle | Hamle | Önce → sonra | Not |
|---|---|---|---|
| 24 | 12... Vxb2 | +0,29 → +0,40 | Stockfish'in ilk tercihi ("zehirli piyon" alındı, hata değil) |
| 52 | 26... Ke4 | +0,75 → +1,15 | en iyi 26... Şb7; Ediz önde |
| 53 | 27. Vd1?? | +1,15 → −1,23 | en iyi 27. Kc3; 27... Aa5 b3'teki kaleye saldırır, kale kaçınca a4–d1 çaprazında vezirler değişir |
| 80 | 40... Kd3?? | −0,30 → +1,21 | en iyi 40... Kg4; Gukesh'in saati 1:50'den 1:07'ye (kayıt), 40. hamleden sonra +50 dk |
| 83 | 42. Kf5?! | +1,64 → +0,67 | en iyi 42. Kd6 |
| 91 | 46. g4 | +0,21 → +0,19 | denge |
| 92 | 46... Fxa3?? | +0,19 → +2,32 | en iyi 46... Fxf8; e7'den ayrılan fil f8–a3 çaprazını açar, 47. Fxa3. Gukesh'in saati 13:00 |
| 98 | 49... Kg7?? | +1,61 → +3,60 | |
| 103 | 52. Kb1 | +5,42 → +5,92 | siyah terk eder |

Saat kayıtları: 23. Şg2 sonrası Ediz 1:23:20, 24. Khb1 sonrası 0:59:25 (≈24 dk düşünme). 35. Kxf6 sonrası Ediz 23:34;
35... c5 sonrası Gukesh 6:07; 37... Ae4 2:59; 38... c4 1:46; 39... Axf6 1:50; 40... Kd3 1:07; 41... Fd8 36:59
(1:07 + 50:00 − 14:38 + 0:30, yani 41. hamlede 14 dakikadan fazla düşünme).
Malzeme: 34... Kxd4'ten sonra siyah iki piyon önde; 40. hamlede eşit; 47... Kxh6'dan sonra beyaz fil, siyah iki piyon fazlası.
