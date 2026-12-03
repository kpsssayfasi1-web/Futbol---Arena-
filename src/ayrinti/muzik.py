""""Ayrıntı teması": notaları kodla yazılmış, FluidSynth + GM ses bankasıyla sese
çevrilen kanal müziği. Bir kez üretilir, marka/muzik/ altında saklanır.

Re minör (dorian renkli), 64 BPM, piyano + yumuşak yaylılar + sıcak pad, davul yok.
  tema    : 40 ölçü (~150 sn), ucu ucuna eklenebilen döngü
  acilis  : ~7 sn kısa açılış (logo anı)
  kapanis : ~22 sn kapanış (son söz + bitiş ekranı)
"""
from __future__ import annotations

import os
import random
import subprocess

import mido
import numpy as np

from .stil import MARKA

BPM = 64
TPB = 480  # tick / vuruş
SR = 48000
SES_BANKASI = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
KLASOR = os.path.join(MARKA, "muzik")

NOTA = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6,
        "Gb": 6, "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def n(ad: str) -> int:
    """'D4' -> MIDI numarası"""
    harf = ad[:-1]
    return 12 * (int(ad[-1]) + 1) + NOTA[harf]


# Akorlar: (bas notası, sağ el arpej notaları, pad notaları)
AKOR = {
    "Dm9":    ("D2", ["D3", "A3", "E4", "F4", "A4"], ["D3", "F3", "A3", "E4"]),
    "Bbmaj7": ("Bb1", ["Bb2", "F3", "D4", "A4", "F4"], ["Bb2", "D3", "F3", "A3"]),
    "F/A":    ("A1", ["A2", "F3", "C4", "E4", "A4"], ["A2", "C3", "F3", "E4"]),
    "C":      ("C2", ["C3", "G3", "D4", "E4", "G4"], ["C3", "E3", "G3", "D4"]),
    "Gm7":    ("G1", ["G2", "D3", "Bb3", "F4", "A4"], ["G2", "Bb2", "D3", "F3"]),
    "A7sus4": ("A1", ["A2", "E3", "D4", "G4", "A4"], ["A2", "D3", "E3", "G3"]),
    "Am7":    ("A1", ["A2", "E3", "C4", "G4", "E4"], ["A2", "C3", "E3", "G3"]),
    "Csus4":  ("C2", ["C3", "G3", "F4", "G4", "C5"], ["C3", "F3", "G3", "C4"]),
    "Fmaj7":  ("F1", ["F2", "C3", "A3", "E4", "G4"], ["F2", "A2", "C3", "E3"]),
}

A_DIZI = ["Dm9", "Bbmaj7", "F/A", "C", "Dm9", "Bbmaj7", "Gm7", "A7sus4"]
B_DIZI = ["Bbmaj7", "C", "Am7", "Dm9", "Gm7", "Bbmaj7", "Csus4", "C"]
C_DIZI = ["Dm9", "Fmaj7", "Bbmaj7", "Am7", "Gm7", "F/A", "Bbmaj7", "A7sus4"]

# Ezgiler: ölçü başına [(nota | None, vuruş süresi)]
EZGI_A = [
    [("A4", 1), ("D5", 1), ("E5", 2)],
    [("F5", 3), ("E5", 1)],
    [("D5", 2), ("C5", 1), ("A4", 1)],
    [("G4", 4)],
    [("A4", 1), ("D5", 1), ("E5", 1), ("F5", 1)],
    [("G5", 3), ("F5", 1)],
    [("E5", 2), ("D5", 1), ("Bb4", 1)],
    [("A4", 4)],
]
EZGI_B = [
    [("D5", 2), ("F5", 2)],
    [("E5", 3), ("G5", 1)],
    [("E5", 2), ("C5", 2)],
    [("D5", 4)],
    [("Bb4", 1), ("D5", 1), ("F5", 2)],
    [("F5", 3), ("E5", 1)],
    [("F5", 2), ("E5", 1), ("D5", 1)],
    [("E5", 4)],
]
EZGI_C = [  # seyrek, yüksekte
    [(None, 2), ("A5", 2)],
    [("G5", 4)],
    [(None, 2), ("F5", 2)],
    [("E5", 4)],
    [(None, 2), ("D5", 2)],
    [("C5", 4)],
    [(None, 2), ("D5", 2)],
    [("E5", 4)],
]

