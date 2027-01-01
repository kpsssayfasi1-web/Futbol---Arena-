"""Barın yanındaki değer izleyicinin gözünden yazılır. python test/test_bar.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from birlestir import izleyici_yazi as y

EKSI = '\u2212'
assert y('+0.4', 52.3, True) == EKSI + '0.4'    # siyahız, beyaz önde: biz gerideyiz
assert y('-1.2', 20, True) == '+1.2'
assert y('+0.4', 52.3, False) == '+0.4'
assert y('+0.0', 50, True) == y('-0.0', 50, False) == '0.0'
assert y('M1', 0, True) == 'M1' and y('M1', 0, False) == EKSI + 'M1'
assert y('M2', 100, True) == EKSI + 'M2' and y('M2', 100, False) == 'M2'
assert y('0-1', 0, True) == y('1-0', 100, True) == 'MAT'

# katmana giden veri: her hamlenin bar değeri, hükmü ve inişi eksiksiz; pay siyahın (izleyicinin) gözünden
import json, birlestir as B, hikaye as H
os.makedirs(B.C, exist_ok=True); B.veri(); v = json.load(open(f'{B.C}/veri.json')); F = H.film(); inis = [q for q in v['bar'] if not q['yeni']]
assert [q['t'] for q in inis] == [h['t1'] for h in F['hamle']] and len(v['bar']) == len(F['hamle']) + len(F['sahne'])
assert sorted(q['t'] for q in v['bar']) == [q['t'] for q in v['bar']]
d = [p['sans'] for s in F['sahne'] for p in s['deger']]; assert all(abs(q['sen'] - (100 - p)) < 0.06 for q, p in zip(v['bar'], d, strict=True))
print('OK')
