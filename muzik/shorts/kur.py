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
SUS = 0.36                 # dönüşten ve mattan önceki en kısa sessizlik (sn)
TEMPO_PAYI = 0.05          # parça en çok bu kadar hızlı ya da yavaş çalınır
BITIS = 1.7                # son akorun çınlaması için en az süre (sn)
BASLAR = ("kosan", "fuzz", "hiddet")
CIFT = ("ortu", "ates", "vurgu", "yildirim", "sizi")   # sağda ve solda iki ayrı çalış: ses odayı doldurur
GUC = {1: -7.0, 2: -4.5, 3: -2.5, 4: 0.0}             # düzeylerin gücü (dB): patlama gerçekten patlar
PARLAK = (2200, 2700, 3300, 4200, 2600, 3200, 4000, 5400)  # dönen synth sekiz ölçüde açılır
VURAN = ("tekme", "derin", "ayak")
PERDE = (-2, -1, 0, 1, 2)  # aynı parça başka videoda başka tondan çalınır
HEDEF = ((40, 80, -6.5), (80, 160, -5.5), (160, 320, -7.5), (320, 640, -7.5), (640, 1250, -9.5), (1250, 2500, -12), (2500, 5000, -14.5), (5000, 10000, -17), (10000, 18000, -21))
NOTA = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)


def midi(ad):
    h, isaret, okt = re.fullmatch(r"([A-G])([#b]?)(\d)", ad).groups()
    return NOTA[h] + {"#": 1, "b": -1, "": 0}[isaret] + 12 * (int(okt) + 1)


def perdeler(ad):
    """'C2' → (36, 0); 'C2>Eb2' → (36, 3): nota çalarken üç yarım ses kayar."""
    a, _, b = ad.partition(">")
    return midi(a), midi(b) - midi(a) if b else 0


def oku(satir):
    """'0 D2 3 9; ...' → [(adım, [(midi, kayma)], uzunluk, şiddet 0-1)]"""
    out = []
    for p in filter(None, (s.strip() for s in satir.split(";"))):
        a, n, u, v = p.split()
        out.append((int(a), [perdeler(x) for x in n.split("+")], int(u), int(v) / 9))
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
            out.append((t0 + i * bar, dur_, i, d))
    return out, son_akor


# ---------------- çalma ----------------
def koy(iz, y, t, g=1.0):
    i = int(round(t * SR))
    if 0 <= i < len(iz):
        y = y[:len(iz) - i]
        iz[i:i + len(y)] += y * g


def nota(c, m, kay, boy, v, cesit, q, no=0):
    if c == "ates":
        return C.ates(m, boy, v, cesit + 3 * q, PARLAK[no % 8])
    if c in CIFT and c != "ortu":
        cesit += 3 * q
    if c == "ortu":
        return C.ortu(m, boy, v, 0, q)
    return C.CALGI[c](m, boy, v, cesit, kay) if kay else C.CALGI[c](m, boy, v, cesit)


def ezgi_cal(P, c, el, perde, bpm, olculer, son_akor, anlar, n):
    gir, satirlar = P["ezgi"][c][0], P["ezgi"][c][-1]
    kanal, adim, notalar = 2 if c in CIFT else 1, 15 / bpm, [oku(s) for s in satirlar]
    iz = np.zeros((kanal, n), np.float32)
    for t, sinir, no, d in olculer:
        for a, ms, u, v in notalar[no % len(notalar)] if d >= gir else ():
            at = t + (a + (P["salla"] if a % 2 else 0)) * adim
            if at > sinir - 0.03:
                continue
            boy = round(min(u * adim * 0.97, sinir - at), 3)
            v = round(float(np.clip(v * el.uniform(0.95, 1.04), 0.1, 1)), 1)
            oyna = el.uniform(-0.002, 0.003)
            cesit = int(el.integers(3))
            for m, kay in ms:
                for q in range(kanal):
                    koy(iz[q], nota(c, m + perde, kay, boy, v, cesit, q, no), at + oyna + 0.007 * q * (c in CIFT), v ** 0.5 / len(ms) ** 0.5)
    if c in P["son"]:                                                 # matın ve kapanışın akoru
        akor = [perdeler(x)[0] for x in P["son"][c].split("+")]
        for t in [*anlar[-1:], son_akor]:
            for m in akor:
                for q in range(kanal):
                    koy(iz[q], nota(c, m + perde, 0, min(1.6, n / SR - t), 1.0, 1, q), t, 1 / len(akor) ** 0.5)
    return iz


def davul_cal(P, c, el, bpm, olculer, anlar, n, vur):
    gir, kalip = P["davul"][c][0], P["davul"][c][-1]
    iz = np.zeros((1, n), np.float32)
    for t, sinir, no, d in olculer:
        if d < gir or t in anlar[-1:]:                                # matta yalnız akor çınlar, ritim bir ölçü sonra döner
            continue
        k = kalip[no % len(kalip)]
        for a, h in enumerate(k):
            at = t + (a + (P["salla"] if len(k) == 16 and a % 2 else 0)) * 240 / bpm / len(k)
            if h == "." or at > sinir - 0.03:
                continue
            v = int(h) / 9 * el.uniform(0.94, 1.0)
            koy(iz[0], C.davul(c, 1.0, int(el.integers(6))), at + (el.uniform(-0.0015, 0.002) if c not in VURAN else 0), v ** 1.4)
            if c in VURAN:
                vur.append(at)
    return iz


