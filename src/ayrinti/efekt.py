"""Kendi ürettiğimiz (telifsiz) küçük ses efektleri. Hepsi kısık ve yumuşak.

Gürültü tabanlı olanlar numpy ile sentezlenir; vurmalı/çan sesleri GM ses
bankasından FluidSynth ile alınır.
"""
from __future__ import annotations

import functools
import os
import subprocess

import mido
import numpy as np

from .muzik import SES_BANKASI, SR, wav_oku

RNG = np.random.default_rng(42)


def _bant(x: np.ndarray, alt: float, ust: float, yumusak: float = 0.3) -> np.ndarray:
    """FFT ile bant geçiren süzgeç (yumuşak kenarlı)."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    m = 1 / (1 + (alt / np.maximum(f, 1)) ** (2 / yumusak)) * 1 / (1 + (f / ust) ** (2 / yumusak))
    return np.fft.irfft(X * m, len(x))


def _zarf(n: int, atak: float, birakma: float) -> np.ndarray:
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(atak, 1e-3)) * np.exp(-np.maximum(0, t - atak) / birakma)
    return e


def _stereo(x: np.ndarray, genislik: float = 0.15) -> np.ndarray:
    gec = int(0.0007 * SR)
    sag = np.concatenate([np.zeros(gec), x[:-gec]])
    return np.column_stack([x, x * (1 - genislik) + sag * genislik])


def _norm(x: np.ndarray, tepe_db: float) -> np.ndarray:
    return x / (np.abs(x).max() + 1e-9) * 10 ** (tepe_db / 20)


@functools.lru_cache(maxsize=None)
def kagit(sure: float = 1.1) -> np.ndarray:
    """Harita açılma / kâğıt hışırtısı."""
    n = int(sure * SR)
    x = RNG.normal(0, 1, n)
    x = _bant(x, 900, 7000)
    # düzensiz çıtırtı patlamaları
    e = np.zeros(n)
    for _ in range(14):
        b = RNG.integers(0, int(n * 0.85))
        u = int(RNG.uniform(0.03, 0.12) * SR)
        e[b:b + u] += np.hanning(u)[: len(e[b:b + u])] * RNG.uniform(0.3, 1)
    genel = np.sin(np.linspace(0, np.pi, n)) ** 0.7
    return _stereo(_norm(x * (0.25 + e) * genel, -20), 0.3)


@functools.lru_cache(maxsize=None)
def sayfa(sure: float = 0.7) -> np.ndarray:
    """Sayfa çevirme hışırtısı (bölüm kartı)."""
    n = int(sure * SR)
    x = RNG.normal(0, 1, n)
    t = np.linspace(0, 1, n)
    a = _bant(x, 1500, 9000) * np.sin(np.pi * t) ** 2
    b = _bant(x, 300, 2500) * np.exp(-((t - 0.55) / 0.12) ** 2)
    return _stereo(_norm(a + b * 0.6, -22), 0.35)


@functools.lru_cache(maxsize=None)
def kalem(sure: float = 1.6) -> np.ndarray:
    """Kâğıda kalemle yazma."""
    n = int(sure * SR)
    x = _bant(RNG.normal(0, 1, n), 2200, 7500)
    t = np.arange(n) / SR
    # vuruş ritmi: düzensiz kısa darbeler
    darbe = np.zeros(n)
    k = 0.0
    while k < sure - 0.05:
        u = RNG.uniform(0.05, 0.16)
        i0, i1 = int(k * SR), int(min(sure, k + u) * SR)
        darbe[i0:i1] = np.hanning(i1 - i0) * RNG.uniform(0.5, 1)
        k += u + RNG.uniform(0.0, 0.05)
    solma = np.minimum(1, t / 0.05) * np.minimum(1, (sure - t) / 0.15)
    return _stereo(_norm(x * darbe * solma, -24), 0.1)


def _gm(program: int, notalar: list[tuple[int, float, int]], sure: float, kanal: int = 0) -> np.ndarray:
    """GM ses bankasından kısa ses (nota, başlangıç sn, hız)."""
    mid = mido.MidiFile(ticks_per_beat=480)
    tr = mido.MidiTrack()
    mid.tracks.append(tr)
    tr.append(mido.MetaMessage("set_tempo", tempo=500000, time=0))  # 120 bpm: 1 sn = 960 tick
    tr.append(mido.Message("program_change", channel=kanal, program=program, time=0))
    tr.append(mido.Message("control_change", channel=kanal, control=91, value=60, time=0))
    olay = []
    for nota, bas, hiz in notalar:
        olay.append((int(bas * 960), mido.Message("note_on", channel=kanal, note=nota, velocity=hiz)))
        olay.append((int((bas + sure * 0.8) * 960), mido.Message("note_off", channel=kanal, note=nota)))
    onceki = 0
    for tk, m in sorted(olay, key=lambda x: x[0]):
        tr.append(m.copy(time=tk - onceki))
        onceki = tk
    tr.append(mido.MetaMessage("end_of_track", time=int(sure * 960)))
    os.makedirs("/tmp/ayrinti-efekt", exist_ok=True)
    yol = f"/tmp/ayrinti-efekt/p{program}_{abs(hash(tuple(notalar)))}"
    mid.save(yol + ".mid")
    subprocess.run(["fluidsynth", "-ni", "-q", "-g", "0.6", "-r", str(SR), "-F", yol + ".wav",
                    SES_BANKASI, yol + ".mid"], check=True, capture_output=True)
    return wav_oku(yol + ".wav")[: int(sure * SR)]


@functools.lru_cache(maxsize=None)
def vurus() -> np.ndarray:
    """Hafif, derin vuruş (rakam belirirken)."""
    tim = _gm(47, [(38, 0.0, 70)], 3.0)
    pia = _gm(0, [(26, 0.0, 52), (38, 0.0, 40)], 3.0)
    x = tim + pia * 0.8
    n = len(x)
    x[-int(0.8 * SR):] *= np.linspace(1, 0, int(0.8 * SR))[:, None]
    return _norm(x, -14)[:n]


@functools.lru_cache(maxsize=None)
def parilti() -> np.ndarray:
    """Kısa parlama: celesta + glockenspiel."""
    x = _gm(8, [(86, 0.0, 50), (93, 0.09, 42)], 2.5) + _gm(9, [(98, 0.05, 26)], 2.5) * 0.5
    return _norm(x, -20)


@functools.lru_cache(maxsize=None)
def tik() -> np.ndarray:
    x = _gm(115, [(72, 0.0, 45)], 0.6)
    return _norm(x, -22)


@functools.lru_cache(maxsize=None)
def kucuk_tik() -> np.ndarray:
    """Çok kısa, yumuşak tık (çizimler belirirken)."""
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 1400 * t) * np.exp(-t / 0.012) + _bant(RNG.normal(0, 1, n), 2000, 6000) * np.exp(-t / 0.006) * 0.3
    return _stereo(_norm(x, -26))


@functools.lru_cache(maxsize=None)
def gecis(sure: float = 0.7) -> np.ndarray:
    """Sahne geçişinde yumuşak 'hışş' (yükselen, süzülmüş gürültü)."""
    n = int(sure * SR)
    t = np.linspace(0, 1, n)
    x = RNG.normal(0, 1, n)
    a = _bant(x, 400, 2500) * (t ** 2) * np.exp(-((t - 0.8) / 0.25) ** 2)
    b = _bant(x, 2500, 9000) * (t ** 3) * np.exp(-((t - 0.85) / 0.15) ** 2) * 0.4
    return _stereo(_norm(a + b, -22), 0.5)


@functools.lru_cache(maxsize=None)
def dalga(sure: float = 4.0) -> np.ndarray:
    """Kabaran ve çekilen deniz dalgası (süzülmüş gürültü, yavaş zarf)."""
    n = int(sure * SR)
    t = np.linspace(0, 1, n)
    x = _bant(RNG.normal(0, 1, n), 120, 2200, 0.5)
    zarf = np.sin(np.pi * t) ** 1.5 * (0.7 + 0.3 * np.sin(2 * np.pi * 1.7 * t))
    return _stereo(_norm(x * zarf, -22), 0.6)


@functools.lru_cache(maxsize=None)
def kapi() -> np.ndarray:
    """Uzaktan duyulan ağır demir kapı kapanışı (boğuk darbe + kısa metal çınlama)."""
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    darbe = _bant(RNG.normal(0, 1, n), 40, 400) * np.exp(-t / 0.09)
    cin = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, d in ((180, 0.5), (412, 0.3), (733, 0.18)))
    return _stereo(_norm(darbe + cin * 0.05, -16), 0.2)


@functools.lru_cache(maxsize=None)
def ugultu(sure: float = 5.0) -> np.ndarray:
    """Uzay için derin, yumuşak uğultu."""
    n = int(sure * SR)
    t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * t + k) for k, f in enumerate((55, 55.4, 82.5, 110.3)))
    x += _bant(RNG.normal(0, 1, n), 60, 300) * 0.6
    zarf = np.minimum(1, t / 1.2) * np.minimum(1, (sure - t) / 1.5)
    return _stereo(_norm(x * zarf, -20), 0.5)


EFEKTLER = {
    "gecis": gecis,
    "kagit": kagit, "sayfa": sayfa, "kalem": kalem, "vurus": vurus,
    "parilti": parilti, "tik": tik, "kucuk_tik": kucuk_tik,
    "dalga": dalga, "kapi": kapi, "ugultu": ugultu,
}


def efekt(ad: str, **kw) -> np.ndarray:
    return EFEKTLER[ad](**kw) if kw else EFEKTLER[ad]()
