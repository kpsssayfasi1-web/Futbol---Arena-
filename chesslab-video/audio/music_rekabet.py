# -*- coding: utf-8 -*-
"""Rekabetçi arka plan müziği: üç tarz (kanal sahibinin isteği, 19 Aralık 2026: "satranç da olsa mücadele ve rekabet var").

Kodla bestelenir, telifsizdir. Tarzlar:
  duello : epik düello. Re minör, 100 BPM. Alçak yaylı ostinato (on altılıklar), taiko vuruşları, bakır akorlar.
  saat   : saat baskısı. La minör, 124 BPM. Elektronik on altılık arp, tik tak zil, kalp atışı gibi bas davul, yükselen ses.
  arena  : turnuva arenası. La minör, 80 BPM, ağır. Tom davullu ritim, kesik yaylılar, büyük vuruşlar ve zil.
  saat_arena : 2 + 3 karışımı. La minör, 112 BPM. Ölçü başı taiko ve bakır kesik, kalp atışı davul, tik tak,
               geride on altılık arp, kesik yaylılar; her dördüncü ölçüde tom dizisi ve yükselen ses.
  saat_arena_sakin : aynısının sakin hâli (104 BPM, sekizlik arp, dörtlük tik tak, trampetsiz). Gürel–Gukesh'te seçildi.
Kullanım: compose(style, total, sr, intensity=None) -> (n, 2) float32 [-0.95, 0.95]
  intensity: zaman -> 0..1 eğrisi (None = tam). Düşükte yalnız yatak ve hafif ritim, yüksekte bütün katmanlar.
Deneme:   python3 audio/music_rekabet.py duello out.wav [saniye]
"""
import sys
import numpy as np

sys.path.insert(0, __file__.rsplit("/", 1)[0])
from music import _reverb, _smooth, freq  # noqa: E402

RNG = np.random.default_rng(11)


def saw(f, n, sr, nh=24):
    t = np.arange(n, dtype=np.float32) / sr
    y = np.zeros(n, np.float32)
    for k in range(1, nh + 1):
        if f * k > sr / 2.4:
            break
        y += np.sin(2 * np.pi * f * k * t) / k
    return y * 0.6


def sine(f, n, sr):
    return np.sin(2 * np.pi * f * np.arange(n, dtype=np.float32) / sr)


def adsr(n, sr, a=0.005, d=0.1, s=0.6, r=0.05):
    e = np.full(n, s, np.float32)
    na, nd, nr = int(a * sr), int(d * sr), int(r * sr)
    na = min(na, n)
    e[:na] = np.linspace(0, 1, na)
    nd = min(nd, n - na)
    e[na:na + nd] = np.linspace(1, s, nd)
    if nr and nr < n:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def noise(n):
    return RNG.standard_normal(n).astype(np.float32)


def hp(x, w=4):
    return x - _smooth(x[:, None], w)[:, 0]


# ---------------- davullar ----------------
def kick(sr, f0=120, f1=45, dec=0.35):
    n = int(0.5 * sr)
    t = np.arange(n) / sr
    f = f1 + (f0 - f1) * np.exp(-t / 0.035)
    y = np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t / dec) * 0.45
    y[:int(0.002 * sr)] += noise(int(0.002 * sr)) * 0.3
    return y.astype(np.float32)


def taiko(sr):
    n = int(0.9 * sr)
    t = np.arange(n) / sr
    f = 58 + 40 * np.exp(-t / 0.05)
    body = np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t / 0.45)
    skin = _smooth(noise(n)[:, None], 14)[:, 0] * np.exp(-t / 0.05) * 0.9
    return (body * 0.35 + skin).astype(np.float32) * 0.9


def tom(sr, f0=140):
    n = int(0.5 * sr)
    t = np.arange(n) / sr
    f = f0 * (0.7 + 0.3 * np.exp(-t / 0.06))
    y = np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t / 0.22) + _smooth(noise(n)[:, None], 12)[:, 0] * np.exp(-t / 0.04)
    return y.astype(np.float32) * 0.7


