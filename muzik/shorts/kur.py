# -*- coding: utf-8 -*-
"""Dört parçadan birini videoya göre kurar, çalar ve karıştırır. Kurallar: muzik/README.md, bölüm "Shorts parçaları".

  python3 muzik/shorts/kur.py --parca pusu --ad olta-tuzagi --sure 33 --anlar 11.7,28.3 --cikti pusu.wav

Tempo hiç esnetilmez. Parça dönüşten ve mattan hemen önce tam vuruşta kesilir, sessizlik olur, vurduğu anda ölçü başından girer."""
import argparse
import os
import re
import sys
import wave
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import calgilar as C                                                     # noqa: E402
from parcalar import PARCALAR                                            # noqa: E402

SR, DUZEY = C.SR, 0.12
SUS = 0.42                 # dönüşten ve mattan önceki en kısa sessizlik (sn)
TEMPO_PAYI = 0.05          # parça en çok bu kadar hızlı ya da yavaş çalınır
BITIS = 1.7                # son akorun çınlaması için en az süre (sn)
PERDE = (-2, -1, 0, 1, 2)  # aynı parça başka videoda başka tondan çalınır
HEDEF = ((40, 80, -9), (80, 160, -6), (160, 320, -6.5), (320, 640, -6), (640, 1250, -9), (1250, 2500, -13), (2500, 5000, -17), (5000, 10000, -20), (10000, 18000, -26))
NOTA = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)


def midi(ad):
    h, isaret, okt = re.fullmatch(r"([A-G])([#b]?)(\d)", ad).groups()
    return NOTA[h] + {"#": 1, "b": -1, "": 0}[isaret] + 12 * (int(okt) + 1)


def oku(satir):
    """'0 D2 3 9; ...' → [(adım, [midi], uzunluk, şiddet 0-1)]"""
    out = []
    for p in filter(None, (s.strip() for s in satir.split(";"))):
        a, n, u, v = p.split()
        out.append((int(a), [midi(x) for x in n.split("+")], int(u), int(v) / 9))
    return out


# ---------------- düzen ----------------
def tempo_sec(bpm, araliklar):
    """Her aralık tam sayıda vuruş alsın, önünde en az SUS kadar sessizlik kalsın: en az boşluk bırakan tempo."""
    def fazla(b):
        v = 60 / b
        return sum((g - SUS) % v for g in araliklar if g > SUS) + 0.01 * abs(b - bpm)
    return min(np.arange(bpm * (1 - TEMPO_PAYI), bpm * (1 + TEMPO_PAYI), 0.1), key=fazla)


