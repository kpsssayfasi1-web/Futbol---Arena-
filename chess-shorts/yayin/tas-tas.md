# YouTube yükleme bilgileri: tas-tas

Video: `chesslab-video/out/tt.mp4` (8:03, yatay 1920x1080) · Yayın: 25 Aralık 2026 Cuma 18:00 · Kapak: ChatGPT ile, aşağıdaki A/B prompt'larıyla

**Ses:** kanal sahibinin ElevenLabs kaydı (tek dosya), araya boşluk eklenmeden kullanıldı; 10 uzun duraksama sessiz yerinden kısaltıldı.

Müzik kodla bestelenir (`audio/music_rekabet.py`, `saat_arena_sakin`), telifsizdir. Bitiş ekranı yok; ortada bir kez sessiz
"CHESSLAB · ABONE OL" etiketi var.

## Başlık önerileri

1. Stockfish'i Taş Taş Soyduk: Nerede Kırılıyor?  _(yayın planındaki başlık)_
2. Stockfish kaç taş eksikken kaybetmeye başlıyor? 100 maçlık deney
3. İki at, iki fil eksik ve yine de mat: 100 maçlık Stockfish deneyi | Chesslab

## Açıklama

```
Stockfish'in taşlarını tek tek alıyoruz ve her basamakta on maç oynatıyoruz. Bir at eksikken on maçın hepsini kazanıyor. Dördüncü taşta kırılıyor. O basamaktaki tek galibiyet ise vezir fedasıyla geliyor.

Deney nasıl yapıldı: beyaz Stockfish 16, tam güç, derinlik 18. Siyah Stockfish 16, beceri 5, derinlik 10. On basamak, basamak başına on maç, toplam 100 maç. Hiçbir maç seçilmedi ya da tekrarlanmadı. On maç küçük bir örnektir; aynı deney yeniden yapılırsa puanlar biraz oynayabilir.

Sonuçlar (10 maçta puan):
Bir at eksik: 10
İki at eksik: 9,5
İki at, bir fil eksik: 6,5
İki at, iki fil eksik: 2
Bir kale daha eksik: 0
İki kale daha eksik: 0
Yalnız şah ve piyonlar: 0
Yalnız vezir eksik: 8,5
Üç taş ve bir piyon eksik: 6,5
Üç taş ve iki piyon eksik: 3

Bölümler:
0:00 Dört taş eksik ve vezir fedası
0:36 −1: Bir at eksik
1:42 −2: İki at eksik
2:43 −3: Üç taş eksik
3:50 Yalnız vezir eksik
4:51 −4: Kırılma noktası
5:58 −5, −6, −7: Merdivenin dibi
6:48 Dört taş eksikken gelen tek galibiyet

#satranç #chess #chesslab #stockfish #satrançmotoru
```

## Hashtag'ler

```
#satranç #chess #chesslab #stockfish #satrançmotoru
```

## Etiketler

```
chesslab, satranç, stockfish, stockfish deney, handikap maçı, eksik taşla satranç, satranç motoru, vezirsiz stockfish, stockfish yeniliyor mu, stockfish piece odds, chess engine, satranç deneyi, kaç taş eksik, chess experiment, chess
```

## Sabitlenecek yorum

```
100 maçın puanları: −1 taş 10 · −2 taş 9,5 · −3 taş 6,5 · −4 taş 2 · −5, −6 ve −7 taş 0. Yalnız vezir eksikken 8,5. Beyaz Stockfish 16 (derinlik 18), siyah Stockfish 16 (beceri 5, derinlik 10). ♟️
```

## Kapak prompt'ları

ChatGPT'ye `branding/kapak-referans.jpg` (görsel 1) ve `branding/kapak-logo.png` (görsel 2) ile birlikte verilir.

### A: "KAÇ TAŞTA KIRILIR?"

