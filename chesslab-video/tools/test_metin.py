# -*- coding: utf-8 -*-
"""Metin testleri: yasak kelime denetimi ve onaylı metin ile senaryo satırlarının aynılığı.  Çalıştır: python3 tools/test_metin.py"""
import os
import re
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [os.path.join(ROOT, "tools"), os.path.join(ROOT, "senaryo")]
import build_gf as B  # noqa: E402
import sekiz_tuzak as S  # noqa: E402


class Metin(unittest.TestCase):
    def test_yasak_kelime_yalniz_kelime_basinda(self):
        self.assertEqual(B.banned_words("Alıyorum, görüyorum."), [])
        self.assertEqual(B.banned_words("Yorumlara yaz, abone ol."), ["abone", "yorum"])
        self.assertEqual(B.banned_words("İnanılmaz bir hamle"), ["inanılmaz"])

    def test_duygu_etiketi_yalniz_seslendirme_metninde(self):
        satir = dict(s="Evet, at.", duygu="warmly")
        self.assertEqual(B.voice_text(satir), "[warmly] Evet, at.")
        self.assertNotIn("[", B.tts_text(satir))
        self.assertEqual(B.voice_text(dict(s="Evet, at.")), "Evet, at.")

    def test_sekiz_tuzak_satirlari_onayli_metinle_ayni(self):
        md = open(os.path.join(ROOT, "senaryo", "sekiz_tuzak_metin.md"), encoding="utf-8").read()
        metin = " ".join(" ".join(c.split("\n")[2:]) for c in re.split(r"^## ", md, flags=re.M)[1:]).split()
        self.assertEqual(metin, " ".join(L["s"] for c in S.CHAPTERS for L in c["lines"]).split())


if __name__ == "__main__":
    unittest.main()
