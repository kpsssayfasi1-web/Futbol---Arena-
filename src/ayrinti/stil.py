"""Kanalın görsel kimliği: boyutlar, tema (renkler + yazı tipleri).

Seçili tema marka/tema.json dosyasında yazar ({"tema": "<ad>"}).
Önizleme için AYRINTI_TEMA ortam değişkeni bunu geçersiz kılar.
Renk adları görevi anlatır (ZEMIN, VURGU, METIN …), böylece tema değişince
sahne kodu değişmez.
"""
from __future__ import annotations

import functools
import json
import os

import skia

KOK = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MARKA = os.path.join(KOK, "marka")

W, H, FPS = 1920, 1080, 30

# Yazı tipi tanımı: (dosya, {eksen: değer})  — değişken yazı tiplerinden sabit örnek üretilir
_MODERN_FONT = dict(
    baslik=("Archivo.ttf", {"wght": 800, "wdth": 112}),
    baslik_kalin=("Archivo.ttf", {"wght": 900, "wdth": 125}),
    metin=("Inter.ttf", {"wght": 450, "opsz": 24}),
    metin_yari=("Inter.ttf", {"wght": 600, "opsz": 28}),
    metin_kalin=("Inter.ttf", {"wght": 800, "opsz": 32}),
    vurgulu=("Inter.ttf", {"wght": 700, "opsz": 32}),
)

TEMALAR = {
    "gece": {
        "ad": "Gece Atlası (lacivert + altın; Archivo + Inter)",
        "renk": dict(ZEMIN="#0E1823", VURGU="#E9A23B", METIN="#F2EADB", IKINCIL="#E05A47",
                     DENIZ="#1A2D3F", KARA="#E6DCC6", SINIR="#8F8573", YUZEY="#1C2B3A",
                     METIN_ACIK="#9FB0BF", AHSAP="#B98A5E", AHSAP_KOYU="#8A6240",
                     CIZGI="#F2EADB", LOGO="#E9A23B", ETIKET_YAZI="#0E1823"),
        "font": _MODERN_FONT,
        "harf_araligi": 2,
    },
    "modern": {
        "ad": "Modern Kâğıt (kırık beyaz + petrol + mercan; Archivo + Inter)",
        "renk": dict(ZEMIN="#F3EFE6", VURGU="#E4572E", METIN="#14303A", IKINCIL="#0F6E6E",
                     DENIZ="#A9CFCB", KARA="#FFFDF8", SINIR="#B5C2BE", YUZEY="#E4DED1",
                     METIN_ACIK="#5C7A83", AHSAP="#C79A6B", AHSAP_KOYU="#8F6A47",
                     CIZGI="#14303A", LOGO="#14303A", ETIKET_YAZI="#FFFFFF"),
        "font": _MODERN_FONT,
        "harf_araligi": 2,
    },
}


def _secili() -> str:
    if os.environ.get("AYRINTI_TEMA"):
        return os.environ["AYRINTI_TEMA"]
    yol = os.path.join(MARKA, "tema.json")
    if os.path.exists(yol):
        return json.load(open(yol, encoding="utf-8"))["tema"]
    return "modern"


TEMA_ADI = _secili()
TEMA = TEMALAR[TEMA_ADI]
_R = TEMA["renk"]
ZEMIN, VURGU, METIN, IKINCIL = _R["ZEMIN"], _R["VURGU"], _R["METIN"], _R["IKINCIL"]
DENIZ, KARA, SINIR, YUZEY = _R["DENIZ"], _R["KARA"], _R["SINIR"], _R["YUZEY"]
METIN_ACIK, AHSAP, AHSAP_KOYU = _R["METIN_ACIK"], _R["AHSAP"], _R["AHSAP_KOYU"]
CIZGI, LOGO_RENK, ETIKET_YAZI = _R["CIZGI"], _R["LOGO"], _R["ETIKET_YAZI"]
HARF_ARALIGI = TEMA["harf_araligi"]
# Işık ve gölge tonları: her temada aynı; renkleri açmak/koyulaştırmak için karıştırılır.
ISIK, GOLGE = "#FFFFFF", "#000000"


def renk(hex_: str, alfa: float = 1.0) -> int:
    hex_ = hex_.lstrip("#")
    r, g, b = int(hex_[0:2], 16), int(hex_[2:4], 16), int(hex_[4:6], 16)
    return skia.Color(r, g, b, max(0, min(255, round(alfa * 255))))


def rgb(hex_: str) -> tuple[int, int, int]:
    hex_ = hex_.lstrip("#")
    return int(hex_[0:2], 16), int(hex_[2:4], 16), int(hex_[4:6], 16)


def koyu_tema() -> bool:
    r, g, b = rgb(ZEMIN)
    return (0.299 * r + 0.587 * g + 0.114 * b) < 128


def _ornek_dosya(dosya: str, eksen: dict) -> str:
    """Değişken yazı tipinden sabit örnek (önbellekli)."""
    kaynak = os.path.join(MARKA, "fonts", dosya)
    if not eksen:
        return kaynak
    ek = "-".join(f"{k}{v}" for k, v in sorted(eksen.items()))
    hedef = os.path.join(MARKA, "fonts", "static", f"{os.path.splitext(dosya)[0]}-{ek}.ttf")
    if not os.path.exists(hedef):
        from fontTools.ttLib import TTFont
        from fontTools.varLib import instancer
        os.makedirs(os.path.dirname(hedef), exist_ok=True)
        f = TTFont(kaynak)
        gecerli = {a.axisTag for a in f["fvar"].axes} if "fvar" in f else set()
        instancer.instantiateVariableFont(f, {k: v for k, v in eksen.items() if k in gecerli}).save(hedef)
    return hedef


@functools.lru_cache(maxsize=None)
def yazi_tipi(ad: str) -> skia.Typeface:
    if ad == "italik":
        ad = "vurgulu"
    dosya, eksen = TEMA["font"][ad]
    yol = _ornek_dosya(dosya, eksen)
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
