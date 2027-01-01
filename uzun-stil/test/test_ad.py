"""Taş adları: doğru taşın karesinde, taş dururken ve birbirine binmeden mi? python test/test_ad.py"""
import os, sys, unittest
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import birlestir as B, hikaye as H

TUR = dict(P='PİYON', N='AT', B='FİL', R='KALE', Q='VEZİR', K='ŞAH'); F = H.film()


class Ad(unittest.TestCase):
    def test_ad_o_karede_duran_tasin_adi(self):
        for q in F['adlar']:
            for t in (q['t0'], q['t1'] - 0.02):
                i = H.sahne_no(int(t * H.FPS)); ham = H.sahne_hamleleri(i); self.assertFalse(any(h['t0'] < t < h['t1'] and q['kare'] in (h['nereden'], h['nereye']) for h in ham), (q, t))
                tas = F['sahne'][i]['diz'][sum(h['t1'] <= t + 1e-6 for h in ham)][q['kare']]; self.assertEqual((TUR[tas[1]], tas[0] == 'b', tas), (q['ad'], q['siyah'], q['tas']), (q, t))

    def test_bolumde_her_tur_bir_kez(self):
        B_ = [b['t0'] for b in F['bolum']]; g = [(sum(t <= q['t0'] for t in B_), q['ad']) for q in F['adlar']]; self.assertEqual(len(g), len(set(g)))
        for q in F['adlar']: self.assertTrue(0.8 <= q['t1'] - q['t0'] <= 2.5, q)

    def test_etiketler_ekranda_ve_ayri(self):
        for f in range(0, F['kare'], 6):
            c = B.adlar(f)
            for i, p in enumerate(c):
                self.assertTrue(520 < p['x'] < 1700 and 130 < p['y'] < 1060, p)
                for q in c[:i]: self.assertTrue(abs(p['x'] - q['x']) > 110 or abs(p['y'] - q['y']) > 36, f"{p['ad']} {q['ad']} {f}")


if __name__ == '__main__': unittest.main()
