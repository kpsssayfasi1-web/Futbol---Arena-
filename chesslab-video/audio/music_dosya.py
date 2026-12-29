# -*- coding: utf-8 -*-
"""Hazır müzik parçalarını bölümlere yerleştirir (29 Aralık 2026, kanal sahibinin kararı).

Parçalar muzik/uret.py ile üretilir ve audio/parca/<ID>/<hava>.ogg olarak durur; hava adı senaryodaki MUSIC değeridir.
Aynı havada kalan ardışık bölümlerde parça kesilmez, hava değişince çapraz geçiş yapılır.
"""
import os
import numpy as np

LOOP_FADE, SEC_FADE = 2.0, 1.2    # sn: parça tekrar ederken ve hava değişirken


def find(folder, name):
    for ext in (".ogg", ".mp3", ".wav"):
        p = os.path.join(folder, name + ext)
        if os.path.exists(p):
            return p
    return None


def extend(x, n, sr):
    """Kısa parçayı çapraz geçişle n örneğe uzatır."""
    f = min(int(LOOP_FADE * sr), len(x) // 3)
    hop, out = len(x) - f, np.zeros((n, x.shape[1]), np.float32)
    ramp = np.sqrt(np.linspace(0, 1, f))[:, None]
    for k, s in enumerate(range(0, n, hop)):
        y = x.copy()
        if k:
            y[:f] *= ramp
        if s + hop < n:
            y[-f:] *= ramp[::-1]
        out[s:s + len(y)] += y[:n - s]
    return out


def compose(secs, dur, sr, tracks):
    """secs: [(başlangıç, bitiş, hava)], tracks: {hava: (n, 2) dizi}. Parçalar aynı düzeye getirilir."""
    runs = []
    for a, b, m in secs:
        if runs and runs[-1][2] == m:
            runs[-1] = (runs[-1][0], b, m)
        else:
            runs.append((a, b, m))
    n, out = int(dur * sr), np.zeros((int(dur * sr), 2), np.float32)
    f = int(SEC_FADE * sr)
    ramp = np.sqrt(np.linspace(0, 1, f))[:, None]
    for i, (a, b, m) in enumerate(runs):
        s, e = int(a * sr), min(n, int(b * sr) + (f if i + 1 < len(runs) else 0))
        x = extend(tracks[m], e - s, sr)
        x *= 0.1 / (np.sqrt((x ** 2).mean()) + 1e-9)
        if i:
            x[:f] *= ramp[:len(x)]
        if i + 1 < len(runs):
            x[-f:] *= ramp[::-1][-len(x):]
        out[s:e] += x
    return out
