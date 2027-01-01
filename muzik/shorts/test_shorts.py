# -*- coding: utf-8 -*-
"""Shorts parçalarının testleri: python3 muzik/shorts/test_shorts.py"""
import os
import sys
import unittest
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import calgilar as C                                        # noqa: E402
from kur import SUS, TEMPO_PAYI, duzen, kur, oku, tempo_sec  # noqa: E402
from parcalar import PARCALAR                               # noqa: E402

SR = C.SR
db = lambda x: 10 * np.log10(float((x ** 2).mean()) + 1e-12)


class Parcalar(unittest.TestCase):
    def test_notalar_ve_davul_kaliplari_gecerli(self):
        for p, P in PARCALAR.items():
            for c, s in P["ezgi"].items():
                self.assertIn(c, C.CALGI)
                self.assertIn(len(s[-1]), (8, 16), f"{p} {c}")
                for satir in s[-1]:
                    for a, notalar, u, v in oku(satir):
                        self.assertTrue(0 <= a < 16 and u > 0 and 0 < v <= 1 and all(20 < m < 100 and abs(k) <= 12 for m, k in notalar), f"{p} {c} {satir}")
            for c, s in P["davul"].items():
                self.assertTrue(all(len(k) in (16, 32, 48) for k in s[-1]), f"{p} {c}")
                C.davul(c)
            self.assertTrue(set(P["son"]) <= set(P["ezgi"]), p)

    def test_tempo_esnemez_ve_vurustan_once_susar(self):
        for P in PARCALAR.values():
            for anlar in ([9.5, 28.3], [21.0], [14.2, 40.9, 52.0]):
                bas = [0.0] + anlar
                bpm = tempo_sec(P["bpm"], [b - a for a, b in zip(bas, bas[1:])])
                self.assertLessEqual(abs(bpm / P["bpm"] - 1), TEMPO_PAYI + 1e-6)
                olculer, son = duzen(bpm, 60, anlar)
                for an in anlar:
                    sinir = max(o[1] for o in olculer if o[0] < an - 0.01)
                    self.assertGreaterEqual(an - sinir, SUS - 1e-6)
                    self.assertLess(an - sinir, SUS + 60 / bpm)
                    self.assertTrue(an == son or any(abs(o[0] - an) < 1e-6 for o in olculer))
                self.assertLess(son, 60)

    def test_her_parca_temiz_calar(self):
        for p in PARCALAR:
            x = kur(p, 24, "deneme", [8.0, 19.0])
            self.assertEqual(x.shape, (24 * SR, 2))
            self.assertTrue(np.isfinite(x).all() and np.abs(x).max() < 1, p)
            for s in range(0, 22):
                self.assertGreater(db(x[s * SR:(s + 1) * SR]), -45, f"{p} {s}. saniye sessiz")
            self.assertGreater(db(x[9 * SR:12 * SR]), db(x[0:3 * SR]) + 0.5, f"{p} dönüşten sonra dolmuyor")
            self.assertLess(db(x[-480:]), -45)

    def test_ayni_video_ayni_muzik(self):
        a, b = (kur("rovans", 10, "bir", [6.0]) for _ in range(2))
        self.assertTrue(np.array_equal(a, b))

    def test_an_olmadan_da_calar(self):
        self.assertEqual(len(kur("arena", 12, "deneme")), 12 * SR)


if __name__ == "__main__":
    unittest.main()
