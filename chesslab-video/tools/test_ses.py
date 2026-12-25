# -*- coding: utf-8 -*-
"""Ses akıcılığı testleri: duraksama kısaltma, müzik kısma ve cümle düzeyi.  Çalıştır: ../chess-shorts/.venv/bin/python tools/test_ses.py"""
import os, sys, unittest
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [os.path.join(ROOT, "tools"), os.path.join(ROOT, "audio")]
import align_gf as A  # noqa: E402
import finish_gf as F  # noqa: E402
from music import duck  # noqa: E402

LIMITS = dict(orta=0.20, virgul=0.28, son=0.42)


def tone(sec, amp, sr=A.SR):
    return (amp * np.sin(2 * np.pi * 220 * np.arange(int(sec * sr)) / sr)).astype(np.float32)


def speech(gap, quiet=0.0):
    return np.concatenate([tone(0.5, 0.3), tone(gap, quiet), tone(0.5, 0.3)])


def words(mark):
    return [dict(w="bir" + mark, s=0.0, e=0.5), dict(w="iki", s=0.9, e=1.4)]


class PauseCuts(unittest.TestCase):
    def test_long_mid_sentence_pause_is_shortened_to_limit(self):
        (a, b), = A.pause_cuts(speech(0.4), words(""), 0, 1.4, LIMITS)
        self.assertAlmostEqual(b - a, 0.2, delta=0.03)
        self.assertGreater(a, 0.5); self.assertLess(b, 0.9)      # kesik yalnızca sessizliğin içinde

    def test_sentence_end_keeps_its_breath(self):
        self.assertEqual(A.pause_cuts(speech(0.4), words("."), 0, 1.4, LIMITS), [])

    def test_soft_sounds_are_not_treated_as_silence(self):
        self.assertEqual(A.pause_cuts(speech(0.4, quiet=0.01), words(""), 0, 1.4, LIMITS), [])


class Mix(unittest.TestCase):
    def test_music_stays_down_between_sentences(self):
        voice = np.repeat(speech(0.4)[:, None], 2, 1)
        out = duck(np.ones_like(voice), voice, A.SR, hold=0.6, rel=0.9)
        self.assertLess(out[int(0.85 * A.SR), 0], 0.52)

    def test_line_levels_move_towards_each_other(self):
        v = np.repeat(np.concatenate([tone(1, 0.3, F.SR), tone(1, 0.2, F.SR), tone(1, 0.25, F.SR)])[:, None], 2, 1)
        out = F.level_lines(v, [(i * F.SR, (i + 1) * F.SR) for i in range(3)])
        peak = [np.abs(out[i * F.SR:(i + 1) * F.SR]).max() for i in range(3)]
        self.assertLess(peak[0] / peak[1], 1.2)


if __name__ == "__main__":
    unittest.main()
