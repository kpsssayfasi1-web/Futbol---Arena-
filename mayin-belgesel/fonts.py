"""@fontsource paketlerinden Türkçe karakterli TTF üretir: python fonts.py <paket klasörü> <çıktı>"""
import sys, os
from fontTools.ttLib import TTFont
from fontTools.merge import Merger
src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True)
for pk, w, st, name in [('anton', 400, 'normal', 'Anton'), ('playfair-display', 600, 'italic', 'PlayfairI'), ('barlow-semi-condensed', 600, 'normal', 'Barlow600'),
                        ('barlow-semi-condensed', 700, 'normal', 'Barlow700'), ('barlow-condensed', 500, 'normal', 'BarlowC500')]:
    d = next(x for x in os.listdir(src) if x.startswith('fontsource-' + pk + '-') and os.path.isdir(f'{src}/{x}')); parts = []
    for sub in ('latin', 'latin-ext'):
        f = TTFont(f'{src}/{d}/package/files/{pk}-{sub}-{w}-{st}.woff'); f.flavor = None
        for tb in ('GSUB', 'GPOS', 'GDEF', 'STAT'): 
            if tb in f and tb != 'GPOS': del f[tb]
        p = f'{out}/_{name}-{sub}.ttf'; f.save(p); parts.append(p)
    m = Merger().merge(parts); m.save(f'{out}/{name}.ttf'); [os.remove(p) for p in parts]
    cm = TTFont(f'{out}/{name}.ttf').getBestCmap(); print(name, 'eksik:', [c for c in 'ğüşıöçĞÜŞİÖÇ–·’+?!0123456789' if ord(c) not in cm])
