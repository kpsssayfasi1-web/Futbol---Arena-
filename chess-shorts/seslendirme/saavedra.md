# Seslendirme metni — VEZİR ÇIKARMAK = HATA?!

Toplam süre: ~82 sn. Her satırı ayrı dosya olarak kaydet:
`vo/saavedra/01.mp3`, `02.mp3` ... Dosyalar varsa video süreleri sese göre otomatik ayarlanır.

| # | Zaman | Ton | Metin |
|---|-------|-----|-------|
| 01 | 0:00.6 | Şaşkın! Nefes alarak, vurgulu. | Vezir çıkarırsan berabere. Kale çıkarırsan kazanırsın! Nasıl mı? |
| 02 | 0:06.1 | Merak uyandıran, hafif yavaş, gizemli. | Yıl bin sekiz yüz doksan beş. Siyahın kalesi var. Beyazın tek umudu, bu küçük piyon. |
| 03 | 0:12.9 | Merak uyandıran, hafif yavaş, gizemli. | Durdur ve düşün. Beyaz ne oynamalı? |
| 04 | 0:17.1 | Heyecanlı, enerjik, sesi yükselt. | Piyon ileri! Vezire tek adım kaldı. |
| 05 | 0:20.3 | Gergin, endişeli, alçak ses. | Ama siyah pes etmiyor. Şah! |
| 06 | 0:23.8 | Merak uyandıran, hafif yavaş, gizemli. | Şah kaçıyor, kale kovalıyor... Şah, kale, şah, kale! |
| 07 | 0:29.1 | Gülümseyerek, sıcak. | Şah c2! Çekecek şah kalmadı. Bitti mi? Hayır! |
| 08 | 0:34.1 | Sinsi, bilmiş bir ton; kısa duraklamalar. | Kale d4! Şeytani bir tuzak. Şimdi vezir çıkarırsa... |
| 09 | 0:39.8 | Heyecanlı, enerjik, sesi yükselt. | c8, vezir! Oyun bitti... değil mi? |
| 10 | 0:43.4 | Şaşkın! Nefes alarak, vurgulu. | Kale c4, şah! Siyah kalesini feda ediyor! |
| 11 | 0:47.6 | Hayal kırıklığı; yavaş ve düşük ton. | Vezir alıyor ve... PAT! Siyah şahın hiç hamlesi yok. Berabere! |
| 12 | 0:53.8 | Merak uyandıran, hafif yavaş, gizemli. | Geri saralım. Saavedra burada bambaşka bir şey gördü. |
| 13 | 0:58.3 | Heyecanlı, enerjik, sesi yükselt. | c8, KALE! Kale çapraz gidemez, yani pat yok. Ve tehdit: kale a8, mat! |
| 14 | 1:06.0 | Gergin, endişeli, alçak ses. | Siyah kalesini a4'e getiriyor. Ama... |
| 15 | 1:10.2 | Heyecanlı, enerjik, sesi yükselt. | Şah b3! Çifte tehdit: ya kale düşer, ya kale c1 mat! Beyaz kazanır! |
| 16 | 1:16.6 | Gülümseyerek, sıcak. | Vezir her zaman en güçlü taş değildir. Daha fazlası için takip et! |

## ElevenLabs komutları (eleven_v4, duygu etiketli)

```
01  [surprised] [dramatically] Vezir çıkarırsan berabere. Kale çıkarırsan kazanırsın! Nasıl mı?
02  [curious] Yıl bin sekiz yüz doksan beş. Siyahın kalesi var. Beyazın tek umudu, bu küçük piyon.
03  [curious] Durdur ve düşün. Beyaz ne oynamalı?
04  [excited] Piyon ileri! Vezire tek adım kaldı.
05  [nervous] Ama siyah pes etmiyor. Şah!
06  [curious] Şah kaçıyor, kale kovalıyor... Şah, kale, şah, kale!
07  [warmly] Şah ce iki! Çekecek şah kalmadı. Bitti mi? Hayır!
08  [mischievously] Kale de dört! Şeytani bir tuzak. Şimdi vezir çıkarırsa...
09  [excited] ce sekiz, vezir! Oyun bitti... değil mi?
10  [surprised] [dramatically] Kale ce dört, şah! Siyah kalesini feda ediyor!
11  [disappointed] Vezir alıyor ve... PAT! Siyah şahın hiç hamlesi yok. Berabere!
12  [curious] Geri saralım. Saavedra burada bambaşka bir şey gördü.
13  [excited] ce sekiz, KALE! Kale çapraz gidemez, yani pat yok. Ve tehdit: kale a sekiz, mat!
14  [nervous] Siyah kalesini a dörde getiriyor. Ama...
15  [excited] Şah be üç! Çifte tehdit: ya kale düşer, ya kale ce bir mat! Beyaz kazanır!
16  [warmly] Vezir her zaman en güçlü taş değildir. Daha fazlası için takip et!
```