PIYANO, YAYLI, PAD, CELLO, CELESTA = 0, 1, 2, 3, 4
PROGRAM = {PIYANO: 0, YAYLI: 49, PAD: 89, CELLO: 42, CELESTA: 8}


class Yazici:
    def __init__(self, tohum: int = 11):
        self.olaylar: list[tuple[int, int, mido.Message]] = []  # (tick, sıra, mesaj)
        self.rng = random.Random(tohum)
        self.sira = 0

    def _ekle(self, tick, msg):
        self.olaylar.append((max(0, int(tick)), self.sira, msg))
        self.sira += 1

    def nota(self, kanal, nota, bas_vurus, sure_vurus, hiz, insan=True):
        oynama = self.rng.uniform(-0.02, 0.02) * TPB if insan else 0
        h = max(1, min(127, int(hiz + (self.rng.uniform(-5, 5) if insan else 0))))
        t0 = bas_vurus * TPB + oynama
        t1 = (bas_vurus + sure_vurus) * TPB - 10
        self._ekle(t0, mido.Message("note_on", channel=kanal, note=nota, velocity=h))
        self._ekle(t1, mido.Message("note_off", channel=kanal, note=nota, velocity=0))

    def cc(self, kanal, kontrol, deger, vurus):
        self._ekle(vurus * TPB, mido.Message("control_change", channel=kanal,
                                             control=kontrol, value=int(deger)))

    def kaydet(self, yol, son_vurus):
        mid = mido.MidiFile(ticks_per_beat=TPB)
        tr = mido.MidiTrack()
        mid.tracks.append(tr)
        tr.append(mido.MetaMessage("set_tempo", tempo=mido.bpm2tempo(BPM), time=0))
        for k, p in PROGRAM.items():
            tr.append(mido.Message("program_change", channel=k, program=p, time=0))
            tr.append(mido.Message("control_change", channel=k, control=91, value=70, time=0))
        tr.append(mido.Message("control_change", channel=PAD, control=7, value=58, time=0))
        tr.append(mido.Message("control_change", channel=YAYLI, control=7, value=70, time=0))
        tr.append(mido.Message("control_change", channel=CELLO, control=7, value=62, time=0))
        tr.append(mido.Message("control_change", channel=CELESTA, control=7, value=60, time=0))
        tr.append(mido.Message("control_change", channel=PIYANO, control=7, value=100, time=0))
        onceki = 0
        for tick, _, msg in sorted(self.olaylar, key=lambda x: (x[0], x[1])):
            tr.append(msg.copy(time=tick - onceki))
            onceki = tick
        tr.append(mido.MetaMessage("end_of_track", time=max(0, int(son_vurus * TPB) - onceki)))
        mid.save(yol)


ARPEJ_SIRA = [0, 1, 2, 3, 4, 3, 2, 1]


