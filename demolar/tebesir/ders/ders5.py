"""Aynı ders; yepyeni siyah tahta üstünde parlak tahta kalemi. Kullanıcının son kararı."""
import ders4 as _d
from ders4 import W, H, SURE, ZAMAN, KAMERA, ANLATIM, CUBUK
from parlak import SiyahCam, cevir
KALEM = True


def plan(): return _d.plan(cevir, vasa_kat=1)  # opak kalemde ikinci kat gölge gibi durur


def zemin(): return SiyahCam(W, H, 3)  # yepyeni tahta
