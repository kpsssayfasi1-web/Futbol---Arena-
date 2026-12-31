#!/usr/bin/env python3
"""Gerçek Lichess maçlarından açılış konumlarında hangi hamlenin kaç kez oynandığını sayar.

Sonuç: data/acilis-sikligi.json  {konum: {hamle: [ortalama 1500 altı maç, 1500 ve üstü maç]}}. Depodaki tablo
Temmuz 2014'ün 1.048.280 puanlı maçından üretildi. Veri: https://database.lichess.org (CC0).
Maia ilk 5 hamleyle eğitilmediği için açılışta bu tablo kullanılır.

  pip install zstandard chess
  python3 src/acilis-sikligi.py lichess_db_standard_rated_2014-07.pgn.zst
"""
import collections
import io
import json
import os
import re
import sys
from multiprocessing import Pool

import chess
import zstandard

PLIES = 20
MIN_LINE = 3  # bir hamle sırasının sayılması için en az maç
MIN_POSITION = 50  # tabloya giren konumun en az maç sayısı
SPLIT = 1500
OUT = os.path.join(os.path.dirname(__file__), "..", "data", "acilis-sikligi.json")


def read_games(path):
    """(ortalama puan, hamleler) çiftleri."""
    white = black = ""
    with open(path, "rb") as raw:
        for line in io.TextIOWrapper(zstandard.ZstdDecompressor().stream_reader(raw), "utf8", errors="replace"):
            if line.startswith("[WhiteElo"):
                white = line[11:-3]
            elif line.startswith("[BlackElo"):
                black = line[11:-3]
            elif line[0] == "1" and white.isdigit() and black.isdigit():
                text = re.sub(r"\{[^}]*\} ?|\d+\.(\.\.)? |[?!]", "", line)
                yield (int(white) + int(black)) / 2, [m for m in text.split()[:PLIES] if m[0] not in "01*"]


def count_lines(games):
    """Hamle sırası -> maç sayısı; seyrek dallar her adımda elenir."""
    total, alive = {}, [("", g) for g in games]
    for ply in range(PLIES):
        step = [(f"{line}{g[ply]} ", g) for line, g in alive if len(g) > ply]
        counts = {k: n for k, n in collections.Counter(k for k, _ in step).items() if n >= MIN_LINE}
        total.update(counts)
        alive = [(k, g) for k, g in step if k in counts]
    return total


def by_position(low, high):
    """Farklı hamle sıralarıyla ulaşılan aynı konumları birleştirir."""
    table = collections.defaultdict(lambda: collections.defaultdict(lambda: [0, 0]))
    boards = {"": chess.Board()}
    for line in sorted(set(low) | set(high), key=lambda k: k.count(" ")):
        parent, _, san = line[:-1].rpartition(" ")
        board = boards.get(f"{parent} " if parent else "")
        if board is None:
            continue
        move = board.parse_san(san)
        row = table[" ".join(board.fen().split()[:4])][move.uci()]
        row[0] += low.get(line, 0)
        row[1] += high.get(line, 0)
        if low.get(line, 0) + high.get(line, 0) >= MIN_LINE * 5:
            boards[line] = board.copy(stack=False)
            boards[line].push(move)
    return {k: v for k, v in table.items() if sum(map(sum, v.values())) >= MIN_POSITION}


def main(path):
    bands = [[], []]
    for elo, moves in read_games(path):
        bands[elo >= SPLIT].append(moves)
    with Pool(2) as pool:
        low, high = pool.map(count_lines, bands, chunksize=1)
    table = by_position(low, high)
    with open(OUT, "w", encoding="utf8") as f:
        json.dump(table, f, separators=(",", ":"))
    print(f"{sum(map(len, bands))} maç, {len(table)} konum")


if __name__ == "__main__":
    main(sys.argv[1])
