# -*- coding: utf-8 -*-
"""Soyma deneyinin kayıtları (chess-shorts/maclar/soyma/<basamak>.json): konum, puan ve sonuç dizisi okur.

Senaryodaki bütün konumlar ve puanlar buradan gelir; elle yazılan sayı tools/multi.py'de bununla karşılaştırılır.
"""
import functools
import json
import os

import chess

DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "chess-shorts", "maclar", "soyma")
POINTS = {"1-0": 1.0, "1/2-1/2": 0.5, "0-1": 0.0}


@functools.lru_cache(maxsize=None)
def load(step):
    with open(os.path.join(DIR, step + ".json"), encoding="utf-8") as f:
        return json.load(f)


def record(ref):
    step, game, ply = ref
    return load(step)["games"][game - 1], ply


def board(ref):
    """(basamak, maç no, yarım hamle) -> o andaki tahta."""
    g, ply = record(ref)
    if ply > len(g["moves"]):
        raise ValueError(f"{ref}: kayıtta {len(g['moves'])} yarım hamle var")
    b = chess.Board(g["startFen"])
    for m in g["moves"][:ply]:
        b.push_san(m["san"])
    return b


def next_san(ref, done):
    """Kayıtta ref konumundan `done` yarım hamle sonra oynanan hamle (yoksa None)."""
    g, ply = record(ref)
    k = ply + done
    return g["moves"][k]["san"] if k < len(g["moves"]) else None


def results(step):
    return [POINTS[g["result"]] for g in load(step)["games"]]


def score(step):
    return sum(results(step))


def tr(x):
    """9.5 -> '9,5', 10.0 -> '10'"""
    return ("%g" % x).replace(".", ",")
