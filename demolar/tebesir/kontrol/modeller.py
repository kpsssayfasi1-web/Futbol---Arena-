"""Senaryoyu yazandan bağımsız iki model: İngilizce düzeltici (GEC-T5) ve İngilizce-Türkçe çevirmen (Opus-MT)."""
import os
from pathlib import Path

import torch
from transformers import AutoModelForSeq2SeqLM, AutoTokenizer

ARAC = Path(os.environ.get("KONTROL_ARAC", Path.home() / ".cache" / "tebesir-kontrol"))
GRUP = 24
ISIN = 4
EN_COK_JETON = 200


def _uret(klasor: str, cumleler: list[str], onek: str = "") -> list[str]:
    sozcuk = AutoTokenizer.from_pretrained(ARAC / klasor)
    model = AutoModelForSeq2SeqLM.from_pretrained(ARAC / klasor, dtype=torch.float32).eval()
    cikti: list[str] = []
    for i in range(0, len(cumleler), GRUP):
        girdi = sozcuk([onek + c for c in cumleler[i:i + GRUP]], return_tensors="pt", padding=True)
        with torch.inference_mode():
            uretilen = model.generate(**girdi, num_beams=ISIN, max_new_tokens=EN_COK_JETON)
        cikti = [*cikti, *sozcuk.batch_decode(uretilen, skip_special_tokens=True)]
    return cikti


def duzelt(cumleler: list[str]) -> list[str]:
    return _uret("gec", cumleler, "gec: ")


def cevir(cumleler: list[str]) -> list[str]:
    return _uret("opus", cumleler)
