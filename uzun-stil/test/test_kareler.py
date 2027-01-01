"""Hamle karelerinin pirinç kakması: yerinde mi, sıçramıyor mu, geride kalan kare soluk mu? python test/test_kareler.py"""
import os, sys, unittest
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
import numpy as np
import hikaye as H, isaret as I, kareler as K


class Kareler(unittest.TestCase):
    @classmethod
    def setUpClass(c): c.d = I.Duzlem(H.GENIS); c.yon = I._yon('a2', 'a3')

    def ciz(s, geride, dolu, bos, renk='iyi', kare='a2'): b = I.Boya(s.d); K.kakma(b, kare, I.R[renk], s.yon, dolu, bos, geride=geride); return b

    def test_yalniz_kendi_karesini_boyar(self):
        x, y = I.yer('a2')
        for g in (False, True):
            b = self.ciz(g, 1.0, 0.0); i = np.flatnonzero(b.degen); self.assertGreater(len(i), 5000); self.assertTrue((np.abs(self.d.u[i] - x) <= 0.5).all() and (np.abs(self.d.v[i] - y) <= 0.5).all())

    def test_bitince_kare_eski_hâline_doner(self):
        for g in (False, True): b = self.ciz(g, 1.0, 1.0); self.assertLess(np.abs(b.zemin - self.d.kare).max(), 0.02); self.assertLess(b.ortu.max(), 0.02)

    def test_geride_kalan_kare_odagi_almaz(self):
        """Geride kalan karedeki değişim, varılan karedekinin yarısından az."""
        for renk in ('iyi', 'harika', 'hata', 'mat'):
            for kare in ('a2', 'a3'): e = [np.abs(self.ciz(g, 1.0, 0.0, renk, kare).zemin - self.d.kare).sum() for g in (True, False)]; self.assertLess(e[0] / e[1], 0.5, f'{renk} {kare}')

    def test_geride_kalan_kare_kendi_renginde(self):
        """Hamlenin değeri ne olursa olsun geride kalan kare aynıdır: karenin kendi renginin biraz koyusu, renk tonu kaymaz."""
        for kare in ('a2', 'a3'):
            z = [self.ciz(True, 1.0, 0.0, r, kare).zemin for r in ('iyi', 'hata')]; np.testing.assert_allclose(z[0], z[1]); x, y = I.yer(kare); i = np.flatnonzero((np.abs(self.d.u - x) < 0.12) & (np.abs(self.d.v - y) < 0.12))
            oran = (z[0][i] / self.d.kare[i]).mean(0); self.assertTrue((oran < 0.85).all() and (oran > 0.6).all()); self.assertLess(oran.max() / oran.min(), 1.12)

    def test_ani_sicramaz(self):
        """Saniyede 30 karede dolarken ve boşalırken iki kare arasındaki değişim, bütün değişimin küçük bir payıdır."""
        for g in (False, True):
            enb = np.abs(self.ciz(g, 1.0, 0.0).zemin - self.d.kare).sum()
            for dizi in ([(I.yum(f / 17), 0) for f in range(20)], [(1.0, I.yum(f / 13)) for f in range(14)]):
                z = [self.ciz(g, float(a), float(b)).zemin.copy() for a, b in dizi]; self.assertLess(max(np.abs(p - q).sum() for p, q in zip(z, z[1:])) / enb, 0.30)


if __name__ == '__main__': unittest.main()
