"""Filmin zaman çizelgesi, hareketi ve tahtada söyledikleri doğru mu? python test/test_hikaye.py"""
import glob, json, os, sys, unittest
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import chess
import degerle as D, hikaye as H

F = H.film(); HAM = F['hamle']; k = chess.parse_square


def tahta(sahne, t):
    """Sahnede t anına kadar inmiş hamlelerden sonraki konum."""
    n = sum(h['t1'] <= t + 1e-6 for h in H.sahne_hamleleri(sahne)); return [b.copy() for b, _ in D.konumlar(F['sahne'][sahne])][n]


class Kurgu(unittest.TestCase):
    def test_sahneler_arasiz(self):
        S = F['sahne']; self.assertEqual((S[0]['k0'], S[-1]['k1']), (0, F['kare']))
        for a, b in zip(S, S[1:]): self.assertEqual(a['k1'], b['k0'])

    def test_hamleler_sahnesinde_ve_sirayla(self):
        for i, s in enumerate(F['sahne']):
            L = H.sahne_hamleleri(i); self.assertEqual(len(s['diz']), len(L) + 1)
            for h in L: self.assertGreaterEqual(h['k0'], s['k0']); self.assertLessEqual(h['k1'] + (H.KAMERA if h['mat'] else 0), s['k1'], h['san'])
            for a, b in zip(L, L[1:]): self.assertGreaterEqual(b['k0'], a['k1'] + a['kuyruk'] - 1, (a['san'], b['san']))

    def test_dizilis_konumla_ayni(self):
        for s in F['sahne']:
            for d, (b, _) in zip(s['diz'], D.konumlar(s), strict=True): self.assertEqual({chess.parse_square(q): (t[0] == 'w', t[1]) for q, t in d.items()}, {q: (p.color, p.symbol().upper()) for q, p in b.piece_map().items()})

    def test_mat_yalniz_mat_konumunda(self):
        self.assertEqual(sum(h['mat'] for h in HAM), 5)
        for h in HAM: b = tahta(h['sahne'], h['t1']); self.assertEqual((h['mat'], h['sah']), (b.is_checkmate(), b.is_check()), h['san'])

    def test_sonuclar_mac_kayitlariyla_ayni(self):
        d = os.path.join(H.K, '..', 'chess-shorts', 'maclar', 'renk')
        for ad, dizi in F['sonuc'].items():
            for i, r in enumerate(dizi, 1): self.assertEqual({'1-0': '1', '0-1': '0', '1/2-1/2': '½'}[json.load(open(f'{d}/{ad}-{i}.json'))['result']], r, f'{ad}-{i}')

    def test_sozler_ust_uste_binmez(self):
        for a, b in zip(F['soz'], F['soz'][1:]): self.assertLessEqual(a['t1'], b['t0'] + 1e-6)
        for s in F['soz']: self.assertEqual(sorted(w[1] for w in s['kel']), [w[1] for w in s['kel']])

    def test_bant_sonucu_soyler(self):
        """ŞAH MAT bandı matla, BERABERE bandı gerçekten berabere biten maçta çıkar; mat olan şah doğru renktedir."""
        for q in F['bant']:
            i = H.sahne_no(int(q['t0'] * H.FPS)); b = tahta(i, q['t0'])
            if q['sah'] == 'iki': self.assertIn(F['sahne'][i]['yer'].split('@')[0], ('kulup-2', 'tam-1', 'fazladan-2', 'fazladan-3'))
            else: self.assertTrue(b.is_checkmate()); self.assertEqual(q['sah'], 'w' if b.turn else 'b')

    def test_abone_karti(self):
        """Üç kez; hamle oynanırken görünmez, sözü karta sığar ve her seferinde başkadır."""
        A = F['abone']; self.assertEqual(len(A), 3); self.assertEqual(len({q[3] for q in A}), 3)
        for a, bas, b, soz in A:
            self.assertTrue(0.9 <= bas - a <= 1.3 and 1.3 <= b - bas <= 2.0); self.assertLessEqual(len(soz), 24)
            for h in HAM: self.assertFalse(a < h['t1'] and h['t0'] < b, h['san'])
        for p, q in zip(A, A[1:]): self.assertGreater(q[0] - p[2], 60)


