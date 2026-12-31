"""Taş adları: doğru taşın karesinde, taş dururken ve birbirine binmeden mi? python test/test_ad.py"""
import os, sys, unittest
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
import birlestir as B, hikaye as H

TUR = dict(P='PİYON', N='AT', B='FİL', R='KALE', Q='VEZİR', K='ŞAH')


class Ad(unittest.TestCase):
    def test_ad_o_karede_duran_tasin_adi(self):
        diz, ham, _ = H.konumlar()
        for kare, ad, siyah, _, a, b in H.AD:
            for t in (a, b):
                self.assertFalse(any(h['t0'] < t < h['t1'] and kare in (h['nereden'], h['nereye']) for h in ham), f'{kare} {t}')
                tas = diz[sum(h['t1'] <= t for h in ham)][kare]; self.assertEqual((TUR[tas[1]], tas[0] == 'b'), (ad, siyah), f'{kare} {t}')

    def test_her_tur_bir_kez(self):
        adlar = [q[1] for q in H.AD]; self.assertEqual(len(adlar), len(set(adlar)))
        for q in H.AD: self.assertTrue(1.0 <= q[5] - q[4] <= 2.5, q)

    def test_etiketler_ekranda_ve_ayri(self):
        for f in range(0, round(26 * H.FPS), 5):
            c = B.adlar(f)
            for i, p in enumerate(c):
                self.assertTrue(60 < p['x'] < 1860 and 130 < p['y'] < 1060)
                for q in c[:i]: self.assertTrue(abs(p['x'] - q['x']) > 110 or abs(p['y'] - q['y']) > 36, f"{p['ad']} {q['ad']} {f}")


if __name__ == '__main__': unittest.main()
