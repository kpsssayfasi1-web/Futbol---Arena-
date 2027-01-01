# -*- coding: utf-8 -*-
"""Soyma deneyi ve çok pozisyonlu senaryo denetimleri. Kullanım: ../chess-shorts/.venv/bin/python -m unittest tools/test_soyma.py"""
import os
import sys
import types
import unittest

import chess

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import multi  # noqa: E402
import soyma  # noqa: E402
from soyma_deneyi import LADDER, outcome, start  # noqa: E402


def scenario(lines, oyun=("4-iki-fil", 8, 36)):
    return types.SimpleNamespace(CHAPTERS=[dict(id="x", oyun=oyun, lines=lines)])


class Records(unittest.TestCase):
    def test_every_game_replays_to_its_recorded_result(self):
        for step, removed in LADDER.items():
            games = soyma.load(step)["games"]
            self.assertEqual(len(games), 10, step)
            self.assertEqual(len({" ".join(m["san"] for m in g["moves"]) for g in games}), 10, f"{step}: aynı oyun iki kez")
            for i, g in enumerate(games, 1):
                b = soyma.board((step, i, 0))
                self.assertEqual(b.fen(), start(removed).fen())
                for m in g["moves"]:
                    b.push_san(m["san"])
                self.assertEqual(b.fen(), g["finalFen"], f"{step} {i}")
                self.assertEqual(outcome(b), (g["result"], g["why"]), f"{step} {i}")


class Walk(unittest.TestCase):
    def test_accepts_recorded_moves_and_reaches_mate(self):
        steps = list(multi.walk(scenario([dict(mv="h7 Qd6 Qg8+ Rxg8 hxg8=Q#")])))
        self.assertTrue(multi.after_path(steps[-1][6], steps[-1][5]).is_checkmate())

    def test_rejects_move_that_was_not_played(self):
        with self.assertRaisesRegex(ValueError, "kayıtta yok"):
            list(multi.walk(scenario([dict(mv="c4")])))

    def test_side_line_is_allowed_only_when_marked(self):
        self.assertEqual(len(list(multi.walk(scenario([dict(mv="c4", yan=True)])))), 1)

    def test_jump_changes_base_position(self):
        steps = list(multi.walk(scenario([dict(ileri=("7-vezir", 3, 44)), dict(mv="h4 Qb2+ Ka4 Qb5#")])))
        self.assertTrue(multi.after_path(steps[-1][6], steps[-1][5]).is_checkmate())


class Dressed(unittest.TestCase):
    def test_puts_removed_piece_back(self):
        b = multi.dressed(start(["b1"]), [(0, "b1")])
        self.assertEqual(b.board_fen(), chess.Board().board_fen())

    def test_rejects_piece_that_is_not_missing(self):
        with self.assertRaisesRegex(ValueError, "zaten tahtada"):
            multi.dressed(start(["b1"]), [(0, "g1")])


class Scores(unittest.TestCase):
    def test_wrong_spoken_score_is_an_error(self):
        errors = []
        multi.check_scores(scenario([dict(skor=("4-iki-fil", 2)), dict(skor=("4-iki-fil", 3))]), errors)
        self.assertEqual(len(errors), 1)


if __name__ == "__main__":
    unittest.main()
