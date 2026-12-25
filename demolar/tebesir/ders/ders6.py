"""Aynı ders; net tebeşir: kalemin çizgisi, tebeşirin tanesi."""
import ders4 as _d
from ders4 import W, H, SURE, ZAMAN, KAMERA, ANLATIM, CUBUK
from net import NetTahta, cevir


def plan(): return _d.plan(cevir, vasa_kat=1)


def zemin(): return NetTahta(W, H, 3)  # yepyeni tahta
