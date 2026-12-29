import unittest
from datetime import datetime, timedelta, timezone

import hesap as h

SIMDI = datetime(2026, 12, 29, 18, tzinfo=timezone.utc)


def video(kimlik="a", izlenme=100, saat=100, tur="Short"):
    return {"id": kimlik, "izlenme": izlenme, "tur": tur, "yayin": (SIMDI - timedelta(hours=saat)).isoformat()}


class HesapTesti(unittest.TestCase):
    def test_sure(self):
        self.assertEqual([h.saniye(x) for x in ("PT1M17S", "PT10M22S", "PT1H", "P0D", None)], [77, 622, 3600, 0, 0])

    def test_tur_siniri(self):
        ham = {"id": "x", "snippet": {"title": "a | b", "publishedAt": "2026-12-28T12:15:00Z"}, "contentDetails": {"duration": "PT3M"}}
        self.assertEqual(h.sade_video(ham, 180)["tur"], "Short")
        self.assertEqual(h.sade_video(ham, 180)["baslik"], "a / b")
        ham["contentDetails"]["duration"] = "PT3M1S"
        self.assertEqual(h.sade_video(ham, 180)["tur"], "Uzun")
        self.assertEqual(h.sade_video(ham, 180)["izlenme"], 0)

    def test_ortanca_yeni_videoyu_saymaz(self):
        v = [video(izlenme=i) for i in (10, 20, 30, 40)] + [video(izlenme=9999, saat=5)]
        self.assertEqual(h.ortancalar(v, SIMDI), {"Short": 25, "Uzun": None})
        self.assertEqual(h.kat(video(izlenme=50), {"Short": 25}), 2)
        self.assertIsNone(h.kat(video(tur="Uzun"), {"Short": 25, "Uzun": None}))

    def test_artis(self):
        eski = {"zaman": (SIMDI - timedelta(hours=24)).isoformat(), "izlenme": {"a": 60}}
        self.assertEqual(h.artis(video(), eski), 40)
        self.assertEqual(h.artis(video("yeni", 500, saat=3), eski), 500)
        self.assertIsNone(h.artis(video("eskiden-kayitsiz"), eski))
        self.assertIsNone(h.artis(video(), None))

    def test_onceki_kayit_cok_yeniyi_atlar(self):
        k = [{"zaman": (SIMDI - timedelta(hours=s)).isoformat()} for s in (48, 24, 1)]
        self.assertEqual(h.onceki_kayit(k, SIMDI), k[1])
        self.assertIsNone(h.onceki_kayit([], SIMDI))

    def test_yazim(self):
        self.assertEqual([h.sayi(1234567), h.arti(5), h.arti(-5), h.arti(None)], ["1.234.567", "+5", "-5", "ilk ölçüm"])
        self.assertEqual(h.saat_tr("2026-12-28T12:15:00Z"), "28.12 15:15")


if __name__ == "__main__":
    unittest.main()
