# -*- coding: utf-8 -*-
"""Uzun videolar için özgün, telifsiz arka plan müziği (kanal sahibinin isteği, 18 Aralık 2026).

Müzik kodla bestelenir. Bu yüzden telif iddiası ya da ses kredisi yoktur. Bölüm havasına göre katmanlar:
  pad (yumuşak akor yatağı), bas, arp (tek tek çalınan akor notaları), nabız (gerilimde alçak, kısa vuruş).
Akorlar 72 BPM'lik bir ızgarada iki ölçüde bir değişir. Hava değişiminde katmanlar yavaşça geçer (sert kesme yok).
Notalar ve akorlar ızgarada sabittir; aynı süreyle her çalıştırmada aynı müzik çıkar.

Kullanım (finish_gf.py çağırır):  compose(sections, total, sr) -> (n, 2) float32, tepe ~0.9
  sections: [(t0, t1, hava), ...]   hava: sakin | gergin | yukselen | karanlik | saat | final
"""
import numpy as np

BPM = 72
BEAT = 60.0 / BPM
SLOT = 8 * BEAT                       # akor başına iki ölçü (~6,7 sn)
A4 = 440.0
NOTE = {"C": -9, "C#": -8, "D": -7, "Eb": -6, "E": -5, "F": -4, "F#": -3, "G": -2, "Ab": -1, "A": 0, "Bb": 1, "B": 2}
CHORD = {  # (kök, akor notaları: kökten yarım ses)
    "Am": ("A", [0, 3, 7, 12]), "F": ("F", [0, 4, 7, 11]), "C": ("C", [0, 4, 7, 14]), "G": ("G", [0, 4, 7, 10]),
    "Dm": ("D", [0, 3, 7, 10]), "E": ("E", [0, 4, 7, 10]), "Esus": ("E", [0, 5, 7, 10]), "Bb": ("Bb", [0, 4, 7, 11]),
    "Em": ("E", [0, 3, 7, 10]),
}
PROG = {
    "sakin":    ["Am", "F", "C", "G"],
    "gergin":   ["Am", "Am", "F", "Esus"],
    "yukselen": ["Am", "F", "C", "G", "F", "G", "Am", "Am"],
    "karanlik": ["Dm", "Am", "Bb", "E"],
    "saat":     ["Am", "Bb", "Am", "E"],
    "final":    ["F", "G", "Am", "C"],
}
# katman kazançları: pad, bas, arp, nabız
LAYERS = {
    "sakin":    (1.00, 0.55, 0.55, 0.00),
    "gergin":   (0.85, 0.70, 0.00, 0.60),
    "yukselen": (0.95, 0.65, 0.70, 0.25),
    "karanlik": (0.95, 0.75, 0.25, 0.30),
    "saat":     (0.80, 0.75, 0.15, 0.85),
    "final":    (1.00, 0.65, 0.75, 0.20),
}
ARP = [0, 2, 1, 3, 2, 1, 0, 2]        # akor notası sırası (sekizlikler)


def freq(name, octave, semi=0):
    return A4 * 2 ** ((NOTE[name] + semi + 12 * (octave - 4)) / 12)


def _env(n, sr, att, rel):
    e = np.ones(n, np.float32)
    a, r = min(n, int(att * sr)), min(n, int(rel * sr))
    if a:
        e[:a] = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, a))
    if r:
        e[-r:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, r))
    return e


def _tone(f, n, sr, harm=((1, 1.0), (2, 0.32), (3, 0.12)), detune=0.0, phase=0.0):
    t = np.arange(n, dtype=np.float32) / sr
    y = np.zeros(n, np.float32)
    for k, g in harm:
        y += g * np.sin(2 * np.pi * f * k * (1 + detune) * t + phase * k)
    return y