class Hareket(unittest.TestCase):
    def test_hamle_kendi_karesinde_baslar_ve_biter(self):
        for h in HAM: self.assertEqual((H.tas_yeri(h, h['t0'])[0], H.tas_yeri(h, h['t1'])[0]), (0, 1)); self.assertAlmostEqual(H.tas_yeri(h, h['t1'])[1], 0)

    def test_tas_tahtaya_girmez_geri_gitmez(self):
        for h in HAM: p = [H.tas_yeri(h, h['t0'] + (h['t1'] - h['t0']) * n / 60) for n in range(61)]; self.assertTrue(all(z >= -1e-9 for _, z in p)); self.assertTrue(all(b[0] >= a[0] - 1e-9 for a, b in zip(p, p[1:])))

    def test_alinan_tas_saldiran_varmadan_tozlasir(self):
        for h in HAM:
            s = h['t1'] - h['t0']; self.assertEqual(H.toz(h, h['t0'])[0], 0); self.assertGreater(H.toz(h, h['t0'] + 0.62 * s)[0], 0.8); self.assertEqual(H.toz(h, h['t1'] - 0.2 * s)[0], 1)
            self.assertLess(h['t0'] + 0.72 * s + H.toz_sure(h), h['t1'] + H.YERLES)        # son tane, canlı çizim bitmeden kaybolur

    def test_kamera_yalniz_matta_ve_ayna(self):
        for t in range(0, int(F['kare'] / H.FPS)): self.assertEqual(H.mat_ani(t) is None, H.kamera(t) == H.GENIS)
        for q in range(H.KAMERA + 1): self.assertAlmostEqual(H.yakinlik(q), H.yakinlik(H.KAMERA - q))

    def test_her_kare_bir_seye_karsilik_gelir(self):
        for f in range(F['kare']):
            tur, a, n = H.parca(f)
            if tur == 'hamle': self.assertTrue(0 < n < a['n'] + a['kuyruk'])
            if tur == 'dur': self.assertTrue(0 <= n < len(F['sahne'][a]['diz']))


class Dogruluk(unittest.TestCase):
    def test_degerler_eksiksiz(self):
        var = json.load(open(f"{H.K}/filmler/{F['ad']}.deger.json"))
        for s in F['sahne']:
            d = var[D.anahtar(s)]; self.assertEqual(len(d), len(s['diz']))
            for q in d: self.assertTrue(0 <= q['sans'] <= 100); self.assertTrue('derinlik' not in q or q['derinlik'] >= 24 or q['yazi'][0] == 'M', q)
        for h in HAM: self.assertIn(h['hukum'], D.SINIF)

    def test_tahtadaki_olaylar_kurala_uygun(self):
        """Ok ve işaretlerin söylediği şey o andaki dizilişte gerçekten doğru mu?"""
        for o in F['olay']:
            tur, x, t0 = o['tur'], o['k'], o['t0']; q = tahta(o['sahne'], t0); m = (tur, x, t0)
            if tur in ('niyet', 'sah'): self.assertTrue(k(x[-1]) in q.attacks(k(x[0])) or q.piece_type_at(k(x[0])) == chess.PAWN and q.piece_at(k(x[-1])) is None, m)
            if tur == 'sah': self.assertEqual(q.king(q.turn), k(x[-1]), m); self.assertTrue(q.is_check(), m)
            if tur == 'tehdit': self.assertTrue(k(x[-1]) in q.attacks(k(x[0])) or q.piece_type_at(k(x[0])) == chess.PAWN, m); self.assertNotEqual(q.color_at(k(x[0])), q.color_at(k(x[-1])), m)
            if tur == 'kapali': self.assertEqual({k(y) for y in x}, set(q.attacks(q.king(q.turn))), m)
            if tur == 'odak': self.assertTrue(all(q.piece_at(k(y)) for y in x), m)


if __name__ == '__main__': unittest.main()