def snare(sr):
    n = int(0.3 * sr)
    t = np.arange(n) / sr
    y = hp(noise(n), 6) * np.exp(-t / 0.09) * 0.35 + np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05) * 0.5
    return y.astype(np.float32)


def hat(sr, dec=0.035):
    n = int(0.12 * sr)
    t = np.arange(n) / sr
    return (hp(noise(n), 2) * np.exp(-t / dec) * 0.18).astype(np.float32)


def crash(sr, dur=2.2):
    n = int(dur * sr)
    t = np.arange(n) / sr
    return (_smooth(hp(noise(n), 3)[:, None], 2)[:, 0] * np.exp(-t / 0.6) * 0.12).astype(np.float32)


def riser(sr, dur):
    n = int(dur * sr)
    t = np.arange(n) / sr
    ramp = (t / dur) ** 2
    nz = noise(n)
    w = np.clip((14 * (1 - ramp)).astype(int), 1, 14)
    sm = np.array([nz[max(0, i - w[i]):i + 1].mean() for i in range(0, n, 64)])
    sm = np.repeat(sm, 64)[:n]
    tone = np.sin(2 * np.pi * np.cumsum(200 + 900 * ramp) / sr) * 0.15
    return ((nz - sm) * 0.08 + tone).astype(np.float32) * ramp


class Track:
    def __init__(self, total, sr):
        self.sr, self.n = sr, int(total * sr)
        self.bus = {k: np.zeros((self.n, 2), np.float32) for k in ("bed", "rhythm", "lead", "hit")}

    def add(self, bus, t, y, gain=1.0, pan=0.0):
        i = int(t * self.sr)
        if i >= self.n or i < 0:
            return
        y = y[:self.n - i] * gain
        self.bus[bus][i:i + len(y), 0] += y * min(1.0, 1 - pan)
        self.bus[bus][i:i + len(y), 1] += y * min(1.0, 1 + pan)


def _mixdown(T, intensity, total, sr, wet=0.22, low_keep=0.3):
    n = T.n
    ts = np.arange(n) / sr
    I = np.ones(n, np.float32) if intensity is None else np.clip(np.interp(ts, *intensity), 0, 1).astype(np.float32)
    g = {"bed": 0.75 + 0.25 * I, "rhythm": np.clip(I * 1.6 - 0.3, 0.15, 1), "lead": np.clip(I * 2 - 0.9, 0, 1),
         "hit": np.clip(I * 1.4 - 0.2, 0.2, 1)}
    mix = sum(T.bus[k] * g[k][:, None] for k in T.bus)
    # alçak frekans rafı: ~200 Hz altını kıs (telefon hoparlöründe çamur olmasın, konuşmayı örtmesin)
    low = _smooth(_smooth(mix, 110), 110)
    mix = mix - (1 - low_keep) * low
    mix = _reverb(mix, sr, length=1.8, decay=0.6, wet=wet)
    mix /= float(np.max(np.abs(mix))) or 1.0
    mix = np.tanh(mix * 1.3) / np.tanh(1.3)          # yumuşak sınırlayıcı (yalnız tepeler)
    pk = float(np.max(np.abs(mix))) or 1.0
    return (mix / pk * 0.95).astype(np.float32)