def _smooth(x, w):
    """Hareketli ortalama (yumuşak alçak geçiren)."""
    if w <= 1:
        return x
    c = np.cumsum(np.concatenate([np.zeros((1,) + x.shape[1:], x.dtype), x]), axis=0)
    y = (c[w:] - c[:-w]) / w
    return np.concatenate([y, np.repeat(y[-1:], w - 1, axis=0)])


def _reverb(x, sr, length=2.6, decay=0.85, wet=0.32, seed=7):
    """Sentetik oda yankısı: azalan gürültü darbesiyle FFT evrişimi (blok blok)."""
    rng = np.random.default_rng(seed)
    m = int(length * sr)
    t = np.arange(m) / sr
    ir = rng.standard_normal((m, 2)).astype(np.float32) * np.exp(-t / decay)[:, None].astype(np.float32)
    ir = _smooth(ir, 6)
    ir /= np.sqrt((ir ** 2).sum(0))
    B = 1 << 18
    nfft = 1 << int(np.ceil(np.log2(B + m)))
    H = np.fft.rfft(ir, nfft, axis=0)
    out = np.zeros((len(x) + m, 2), np.float32)
    for i in range(0, len(x), B):
        seg = x[i:i + B]
        y = np.fft.irfft(np.fft.rfft(seg, nfft, axis=0) * H, nfft, axis=0)[:len(seg) + m]
        out[i:i + len(y)] += y.astype(np.float32)
    return x * (1 - wet) + out[:len(x)] * wet * 2.2


def mood_at(sections, t):
    for a, b, m in sections:
        if a <= t < b:
            return m
    return sections[-1][2] if t >= sections[-1][0] else sections[0][2]


