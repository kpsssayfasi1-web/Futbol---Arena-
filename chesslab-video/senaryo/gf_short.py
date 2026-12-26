# -*- coding: utf-8 -*-
"""Shorts: GPT-6.3 – Claude Fable 5.2 uzun videosundan kesit (dikey, ~60 sn).

Cümleler ve ses uzun videodan alınır (yeni seslendirme yok): SRC, uzun senaryodaki (bölüm, cümle no) çiftleridir.
Tahta 100. yarım hamleden sonraki pozisyonla açılır (51. Şf3'ten hemen önce); çatal, terfi ve mat oynanır.
Video matta biter; ŞAH MAT bandından sonra 1,5 sn sessiz "CHESSLAB · ABONE OL" yazısı gelir.
"""
import copy
import gpt63_fable52 as LONG

TITLE = "GPT-6.3 – Claude Fable 5.2: çatal ve mat (Shorts)"
TTS_REPLACE = LONG.TTS_REPLACE
CARDS = {}
HOOK_PLY = 100
START_CAM = ["f3", "g5", "f7"]

SRC = [("giris", 1), ("giris", 5)] + [("catal", k) for k in (1, 2, 3, 4, 5, 6, 11, 12, 13, 14, 15, 16)]

_by = {c["id"]: c for c in LONG.CHAPTERS}
_lines = []
for cid, no in SRC:
    L = copy.deepcopy(_by[cid]["lines"][no - 1])
    L.pop("cam", None) if cid == "giris" else None
    _lines.append(L)
_lines[1]["cam"] = ["f3", "g5"]

CHAPTERS = [dict(id="short", no=0, title="", theme="A", start="ply100", lines=_lines)]
