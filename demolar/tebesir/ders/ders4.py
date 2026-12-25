"""ders2 ile aynı ders ve zaman; temiz tebeşir. Tahta yanlardan geniş: son kadrajda alt %20 Shorts yazılarına boş kalır."""
import ders2 as _d
from ders2 import H, SURE, ZAMAN, ANLATIM, CUBUK, UST
from temiz import TemizTahta, cevir
from harf import yaz, ok
YAN = 300; W = _d.W + 2 * YAN
KAMERA = [(t, x + YAN, y, w) for t, x, y, w in _d.KAMERA]
for i, x, w in ((-6, 2510, 1.0), (-5, 2510, 1.0), (-4, 1690, 1.17), (-3, 1690, 1.17)): KAMERA[i] = (KAMERA[i][0], x + YAN, KAMERA[i][2], KAMERA[i][3] * w)  # 'su' yazısı kenara değmesin
KAMERA[-2:] = [(t, W / 2, 50 + UST + 6933 / 2, w) for (t, *_), w in zip(KAMERA[-2:], (W - 2, W - 2))]


def plan(cevir=cevir, vasa_kat=2, borda=False):
    B = _d.plan(); yeni = dict(vasa=yaz('Vasa', 2660, 1190, 300, kal=70, orta=True, tohum=9, kat=vasa_kat), az=yaz('az taş', 880, 5215, 200, 'sari', kal=48, orta=True, tohum=11) + ok([(385, 5150), (420, 4950), (650, 4822)], 44, 'sari', 85, 34),
        su=yaz('su', 3090, 4850, 210, 'mavi', kal=50, orta=True, tohum=16),
        giren=ok([(3250, 4190), (3090, 4180), (2895, 4318)], 48, 'mavi', 90, 35))
    for ad, L in yeni.items():
        for h in L: h.y = h.y + UST
        B[ad] = L
    for h in sum(B.values(), []): h.x = h.x + YAN
    return {ad: [cevir(h, ad, i) for h in L if borda or h.ad != 'dolgu'] for i, (ad, L) in enumerate(B.items(), 1)}  # borda içi tarama küçük ölçekte leke olur


def zemin():
    T = TemizTahta(W, H, 3); T.eski_ders(yaz('E = mgh', 800, 2700, 330, kal=40, tohum=2, net=0) + yaz('ders 4', 2200, 3800, 300, kal=40, tohum=4, net=0) + yaz('12 x 7 = 84', 600, 5400, 300, kal=40, tohum=7, net=0)); return T
