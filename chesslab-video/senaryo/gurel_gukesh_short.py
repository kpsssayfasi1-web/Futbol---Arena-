# -*- coding: utf-8 -*-
"""Ediz Gürel – Gukesh uzun videosundan Shorts kesiti (dikey, three.js, aynı stil).

Kesitte yeni seslendirme yok: cümleler ve ses uzun videodan (senaryo/ses_gg/tum.mp3, timing_gg.json) alınır.
Akış: saat ve rakipler (giriş 1-3), 40... Kd3 (giriş 4-6: "asıl kırılma bir fil hamlesinde saklı"),
41. h5, sonra 41... Fd8'den 52. Kb1'e kadar bütün hamleler ve terk (final 2-23). Video "1-0" bandında biter.
  GF_SENARYO=gurel_gukesh python3 tools/build_gf.py --short --audio
  node render/run_gf.js --vertical --data ggs_data.js --name ggs --range a,b
  GF_SENARYO=gurel_gukesh python3 tools/finish_gf.py --short        -> out/ggs.mp4
"""
import copy
import gurel_gukesh as LONG

TITLE = "Ediz Gürel – Gukesh: saatle yarış ve fil hatası (Shorts)"
TTS_REPLACE = LONG.TTS_REPLACE
META = LONG.META                 # adlar, giriş saati, "1-0" bandı
CARDS = {}
OVERRIDE = getattr(LONG, "OVERRIDE", {})       # rozetler uzun videoyla aynı (40... Kd3??, 46... Fxa3??)
BOOK_PLIES = LONG.BOOK_PLIES
HOOK_PLY = LONG.HOOK_PLY         # 79: 40... Kd3'ten önceki pozisyon; kesit bu pozisyondan başlar
START_CAM = LONG.START_CAM       # ilk kare: d4'teki siyah kale
SRC = ([("giris", k) for k in (1, 2, 3, 4, 5, 6)] + [("saat", 19)]
       + [("final", k) for k in (2, 3, 4, 5, 7, 9, 11, 12, 13, 14, 15, 17, 18, 19, 21, 23)])

_by = {c["id"]: c for c in LONG.CHAPTERS}
_lines = [copy.deepcopy(_by[cid]["lines"][no - 1]) for cid, no in SRC]
CHAPTERS = [dict(id="short", no=0, title="", theme="A", start=f"ply{HOOK_PLY}", lines=_lines)]
