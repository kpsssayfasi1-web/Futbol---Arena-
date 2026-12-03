"""Kanalın sabit görsel kimliği: boyutlar, renkler, yazı tipleri."""
from __future__ import annotations

import functools
import os

import skia

KOK = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MARKA = os.path.join(KOK, "marka")

W, H, FPS = 1920, 1080, 30


def renk(hex_: str, alfa: float = 1.0) -> int:
    hex_ = hex_.lstrip("#")
    r, g, b = int(hex_[0:2], 16), int(hex_[2:4], 16), int(hex_[4:6], 16)
    return skia.Color(r, g, b, max(0, min(255, round(alfa * 255))))


KREM = "#FAEEDD"
BORDO = "#700405"
KAHVE = "#3B2A20"
DENIZ = "#8FA9B8"
HARDAL = "#C9962E"
# Paletten türetilmiş yardımcı tonlar
KARA = "#F4E2C6"        # haritada kara
KARA_KENAR = "#9C8670"  # ülke sınırları
KREM_KOYU = "#EBD9BD"
KAHVE_ACIK = "#7A5E48"
AHSAP = "#A9805A"
AHSAP_KOYU = "#7E5A3C"
DENIZ_KOYU = "#6F8D9E"

FONT_DOSYA = {
    "baslik": "Cinzel-SemiBold.ttf",
    "baslik_kalin": "Cinzel-Bold.ttf",
    "baslik_ince": "Cinzel-Regular.ttf",
    "metin": "Cormorant-Medium.ttf",
    "metin_kalin": "Cormorant-Bold.ttf",
    "metin_yari": "Cormorant-SemiBold.ttf",
    "italik": "Cormorant-MediumItalic.ttf",
}


@functools.lru_cache(maxsize=None)
def yazi_tipi(ad: str) -> skia.Typeface:
    yol = os.path.join(MARKA, "fonts", "static", FONT_DOSYA[ad])
    tf = skia.Typeface.MakeFromFile(yol)
    if tf is None:
        raise FileNotFoundError(yol)
    return tf


@functools.lru_cache(maxsize=None)
def font(ad: str, boyut: float) -> skia.Font:
    f = skia.Font(yazi_tipi(ad), boyut)
    f.setSubpixel(True)
    f.setEdging(skia.Font.Edging.kAntiAlias)
    f.setHinting(skia.FontHinting.kNone)
    return f


def tr_buyuk(s: str) -> str:
    """Türkçe kurallarıyla büyük harf (i→İ, ı→I)."""
    return s.replace("i", "İ").replace("ı", "I").upper()
