import os, sys, unittest
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
import hikaye as H


class Hikaye(unittest.TestCase):
    def test_son_konum_mat(self): self.assertTrue(H.konumlar()[2].is_checkmate())

    def test_e2_piyonu_bagli_ve_vezirin_onu_kapali(self):
        import chess; b = H.konumlar()[2]
        self.assertTrue(b.is_pinned(chess.WHITE, chess.E2)); self.assertEqual(b.piece_type_at(chess.D2), chess.KNIGHT)
        self.assertNotIn(chess.D3, b.attacks(chess.D1))

    def test_hamle_kendi_karesinde_baslar_ve_biter(self):
        for h in H.konumlar()[1]:
            self.assertEqual((H.tas_yeri(h, h['t0'])[0], H.tas_yeri(h, h['t1'])[0]), (0, 1)); self.assertEqual(H.tas_yeri(h, h['t1'])[1], 0)

    def test_ok_ve_isaretler_hamle_sirasinda_yok(self):
        for h in H.konumlar()[1]:
            for *_, a, b in H.OK + H.ISARET: self.assertFalse(a < h['t1'] and b > h['t0'])

    def test_sozler_ust_uste_binmez(self):
        for a, b in zip(H.SOZ, H.SOZ[1:]): self.assertLessEqual(a[1], b[0])

    def test_kamera_yakin_cekim_disinda_sabit(self):
        self.assertEqual(H.kamera(1), H.GENIS); self.assertEqual(H.kamera(20), H.GENIS)

    def test_duran_karede_mat_kirmizisi_tamdir(self):
        """Levhada mat karesi tam kırmızıdır; kızarma sürerken levha kullanılırsa kırmızı bir kare yanıp söner."""
        for f in range(int(H.SURE * H.FPS)):
            t = f / H.FPS; tur, i = H.parca(t)
            if tur == 'dur' and i == 4:
                self.assertAlmostEqual(H.kare_rengi(t).get('e1', ('', 0))[1], 1, msg=f'kare {f}')


if __name__ == '__main__': unittest.main()
