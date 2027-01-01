"""Gerçek çalgı kayıtlarıyla çalan müzik motoru: notalar parcalar.py'de elle yazılır, fluidsynth her çalgıyı ayrı çalar, karışım burada yapılır.
Ses bankası: MuseScore General (MIT; apt install fluidsynth musescore-general-soundfont). Hazır parça, döngü ya da yapay zekâ müziği yoktur."""
import os, re, subprocess, tempfile, wave, zlib
import mido
import numpy as np

SR, TIK = 48000, 960
BANKA = '/usr/share/sounds/sf3/MuseScore_General_Full.sf3'
PERDE = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)


def nota(ad):
    """'C#4' -> 61, 'Bb3' -> 58"""
    h, ek, okt = re.fullmatch(r'([A-G])([#b]?)(-?\d)', ad).groups(); return PERDE[h] + {'#': 1, 'b': -1, '': 0}[ek] + 12 * (int(okt) + 1)


class Kanal:
    """Bir çalgı. banka/prog: ses; davul: davul takımı. pan -1..1, db: düzey, alt/ust: süzgeç (Hz), yanki: oda payı, oynama: insan eli (sn), strum: akorun yayılması (sn)."""
    def __init__(s, prog, banka=0, davul=False, pan=0.0, db=0.0, alt=40, ust=14000, yanki=0.15, oynama=0.006, strum=0.0, gecik=0.0):
        s.__dict__.update(prog=prog, banka=banka, davul=davul, pan=pan, db=db, alt=alt, ust=ust, yanki=yanki, oynama=oynama, strum=strum, gecik=gecik, notalar=[])


class Parca:
    def __init__(s, ad, bpm, olcu, sal=0.5, sal16=0.5, kanallar=None, **mix): s.ad, s.bpm, s.olcu, s.sal, s.sal16, s.k, s.mix = ad, bpm, olcu, sal, sal16, kanallar, mix; s.rng = np.random.default_rng(zlib.crc32(ad.encode()))

    @property
    def sure(s): return s.olcu * 4 * 60 / s.bpm

    def an(s, vurus):
        """Vuruş -> saniye; sekizlikler (sal) ya da on altılıklar (sal16) salınımlıdır."""
        t, u = divmod(vurus, 1.0); k = lambda u, o: u * o / 0.5 if u < 0.5 else o + (u - 0.5) * (1 - o) / 0.5
        if s.sal16 != 0.5: y, v = divmod(u * 2, 1.0); u = (y + k(v, s.sal16)) / 2
        elif s.sal != 0.5: u = k(u, s.sal)
        return (t + u) * 60 / s.bpm

    def cal(s, kanal, olcu, vurus, uz, perdeler, guc=80):
        k = s.k[kanal]; p = [perdeler] if isinstance(perdeler, (int, str)) else perdeler; a, b = s.an(olcu * 4 + vurus), s.an(olcu * 4 + vurus + uz); kay = float(s.rng.normal(0, k.oynama / 2)) + k.gecik; g = guc * (1 + float(s.rng.normal(0, 0.05)))
        for i, q in enumerate(p): k.notalar.append((max(0, a + kay + i * k.strum), max(a + 0.04, b + kay), nota(q) if isinstance(q, str) else q, int(np.clip(g * (1 - 0.03 * i), 8, 126))))


def _midi(k, yol):
    m = mido.MidiFile(ticks_per_beat=TIK); iz = mido.MidiTrack(); m.tracks.append(iz); ch = 9 if k.davul else 0; sn = lambda t: int(round(t * 2 * TIK))      # 120 vuruş/dk: 1 sn = 2 vuruş
    if not k.davul: iz.append(mido.Message('control_change', channel=ch, control=0, value=k.banka))
    iz.append(mido.Message('program_change', channel=ch, program=k.prog)); o = []
    for a, b, p, g in k.notalar: o += [(sn(a), 1, p, g), (sn(b), 0, p, 0)]
    t = 0
    for z, ac, p, g in sorted(o): iz.append(mido.Message('note_on' if ac else 'note_off', channel=ch, note=p, velocity=g, time=z - t)); t = z
    m.save(yol)


def _wav(yol):
    with wave.open(yol) as w: return np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).astype(np.float32) / 32768


def suz(x, noktalar):
    """Yumuşak süzgeç: (frekans, dB) noktaları."""
    n = int(2 ** np.ceil(np.log2(len(x)))); f = np.maximum(np.fft.rfftfreq(n, 1 / SR), 1); fr, db = zip(*noktalar); g = 10 ** (np.interp(np.log(f), np.log(fr), db) / 20); return np.fft.irfft(np.fft.rfft(x, n, axis=0) * g[:, None], n, axis=0)[:len(x)].astype(np.float32)


def aralik(x, alt, ust): return suz(x, ((alt / 4, -24), (alt, -3), (alt * 1.6, 0), (ust / 1.6, 0), (ust, -3), (min(ust * 2.5, 23000), -24)))


