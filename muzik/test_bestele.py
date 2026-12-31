# -*- coding: utf-8 -*-
"""Besteci testleri: python3 muzik/test_bestele.py"""
import os, sys, unittest
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import calgi as C  # noqa: E402
from bestele import bestele, bolumlerle, olculer, yerlesim  # noqa: E402
from ruhlar import DIZILER, FORMAT_RUHU, RUHLAR, VARSAYILAN  # noqa: E402

SR = C.SR
db = lambda x: 10 * np.log10(float((x ** 2).mean()) + 1e-12)


class Besteci(unittest.TestCase):
    def test_ayni_ad_ayni_muzik_baska_ad_baska_muzik(self):
        a, b, c = (bestele("sinsi", 8, ad) for ad in ("bir", "bir", "iki"))
        self.assertTrue(np.array_equal(a, b))
        self.assertLess(abs(np.corrcoef(a[:, 0], c[:, 0])[0, 1]), 0.6)

    def test_her_hava_bosluksuz_ve_patlamadan_calar(self):
        for ruh in RUHLAR:
            x = bestele(ruh, 14, "deneme", [9])
            self.assertEqual(x.shape, (14 * SR, 2), ruh)
            self.assertLess(np.abs(x).max(), 1.0, ruh)
            for s in range(1, 13):
                self.assertGreater(db(x[s * SR:(s + 1) * SR]), -45, f"{ruh} {s}. saniye sessiz")

    def test_an_olcu_basina_oturur_ve_muzik_yukselir(self):
        plan = olculer(100, 60, [40.3, 52.1])
        for an in (40.3, 52.1):
            self.assertLess(min(abs(p[0] - an) for p in plan), 1e-6)
        x = bestele("gerilim", 30, "deneme", [18])
        self.assertGreater(db(x[18 * SR:24 * SR]), db(x[SR:7 * SR]) + 3)

    def test_ezgi_dizinin_icinde_ve_akorlar_gecerli(self):
        for ruh, R in RUHLAR.items():
            _, b = bestele(ruh, 6, "deneme", ayrinti=True)
            self.assertTrue(all(-10 <= p <= 14 for c in b["cumle"] for m in c for _, p in m), ruh)
            self.assertIn(R["dizi"], DIZILER)
            for grup in R["davul"] + [R["hafif"]]:
                self.assertTrue(all(len(p) == 16 for p in grup.values()), ruh)

    def test_akorlar_sicramadan_baglanir(self):
        for ruh, R in RUHLAR.items():
            for dizi_akor in R["akor"]:
                onceki = None
                for a in dizi_akor * 2:
                    v = yerlesim(40, R["dizi"], (a, a + 2, a + 4, a + 7), onceki)
                    self.assertTrue(all(49 <= m <= 71 for m in v), ruh)
                    if onceki:
                        self.assertLessEqual(max(min(abs(m - o) for o in onceki) for m in v), 4, f"{ruh} {dizi_akor}")
                    onceki = v

    def test_davul_vuruslari_birbirinin_kopyasi_degil(self):
        a, b = C.vurus("hat", 0), C.vurus("hat", 1)
        n = min(len(a), len(b))
        self.assertFalse(np.allclose(a[:n], b[:n], atol=1e-3))

    def test_uzun_video_hava_degisirken_bosluk_yok(self):
        x = bolumlerle([(0, 6, "rekabet"), (6, 12, "rekabet"), (12, 20, "gerilim")], 20, "uz")
        self.assertEqual(len(x), 20 * SR)
        for s in range(1, 18):
            self.assertGreater(db(x[s * SR:(s + 1) * SR]), -45, f"{s}. saniye")

    def test_format_havalari_gecerli(self):
        self.assertTrue(set(FORMAT_RUHU.values()) | {VARSAYILAN} <= set(RUHLAR))


if __name__ == "__main__":
    unittest.main()
