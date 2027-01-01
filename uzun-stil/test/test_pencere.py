"""Küçük pencereyle çizim: taş ve gölgesi pencereye sığıyor mu, pencere levhaya doğru oturuyor mu? python test/test_pencere.py"""
import os, sys, unittest
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import numpy as np
import hikaye as H, isaret as I, pencere as P, uret as U
from sahne_renk import yer

izdus = lambda *p: I.izdusum(H.GENIS, p)


class Pencere(unittest.TestCase):
    def test_tas_her_karede_pencerede(self):
        for h in H.film()['hamle']:
            for k in range(1, h['n'] + h['kuyruk']):
                x, y, z = U.konum(h, h['t0'] + k / H.FPS); L = U.pencereler(h, k, izdus); self.assertLessEqual(len(L), 2)
                for c in (z, z + H.BOY[h['tas'][1]]): u, v = izdus(x, y, c); self.assertTrue(any(a <= u <= b and p <= max(v, 0) <= q for a, p, b, q in L), (h['san'], k))
                if h['alma']: u, v = izdus(*yer(h['nereye']), 0.3); self.assertTrue(any(a <= u <= b and p <= v <= q for a, p, b, q in L), (h['san'], k))

    def test_yama_yerine_oturur_kenari_yumusak(self):
        b = lambda d, *k: (np.ones if d else np.zeros)((*k,), np.float32); t = [b(0, P.HH, P.W, 3), b(0, P.HH, P.W), b(0, P.HH, P.W)]; kes = P.koy(t, [300, 400, 620, 700], [b(1, 300, 320, 3), b(1, 300, 320), b(1, 300, 320)]); self.assertEqual(kes, (slice(400, 700), slice(300, 620)))
        self.assertEqual(t[0][550, 460, 0], 1); self.assertEqual(t[0][399].max(), 0); self.assertLess(t[0][400, 460, 0], 0.05); self.assertEqual(t[1][:, :300].max(), 0)

    def test_ekran_kenarinda_ortu_tam(self):
        a = P.yumusak_kenar(0, 780, 400, 300); self.assertEqual((a[299, 0], a[150, 399] < 0.05), (1, True))


if __name__ == '__main__': unittest.main()