def _olcu(y: Yazici, olcu: int, akor: str, *, arpej=True, arpej_hiz=40, bas_hiz=48,
          pad=True, yayli=False, cello=False, ezgi=None, ezgi_hiz=56, seyrek=False):
    bas, arp, pd = AKOR[akor]
    v0 = olcu * 4
    y.cc(PIYANO, 64, 0, v0)
    y.cc(PIYANO, 64, 127, v0 + 0.05)
    y.nota(PIYANO, n(bas) + 12, v0, 4, bas_hiz)
    if not seyrek:
        y.nota(PIYANO, n(bas) + 24, v0 + 2, 2, bas_hiz - 12)
    if arpej:
        adim = 1.0 if seyrek else 0.5
        k = 0
        v = 0.0
        while v < 4 - 1e-6:
            idx = ARPEJ_SIRA[k % len(ARPEJ_SIRA)]
            vurgu = 6 if v in (0.0, 2.0) else 0
            y.nota(PIYANO, n(arp[idx]), v0 + v, adim * 1.6, arpej_hiz + vurgu)
            v += adim
            k += 1
    if pad:
        for p_ in pd:
            y.nota(PAD, n(p_) + 12, v0, 4, 46, insan=False)
    if yayli:
        for p_ in pd[1:]:
            y.nota(YAYLI, n(p_) + 12, v0, 4, 50, insan=False)
    if cello:
        y.nota(CELLO, n(bas) + 12, v0, 4, 52, insan=False)
    if ezgi:
        v = 0.0
        for nt, sure in ezgi:
            if nt:
                y.nota(PIYANO, n(nt), v0 + v, sure, ezgi_hiz)
            v += sure


def tema_yaz(yol: str, tekrar: int = 1) -> int:
    """Temayı yazar; toplam ölçü sayısını döndürür (tekrar başına 40)."""
    y = Yazici()
    o = 0
    for _ in range(tekrar):
        for i, a in enumerate(A_DIZI):          # A: yalnız arpej + pad
            _olcu(y, o, a, yayli=False, cello=i >= 4)
            o += 1
        for i, a in enumerate(A_DIZI):          # A': ezgi
            _olcu(y, o, a, yayli=True, cello=True, ezgi=EZGI_A[i])
            o += 1
        for i, a in enumerate(B_DIZI):          # B
            _olcu(y, o, a, yayli=True, cello=True, ezgi=EZGI_B[i], ezgi_hiz=60)
            o += 1
        for i, a in enumerate(C_DIZI):          # C: seyrek, merak
            _olcu(y, o, a, seyrek=True, yayli=True, ezgi=EZGI_C[i], ezgi_hiz=50)
            o += 1
        for i, a in enumerate(A_DIZI):          # A'': ezgi, yumuşak
            _olcu(y, o, a, yayli=True, cello=True, ezgi=EZGI_A[i], ezgi_hiz=52, arpej_hiz=36)
            o += 1
    y.kaydet(yol, o * 4 + 8)
    return o


def acilis_yaz(yol: str) -> None:
    """Logo anı: yükselen arpej, çan rengi, tutulan Dm9."""
    y = Yazici(3)
    y.cc(PIYANO, 64, 127, 0)
    for i, nt in enumerate(["D3", "A3", "E4", "F4", "A4", "D5"]):
        y.nota(PIYANO, n(nt), i * 0.25, 6, 44 + i * 3)
    y.nota(PIYANO, n("D2"), 0, 7, 50)
    for nt in ["D4", "F4", "A4", "E5"]:
        y.nota(PAD, n(nt), 0, 7, 50, insan=False)
        y.nota(YAYLI, n(nt), 0.5, 6.5, 44, insan=False)
    for i, nt in enumerate(["A5", "D6", "E6"]):
        y.nota(CELESTA, n(nt), 1.75 + i * 0.75, 3, 40)
    y.kaydet(yol, 10)


def kapanis_yaz(yol: str) -> None:
    """Son söz + bitiş ekranı: Bb → Gm7 → A7sus4 → Dm9 (uzun) ve seyrek ezgi."""
    y = Yazici(5)
    dizi = ["Bbmaj7", "Gm7", "A7sus4", "Dm9", "Dm9"]
    ezgi = [[("D5", 2), ("F5", 2)], [("E5", 3), ("D5", 1)], [("E5", 4)],
            [("D5", 4)], [(None, 4)]]
    for i, a in enumerate(dizi):
        _olcu(y, i, a, yayli=True, cello=True, ezgi=ezgi[i], arpej_hiz=36, ezgi_hiz=50,
              seyrek=i >= 3)
    # son akor: uzun tutulan
    for nt in ["D3", "A3", "E4", "F4", "A4"]:
        y.nota(PIYANO, n(nt), 20, 8, 38)
    for nt in ["D4", "F4", "A4", "E5"]:
        y.nota(PAD, n(nt), 20, 8, 40, insan=False)
    y.nota(CELESTA, n("A5"), 21, 4, 34)
    y.kaydet(yol, 32)