# ---------------- tarzlar ----------------
def duello(total, sr=48000, intensity=None):
    bpm = 100
    b = 60 / bpm
    T = Track(total, sr)
    prog = [("D", [0, 3, 7]), ("Bb", [0, 4, 7]), ("C", [0, 4, 7]), ("A", [0, 4, 7])]
    pat = [0, 0, 12, 0, 0, 0, 10, 0, 0, 0, 12, 0, 7, 0, 5, 3]      # ostinato (yarım ses, kökten)
    bar = 4 * b
    k = 0
    while k * bar < total:
        root, iv = prog[k % 4]
        t0 = k * bar
        # bakır akor (her ölçü): bir oktav kalın, yavaş açılan
        m = int((bar + 0.6) * sr)
        for s in iv + [12]:
            y = saw(freq(root, 3, s), m, sr, 14) * adsr(m, sr, 0.25, 0.4, 0.7, 0.5)
            T.add("bed", t0, _smooth(y[:, None], 6)[:, 0], 0.10)
        T.add("bed", t0, sine(freq(root, 2), m, sr) * adsr(m, sr, 0.05, 0.3, 0.8, 0.4), 0.10)
        # alçak yaylı ostinato (on altılıklar, re minör dizisinden)
        for j in range(16):
            tt = t0 + j * b / 4
            m2 = int(b / 4 * sr * 0.95)
            y = saw(freq("D", 3, pat[j] - 12 if pat[j] > 7 else pat[j]), m2, sr, 18) * adsr(m2, sr, 0.004, 0.05, 0.5, 0.02)
            T.add("rhythm", tt, _smooth(y[:, None], 3)[:, 0], 0.22 if j % 4 == 0 else 0.16, -0.3)
        # taiko: 1, 2&, 3, 4& ; son ölçüde dörtlük dizi
        for bt in ([0, 1.5, 2, 3.5] if k % 4 != 3 else [0, 1, 2, 2.5, 3, 3.25, 3.5, 3.75]):
            T.add("hit", t0 + bt * b, taiko(sr), 0.9 if bt in (0, 2) else 0.6)
        for bt in (1, 3):
            T.add("rhythm", t0 + bt * b, snare(sr), 0.35, 0.2)
        if k % 4 == 0:
            T.add("hit", t0, crash(sr), 0.6)
        # üst melodi (yüksek yoğunlukta): bakır çağrı
        if k % 2 == 1:
            for bt, s, d in ((0, 7, 0.75), (1, 10, 0.25), (1.5, 12, 1.5)):
                m3 = int(d * b * sr)
                y = saw(freq(root, 4, s), m3, sr, 10) * adsr(m3, sr, 0.03, 0.2, 0.75, 0.15)
                T.add("lead", t0 + bt * b, _smooth(y[:, None], 5)[:, 0], 0.13, 0.25)
        k += 1
    return _mixdown(T, intensity, total, sr)


def saat(total, sr=48000, intensity=None):
    bpm = 124
    b = 60 / bpm
    T = Track(total, sr)
    prog = [("A", [0, 3, 7, 12]), ("A", [0, 3, 7, 12]), ("F", [0, 4, 7, 12]), ("E", [0, 4, 7, 11])]
    arp = [0, 1, 2, 3, 2, 1, 0, 2, 3, 2, 1, 3, 2, 0, 1, 2]
    bar = 4 * b
    k = 0
    while k * bar < total:
        root, iv = prog[k % 4]
        t0 = k * bar
        m = int((bar + 0.3) * sr)
        for s in iv[:3]:
            y = saw(freq(root, 3, s), m, sr, 10) * adsr(m, sr, 0.4, 0.3, 0.6, 0.3)
            T.add("bed", t0, _smooth(y[:, None], 10)[:, 0], 0.07)
        for j in range(16):   # elektronik on altılık arp
            tt = t0 + j * b / 4
            m2 = int(0.14 * sr)
            y = saw(freq(root, 4, iv[arp[j]]), m2, sr, 12) * np.exp(-np.arange(m2) / sr / 0.05)
            T.add("lead", tt, y, 0.13, 0.35 if j % 2 else -0.35)
        for j in range(8):    # bas sekizlikler
            m2 = int(b / 2 * sr * 0.8)
            y = saw(freq(root, 2), m2, sr, 8) * adsr(m2, sr, 0.003, 0.08, 0.4, 0.03)
            T.add("rhythm", t0 + j * b / 2, _smooth(y[:, None], 8)[:, 0], 0.12)
        for bt in (0, 0.75, 2, 2.75):   # kalp atışı gibi bas davul
            T.add("hit", t0 + bt * b, kick(sr), 0.9 if bt in (0, 2) else 0.55)
        for j in range(8):    # tik tak
            T.add("rhythm", t0 + j * b / 2, hat(sr, 0.02 if j % 2 else 0.04), 0.6 if j % 2 else 0.9, 0.4)
        T.add("rhythm", t0 + 1 * b, snare(sr), 0.3)
        T.add("rhythm", t0 + 3 * b, snare(sr), 0.3)
        if k % 4 == 3:
            T.add("lead", t0, riser(sr, bar), 0.5)
        if k % 4 == 0:
            T.add("hit", t0, crash(sr, 1.5), 0.45)
        k += 1
    return _mixdown(T, intensity, total, sr, wet=0.16)


