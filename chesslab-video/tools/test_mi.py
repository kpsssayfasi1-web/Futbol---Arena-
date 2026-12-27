# -*- coding: utf-8 -*-
"""Gerçek oyun videosunda ana yolun kayıtla aynı olduğunu denetler (senaryo/magnus_istanbul.py).

Kullanım: ../chess-shorts/.venv/bin/python tools/test_mi.py
Her bölümde pgn = (dosya, başlangıç yarım hamlesi). yan=True satırları kayıtta yoktur; onlardan sonra ya `back` gelir
ya da bölüm biter. Bölüm kayıttaki son hamleye kadar gider (giriş bölümü hariç).
"""
import os
import sys

import chess
import chess.pgn

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PGN_DIR = os.path.join(os.path.dirname(ROOT), "chess-shorts", "pgn")
sys.path.insert(0, os.path.join(ROOT, "senaryo"))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import magnus_istanbul as SC  # noqa: E402
import multi  # noqa: E402


def record(ch):
    name, start = ch["pgn"]
    with open(os.path.join(PGN_DIR, name), encoding="utf-8") as f:
        game = chess.pgn.read_game(f)
    moves = list(game.mainline_moves())
    board = game.board()
    for m in moves[:start]:
        board.push(m)
    return board, moves[start:]


def check(ch):
    errors, (board, moves) = [], record(ch)
    if multi.start_board(ch).epd() != board.epd():
        errors.append(f"{ch['id']}: başlangıç konumu kayıttan farklı: {board.fen()}")
    path, side, reached = [], False, 0
    b = board.copy()
    for k, line in enumerate(ch["lines"]):
        if "back" in line:
            path, side = path[:line["back"]], False
            b = multi.after_path(board, path)
            if path != moves[:len(path)]:
                errors.append(f"{ch['id']} {k+1}: geri sarma kayıttaki yola dönmüyor")
        side = side or bool(line.get("yan"))
        for tok in line.get("mv", "").split():
            mv = b.parse_san(multi.split_mark(tok)[0])
            if not side and (len(path) >= len(moves) or moves[len(path)] != mv):
                errors.append(f"{ch['id']} {k+1}: {tok} kayıtta yok")
            path = path + [mv]
            b.push(mv)
            reached = reached if side else len(path)
    if ch["no"] and reached != len(moves):
        errors.append(f"{ch['id']}: ana yol {reached} yarım hamle, kayıt {len(moves)}")
    return errors


if __name__ == "__main__":
    found = [e for ch in SC.CHAPTERS for e in check(ch)]
    print("\n".join(found) or f"{len(SC.CHAPTERS)} bölüm kayıtla aynı")
    sys.exit(1 if found else 0)
