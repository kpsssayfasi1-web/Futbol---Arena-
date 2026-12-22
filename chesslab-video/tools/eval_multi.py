# -*- coding: utf-8 -*-
"""Çok pozisyonlu senaryonun bütün konumlarını Stockfish ile ölçer -> chess-shorts/arastirma/<EVAL>

Kullanım:  GF_SENARYO=yedi_hata python3 tools/eval_multi.py
Fiyatı belirleyen konumlar bölümdeki derinlikte (24, oyunsonu 30), diğerleri LINE_DEPTH derinliğinde ölçülür.
Dört motor paralel çalışır (her biri tek iş parçacığı); ölçülmüş konumlar yeniden ölçülmez.
"""
import json
import os
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed

import chess
import chess.engine

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import multi  # noqa: E402
import senaryo as P  # noqa: E402

LINE_DEPTH = 20
WORKERS = min(4, os.cpu_count() or 1)
STOCKFISH = os.environ.get("STOCKFISH", "/usr/games/stockfish")


def measure(job):
    epd, depth = job
    b = chess.Board(epd + " 0 1")
    if b.is_game_over():
        return epd, dict(cp=0 if not b.is_checkmate() else (-10000 if b.turn else 10000), mate=None, depth=0)
    with chess.engine.SimpleEngine.popen_uci(STOCKFISH) as e:
        e.configure({"Hash": 256})
        r = e.analyse(b, chess.engine.Limit(depth=depth))
    s = r["score"].white()
    return epd, dict(cp=s.score(), mate=s.mate(), depth=r["depth"], best=b.san(r["pv"][0]))


def save(data):
    with open(P.EVAL, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)


def main():
    old = json.load(open(P.EVAL, encoding="utf-8")) if os.path.exists(P.EVAL) else {}
    jobs = [(e, d or LINE_DEPTH) for e, d in multi.fens(P.SC).items() if old.get(e, {}).get("depth", -1) < (d or LINE_DEPTH)
            and not (e in old and old[e]["depth"] == 0)]
    data = dict(old)
    with ThreadPoolExecutor(WORKERS) as ex:
        for f in as_completed([ex.submit(measure, j) for j in sorted(jobs, key=lambda j: -j[1])]):
            epd, r = f.result()
            data = {**data, epd: r}
            save(data)                                   # yarıda kesilirse ölçülenler kalır
    print(f"{len(jobs)} konum ölçüldü, toplam {len(data)}")
    for ch in P.SC.CHAPTERS:
        if ch.get("rank"):
            print(ch["rank"], multi.price(P.SC, data, ch))


if __name__ == "__main__":
    main()
