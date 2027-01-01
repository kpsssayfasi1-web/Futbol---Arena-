"""Ara kareler: kamera Blender'daki kamerayla aynı mı, hızlı kareler gerçekten çiziliyor mu, hesap sahneyi bozuyor mu?"""
import os, sys, unittest
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import ara
import hikaye as H
import isaret as I


class Ara(unittest.TestCase):
    ilk, son = 1, H.KAMERA // 2

    @classmethod
    def setUpClass(c): c.yakin = next(h['yakin'] for h in H.film()['hamle'] if h['mat']); ara.sec(c.yakin)

    def test_kamera_isaretlerinkiyle_ayni(self):
        for f in (self.ilk, (self.ilk + self.son) // 2, self.son):
            for p in ((0, 0, 0), (-3.5, 2.5, 1.2)):
                x, y, _ = ara.izdus(ara.kamera(f), np.array(p, float)); u, v = I.izdusum(H.kamera_k(self.yakin, f), p); self.assertLess(abs(x - u) + abs(y - v), 0.05)

    def test_hizli_kareler_cizilir(self):
        k = ara.anahtarlar(self.ilk, self.son); self.assertEqual((k[0], k[-1]), (self.ilk, self.son))
        for a, b in zip(k, k[1:]):
            self.assertLessEqual(b - a, ara.EN_COK)
            if b - a > 1: self.assertLessEqual(ara.kayma(a, b), ara.SINIR)
        self.assertLess(len(k), self.son - self.ilk)        # yavaş bölümde kazanç var

    def test_duz_tahta_yerine_oturur(self):
        """Tahta düzlemine boyanmış bir desen, komşu karelerden hesaplanınca kendi yerinde çıkar."""
        k = ara.anahtarlar(self.ilk, self.son); a, b = max(zip(k, k[1:]), key=lambda q: ara.kayma(*q) if q[1] - q[0] > 1 else 0); f = (a + b) // 2

        def kare(g):
            o, r, _ = c = ara.kamera(g); d = ara.isinlar(c) @ r; t = -o[2] / d[..., 2]; p = o + d * t[..., None]; z = np.where(t > 0, np.linalg.norm(d, axis=-1) * t, ara.UZAK)
            return (np.stack([np.sin(p[..., 0] * 3), np.cos(p[..., 1] * 3)], -1).astype(np.float32), np.cos(p[..., 0] + p[..., 1]).astype(np.float32)), z.astype(np.float32)
        (ka, za), (kb, zb), (kf, zf) = map(kare, (a, b, f)); s = ara.hesapla(f, a, b, ka, kb, za, zb, zf); kes = (slice(200, 880), slice(300, 1600))
        for q, d in zip(s, kf): self.assertEqual(q.shape, d.shape); self.assertLess(float(np.abs(q - d)[kes].max()), 0.01)


if __name__ == '__main__': unittest.main()
