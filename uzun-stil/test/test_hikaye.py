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
            self.assertEqual((H.tas_yeri(h, h['t0'])[0], H.tas_yeri(h, h['t1'])[0]), (0, 1)); self.assertAlmostEqual(H.tas_yeri(h, h['t1'])[1], 0)

    def test_ok_ve_cerceveler_hamle_sirasinda_yok(self):
        for f in range(int(H.SURE * H.FPS)):
            if H.parca(f / H.FPS)[0] != 'dur': self.assertEqual(H.isaretler(f / H.FPS), (), f'kare {f}')

    def test_tas_tahtaya_girmez_ve_dik_oturur(self):
        import math
        for h in H.konumlar()[1]:
            for n in range(201):
                _, z, e, _ = H.tas_yeri(h, h['t0'] + (h['t1'] - h['t0']) * n / 200); self.assertGreaterEqual(z - 0.32 * abs(math.sin(e)), -0.012, f"{h['san']} {n}")
            self.assertAlmostEqual(H.tas_yeri(h, h['t1'])[2], 0)

    def test_alinan_tas_saldiran_inmeden_kaybolur(self):
        for h in H.konumlar()[1]:
            if h['alma']: self.assertEqual(H.alinan(h, h['t0'])[0], 0); self.assertGreater(H.alinan(h, h['t1'] - 0.1 * (h['t1'] - h['t0']))[2], 1.7)

    def test_degerler_hamlelerle_ayni_sirada(self):
        import json; d = json.load(open(os.path.join(os.path.dirname(H.__file__), 'deger.json')))
        self.assertEqual([q['san'] for q in d['hamle']], [q[0] for q in H.HAMLE]); self.assertTrue(all(0 <= q['sans'] <= 100 for q in d['hamle']))
        for q, h in zip(d['hamle'], H.HAMLE): self.assertEqual(h[4] == '??', q['hukum'] == 'Büyük hata')

    def test_sozler_ust_uste_binmez(self):
        for a, b in zip(H.SOZ, H.SOZ[1:]): self.assertLessEqual(a[1], b[0])

    def test_kamera_yakin_cekim_disinda_sabit(self):
        self.assertEqual(H.kamera(1), H.GENIS); self.assertEqual(H.kamera(20), H.GENIS)

    def test_duran_karede_renkler_levhayla_ayni(self):
        """Levha tek andır; renk hâlâ yayılırken levha kullanılırsa kare bir an yanıp söner."""
        for f in range(int(H.SURE * H.FPS)):
            t = f / H.FPS; tur, i = H.parca(t); dolu = lambda q: {k: v for k, v in H.kare_rengi(q).items() if v[1] > 0}
            if tur == 'dur': self.assertEqual(dolu(t), dolu(H.durgun_an(i)), f'kare {f}')


if __name__ == '__main__': unittest.main()
