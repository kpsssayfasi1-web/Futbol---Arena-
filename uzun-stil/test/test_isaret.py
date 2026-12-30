"""Tahta olayları doğru yere, sıçramadan çiziliyor mu? python test/test_isaret.py"""
import os, sys, unittest
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
import numpy as np
import hikaye as H
import isaret as I


class Isaret(unittest.TestCase):
    @classmethod
    def setUpClass(c): c.d = I.Duzlem(H.GENIS)

    def test_izdusum_blender_kamerasiyla_ayni(self):
        from sahne import Sahne
        s = Sahne(ornek=1)
        for t in (1.0, 16.1, 17.2, 18.4):
            k = H.kamera(t); s.bak(**k)
            for p in ((-4, -4, 0), (4, 4, 0), (-0.5, -1.5, 1.4)): np.testing.assert_allclose(I.izdusum(k, p), s.nokta(*p), atol=0.05)

    def test_piksel_karesini_bulur(self):
        for k in ('a1', 'h8', 'd3'):
            x, y = I.yer(k); a, b = I.izdusum(H.GENIS, (x, y, 0)); n = np.searchsorted(self.d.yer, int(b) * I.W + int(a)); self.assertAlmostEqual(float(self.d.u[n]), x, delta=0.02); self.assertAlmostEqual(float(self.d.v[n]), y, delta=0.02)

    def test_bos_anda_tahta_degismez(self): self.assertFalse(I.tahta(self.d, 0.5).degen.any())

    def test_olaylar_ani_sicramaz(self):
        """Ardışık iki karede hiçbir işaret birden belirip kaybolmaz (ortalama örtü değişimi küçük)."""
        o = None
        for f in range(int(H.SURE * H.FPS)):
            b = I.tahta(self.d, f / H.FPS); y = (b.ortu.sum(), np.abs(b.zemin - self.d.kare).sum())
            if o: self.assertLess(abs(y[0] - o[0]), 2600, f'kare {f} üst'); self.assertLess(abs(y[1] - o[1]), 5200, f'kare {f} zemin')
            o = y


if __name__ == '__main__': unittest.main()