```
Create a YouTube thumbnail, 16:9, 1280x720, in exactly the same style as the attached
reference thumbnail (image 1). Keep its look: glossy 3D Pixar-style render, deep navy background, warm golden
light burst behind the title, high contrast, saturated colors.

MASCOT (same character as the reference, do not change his identity): a cartoon young man with big curly dark
brown hair, thick black round glasses, big brown eyes, thick dark eyebrows, rosy cheeks, wearing a forest-green
hoodie with white drawstrings and a small white chess-knight emblem on the chest. Place him on the LEFT, about
40% of the frame, chest-up, cut off by the bottom edge.
Expression and pose: curious and slightly worried, one hand on his chin, looking at the board.
He holds one white chess knight in the other hand, as if he has just taken it off the board.

TITLE (Turkish, all caps, spelled exactly like this, keep the dotted İ and Turkish letters):
line 1: "KAÇ TAŞTA"  line 2: "KIRILIR?"
Position: top center-right, stacked and centered, tilted slightly upward (about 4 degrees counter-clockwise).
Extra-bold rounded geometric sans-serif letters with a thick dark navy outline, 3D extrusion and drop shadow.
"KIRILIR?" is the widest, most prominent line, in a red-orange gradient; the other line is white.
No other text anywhere except the title and the logo.

HERO SCENE (bottom right, opposite the mascot): a glossy chessboard with navy blue and cream squares in a dark wooden frame,
seen from a low side angle, front edge slightly blurred (depth of field). A tall white king and a white queen stand on
the board with several empty, faintly glowing red squares beside them where pieces are missing. A full row of black pieces
stands far behind, slightly blurred. No crowns or faces on the pieces.
Real 8x8 board, correct square colors. The title and the mascot must not cover the hero piece.

LOGO: Put the attached logo (image 2) in the bottom-right corner exactly as it is: white knight icon, thin
vertical white line, the word "CHESSLAB" as one word, a small crown with thin lines under it. Do not redraw,
recolor, restyle or misspell it. Width about 21% of the thumbnail, small margin from the edges.

Keep the lighting and look of the reference. Layout for this thumbnail: mascot left, title top center-right,
hero scene bottom right, logo bottom-right. Nothing covers the mascot's face, the hero piece or the logo.
At most these three main elements.
```

### B: "4 TAŞ EKSİK KAZANDI"

```
Create a YouTube thumbnail, 16:9, 1280x720, in exactly the same style as the attached
reference thumbnail (image 1). Keep its look: glossy 3D Pixar-style render, deep navy background, warm golden
light burst behind the title, high contrast, saturated colors.

MASCOT (same character as the reference, do not change his identity): a cartoon young man with big curly dark
brown hair, thick black round glasses, big brown eyes, thick dark eyebrows, rosy cheeks, wearing a forest-green
hoodie with white drawstrings and a small white chess-knight emblem on the chest. Place him on the RIGHT, about
40% of the frame, chest-up, cut off by the bottom edge.
Expression and pose: wide-eyed surprise, mouth slightly open, pointing at the board with one hand.
Hands empty.

TITLE (Turkish, all caps, spelled exactly like this, keep the dotted İ and Turkish letters):
line 1: "4 TAŞ EKSİK"  line 2: "KAZANDI"
Position: top center-left, stacked and centered, tilted slightly upward (about 4 degrees counter-clockwise).
Extra-bold rounded geometric sans-serif letters with a thick dark navy outline, 3D extrusion and drop shadow.
"4 TAŞ EKSİK" is the biggest line, in a golden yellow gradient; the other line is white.
No other text anywhere except the title and the logo.

HERO SCENE (bottom left, opposite the mascot): a glossy chessboard with navy blue and cream squares in a dark wooden frame,
seen from a low side angle, front edge slightly blurred (depth of field). A large glossy white queen stands right next
to a tall black king in the corner of the board; the king stands upright on a glowing red square and is NOT toppled. One white
rook stands on the same file behind the queen. Four empty, faintly glowing squares are visible on the near edge.
Real 8x8 board, correct square colors. The title and the mascot must not cover the hero piece.

LOGO: Put the attached logo (image 2) in the bottom-left corner exactly as it is: white knight icon, thin
vertical white line, the word "CHESSLAB" as one word, a small crown with thin lines under it. Do not redraw,
recolor, restyle or misspell it. Width about 21% of the thumbnail, small margin from the edges.

Keep the lighting and look of the reference. Layout for this thumbnail: mascot right, title top center-left,
hero scene bottom left, logo bottom-left. Nothing covers the mascot's face, the hero piece or the logo.
At most these three main elements.
```
