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

    def test_tas_tahtaya_girmez_dik_oturur_geri_gitmez(self):
        for h in H.konumlar()[1]:
            p = [H.tas_yeri(h, h['t0'] + (h['t1'] - h['t0']) * n / 200) for n in range(201)]; self.assertTrue(all(z >= -1e-9 for _, z in p)); self.assertTrue(all(b[0] >= a[0] - 1e-9 for a, b in zip(p, p[1:])))

    def test_alinan_tas_saldiran_varmadan_tozlasir(self):
        for h in H.konumlar()[1]:
            s = h['t1'] - h['t0']; self.assertEqual(H.toz(h, h['t0'])[0], 0); self.assertGreater(H.toz(h, h['t0'] + 0.62 * s)[0], 0.8); self.assertEqual(H.toz(h, h['t1'] - 0.2 * s)[0], 1)
            self.assertLess(h['t0'] + 0.72 * s + H.TOZ_SURE, h['t1'] + H.YERLES)        # son tane, canlı çizim bitmeden kaybolur

    def test_degerler_hamlelerle_ayni_sirada(self):
        import json; d = json.load(open(os.path.join(os.path.dirname(H.__file__), 'deger.json')))
        self.assertEqual([q['san'] for q in d['hamle']], [q[0] for q in H.HAMLE]); self.assertTrue(all(0 <= q['sans'] <= 100 for q in d['hamle']))
        for q, h in zip(d['hamle'], H.HAMLE): self.assertEqual(h[4], H.HUKUM[q['hukum']])

    def test_sozler_ust_uste_binmez(self):
        for a, b in zip(H.SOZ, H.SOZ[1:]): self.assertLessEqual(a[1], b[0])

    def test_kamera_yakin_cekim_disinda_sabit(self):
        self.assertEqual(H.kamera(1), H.GENIS); self.assertEqual(H.kamera(20), H.GENIS)

    def test_tahtadaki_olaylar_kurala_uygun(self):
        """Ok ve işaretlerin söylediği şey o andaki dizilişte gerçekten doğru mu?"""
        import chess; k = chess.parse_square; b = chess.Board(); [b.push_san(m) for m in H.ONCE]; ham = H.konumlar()[1]
        for tur, x, t0, t1 in H.OLAY:
            q = b.copy(); [q.push_san(h['san']) for h in ham if h['t1'] <= t0]
            if tur in ('tehdit', 'niyet', 'sah'): self.assertIn(k(x[-1]), q.attacks(k(x[0])), (tur, x))
            if tur == 'tehdit': self.assertNotEqual(q.color_at(k(x[0])), q.color_at(k(x[-1])))
            if tur == 'sah': self.assertEqual(q.king(q.turn), k(x[-1])); self.assertTrue(q.is_check())
            if tur == 'kapali': self.assertEqual({k(y) for y in x}, set(q.attacks(q.king(q.turn)))); self.assertFalse(any(m.from_square == q.king(q.turn) for m in q.legal_moves))
            if tur == 'engel': self.assertIn(k(x[2]), chess.SquareSet(chess.between(k(x[0]), k(x[1])))); self.assertIsNotNone(q.piece_at(k(x[2])))
            if tur == 'red': self.assertFalse(q.is_legal(chess.Move(k(x[0]), k(x[1])))); self.assertTrue(q.is_pseudo_legal(chess.Move(k(x[0]), k(x[1]))))
            if tur == 'bag': self.assertTrue(q.is_pinned(q.color_at(k(x[1])), k(x[1]))); self.assertEqual(q.king(q.color_at(k(x[1]))), k(x[2]))
            for h in ham: self.assertFalse(t0 < h['t0'] < t1 - 0.4, f"{tur} olayı {h['san']} başlarken sürüyor")


    def test_abone_karti(self):
        """En az bir kez; mattan önce kapanır, hamle oynanırken görünmez, basıldıktan sonra okunacak kadar kalır, sözü karta sığar."""
        ham = H.konumlar()[1]; self.assertTrue(H.ABONE)
        for a, bas, b, soz in H.ABONE:
            self.assertTrue(0.9 <= bas - a <= 1.3 and 1.3 <= b - bas <= 2.0); self.assertLessEqual(b, ham[-1]['t0']); self.assertLessEqual(len(soz), 24)
            for h in ham: self.assertFalse(a < h['t1'] and h['t0'] < b, h['san'])
        for p, q in zip(H.ABONE, H.ABONE[1:]): self.assertGreater(q[0] - p[2], 60)


if __name__ == '__main__': unittest.main()
