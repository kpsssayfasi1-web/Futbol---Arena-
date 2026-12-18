# -*- coding: utf-8 -*-
"""Hangi uzun video senaryosunun işleneceğini seçer ve dosya yollarını verir.

Seçim GF_SENARYO ortam değişkeniyle yapılır (varsayılan: gpt63_fable52, ilk uzun video):
  GF_SENARYO=gurel_gukesh python3 tools/build_gf.py --audio
Senaryo modülünde ID (dosya öneki) yoksa eski adlar kullanılır: src/gf_data.js, senaryo/timing.json, senaryo/ses.
"""
import os, sys, importlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = os.path.dirname(ROOT)
sys.path.insert(0, os.path.join(ROOT, "senaryo"))

NAME = os.environ.get("GF_SENARYO", "gpt63_fable52")
SC = importlib.import_module(NAME)
PFX = getattr(SC, "ID", "gf")
OLD = PFX == "gf"          # ilk video eski dosya adlarını korur


def _suffix(base, ext):
    return f"{base}{ext}" if OLD else f"{base}_{PFX}{ext}"


PGN = os.path.join(REPO, "chess-shorts", "pgn", getattr(SC, "PGN", "gpt63-fable52-2026.pgn"))
EVAL = os.path.join(REPO, "chess-shorts", "arastirma", getattr(SC, "EVAL", "gpt63-fable52-analiz.json"))
TIMING = os.path.join(ROOT, "senaryo", _suffix("timing", ".json"))
SES = os.path.join(ROOT, "senaryo", "ses" if OLD else f"ses_{PFX}")
DATA = os.path.join(ROOT, "src", f"{PFX}_data.js")
SESLENDIRME = os.path.join(ROOT, "senaryo", _suffix("seslendirme", ".md"))
KONTROL = os.path.join(ROOT, "senaryo", _suffix("kontrol", ".txt"))
