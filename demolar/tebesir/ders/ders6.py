"""Aynı ders; net tebeşir: kalemin çizgisi, tebeşirin tanesi."""
import ders4 as _d
from ders4 import W, H, SURE, ZAMAN, KAMERA, ANLATIM, CUBUK
from net import NetTahta, cevir
from harf import yaz


def plan(): return _d.plan(cevir, vasa_kat=1)


def zemin():
    T = NetTahta(W, H, 3); T.eski_ders([cevir(h) for h in yaz('E = mgh', 800, 2700, 330, kal=40, tohum=2) + yaz('ders 4', 2200, 3800, 300, kal=40, tohum=4) + yaz('12 x 7 = 84', 600, 5400, 300, kal=40, tohum=7)]); return T
