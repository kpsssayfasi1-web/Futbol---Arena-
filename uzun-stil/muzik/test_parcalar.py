"""Parçalar temiz mi? Uzun seslerde yarım ses çatışması, boşluk, patlama ve boğukluk aranır. python muzik/test_parcalar.py (önce parcalar.py çalışmış olmalı)"""
import os, unittest
import numpy as np
from cal import HEDEF, SR, _wav, bantlar
from parcalar import PARCALAR
C = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'cikti', 'muzik')


class Parcalar(unittest.TestCase):
    def test_uzun_seslerde_yarim_ses_catismasi_yok(self):
        """Farklı çalgılarda 0,45 sn'den uzun süre birlikte duyulan komşu (1) ve aynı oktavda olmayan (13) yarım sesler kulağı tırmalar. Hicaz gibi geçici sesler bu süreden kısadır."""
        for ad, f in PARCALAR.items():
            p = f(); n = [(a, b, q, k) for k, c in p.k.items() if not c.davul for a, b, q, _ in c.notalar]; kotu = []
            for i, (a, b, q, k) in enumerate(n):
                for c, d, r, m in n[i + 1:]:
                    if k != m and abs(q - r) in (1, 13) and min(b, d) - max(a, c) > 0.45: kotu.append((round(max(a, c) * p.bpm / 240, 2), k, q, m, r))
            self.assertEqual(kotu, [], ad)

    def test_ses_dosyasi(self):
        for ad, f in PARCALAR.items():
            x = _wav(f'{C}/{ad}.wav')[:int(f().sure * SR)]; u = SR // 4; r = np.sqrt((x[:len(x) // u * u].reshape(-1, u * 2) ** 2).mean(1)); self.assertLess(np.abs(x).max(), 0.95, ad); self.assertGreater(20 * np.log10(r.min() / r.mean()), -22, f'{ad}: boşluk')
            self.assertLess(np.abs((bantlar(x) - HEDEF)[1:5]).max(), 5, f'{ad}: denge')


if __name__ == '__main__': unittest.main()
