# -*- coding: utf-8 -*-
"""Müzik parçalarının bölümlere yerleşimi: python3 tools/test_muzik.py"""
import os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "audio"))
from music_dosya import compose, find  # noqa: E402

SR = 1000
tone = lambda sec, w, amp: (amp * np.sin(np.arange(sec * SR) * w))[:, None].repeat(2, 1).astype(np.float32)
T = dict(gergin=tone(8, 0.7, 0.9), sakin=tone(8, 0.05, 0.2))
rms = lambda x: float(np.sqrt((x ** 2).mean()))
x = compose([(0, 20, "gergin"), (20, 30, "gergin"), (30, 60, "sakin")], 60, SR, T)
assert x.shape == (60 * SR, 2)
seg = [rms(x[t * SR:(t + 1) * SR]) for t in range(1, 59)]
assert min(seg) > 0.05, "müzikte boşluk var"
assert max(seg) < 0.2, "hava değişince düzey sıçrıyor"
zc = lambda y: int((np.diff(np.sign(y[:, 0])) != 0).sum())
assert zc(x[25 * SR:26 * SR]) > 5 * zc(x[40 * SR:41 * SR]), "hava değişmiyor"
assert find("/yok", "gergin") is None
print("müzik testi: hata yok")
