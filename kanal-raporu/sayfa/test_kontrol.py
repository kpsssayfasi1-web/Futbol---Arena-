import json
import unittest
from pathlib import Path

from kontrol import hatalar

ORNEK = json.loads((Path(__file__).parent / "ornek.json").read_text("utf8"))


class KontrolTesti(unittest.TestCase):
    def test_ornek_gecer(self):
        self.assertEqual(hatalar(ORNEK), [])

    def test_eksik_ve_bozuk_alanlari_soyler(self):
        bozuk = {**ORNEK, "tarih": "29 Aralık", "ozet": ["a", "b", "c", "d"], "saat": {"yapilan": "2.455", "hedef": 4000},
                 "bolumler": [{"baslik": "x", "tablo": {"sutunlar": ["a", "b"], "satirlar": [["1"]]}}]}
        self.assertEqual(len(hatalar(bozuk)), 4)


if __name__ == "__main__":
    unittest.main()
