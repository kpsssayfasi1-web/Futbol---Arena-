# -*- coding: utf-8 -*-
"""Seslendirme metnini Türkçe okunuşa çevirir (kanal sahibinin isteği, 18 Aralık 2026).

ElevenLabs kesme işaretinde duraksıyor ("d3'e" -> "de üç ... e"). Bu yüzden seslendirmeye giden metinde
kesme işareti kalmaz:
  - kare adları okunuşuyla yazılır, ek sayıya bitişir:  d3'e -> de üçe, f5'teki -> fe beşteki, h6'ya -> he altıya
  - tek başına dosya harfi okunuşuyla yazılır:          h piyonu -> he piyonu, c ve d piyonları -> ce ve de piyonları
  - özel adlardaki kesme işareti kalkar:                 Ediz'e -> Edize, Semerkant'taki -> Semerkanttaki
Balondaki yazı (s) değişmez; yalnızca ses metni çevrilir.
"""
import re

FILE = {"a": "a", "b": "be", "c": "ce", "d": "de", "e": "e", "f": "fe", "g": "ge", "h": "he"}   # h: "he" (kanal sahibinin düzeltmesi, 22 Aralık 2026)
NUM = {"1": "bir", "2": "iki", "3": "üç", "4": "dört", "5": "beş", "6": "altı", "7": "yedi", "8": "sekiz"}
APOS = "'’‘"
WORD = "A-Za-zÇĞİÖŞÜçğıöşüâîû"

_SQ = re.compile(rf"(?<![{WORD}0-9])([a-h])([1-8])[{APOS}]?([{WORD}]*)(?![0-9])")
_FILE = re.compile(rf"(?<![{WORD}0-9{APOS}])([bcdfgh])(?![{WORD}0-9{APOS}])")
_APOS = re.compile(rf"(?<=[{WORD}])[{APOS}](?=[{WORD}])")


def _square(m):
    n, ek = NUM[m.group(2)], m.group(3)
    if n == "dört" and ek[:1] in "aeıioöuü" and ek:   # dört + e -> dörde (ünsüz yumuşaması)
        n = "dörd"
    return FILE[m.group(1)] + " " + n + ek


def speak(text):
    t = _SQ.sub(_square, text)
    t = _FILE.sub(lambda m: FILE[m.group(1)], t)
    t = _APOS.sub("", t)
    # cümle başı büyük harf (ör. "f8'deki ..." -> "Fe sekizdeki ...")
    t = re.sub(r"(^|[.!?]\s+)([a-zçğıöşü])", lambda m: m.group(1) + m.group(2).upper(), t)
    return t


if __name__ == "__main__":
    for s in ["Gukesh kalesini d3'e çekiyor.", "Ediz'in f5'teki atı da öyle: siyahın e ve g piyonu yok.",
              "Beyazın h ve g piyonları, siyahın c ve d piyonları terfiye koşuyor.", "Fil f4'ten c1 karesini tutuyor.",
              "Ediz e4 ile açıyor, Gukesh c6 ile karşılık veriyor.", "Şimdi en başa, Semerkant'taki ilk hamleye dönelim.",
              "Adaylar Turnuvası'na gidiyor.", "Gukeş'in saatinde", "Siyahın f6 ve h5 piyonlarının", "vezir a4'e kaçıyor. f8'deki fil", "c4'ten"]:
        print(speak(s))
