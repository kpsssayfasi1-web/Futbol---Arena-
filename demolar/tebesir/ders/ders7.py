"""Aynı ders; koyu gri tahta üstünde parlak tahta kalemi."""
import ders4 as _d
from ders4 import W, H, SURE, ZAMAN, KAMERA, ANLATIM, CUBUK
from parlak import GriTahta, GRI, cevir as _cevir
KALEM = True


def cevir(h, bolum='', kume=1): return _cevir(h, bolum, kume, GRI)


def plan(): return _d.plan(cevir, vasa_kat=1)  # opak kalemde ikinci kat gölge gibi durur


def zemin(): return GriTahta(W, H, 3)  # yepyeni tahta