def arena(total, sr=48000, intensity=None):
    bpm = 80
    b = 60 / bpm
    T = Track(total, sr)
    prog = [("A", [0, 3, 7]), ("F", [0, 4, 7]), ("C", [0, 4, 7]), ("E", [0, 4, 7])]
    bar = 4 * b
    k = 0
    while k * bar < total:
        root, iv = prog[k % 4]
        t0 = k * bar
        m = int((bar + 0.8) * sr)
        for s in iv:
            y = saw(freq(root, 3, s), m, sr, 12) * adsr(m, sr, 0.5, 0.5, 0.7, 0.6)
            T.add("bed", t0, _smooth(y[:, None], 8)[:, 0], 0.09)
        # büyük vuruş: ölçü başı (taiko + alçak bakır kesik + zil)
        T.add("hit", t0, taiko(sr), 1.0)
        T.add("hit", t0, kick(sr, 90, 38, 0.6), 0.4)
        m3 = int(0.5 * sr)
        for s in (0, 7, 12):
            y = saw(freq(root, 2, s), m3, sr, 16) * adsr(m3, sr, 0.01, 0.15, 0.4, 0.25)
            T.add("hit", t0, _smooth(y[:, None], 4)[:, 0], 0.08)
        if k % 2 == 0:
            T.add("hit", t0, crash(sr), 0.55)
        # tom ritmi
        for bt, f0 in ((1, 150), (1.5, 120), (2.5, 150), (3, 110), (3.25, 130), (3.5, 150), (3.75, 170)):
            T.add("rhythm", t0 + bt * b, tom(sr, f0), 0.55, -0.2 if f0 < 140 else 0.2)
        T.add("rhythm", t0 + 2 * b, snare(sr), 0.5)
        # kesik yaylılar (sekizlikler)
        for j in range(8):
            m2 = int(0.16 * sr)
            y = saw(freq(root, 4, iv[j % 3] if j % 4 != 3 else 12), m2, sr, 14) * adsr(m2, sr, 0.004, 0.06, 0.3, 0.04)
            T.add("lead", t0 + j * b / 2, _smooth(y[:, None], 3)[:, 0], 0.12, 0.3 if j % 2 else -0.3)
        k += 1
    return _mixdown(T, intensity, total, sr, wet=0.28)