def oda(x, sure=1.3, ust=5500, tohum=3):
    """Oda yankısı: erken yansımalar ve sönen kuyruk."""
    n = int(sure * 1.4 * SR); t = np.arange(n) / SR; r = np.random.default_rng(tohum); h = r.standard_normal((n, 2)).astype(np.float32) * (10 ** (-3 * t / sure))[:, None] * np.minimum(1, t / 0.012)[:, None]; h = suz(h, ((120, -14), (300, 0), (ust, -3), (ust * 2.2, -22)))
    for g, a, b in ((0.011, 0.5, 0.2), (0.017, 0.2, 0.45), (0.023, 0.35, 0.15), (0.031, 0.1, 0.3)): h[int(g * SR)] += np.array([a, b]) * np.abs(h).max() * 4
    h /= np.sqrt((h ** 2).sum(0)); N = int(2 ** np.ceil(np.log2(len(x) + n))); return np.fft.irfft(np.fft.rfft(x, N, axis=0) * np.fft.rfft(h, N, axis=0), N, axis=0)[:len(x)].astype(np.float32)


def sikistir(x, esik=-18, oran=2.2, a=0.012, r=0.16):
    """Bütün karışımı birbirine bağlayan yumuşak sıkıştırma."""
    b = 240; e = np.sqrt((x[:len(x) // b * b].reshape(-1, b * 2) ** 2).mean(1)) + 1e-6; db = 20 * np.log10(e); hedef = -np.maximum(db - esik, 0) * (1 - 1 / oran); y, g = 0.0, np.empty(len(hedef), np.float32); ka, kr = np.exp(-b / SR / a), np.exp(-b / SR / r)
    for i, h in enumerate(hedef): k = ka if h < y else kr; y = k * y + (1 - k) * h; g[i] = y
    return x * (10 ** (np.interp(np.arange(len(x)), np.arange(len(g)) * b + b / 2, g) / 20))[:, None].astype(np.float32)


def kaset(x, sal=0.0011, hiz=0.55, tis=0.0011):
    """Lo-fi: çok hafif perde dalgalanması, bant doygunluğu ve hışırtı."""
    n = len(x); t = np.arange(n) / SR; y = np.arange(n) + SR * sal * (np.sin(2 * np.pi * hiz * t) + 0.35 * np.sin(2 * np.pi * 3.1 * t + 1)); x = np.stack([np.interp(y, np.arange(n), x[:, c]) for c in (0, 1)], 1); r = np.random.default_rng(8); return (np.tanh(1.5 * x) / 1.5 + aralik(r.standard_normal((n, 2)).astype(np.float32), 400, 5200) * tis).astype(np.float32)


# Karışımın bantlara göre hedef dengesi (dB, toplama göre): küçük hoparlörde de duyulur, ne boğuk ne cızırtılı. Parça kendi rengini mix(ton=...) ile korur.
BANT = ((20, 60), (60, 150), (150, 400), (400, 1500), (1500, 4000), (4000, 9000), (9000, 18000)); HEDEF = np.array([-15, -5.5, -5, -5.5, -13.5, -19, -26.0])


def bantlar(x):
    m = x.mean(1); P = np.abs(np.fft.rfft(m)) ** 2; f = np.fft.rfftfreq(len(m), 1 / SR); return np.array([10 * np.log10(P[(f >= a) & (f < b)].sum() / P.sum() + 1e-9) for a, b in BANT])


def dengele(x, ton=0.0, pay=0.75):
    """Bantları hedefe yaklaştırır; ton: tizler hedeften kaç dB geride (lo-fi) ya da önde olsun."""
    for _ in range(2): d = np.clip((HEDEF + np.array([0, 0, 0, 0, 0.5, 1, 1.5]) * ton - bantlar(x)) * pay, -9, 12); x = suz(x, [(np.sqrt(a * b), g) for (a, b), g in zip(BANT, d)])
    return x


def calistir(p):
    """Parçayı çalar ve karıştırır -> (n, 2) float32, ortalama düzeyi -20 dBFS."""
    n = int((p.sure + 2.5) * SR); kuru, yas = np.zeros((n, 2), np.float32), np.zeros((n, 2), np.float32)
    with tempfile.TemporaryDirectory() as d:
        isler = []
        for ad, k in p.k.items():
            _midi(k, f'{d}/{ad}.mid'); isler.append(subprocess.Popen(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '0.5', '-r', str(SR), '-O', 's16', '-T', 'wav', '-F', f'{d}/{ad}.wav', BANKA, f'{d}/{ad}.mid'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL))
        if any(i.wait() for i in isler): raise RuntimeError('fluidsynth çalışmadı')
        for ad, k in p.k.items():
            x = _wav(f'{d}/{ad}.wav')[:n]; x = aralik(x, k.alt, k.ust); dolu = np.abs(x).max(1) > 1e-3
            if not dolu.any(): raise RuntimeError(f'{p.ad}: {ad} ses vermiyor')
            x *= 10 ** (k.db / 20) * 0.1 / np.sqrt((x[dolu] ** 2).mean()); m = x.mean(1); yan = (x[:, 0] - x[:, 1]) / 2; a = (k.pan + 1) * np.pi / 4          # her çalgı aynı düzeye getirilir, sonra db ile yerine konur
            x = np.stack([(m + 0.7 * yan) * np.cos(a), (m - 0.7 * yan) * np.sin(a)], 1) * 1.414; kuru[:len(x)] += x; yas[:len(x)] += x * k.yanki
    x = kuru + oda(yas, p.mix.get('oda', 1.3))
    if p.mix.get('kaset'): x = kaset(x)
    x = dengele(x, p.mix.get('ton', 0)); x = suz(x, ((28, -16), (45, 0), (20000, 0))); x *= 0.1 / np.sqrt((x ** 2).mean()); x = sikistir(x); x = np.tanh(1.1 * x) / 1.1; return (x * 0.1 / np.sqrt((x ** 2).mean())).astype(np.float32)


def yaz(yol, x):
    with wave.open(yol, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
