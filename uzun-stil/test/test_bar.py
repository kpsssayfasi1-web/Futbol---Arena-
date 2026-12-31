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
assert y('0-1', 0, True) == '0-1'

# katmana giden veri: her hamlenin bar değeri, hükmü ve inişi eksiksiz; pay siyahın (izleyicinin) gözünden
import json, birlestir as B, hikaye as H
os.makedirs(B.C, exist_ok=True); B.veri(); v = json.load(open(f'{B.C}/veri.json')); d = json.load(open(f'{B.K}/deger.json'))
assert [q['t'] for q in v['bar'][1:]] == [h[1] for h in H.HAMLE] and [q['deger'] for q in v['bar'][1:]] == [h[4] for h in H.HAMLE]
assert all(abs(q['sen'] - (100 - p['sans'])) < 1e-9 for q, p in zip(v['bar'], [d['ilk']] + d['hamle'])) and v['bar_stil'] in ('lamel', 'kadran', 'boru')
print('OK')
