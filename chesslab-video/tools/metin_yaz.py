# -*- coding: utf-8 -*-
"""Senaryodaki satırlardan okunacak konuşma metnini yazar.  Kullanım: python3 tools/metin_yaz.py sekiz_tuzak"""
import importlib
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "senaryo"))


def metin(sc):
    out = [f"# {sc.TITLE}: konuşma metni", "", f"`{sc.__name__}.py` satırlarından üretilir (tools/metin_yaz.py), elle değiştirilmez.", ""]
    for c in sc.CHAPTERS:
        moves = " ".join(L["mv"] for L in c["lines"] if L.get("mv"))
        taraf = "siyah" if c.get("sen") == "b" else "beyaz"
        out += [f"## {c['no']}. {c['title'] or 'GİRİŞ'}", f"sen: {taraf} · {moves}", "", "\n".join(L["s"] for L in c["lines"]), ""]
    return "\n".join(out)


if __name__ == "__main__":
    ad = sys.argv[1]
    with open(os.path.join(ROOT, "senaryo", f"{ad}_metin.md"), "w", encoding="utf-8") as f:
        f.write(metin(importlib.import_module(ad)))