def duzen(bpm, dur, anlar):
    """[(ölçü başı, bitiş sınırı, parçadaki ölçü no, düzey)], son akorun saniyesi"""
    bar, v = 240 / bpm, 60 / bpm
    bas = [0.0] + list(anlar)
    out, son_akor = [], None
    for k, t0 in enumerate(bas):
        sonuncu = k + 1 == len(bas)
        if sonuncu:
            n = max(0, int((dur - BITIS - t0) / bar))
            son_akor = t0 + n * bar
            dur_ = son_akor
        else:
            dur_ = t0 + int((bas[k + 1] - t0 - SUS) / v + 1e-6) * v
            n = int(np.ceil((dur_ - t0) / bar - 1e-6))
        for i in range(n):
            o = (i + 0.5) / n
            if k == 0 and not sonuncu or len(bas) == 1:
                d = 1 if o < 0.34 else 2 if o < 0.67 else 3
                if n > 10:                                             # uzun bölüm: dolup nefes alır
                    d = 1 if i < 2 else 2 if i < 4 else 2 if abs(o - 0.62) < 1 / n else 3 if i < 8 else 4
            elif sonuncu:
                d = 2
            else:
                d = 2 if n > 9 and i in (n // 2, n // 2 + 1) else 4
            out.append((t0 + i * bar, dur_, (8 * k if not sonuncu else 0) + i, d))
    return out, son_akor


# ---------------- çalma ----------------
def koy(iz, y, t, g=1.0):
    i = int(round(t * SR))
    if 0 <= i < len(iz):
        y = y[:len(iz) - i]
        iz[i:i + len(y)] += y * g


def cal(P, ad, perde, bpm, olculer, son_akor, anlar, dur):
    n, adim, izler, vur = int(dur * SR), 15 / bpm, {}, []
    el = C.zar("el", ad)
    an_ = lambda t, a: t + (a + (P["salla"] if a % 2 else 0)) * adim
    for c, (gir, *_, satirlar) in P["ezgi"].items():
        kanal = 2 if c == "ortu" else 1
        iz, notalar = np.zeros((kanal, n), np.float32), [oku(s) for s in satirlar]
        for t, sinir, no, d in olculer:
            if d < gir:
                continue
            for a, ms, u, v in notalar[no % len(notalar)]:
                at = an_(t, a)
                if at > sinir - 0.03:
                    continue
                boy = round(min(u * adim * 0.96, sinir - at), 3)
                v = round(float(np.clip(v * el.uniform(0.93, 1.05), 0.1, 1)), 1)
                kay = el.uniform(-0.004, 0.006) + (0.004 if "bas" in c else 0)
                for j, m in enumerate(ms):
                    for q in range(kanal):
                        y = C.ortu(m + perde, boy, v, 0, q) if c == "ortu" else C.CALGI[c](m + perde, boy, v, int(el.integers(3)))
                        koy(iz[q], y, at + kay + 0.005 * j * (c != "vurgu"), 1 / len(ms) ** 0.5)
        if c in P["son"]:
            for t in [*anlar[-1:], son_akor]:
                for j, m in enumerate([midi(x) for x in P["son"][c].split("+")]):
                    for q in range(kanal):
                        boy = min(2.0, dur - t)
                        y = C.ortu(m + perde, boy, 0.7, 0, q) if c == "ortu" else C.CALGI[c](m + perde, boy, 0.9, 1)
                        koy(iz[q], y, t + 0.012 * j, 1 / len(P["son"][c].split("+")) ** 0.5)
        izler[c] = iz
    for c, (gir, *_, kalip) in P["davul"].items():
        iz = np.zeros((1, n), np.float32)
        for t, sinir, no, d in olculer:
            if d < gir or len(olculer) and t in anlar[-1:]:             # matta yalnız akor çınlar, ritim bir ölçü sonra döner
                continue
            for a, h in enumerate(kalip[no % len(kalip)]):
                at = an_(t, a)
                if h == "." or at > sinir - 0.03:
                    continue
                v = round(int(h) / 9 * el.uniform(0.92, 1.0), 2)
                koy(iz[0], C.davul(c, 1.0, int(el.integers(6))), at + el.uniform(-0.002, 0.003) * (c not in ("kece", "tekme", "derin")), v ** 1.3)
                if c in ("kece", "tekme"):
                    vur.append(at)
        izler[c] = iz
    return izler, vur


# ---------------- karışım ----------------
def kulak(x):
    """Kulağın duyduğu güç (K ağırlığı), 0,4 sn'lik pencerelerin en dolu üçte biri; dB."""
    y = C.suz(x.T, [(20, -30), (40, -6), (100, -0.5), (800, 0), (1500, 1.5), (3000, 4), (20000, 4)]).T
    w = int(0.4 * SR)
    m = len(y.T) // w * w
    e = (y[:, :m].reshape(len(y), -1, w) ** 2).mean(2).sum(0)
    return 10 * np.log10(np.sort(e)[-max(1, len(e) // 3):].mean() + 1e-12)


def oda_yap(sn, tiz, on, tohum):
    """Yankı: seyrek ilk yansımalar, sonra tizleri çabuk sönen yoğun kuyruk. Sol ve sağ birbirinden ayrı."""
    out = []
    for q in range(2):
        r, t = C.zar("oda", tohum, q), C.sure(sn * 1.15)
        kuyruk = 0
        for a, b, oran in ((150, 500, 1.1), (500, 1800, 1.0), (1800, 5000, tiz), (5000, 12000, tiz * 0.6)):
            kuyruk = kuyruk + C.bant(r.standard_normal(len(t)).astype(np.float32), a, b) * np.exp(-6.9 * t / (sn * oran))
        kuyruk *= np.minimum(1, t / (0.02 + sn * 0.02))
        y = np.zeros(len(t) + int(on * SR), np.float32)
        y[int(on * SR):] = kuyruk / np.sqrt((kuyruk ** 2).sum())
        for _ in range(9):
            i = int((0.004 + r.random() * 0.035) * SR)
            y[i] += r.choice([-1, 1]) * 0.16 * (1 - i / SR / 0.05)
        out.append(y)
    return np.stack(out)


def evris(x, ir):
    n = C_boy(x.shape[1] + ir.shape[1])
    return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)[:, :x.shape[1]].astype(np.float32)


def C_boy(n):
    return 1 << int(np.ceil(np.log2(n)))


def yanki(x, sn, kac=5, geri=0.45):
    """Sağdan sola atlayan, her dönüşte koyulaşan yankı; x tek kanallı."""
    out, y = np.zeros((2, len(x)), np.float32), x
    for k in range(kac):
        y = C.bant(np.concatenate([np.zeros(int(sn * SR), np.float32), y])[:len(x)], 300, 3800 * 0.8 ** k, 12) * (geri if k else 1)
        out[k % 2] += y * 0.9
        out[1 - k % 2] += y * 0.25
    return out


def sikistir(x, esik=-15, oran=2.2, atak=0.012, birak=0.16):
    """Bütün ekibi birbirine yapıştıran yumuşak sıkıştırma."""
    k = 48
    m = x.shape[1] // k * k
    e = 10 * np.log10((x[:, :m].reshape(2, -1, k) ** 2).mean((0, 2)) + 1e-10)
    ref = np.percentile(e, 95)
    hedef = np.minimum(0, (ref + esik + 8 - e) * (1 - 1 / oran))
    g, c, a, b = np.empty(len(hedef)), 0.0, np.exp(-k / SR / atak), np.exp(-k / SR / birak)
    for i, h in enumerate(hedef):
        c = h + (c - h) * (a if h < c else b)
        g[i] = c
    return x * (10 ** (np.interp(np.arange(x.shape[1]), np.arange(len(g)) * k + k / 2, g) / 20)).astype(np.float32)


def tini_dengesi(x):
    """Bütünün tınısını HEDEF'e yaklaştırır: bas telefonda boğulmaz, üst sesler konuşmanın önüne geçmez."""
    F, f = np.abs(np.fft.rfft(x.mean(0))) ** 2, np.fft.rfftfreq(x.shape[1], 1 / SR)
    olcu = np.array([F[(f >= a) & (f < b)].sum() for a, b, _ in HEDEF])
    fark = np.array([h for *_, h in HEDEF]) - 10 * np.log10(olcu / olcu.sum() + 1e-9)
    return C.suz(x.T, [((a * b) ** 0.5, float(np.clip(0.75 * q, -5, 5))) for (a, b, _), q in zip(HEDEF, fark)]).T


def karistir(P, izler, vur, bpm, dur):
    n = int(dur * SR)
    kisma = np.ones(n, np.float32)
    b = int(0.24 * SR)
    egri = 1 - P["pompa"] * np.linspace(1, 0, b, dtype=np.float32) ** 1.6
    for t in vur:
        i = int(t * SR)
        kisma[i:i + b] = np.minimum(kisma[i:i + b], egri[:max(0, n - i)])
    kuru, oda, salon, yank = (np.zeros((2, n), np.float32) for _ in range(4))
    for grup in ("ezgi", "davul"):
        for c, s in P[grup].items():
            iz = izler[c]
            if not np.abs(iz).max() > 0:
                continue
            db, pan, o, sl = s[1:5]
            yn = s[5] if grup == "ezgi" else 0
            x = np.concatenate([iz, iz]) if len(iz) == 1 else iz
            x = x * 10 ** ((db - 20 - kulak(x)) / 20)
            x = x * np.array([[np.cos((pan + 1) * np.pi / 4)], [np.sin((pan + 1) * np.pi / 4)]], np.float32) * 1.414
            if grup == "ezgi":
                x = x * kisma
                if "bas" not in c:                                     # basa yer açılır
                    x = C.suz(x.T, [(40, -36), (110, -12), (190, 0), (20000, 0)]).T
            kuru += x
            oda += x * o
            salon += x * sl
            if yn:
                yank += yanki(x.mean(0), 45 / bpm) * yn
    islak = C.suz((evris(oda, oda_yap(0.45, 0.7, 0.002, 1)) * 1.3 + evris(salon + 0.3 * yank, oda_yap(1.7, 0.45, 0.018, 2)) * 1.3).T, [(60, -40), (220, -3), (350, 0), (6000, 0), (12000, -9)]).T
    x = kuru + islak + yank
    x = sikistir(x / np.sqrt((x ** 2).mean()) * 0.16)
    x = C.suz(x.T, [(24, -40), (38, -4), (60, 0), (250, -1), (600, 1), (1500, 0.5), (2600, -1.5), (4000, -1), (7000, 1), (12000, 1), (17000, -12)]).T
    x = tini_dengesi(x)
    return np.tanh(1.15 * x / np.percentile(np.abs(x), 99.9) * 0.8)


def kur(parca, dur, ad="", anlar=(), ayrinti=False):
    """(n, 2) float32. anlar: dönüş ve matın saniyesi; sonuncusu kapanışı başlatır."""
    P = PARCALAR[parca]
    if dur < 6:
        raise ValueError("müzik en az 6 sn olmalı")
    anlar = [a for a in sorted(anlar) if 2.0 < a < dur - 1.0]
    anlar = [a for i, a in enumerate(anlar) if i + 1 == len(anlar) or anlar[i + 1] - a > 2.0]
    bas = [0.0] + anlar
    bpm = float(tempo_sec(P["bpm"], [b - a for a, b in zip(bas, bas[1:])]))
    perde = int(C.zar("perde", ad).choice(PERDE))
    olculer, son_akor = duzen(bpm, dur, anlar)
    izler, vur = cal(P, f"{parca}-{ad}", perde, bpm, olculer, son_akor, anlar, dur)
    x = karistir(P, izler, vur, bpm, dur).T.astype(np.float32)
    f = int(0.5 * SR)
    x[-f:] *= np.linspace(1, 0, f, dtype=np.float32)[:, None]
    x[:96] *= np.linspace(0, 1, 96, dtype=np.float32)[:, None]
    x = x * DUZEY / np.sqrt((x ** 2).mean())
    return (x, dict(bpm=bpm, perde=perde, olculer=olculer, son_akor=son_akor, izler=izler)) if ayrinti else x


def yaz(yol, x):
    x = x / max(1.0, float(np.abs(x).max()) / 0.98)
    with wave.open(yol, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--parca", choices=sorted(PARCALAR), required=True)
    ap.add_argument("--sure", type=float, required=True)
    ap.add_argument("--ad", default="")
    ap.add_argument("--anlar", default="")
    ap.add_argument("--cikti", required=True)
    a = ap.parse_args()
    ses, b = kur(a.parca, a.sure, a.ad, [float(s) for s in a.anlar.split(",") if s], ayrinti=True)
    yaz(a.cikti, ses)
    print(f"{PARCALAR[a.parca]['ad']}: {b['bpm']:.1f} vuruş/dk, {a.sure:.1f} sn -> {a.cikti}")
