"""Poppins Black büyük harfleri → three.js harf dosyası (sinema.js'teki altın "ŞAH MAT").
Kullanım: pip install fonttools && python3 assets/fonts/harf-uret.py"""
import json
from pathlib import Path

from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont

KLASOR = Path(__file__).resolve().parent
HARFLER = "ABCÇDEFGĞHIİJKLMNOÖPQRSŞTUÜVWXYZ0123456789 !?-."


class Kalem(BasePen):
    def __init__(self, set_):
        super().__init__(set_)
        self.o = []

    def _moveTo(self, p):
        self.o += ["m", *p]

    def _lineTo(self, p):
        self.o += ["l", *p]

    def _qCurveToOne(self, c, p):
        self.o += ["q", *p, *c]

    def _curveToOne(self, a, b, p):
        self.o += ["b", *p, *a, *b]


font = TTFont(KLASOR / "Poppins-Black.ttf")
kume, harita = font.getGlyphSet(), font.getBestCmap()
glyphs = {}
for h in HARFLER:
    k = Kalem(kume)
    kume[harita[ord(h)]].draw(k)
    glyphs[h] = {"ha": kume[harita[ord(h)]].width, "o": " ".join(str(round(v)) if not isinstance(v, str) else v for v in k.o)}
bas = font["head"]
veri = {"glyphs": glyphs, "familyName": "Poppins Black", "resolution": bas.unitsPerEm, "ascender": font["hhea"].ascent, "descender": font["hhea"].descent,
        "underlinePosition": -100, "underlineThickness": 50, "boundingBox": {"xMin": bas.xMin, "xMax": bas.xMax, "yMin": bas.yMin, "yMax": bas.yMax}}
(KLASOR / "poppins-black-harfler.json").write_text(json.dumps(veri, ensure_ascii=False))
print(len(glyphs), "harf")
