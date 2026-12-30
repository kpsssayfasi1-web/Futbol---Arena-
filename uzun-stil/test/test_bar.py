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
print('OK')
