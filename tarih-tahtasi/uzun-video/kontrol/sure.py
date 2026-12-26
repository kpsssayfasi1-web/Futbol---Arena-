"""Senaryoyu çevrimdışı Piper sesine okutup bölüm sürelerini (saniye) ölçer. Kullanım: python sure.py senaryo.py sure.json"""
import json
import subprocess
import sys
import tempfile
import wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from kontrol_ortak import ARAC, senaryo_oku

CUMLE_ARASI = 0.3  # saniye
SES = ARAC / "ses" / "tr_TR-dfki-medium.onnx"


def oku(metin: str) -> float:
    with tempfile.TemporaryDirectory() as klasor:
        dosya = Path(klasor) / "bolum.wav"
        subprocess.run(["piper", "-m", str(SES), "--sentence_silence", str(CUMLE_ARASI), "-f", str(dosya)],
                       input=metin, text=True, check=True, capture_output=True)
        with wave.open(str(dosya)) as w:
            return w.getnframes() / w.getframerate()


if __name__ == "__main__":
    senaryo = senaryo_oku(sys.argv[1])
    with ThreadPoolExecutor(2) as havuz:
        sureler = list(havuz.map(oku, ("\n".join(c[0] for c in cumleler) for *_, cumleler in senaryo.BOLUMLER)))
    Path(sys.argv[2]).write_text(json.dumps([round(s, 1) for s in sureler]))
    print([round(s) for s in sureler], f"toplam {sum(sureler) / 60:.1f} dk")
