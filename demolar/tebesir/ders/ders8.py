"""Aynı ders; krem tahtada renkli tahta kalemi. Ton: TON=kirik|krem|kum|gri"""
import os, ders4 as _d
from ders4 import W, H, SURE, ZAMAN, KAMERA, ANLATIM, CUBUK
from krem import KremTahta, cevir
KALEM = True; TON = os.environ.get('TON', 'krem')


def plan(): return _d.plan(cevir, vasa_kat=1, borda=True)
def zemin(): return KremTahta(W, H, 3, TON)
