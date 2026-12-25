"""ders2 ile aynı ders, aynı zaman ve kamera; malzeme beyaz tahta ve renkli tahta kalemi."""
import ders2 as _d
from ders2 import W, H, SURE, ZAMAN, KAMERA, ANLATIM, CUBUK
from kalem import BeyazTahta, cevir
from harf import yaz
KALEM = True


def plan(): return {ad: [cevir(h, ad) for h in L] for ad, L in _d.plan().items()}


def zemin():
    T = BeyazTahta(W, H, 3); T.eski_ders([cevir(h) for h in yaz('E = mgh', 500, 2700, 330, 'mavi', kal=40, tohum=2) + yaz('ders 4', 1900, 3800, 300, kal=40, tohum=4) + yaz('12 x 7 = 84', 300, 5400, 300, 'kirmizi', kal=40, tohum=7)]); return T
