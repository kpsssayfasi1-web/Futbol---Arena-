"""ABONE OL sesi: düğmeye basılınca hafif bir tık, ardından kısık iki notalı zil. Taş sesinin (sfx.py) çok altında kalır."""
import wave
import numpy as np
SR = 48000; TIK, ZIL = 0.10, 0.045          # tepe düzeyleri (taş sesi 0.89)


def tik(tohum=5):
    n = int(SR * 0.05); t = np.arange(n) / SR; F = np.fft.rfft(np.random.default_rng(tohum).standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); s = np.fft.irfft(F * ((f > 900) & (f < 4200)), n) * np.exp(-t * 90) * np.minimum(1, t / 0.001); return s / np.abs(s).max()


def nota(f, sure=1.0):
    t = np.arange(int(SR * sure)) / SR; return sum(a * np.sin(2 * np.pi * f * k * t) for k, a in ((1, 0.6), (2, 0.25), (3.01, 0.1))) * np.exp(-4.5 * t) * np.minimum(1, t / 0.004) * np.minimum(1, (sure - t) / 0.05)


def ekle(dosya, anlar):
    """anlar: düğmeye basılan anlar (sn). ses.wav'ın üstüne eklenir."""
    with wave.open(dosya) as w: p = w.getparams(); s = np.frombuffer(w.readframes(p.nframes), np.int16).reshape(-1, 2).astype(np.float64) / 32767
    for b in anlar:
        for x, a, t in ((tik(), TIK, b), (tik(6), TIK * 0.45, b + 0.09), (nota(880), ZIL, b + 0.06), (nota(1318.5), ZIL, b + 0.18)): i = int(t * SR); x = x[:max(0, len(s) - i)]; s[i:i + len(x)] += (a * x)[:, None]
    with wave.open(dosya, 'wb') as w: w.setparams(p); w.writeframes((np.clip(s, -1, 1) * 32767).astype(np.int16).tobytes())
