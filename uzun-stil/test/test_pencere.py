"""Değişen yerlerin ölçülmesi, pencerelere bölünmesi ve tabana konması. python test/test_pencere.py"""
import os, sys, unittest
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import numpy as np
import pencere as P

KW, KH = P.W // P.KUCUK, P.HH // P.KUCUK


def ornek(tohum=1):
    """Birkaç dikdörtgenli, kenara dayanan bir maske."""
    r = np.random.default_rng(tohum); m = np.zeros((KH, KW), bool); m[KH - 30:, :60] = True
    for _ in range(6): x, y = r.integers(0, KW - 50), r.integers(0, KH - 50); m[y:y + r.integers(8, 50), x:x + r.integers(8, 50)] = True
    return m


class Pencere(unittest.TestCase):
    def test_pencereler_maskeyi_orter(self):
        for t in range(8):
            m = ornek(t); L = P.kutular(m); d = np.zeros((P.HH, P.W), bool)
            for x0, y0, x1, y1 in L: self.assertTrue(0 <= x0 < x1 <= P.W and 0 <= y0 < y1 <= P.HH); d[y0:y1, x0:x1] = True
            self.assertTrue(d[np.kron(m, np.ones((P.KUCUK, P.KUCUK), bool))].all()); self.assertLess(sum((c - a) * (e - b) for a, b, c, e in L), 1.9 * m.sum() * P.KUCUK ** 2)

    def test_maske_bos_yerde_bos(self):
        a = np.full((KH, KW, 3), 0.3, np.float32); self.assertFalse(P.maske(a, a).any()); self.assertEqual(P.kutular(P.maske(a, a)), [])
        b = a.copy(); b[100:120, 200:230] += 0.05; m = P.maske(b, a); self.assertTrue(m[100:120, 200:230].all()); self.assertLess(m.sum(), 45 * 35)

    def test_birlesim_izsiz(self):
        """Pencereler yeni görüntünün parçalarıysa sonuç, maskenin içinde yeni, dışında eski görüntüdür; birleşim çizgisi kalmaz."""
        r = np.random.default_rng(3); eski = [r.random((P.HH, P.W, 3)).astype(np.float32), r.random((P.HH, P.W)).astype(np.float32), r.random((P.HH, P.W)).astype(np.float32)]; yeni = [q + 1 for q in eski]; m = ornek(5); L = P.kutular(m); A = P.ortu(m)
        t = [q.copy() for q in eski]; P.koy(t, L, [[q[b:d, a:c] for q in yeni] for a, b, c, d in L], A); self.assertLess(float(np.abs(t[1] - eski[1] - A)[A > 0.02].max()), 1e-3); self.assertGreater(len(L), 1)

    def test_ortu(self):
        m = np.zeros((KH, KW), bool); m[KH - 40:, :40] = True; A = P.ortu(m); self.assertGreater(A[-1, 0], 0.99); self.assertEqual(A[0, -1], 0); self.assertLess(A[-1, 199], 0.1)
        self.assertLess(float(np.abs(np.diff(A, axis=1)).max()), 0.15)


if __name__ == '__main__': unittest.main()
