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
        y = next(h['yakin'] for h in H.film()['hamle'] if h['mat'])
        for t in (0, 12, 25, 46):
            k = H.kamera_k(y, t); s.bak(**k)
            for p in ((-4, -4, 0), (4, 4, 0), (-0.5, -1.5, 1.4)): np.testing.assert_allclose(I.izdusum(k, p), s.nokta(*p), atol=0.05)

    def test_piksel_karesini_bulur(self):
        for k in ('a1', 'h8', 'd3'):
            x, y = I.yer(k); a, b = I.izdusum(H.GENIS, (x, y, 0)); n = np.searchsorted(self.d.yer, int(b) * I.W + int(a)); self.assertAlmostEqual(float(self.d.u[n]), x, delta=0.02); self.assertAlmostEqual(float(self.d.v[n]), y, delta=0.02)

    def test_bos_anda_tahta_degismez(self): self.assertFalse(I.tahta(self.d, 0.1, 0).degen.any())

    def test_olaylar_ani_sicramaz(self):
        """Ardışık iki karede hiçbir işaret birden belirip kaybolmaz (ortalama örtü değişimi küçük)."""
        n, m = map(int, os.environ.get('PAY', '0/1').split('/')); o = once = None
        for f in range(H.film()['kare'])[n * H.film()['kare'] // m:(n + 1) * H.film()['kare'] // m]:
            i = H.sahne_no(f); o = o if i == once else None; once = i; b = I.tahta(self.d, f / H.FPS, i); y = (b.ortu.sum(), np.abs(b.zemin - self.d.kare).sum(), b.zemin.copy())
            if o:
                self.assertLess(abs(y[0] - o[0]), 2600, f'kare {f} üst')
                if abs(y[1] - o[1]) > 5200: z = np.abs(y[2] - o[2]); self.assertLess(float(z[z > 0.004].mean()), 0.05, f'kare {f} zemin')        # geniş alan aynı anda değişebilir (mattaki kaçış kareleri), ama yumuşakça
            o = y


if __name__ == '__main__': unittest.main()
