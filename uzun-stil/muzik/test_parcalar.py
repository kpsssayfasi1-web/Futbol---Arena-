"""Parçalar temiz mi? Uzun seslerde yarım ses çatışması, boşluk, patlama, bant dengesi ve hareket aranır. python muzik/test_parcalar.py (önce parcalar.py çalışmış olmalı)"""
import os, unittest
import numpy as np
from cal import SR, _wav, bantlar
from parcalar import PARCALAR
C = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'cikti', 'muzik'); PERDESIZ = {116}          # taiko


class Parcalar(unittest.TestCase):
    def test_uzun_seslerde_yarim_ses_catismasi_yok(self):
        """Farklı çalgılarda 0,45 sn'den uzun süre birlikte duyulan yarım sesler (1, 13) kulağı tırmalar; geçici sesler bu süreden kısadır."""
        for ad, f in PARCALAR.items():
            p = f(); n = [(a, b, q, k) for k, c in p.k.items() if not c.davul and c.prog not in PERDESIZ for a, b, q, _ in c.notalar]; kotu = set()
            for i, (a, b, q, k) in enumerate(n):
                for c, d, r, m in n[i + 1:]:
                    if k != m and abs(q - r) in (1, 13) and min(b, d) - max(a, c) > 0.45: kotu.add((round(max(a, c) * p.bpm / 240, 1), k, q, m, r))
            self.assertEqual(sorted(kotu), [], ad)

    def test_ses_dosyasi(self):
        for ad, f in PARCALAR.items():
            p = f(); x = _wav(f'{C}/{ad}.wav')[:int((p.sure - 240 / p.bpm) * SR)]; u = SR // 4; r = np.sqrt((x[:len(x) // u * u].reshape(-1, u * 2) ** 2).mean(1)); self.assertLess(np.abs(x).max(), 0.95, ad); self.assertGreater(20 * np.log10(r.min() / r.mean()), -26, f'{ad}: boşluk')
            self.assertLess(np.abs((bantlar(x) - np.array(p.mix['hedef']))[1:6]).max(), 4, f'{ad}: denge'); q = np.sqrt((x[:len(x) // SR * SR].reshape(-1, SR * 2) ** 2).mean(1)); self.assertGreater(20 * np.log10(q.max() / q[:4].mean()), 2.5, f'{ad}: girişten sonra yükselmiyor')


if __name__ == '__main__': unittest.main()
