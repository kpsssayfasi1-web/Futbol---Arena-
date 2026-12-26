# Taş setleri: kaynak ve lisans

Hepsi Lichess'in açık kaynak deposundan (lichess-org/lila, `public/piece/`) alındı; ticari kullanıma izin veren lisanslar.

| Set | Tasarımcı | Lisans |
|---|---|---|
| cburnett | Colin M.L. Burnett | GPLv2+ |
| merida | Armando Hernandez Marroquin | GPLv2+ |
| chessnut | Alexis Luengas | Apache 2.0 |
| mpchess | Maxime Chupin | GPLv3+ |
| celtic | Maurizio Monge (github.com/maurimo/chess-art) | MIT |

Celtic için `renderer/board.js` (PIECE_TUNING) piyonu biraz küçük, siyah taşları koyu çizer: piyon ile fil karışmasın,
siyah taşlar koyu karelerde net görünsün. Celtic SVG dosyalarının kendisi değiştirilmedi.

Merida'nın siyah fil, at, vezir, şah ve kalesinde beyaz parlama katmanının opaklığı %40'a indirildi
(`stop-opacity=".4"`, 8 Aralık 2026): özgün hâlinde siyah şah ve vezir neredeyse beyaz görünüyordu. GPLv2+ değişikliğe izin verir.

MIT lisansı (celtic): Copyright (c) Maurizio Monge. Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files, to deal in the Software without restriction, including the
rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies, subject to the condition that
the above copyright notice and this permission notice are included in all copies or substantial portions of the
Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.
