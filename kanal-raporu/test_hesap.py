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
        ham = {"id": "x", "snippet": {"title": "a | b", "channelId": "k", "publishedAt": "2026-12-28T12:15:00Z"}, "contentDetails": {"duration": "PT3M"}}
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

    def test_dil_uyar(self):
        self.assertTrue(h.dil_uyar({"dil": "tr-TR", "baslik": "x"}, "tr"))
        self.assertFalse(h.dil_uyar({"dil": "en", "baslik": "satranç"}, "tr"))
        self.assertTrue(h.dil_uyar({"dil": None, "baslik": "Çoban matı"}, "tr"))
        self.assertFalse(h.dil_uyar({"dil": None, "baslik": "Chess trap"}, "tr"))
        self.assertTrue(h.dil_uyar({"dil": None, "baslik": "Chess trap"}, "en"))
        self.assertFalse(h.dil_uyar({"dil": None, "baslik": "शतरंज chess"}, "en"))

    def test_on_eleme(self):
        f = {"tur": "Short", "dil": "tr", "gun": 90, "kat": 5, "izlenme": 50000}
        def v(kimlik, **ek):
            return {**video(kimlik, 60000), "kanal_id": kimlik, "dil": "tr", "baslik": "x", **ek}
        liste = [v("iyi"), v("az", izlenme=49999), v("eski", yayin="2026-01-01T00:00:00Z"), v("uzun", tur="Uzun"), v("buyuk"), v("bizim")]
        abone = {"iyi": 500, "az": 1, "eski": 1, "uzun": 1, "buyuk": 100000, "bizim": 1}
        self.assertEqual([x["id"] for x in h.on_eleme(liste, f, abone, 100000, {"bizim"}, SIMDI)], ["iyi"])

    def test_filtre_sonucu(self):
        ortanca = {"a": {"Short": 100}, "b": {"Short": 1000}, "c": {"Short": None}}
        liste = [{**video(k, 1000), "kanal_id": k} for k in "abc"]
        gecen, belirsiz = h.filtre_sonucu(liste, {"kat": 5}, ortanca)
        self.assertEqual([(round(k), v["id"]) for k, v in gecen], [(10, "a")])
        self.assertEqual([v["id"] for v in belirsiz], ["c"])

    def test_onceki_kayit_cok_yeniyi_atlar(self):
        k = [{"zaman": (SIMDI - timedelta(hours=s)).isoformat()} for s in (48, 24, 1)]
        self.assertEqual(h.onceki_kayit(k, SIMDI), k[1])
        self.assertIsNone(h.onceki_kayit([], SIMDI))

    def test_yazim(self):
        self.assertEqual([h.sayi(1234567), h.arti(5), h.arti(-5), h.arti(None)], ["1.234.567", "+5", "-5", "ilk ölçüm"])
        self.assertEqual(h.saat_tr("2026-12-28T12:15:00Z"), "28.12 15:15")

    def test_kanal_basina_sinir(self):
        self.assertEqual(h.kanal_basina([(9, "a"), (8, "a"), (7, "a"), (6, "b")], 2), [(9, "a"), (8, "a"), (6, "b")])

    def test_yeni_kanallar_bilineni_ve_kucugu_atlar(self):
        v = [dict(video("1", 900), kanal_id="yeni", kanal="Yeni"), dict(video("2", 300), kanal_id="yeni", kanal="Yeni"),
             dict(video("3", 9000), kanal_id="bilinen", kanal="B"), dict(video("4", 10), kanal_id="kucuk", kanal="K")]
        sonuc = h.yeni_kanallar(v, {"bilinen"}, en_az=100)
        self.assertEqual([(k["kanal_id"], k["izlenme"], k["video"], k["en_iyi"]["id"]) for k in sonuc], [("yeni", 1200, 2, "1")])


if __name__ == "__main__":
    unittest.main()
