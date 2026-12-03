"""Seslendirme + müzik + efektlerin miksajı, ducking ve −14 LUFS normalizasyon."""
from __future__ import annotations

import json
import re
import subprocess
from dataclasses import dataclass, field

import numpy as np

from .efekt import efekt
from .muzik import SR, uret as muzik_uret, wav_oku, wav_yaz


@dataclass
class MuzikIpucu:
    """Video zamanında müzik olayı."""
    t: float
    tur: str                 # "acilis" | "tema" | "kapanis"
    tema_bas: float = 0.0    # tema içindeki başlangıç noktası (sn)
    sure: float | None = None
    giris: float = 0.0       # fade-in


@dataclass
class Otomasyon:
    """Müzik seviyesi ayarı: t anından itibaren 'gecis' saniyede 'db' seviyesine."""
    t: float
    db: float
    gecis: float = 0.8


@dataclass
class EfektIpucu:
    t: float
    ad: str
    db: float = 0.0
    kw: dict = field(default_factory=dict)


def _ekle(hedef: np.ndarray, x: np.ndarray, t: float, kazanc: float = 1.0) -> None:
    i = int(round(t * SR))
    if i >= len(hedef):
        return
    if i < 0:
        x = x[-i:]
        i = 0
    n = min(len(x), len(hedef) - i)
    hedef[i:i + n] += x[:n] * kazanc


def zarf_takip(x: np.ndarray, atak: float = 0.02, birakma: float = 0.35) -> np.ndarray:
    """Konuşma zarfı (tepe takipçisi), örnek başına; hızlı olsun diye blok bazlı."""
    blok = int(0.01 * SR)
    m = len(x) // blok + 1
    p = np.pad(np.abs(x), (0, m * blok - len(x))).reshape(m, blok).max(1)
    out = np.zeros(m)
    a = np.exp(-0.01 / atak)
    r = np.exp(-0.01 / birakma)
    v = 0.0
    for k in range(m):
        v = a * v + (1 - a) * p[k] if p[k] > v else r * v + (1 - r) * p[k]
        out[k] = v
    return np.repeat(out, blok)[: len(x)]


def miksle(ses: np.ndarray, sure: float, muzik: list[MuzikIpucu], oto: list[Otomasyon],
           efektler: list[EfektIpucu], cikti: str, muzik_db: float = -22.0,
           ducking_db: float = 4.0) -> None:
    """ses: video zaman çizelgesine yerleştirilmiş mono seslendirme."""
    n = int(round(sure * SR))
    ses = np.pad(ses, (0, max(0, n - len(ses))))[:n]
    yollar = muzik_uret()

    # ----------------------------------------------------- müzik yatağı
    yatak = np.zeros((n, 2), np.float32)
    tema = wav_oku(yollar["tema"])
    for k, ip in enumerate(muzik):
        son = muzik[k + 1].t if k + 1 < len(muzik) else sure
        if ip.sure is not None:
            son = min(son, ip.t + ip.sure)
        if ip.tur == "tema":
            uzun = int((son - ip.t) * SR) + int(1.0 * SR)
            bas = int(ip.tema_bas * SR) % len(tema)
            tekrar = int(np.ceil((bas + uzun) / len(tema))) + 1
            parca = np.concatenate([tema] * tekrar)[bas:bas + uzun].copy()
            # sonraki ipucuna yumuşak geçiş
            cik = min(int(1.0 * SR), len(parca))
            parca[-cik:] *= np.linspace(1, 0, cik)[:, None]
        else:
            parca = wav_oku(yollar[ip.tur]).copy()
            if k + 1 < len(muzik) and ip.t + len(parca) / SR > son + 1.0:
                kes = int((son + 1.0 - ip.t) * SR)
                parca = parca[:kes]
                cik = min(int(1.0 * SR), len(parca))
                parca[-cik:] *= np.linspace(1, 0, cik)[:, None]
        if ip.giris > 0:
            g = min(int(ip.giris * SR), len(parca))
            parca[:g] *= np.linspace(0, 1, g)[:, None]
        _ekle(yatak, parca, ip.t)

    # ----------------------------------------------------- seviye otomasyonu (dB, 0 = normal)
    blok = int(0.01 * SR)
    zaman = np.arange(0, n, blok) / SR
    seviye = np.zeros_like(zaman)
    simdiki = 0.0
    for o in sorted(oto, key=lambda o: o.t):
        bas = simdiki
        maske = zaman >= o.t
        x = np.clip((zaman[maske] - o.t) / max(o.gecis, 1e-3), 0, 1)
        x = x * x * (3 - 2 * x)
        seviye[maske] = bas + (o.db - bas) * x
        simdiki = o.db
    seviye = np.repeat(seviye, blok)[:n]

    # ----------------------------------------------------- ducking
    z = zarf_takip(ses)
    konusma_rms = np.sqrt(np.mean(ses[z > 0.02] ** 2)) if np.any(z > 0.02) else 0.1
    esik = konusma_rms * 0.25
    duck = np.clip(z / esik, 0, 1) * ducking_db  # konuşurken ek kısma
    yatak_rms = np.sqrt(np.mean(tema ** 2))
    temel = konusma_rms / yatak_rms * 10 ** (muzik_db / 20)
    kazanc = temel * 10 ** ((seviye - duck + ducking_db * 0.5) / 20)
    yatak *= kazanc[:, None]

    # ----------------------------------------------------- efektler
    ef = np.zeros((n, 2), np.float32)
    for e in efektler:
        x = efekt(e.ad, **e.kw)
        _ekle(ef, x, e.t, konusma_rms / 0.1 * 10 ** (e.db / 20))

    toplam = np.column_stack([ses, ses]) + yatak + ef
    gecici = cikti + ".ham.wav"
    wav_yaz(gecici, toplam)
    loudnorm(gecici, cikti)


def loudnorm(girdi: str, cikti: str, hedef: float = -14.0, tepe: float = -1.5) -> None:
    """İki geçişli EBU R128 normalizasyonu."""
    olc = subprocess.run(["ffmpeg", "-hide_banner", "-i", girdi, "-af",
                          f"loudnorm=I={hedef}:TP={tepe}:LRA=11:print_format=json",
                          "-f", "null", "-"], capture_output=True, text=True).stderr
    j = json.loads(re.findall(r"\{[^{}]+\}", olc)[-1])
    filtre = (f"loudnorm=I={hedef}:TP={tepe}:LRA=11:measured_I={j['input_i']}:"
              f"measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:"
              f"measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", girdi, "-af", filtre, "-ar", str(SR),
                    "-c:a", "pcm_s16le", cikti], check=True)


def seslendirme_yukle(yol: str) -> np.ndarray:
    ham = subprocess.run(["ffmpeg", "-v", "error", "-i", yol, "-f", "f32le", "-ac", "1",
                          "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(ham, np.float32).copy()
