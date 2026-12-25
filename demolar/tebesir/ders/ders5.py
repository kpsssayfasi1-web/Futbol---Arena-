"""Aynı ders; siyah cam tahta üstünde parlak tahta kalemi."""
import ders4 as _d
from ders4 import W, H, SURE, ZAMAN, KAMERA, ANLATIM, CUBUK
from parlak import SiyahCam, cevir
from harf import yaz
KALEM = True


def plan(): return _d.plan(cevir, vasa_kat=1)  # opak kalemde ikinci kat gölge gibi durur


def zemin():
    T = SiyahCam(W, H, 3); T.eski_ders([cevir(h) for h in yaz('E = mgh', 800, 2700, 330, 'mavi', kal=40, tohum=2) + yaz('ders 4', 2200, 3800, 300, kal=40, tohum=4) + yaz('12 x 7 = 84', 600, 5400, 300, 'kirmizi', kal=40, tohum=7)]); return T
