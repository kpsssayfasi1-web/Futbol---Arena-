"""Aynı ders; koyu gri tahta üstünde parlak tahta kalemi."""
import ders4 as _d
from ders4 import W, H, SURE, ZAMAN, KAMERA, ANLATIM, CUBUK
from parlak import GriTahta, GRI, cevir as _cevir
from harf import yaz
KALEM = True


def cevir(h, bolum='', kume=1): return _cevir(h, bolum, kume, GRI)


def plan(): return _d.plan(cevir, vasa_kat=1)  # opak kalemde ikinci kat gölge gibi durur


def zemin():
    T = GriTahta(W, H, 3); T.eski_ders([cevir(h) for h in yaz('E = mgh', 800, 2700, 330, 'mavi', kal=40, tohum=2) + yaz('ders 4', 2200, 3800, 300, kal=40, tohum=4) + yaz('12 x 7 = 84', 600, 5400, 300, 'kirmizi', kal=40, tohum=7)]); return T