def layer_curve(sections, total, sr, idx, xfade=2.5):
    """Katman kazancının zamana göre eğrisi (hava değişiminde yumuşak geçiş)."""
    step = 0.05
    ts = np.arange(0, total + step, step)
    g = np.array([LAYERS[mood_at(sections, t)][idx] for t in ts], np.float32)
    w = max(1, int(xfade / step))
    g = _smooth(g[:, None], w)[:, 0]
    g = np.roll(g, -w // 2)
    g[-(w // 2):] = g[-(w // 2) - 1]
    return np.interp(np.arange(int(total * sr)) / sr, ts, g).astype(np.float32)


def compose(sections, total, sr=48000):
    n = int(total * sr)
    pad = np.zeros((n, 2), np.float32)
    bass = np.zeros((n, 2), np.float32)
    arp = np.zeros((n, 2), np.float32)
    pulse = np.zeros((n, 2), np.float32)
    count = {}
    k = 0
    while k * SLOT < total:
        t0 = k * SLOT
        mood = mood_at(sections, t0 + 0.01)
        i = count.get(mood, 0)
        count[mood] = i + 1
        name = PROG[mood][i % len(PROG[mood])]
        # son akor: video bitişine kadar uzar, majör (C) çözülür
        last = (k + 1) * SLOT >= total
        if last and mood == "final":
            name = "C"
        root, iv = CHORD[name]
        dur = (total - t0) if last else SLOT
        m = int((dur + 1.6) * sr)
        s0 = int(t0 * sr)
        m = min(m, n - s0)
        env = _env(m, sr, 1.4, 1.8)
        for j, semi in enumerate(iv):
            f = freq(root, 3, semi)
            for ch, det in ((0, -0.0016), (1, 0.0016)):
                pad[s0:s0 + m, ch] += env * _tone(f, m, sr, detune=det, phase=j * 0.7 + ch) * 0.20
        fb = freq(root, 2)
        bass[s0:s0 + m] += (env * _tone(fb, m, sr, harm=((1, 1.0), (2, 0.35))) * 0.30)[:, None]
        # arp ve nabız: sekizlikler
        for e8 in range(16):
            te = t0 + e8 * BEAT / 2
            if te >= total:
                break
            a0 = int(te * sr)
            # arp: tek nota, yumuşak çekme sesi
            L = min(int(1.8 * sr), n - a0)
            if L > 0:
                f = freq(root, 4, iv[ARP[e8 % len(ARP)] % len(iv)])
                dec = np.exp(-np.arange(L) / sr / 0.55).astype(np.float32)
                dec[:int(0.004 * sr)] *= np.linspace(0, 1, int(0.004 * sr))
                y = _tone(f, L, sr, harm=((1, 1.0), (2, 0.18), (4, 0.05))) * dec * (0.16 if e8 % 2 == 0 else 0.11)
                pan = 0.35 if e8 % 2 else -0.35
                arp[a0:a0 + L, 0] += y * (1 - pan) / 2 * 2
                arp[a0:a0 + L, 1] += y * (1 + pan) / 2 * 2
            # nabız: alçak, kısa vuruş (kalp atışı gibi; vuruşta güçlü, arada hafif)
            L = min(int(0.35 * sr), n - a0)
            if L > 0:
                acc = 1.0 if e8 % 4 == 0 else (0.55 if e8 % 2 == 0 else 0.35)
                dec = np.exp(-np.arange(L) / sr / 0.09).astype(np.float32)
                dec[:int(0.003 * sr)] *= np.linspace(0, 1, int(0.003 * sr))
                y = _tone(freq(root, 2), L, sr, harm=((1, 1.0), (2, 0.5), (3, 0.15))) * dec * 0.5 * acc
                pulse[a0:a0 + L] += y[:, None]
        k += 1
    pad = _smooth(pad, 5)
    mix = (pad * layer_curve(sections, total, sr, 0)[:, None]
           + bass * layer_curve(sections, total, sr, 1)[:, None]
           + arp * layer_curve(sections, total, sr, 2)[:, None]
           + pulse * layer_curve(sections, total, sr, 3)[:, None])
    mix = _reverb(mix, sr)
    # baş: 1,5 sn yumuşak giriş; son: 3 sn kararma
    fi, fo = int(1.5 * sr), min(n, int(3.0 * sr))
    mix[:fi] *= np.linspace(0, 1, fi)[:, None]
    mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
    pk = float(np.max(np.abs(mix))) or 1.0
    return (mix / pk * 0.9).astype(np.float32)


def duck(music, voice, sr, depth=0.5, att=0.06, rel=0.45, hold=0.0):
    """Ses varken müziği kısar (yan zincir kısma). depth: konuşmada kalan oran.
    hold: konuşma bittikten sonra müziğin kısık kaldığı süre (sn); cümle aralarında müzik kabarıp inmez."""
    a = np.abs(voice).max(1)
    hop = int(0.01 * sr)
    fr = a[:len(a) // hop * hop].reshape(-1, hop).max(1)
    on = (fr > 0.02).astype(np.float32)
    if hold:
        n, last = int(hold / 0.01), -10 ** 9
        for i in range(len(on)):
            if on[i]:
                last = i
            elif i - last <= n:
                on[i] = 1.0
    g = np.empty_like(on)
    cur = 0.0
    ka, kr = 1 - np.exp(-0.01 / att), 1 - np.exp(-0.01 / rel)
    for i, v in enumerate(on):
        cur += (v - cur) * (ka if v > cur else kr)
        g[i] = cur
    gain = 1 - (1 - depth) * g
    gain = np.interp(np.arange(len(music)) / sr, np.arange(len(gain)) * 0.01, gain).astype(np.float32)
    return music * gain[:, None]


if __name__ == "__main__":   # deneme: python3 audio/music.py out.wav
    import sys, wave
    secs = [(0, 20, "gergin"), (20, 40, "sakin"), (40, 55, "karanlik"), (55, 75, "saat"), (75, 95, "final")]
    y = compose(secs, 95.0)
    with wave.open(sys.argv[1] if len(sys.argv) > 1 else "music_demo.wav", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(48000)
        w.writeframes((y * 32767).astype(np.int16).tobytes())