def cal(P, ad, perde, bpm, olculer, son_akor, anlar, dur):
    n, izler, vur, el = int(dur * SR), {}, [], C.zar("el", ad)
    for c in P["ezgi"]:
        izler[c] = ezgi_cal(P, c, el, perde, bpm, olculer, son_akor, anlar, n)
    for c in P["davul"]:
        izler[c] = davul_cal(P, c, el, bpm, olculer, anlar, n, vur)
    gecis = np.zeros((1, n), np.float32)                              # vuruştan önce kabaran hava, vuruşta çarpma
    koy(gecis[0], C.carpis(), 0.0, 0.55)                              # ilk saniyede dikkat çeker
    for an in anlar:
        sinir, boy = max(o[1] for o in olculer if o[0] < an - 0.01), round(min(480 / bpm, 3.2), 2)
        koy(gecis[0], C.yukselis(boy), sinir - boy, 0.35)
        koy(gecis[0], C.carpis(), an, 1.0)
    for (t, _, _, d0), (t1, _, no, d1) in zip(olculer, olculer[1:]):   # yeni düzeye ve yeni sekizliğe geçiş
        if t1 not in anlar and (d1 > d0 or no % 8 == 0):
            koy(gecis[0], C.ters(1.1), t1 - 1.1, 0.22)
            koy(gecis[0], C.davul("carpma"), t1, 0.20 if d1 > 2 else 0.10)
    izler["gecis"] = gecis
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


def acilis(x, n, ilk):
    """Giriş kapalı ve boğuk başlar, ilk dönüşe doğru açılır: dönüşte bütün sesler birden önüne gelir."""
    if not ilk:
        return x
    boguk = C.suz(x.T, [(20, 0), (700, 0), (1400, -7), (3000, -18), (8000, -34)]).T
    k = np.interp(np.arange(n) / SR, [0, 0.75 * ilk, ilk - 0.5], [0.50, 0.85, 1.0]).astype(np.float32)
    return boguk * (1 - k) + x * k


def guc_egrisi(olculer, son_akor, n, kontrast):
    """Giriş geride durur, her düzeyde biraz öne gelir, dönüşte bütün gücüyle vurur."""
    t, g = zip(*[(o[0], kontrast * GUC[o[3]]) for o in olculer], (son_akor, -1.0))
    i = np.clip(np.searchsorted(np.array(t) - 0.01, np.arange(n) / SR, side="right") - 1, 0, len(g) - 1)
    k = int(0.02 * SR)
    c = np.concatenate([np.zeros(1), np.cumsum(np.pad(np.array(g)[i], (k, 0), mode="edge"))])
    return (10 ** ((c[k:-1] - c[:-k - 1]) / k / 20)).astype(np.float32)


def bant_dur(x, sinir, boy=0.34):
    """Dönüşten hemen önce bant yavaşlayıp durur gibi: ses kalınlaşarak düşer."""
    a, b = int((sinir - boy) * SR), int(sinir * SR)
    k = np.linspace(0, 1, b - a)
    yer = a + (b - a) * (k - 0.5 * k ** 2)
    y = x.copy()
    for q in range(2):
        y[q, a:b] = np.interp(yer, np.arange(a, b), x[q, a:b]) * (1 - k ** 3)
    return y


def karistir(P, izler, vur, bpm, dur, ilk, olculer, son_akor, kontrast):
    n = int(dur * SR)
    kisma = np.ones(n, np.float32)
    b = int(0.20 * SR)
    egri = 1 - P["pompa"] * np.linspace(1, 0, b, dtype=np.float32) ** 1.6
    for t in vur:
        i = int(t * SR)
        kisma[i:i + b] = np.minimum(kisma[i:i + b], egri[:max(0, n - i)])
    kuru, oda, salon, yank = (np.zeros((2, n), np.float32) for _ in range(4))
    P = {**P, "davul": {**P["davul"], "gecis": (1, -3, 0, 0.05, 0.12, None)}}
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
                if c not in BASLAR:                                     # basa yer açılır
                    x = C.suz(x.T, [(40, -36), (110, -12), (190, 0), (20000, 0)]).T
            kuru += x
            oda += x * o
            salon += x * sl
            if yn:
                yank += yanki(x.mean(0), 45 / bpm) * yn
    islak = C.suz((evris(oda, oda_yap(0.45, 0.7, 0.002, 1)) * 1.3 + evris(salon + 0.3 * yank, oda_yap(1.7, 0.45, 0.018, 2)) * 1.3).T, [(60, -40), (220, -3), (350, 0), (6000, 0), (12000, -9)]).T
    x = kuru + islak + yank
    x = acilis(x, n, ilk)
    if ilk:
        x = bant_dur(x, max(o[1] for o in olculer if o[0] < ilk - 0.01))
    x = sikistir(x / np.sqrt((x ** 2).mean()) * 0.16)
    x = C.suz(x.T, [(24, -40), (38, -4), (60, 0), (250, -1), (600, 1), (1500, 0.5), (2600, -1.5), (4000, -1), (7000, 1), (12000, 1), (17000, -12)]).T
    x = tini_dengesi(x)
    x = x * guc_egrisi(olculer, son_akor, n, kontrast)
    x = P["sert"] * x / np.percentile(np.abs(x), 99.9)
    return np.stack([C.boz(k, 0.9) for k in x])


def kur(parca, dur, ad="", anlar=(), ayrinti=False, kontrast=1.0):
    """(n, 2) float32. anlar: dönüş ve matın saniyesi; sonuncusu kapanışı başlatır. kontrast: giriş ile patlama arasındaki güç farkı,
    konuşma altında 0,5 yeter (giriş duyulmaz olmasın)."""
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
    x = karistir(P, izler, vur, bpm, dur, anlar[0] if anlar else 0, olculer, son_akor, kontrast).T.astype(np.float32)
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