def _sentezle(midi: str, wav: str) -> np.ndarray:
    subprocess.run(["fluidsynth", "-ni", "-q", "-g", "0.5", "-r", str(SR),
                    "-o", "synth.reverb.room-size=0.75", "-o", "synth.reverb.width=0.9",
                    "-o", "synth.reverb.level=0.6", "-o", "synth.chorus.active=0",
                    "-F", wav, SES_BANKASI, midi], check=True, capture_output=True)
    return wav_oku(wav)


def wav_oku(yol: str) -> np.ndarray:
    ham = subprocess.run(["ffmpeg", "-v", "error", "-i", yol, "-f", "f32le", "-ac", "2",
                          "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(ham, np.float32).reshape(-1, 2).copy()


def wav_yaz(yol: str, x: np.ndarray) -> None:
    kod = ["-c:a", "libvorbis", "-q:a", "7"] if yol.endswith(".ogg") else ["-c:a", "pcm_s16le"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2",
                    "-i", "-", *kod, yol], input=x.astype(np.float32).tobytes(), check=True)


def _seviye(x: np.ndarray, hedef_rms_db: float = -20.0) -> np.ndarray:
    rms = np.sqrt(np.mean(x ** 2)) + 1e-9
    return x * (10 ** (hedef_rms_db / 20) / rms)


def uret(zorla: bool = False) -> dict[str, str]:
    """Müzik dosyalarını üretir (varsa dokunmaz). Yolları döndürür."""
    os.makedirs(KLASOR, exist_ok=True)
    yollar = {k: os.path.join(KLASOR, f"ayrinti-{k}.ogg") for k in ("tema", "acilis", "kapanis")}
    if not zorla and all(os.path.exists(p) for p in yollar.values()):
        return yollar
    gecici = "/tmp/ayrinti-muzik"
    os.makedirs(gecici, exist_ok=True)

    # Tema: 3 kez arka arkaya sentezle, ortadaki döngüyü kes (kuyruklar doğal örtüşür)
    olcu = tema_yaz(os.path.join(KLASOR, "ayrinti-tema.mid"), 1)
    tema_yaz(os.path.join(gecici, "tema3.mid"), 3)
    x = _sentezle(os.path.join(gecici, "tema3.mid"), os.path.join(gecici, "tema3.wav"))
    dongu = int(round(olcu * 4 * 60 / BPM * SR))
    tema = x[dongu:2 * dongu]
    wav_yaz(yollar["tema"], _seviye(tema))
    ref = np.sqrt(np.mean(tema ** 2))

    acilis_yaz(os.path.join(KLASOR, "ayrinti-acilis.mid"))
    a = _sentezle(os.path.join(KLASOR, "ayrinti-acilis.mid"), os.path.join(gecici, "a.wav"))
    a = a[: int(9.5 * SR)]
    a[-int(2 * SR):] *= np.linspace(1, 0, int(2 * SR))[:, None] ** 2
    wav_yaz(yollar["acilis"], a * (10 ** (-20 / 20) / ref))

    kapanis_yaz(os.path.join(KLASOR, "ayrinti-kapanis.mid"))
    k = _sentezle(os.path.join(KLASOR, "ayrinti-kapanis.mid"), os.path.join(gecici, "k.wav"))
    k = k[: int(30 * SR)]
    k[-int(4 * SR):] *= np.linspace(1, 0, int(4 * SR))[:, None] ** 2
    wav_yaz(yollar["kapanis"], k * (10 ** (-20 / 20) / ref))
    return yollar


if __name__ == "__main__":
    print(uret(zorla=True))
