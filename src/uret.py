#!/usr/bin/env python3
"""Ayrıntı video üretimi.

Kullanım:
  python3 src/uret.py 01                 # tam video + altyazı + kapak
  python3 src/uret.py 01 --bolum 1       # yalnızca 1. bölümün test videosu
  python3 src/uret.py 01 --kare 12.5     # tek kare önizleme (PNG)
  python3 src/uret.py 01 --kapak         # yalnızca kapak
  python3 src/uret.py 01 --shorts        # dikey Shorts'lar (önce tam video üretilmiş olmalı)
"""
from __future__ import annotations

import argparse
import glob
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))


def _video_temasi() -> None:
    """Videonun kendi tema.json dosyası varsa (videolar/NN-*/tema.json) o tema seçilir.
    Yoksa marka/tema.json'daki varsayılan kullanılır. Tema, modüller yüklenmeden ve
    paralel işçiler başlamadan önce ortam değişkenine yazılır."""
    if os.environ.get("AYRINTI_TEMA"):
        return
    no = next((x for x in sys.argv[1:] if not x.startswith("-")), None)
    kok = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    if no:
        for yol in glob.glob(os.path.join(kok, "videolar", f"{no}-*", "tema.json")):
            import json
            os.environ["AYRINTI_TEMA"] = json.load(open(yol, encoding="utf-8"))["tema"]


_video_temasi()

from ayrinti import altyazi, motor, sesmiks  # noqa: E402
from ayrinti.muzik import SR  # noqa: E402
from ayrinti.stil import KOK  # noqa: E402

import numpy as np  # noqa: E402


def video_klasoru(no: str) -> str:
    adaylar = glob.glob(os.path.join(KOK, "videolar", f"{no}-*"))
    if not adaylar:
        sys.exit(f"videolar/{no}-... klasörü yok")
    return adaylar[0]


def ses_yerlestir(v: motor.Video) -> np.ndarray:
    """Seslendirmeyi bölüm boşluklarıyla video zaman çizelgesine yerleştirir."""
    ham = sesmiks.seslendirme_yukle(v.ses_yolu)
    cikti = np.zeros(int(v.sure * SR) + SR, np.float32)
    for b, (a, e) in v.kesim.items():
        parca = ham[int(a * SR):int(e * SR)].copy()
        k = int(0.01 * SR)
        parca[:k] *= np.linspace(0, 1, k)
        parca[-k:] *= np.linspace(1, 0, k)
        i = int(v.bolum_video[b][0] * SR)
        cikti[i:i + len(parca)] += parca[: len(cikti) - i]
    return cikti


def ses_uret(v: motor.Video, yol: str) -> None:
    muzik, oto, efektler = v.mod.ses_plani(v)
    sesmiks.miksle(ses_yerlestir(v), v.sure, muzik, oto, efektler, yol)


def birlestir(goruntu: str, ses: str, cikti: str, t0: float, t1: float) -> None:
    sure = t1 - t0
    af = f"atrim={t0}:{t1},asetpts=PTS-STARTPTS"
    if t0 > 0 or t1 < 1e9:
        af += f",afade=t=out:st={max(0, sure - 1.2)}:d=1.2"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", goruntu, "-i", ses, "-filter:a", af,
                    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                    "-ar", "48000", "-shortest", "-movflags", "+faststart", cikti], check=True)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("no")
    ap.add_argument("--bolum", type=int)
    ap.add_argument("--kare", type=float, nargs="*")
    ap.add_argument("--kapak", action="store_true")
    ap.add_argument("--shorts", action="store_true")
    ap.add_argument("--isci", type=int, default=os.cpu_count() or 4)
    a = ap.parse_args()

    klasor = video_klasoru(a.no)
    cikti_kl = os.path.join(KOK, "cikti")
    os.makedirs(cikti_kl, exist_ok=True)
    v = motor.Video(klasor)
    print(f"Video {v.no}: {v.sure:.1f} sn, {len(v.sahne_listesi)} sahne")

    if a.kare is not None:
        for t in a.kare:
            yol = os.path.join(cikti_kl, f"onizleme-{a.no}-{t:07.2f}.png")
            motor.kare_png(klasor, t, yol)
            print(yol)
        return
    if a.kapak:
        v.mod.kapak(os.path.join(cikti_kl, f"{a.no}-kapak.png"))
        return
    if a.shorts:
        from ayrinti import shorts
        ses = os.path.join(cikti_kl, f"{a.no}-ses.wav")
        if not os.path.exists(ses):
            print("ses miksi…")
            ses_uret(v, ses)
        shorts.uret(klasor, ses, cikti_kl, a.no, a.isci)
        return

    if a.bolum:
        t0 = 0.0 if a.bolum == 1 else v.bolum_bas(a.bolum) - 0.5
        sonraki = a.bolum + 1
        t1 = v.bolum_bas(sonraki) if sonraki in v.bolum_video else v.sure
        ad = f"{a.no}-test-bolum{a.bolum}"
    else:
        t0, t1 = 0.0, v.sure
        ad = f"{a.no}-video"

    ses = os.path.join(cikti_kl, f"{a.no}-ses.wav")
    print("ses miksi…")
    ses_uret(v, ses)
    goruntu = os.path.join(cikti_kl, f"{ad}-goruntu.mp4")
    print("görüntü…")
    motor.goruntu_uret(klasor, t0, t1, goruntu, a.isci)
    son = os.path.join(cikti_kl, f"{ad}.mp4")
    birlestir(goruntu, ses, son, t0, t1)
    os.remove(goruntu)
    srt = os.path.join(cikti_kl, f"{ad.replace('-video', '')}-altyazi.srt")
    altyazi.srt_yaz(v, srt, a.bolum, kaydir=t0)
    if not a.bolum:
        v.mod.kapak(os.path.join(cikti_kl, f"{a.no}-kapak.png"))
    mb = os.path.getsize(son) / 1e6
    print(f"bitti: {son} ({t1 - t0:.1f} sn, {mb:.0f} MB)")


if __name__ == "__main__":
    main()
