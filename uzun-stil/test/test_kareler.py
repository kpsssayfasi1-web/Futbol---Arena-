"""Kare görünüşlerinin hepsi yerinde, sıçramadan başlayıp bitiyor mu? python test/test_kareler.py"""
import os, sys, unittest
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
import numpy as np
import hikaye as H, isaret as I, kareler as K


class Kareler(unittest.TestCase):
    @classmethod
    def setUpClass(c): c.d = I.Duzlem(H.GENIS); c.yon = I._yon('a2', 'a3')

    def ciz(s, ad, dolu, bos, q): b = I.Boya(s.d); K.STIL[ad](b, 'a2', I.R['iyi'], s.yon, dolu, bos, q); return b

    def test_yalniz_kendi_karesini_boyar(self):
        x, y = I.yer('a2')
        for ad in K.STIL:
            b = self.ciz(ad, 1.0, 0.0, 2.0); i = np.flatnonzero(b.degen); self.assertGreater(len(i), 5000, ad); self.assertTrue((np.abs(self.d.u[i] - x) <= 0.5).all() and (np.abs(self.d.v[i] - y) <= 0.5).all(), ad)

    def test_bitince_kare_eski_hâline_doner(self):
        for ad in K.STIL: b = self.ciz(ad, 1.0, 1.0, 3.0); self.assertLess(np.abs(b.zemin - self.d.kare).max(), 0.02, ad); self.assertLess(b.ortu.max(), 0.02, ad)

    def test_ani_sicramaz(self):
        """Saniyede 30 karede dolarken ve boşalırken iki kare arasındaki değişim, bütün değişimin küçük bir payıdır."""
        for ad in K.STIL:
            o, enb = None, np.abs(self.ciz(ad, 1.0, 0.0, 2.0).zemin - self.d.kare).sum()
            for dolu, bos, q in [(I.yum(f / 17), 0, f / 30) for f in range(20)] + [(1.0, I.yum(f / 13), 2 + f / 30) for f in range(14)]:
                b = self.ciz(ad, float(dolu), float(bos), q); z = b.zemin.copy()
                if o is not None: self.assertLess(np.abs(z - o).sum() / enb, 0.30, f'{ad} {q:.2f}')
                o = z if q < 0.6 or q > 1.99 else None


if __name__ == '__main__': unittest.main()