def saat_arena(total, sr=48000, intensity=None, calm=False):
    """2 + 3 karışımı: saat baskısının tik tak ve arp gerilimi, arenanın ağır vuruşları ve tom dizileri.
    calm=True (kanal sahibi seçti, 19 Aralık 2026: "aşırı hareketli olmasın"): biraz yavaş, arp sekizlik ve geride,
    tik tak dörtlük, trampet yok, tom dizisi ve yükselen ses 8 ölçüde bir."""
    bpm = 104 if calm else 112
    b = 60 / bpm
    T = Track(total, sr)
    prog = [("A", [0, 3, 7, 12]), ("F", [0, 4, 7, 12]), ("C", [0, 4, 7, 12]), ("E", [0, 4, 7, 11])]
    arp = [0, 1, 2, 3, 2, 1, 0, 2, 3, 2, 1, 3, 2, 0, 1, 2]
    bar = 4 * b
    k = 0
    while k * bar < total:
        root, iv = prog[k % 4]
        t0 = k * bar
        last = k % (8 if calm else 4) == (7 if calm else 3)
        # yaylı yatak (arena)
        m = int((bar + 0.6) * sr)
        for s in iv[:3]:
            y = saw(freq(root, 3, s), m, sr, 12) * adsr(m, sr, 0.45, 0.4, 0.7, 0.5)
            T.add("bed", t0, _smooth(y[:, None], 8)[:, 0], 0.08)
        # ölçü başı büyük vuruş (arena): taiko + alçak bakır kesik
        T.add("hit", t0, taiko(sr), 0.95)
        m3 = int(0.45 * sr)
        for s in (0, 7, 12):
            y = saw(freq(root, 2, s), m3, sr, 16) * adsr(m3, sr, 0.01, 0.15, 0.4, 0.22)
            T.add("hit", t0, _smooth(y[:, None], 4)[:, 0], 0.07)
        if k % (8 if calm else 4) == 0:
            T.add("hit", t0, crash(sr, 1.8), 0.4 if calm else 0.5)
        # kalp atışı bas davul (saat)
        for bt in (2, 2.75):
            T.add("hit", t0 + bt * b, kick(sr), 0.7 if bt == 2 else 0.45)
        # on altılık arp (saat), biraz geride
        for j in range(0, 16, 2 if calm else 1):
            m2 = int(0.13 * sr)
            y = saw(freq(root, 4, iv[arp[j]]), m2, sr, 12) * np.exp(-np.arange(m2) / sr / 0.045)
            T.add("lead", t0 + j * b / 4, y, 0.07 if calm else 0.10, 0.35 if j % 4 else -0.35)
        # kesik yaylılar sekizlik (arena)
        for j in range(8):
            m2 = int(0.15 * sr)
            y = saw(freq(root, 3, iv[j % 3]), m2, sr, 14) * adsr(m2, sr, 0.004, 0.06, 0.3, 0.04)
            T.add("rhythm", t0 + j * b / 2, _smooth(y[:, None], 3)[:, 0], 0.09, 0.3 if j % 2 else -0.3)
        # tik tak (saat)
        for j in range(0, 8, 2 if calm else 1):
            T.add("rhythm", t0 + j * b / 2, hat(sr, 0.02 if j % 2 else 0.04), 0.55 if j % 2 else (0.6 if calm else 0.85), 0.4)
        if not calm:
            T.add("rhythm", t0 + 1 * b, snare(sr), 0.3)
            T.add("rhythm", t0 + 3 * b, snare(sr), 0.3)
        # her dördüncü ölçü: tom dizisi (arena) + yükselen gerilim (saat)
        if last:
            for bt, f0 in ((2.5, 150), (3, 120), (3.25, 135), (3.5, 150), (3.75, 170)):
                T.add("rhythm", t0 + bt * b, tom(sr, f0), 0.55, -0.2 if f0 < 140 else 0.2)
            T.add("lead", t0, riser(sr, bar), 0.45)
        k += 1
    return _mixdown(T, intensity, total, sr, wet=0.22)


STYLES = {"duello": duello, "saat": saat, "arena": arena, "saat_arena": saat_arena,
          "saat_arena_sakin": lambda total, sr=48000, intensity=None: saat_arena(total, sr, intensity, calm=True)}


def compose(style, total, sr=48000, intensity=None):
    return STYLES[style](total, sr, intensity)


if __name__ == "__main__":
    import wave
    st = sys.argv[1] if len(sys.argv) > 1 else "duello"
    out = sys.argv[2] if len(sys.argv) > 2 else st + ".wav"
    dur = float(sys.argv[3]) if len(sys.argv) > 3 else 10.0
    y = compose(st, dur)
    f = int(0.25 * 48000)
    y[:f] *= np.linspace(0, 1, f)[:, None]
    f = int(0.8 * 48000)
    y[-f:] *= np.linspace(1, 0, f)[:, None]
    with wave.open(out, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(48000)
        w.writeframes((y * 32767).astype(np.int16).tobytes())
    print("yazıldı", out)
