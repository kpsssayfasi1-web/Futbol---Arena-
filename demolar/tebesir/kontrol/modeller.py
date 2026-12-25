"""Yazandan bağımsız Türkçe-İngilizce çevirmen (Helsinki-NLP/opus-mt-tc-big-tr-en)."""
import torch
from transformers import AutoModelForSeq2SeqLM, AutoTokenizer

from kontrol_ortak import ARAC

GRUP, ISIN, EN_COK_JETON = 24, 4, 200


def cevir(cumleler: list[str]) -> list[str]:
    sozcuk = AutoTokenizer.from_pretrained(ARAC / "opus-tr-en")
    model = AutoModelForSeq2SeqLM.from_pretrained(ARAC / "opus-tr-en", dtype=torch.float32).eval()
    cikti: list[str] = []
    for i in range(0, len(cumleler), GRUP):
        girdi = sozcuk(cumleler[i:i + GRUP], return_tensors="pt", padding=True)
        with torch.inference_mode():
            uretilen = model.generate(**girdi, num_beams=ISIN, max_new_tokens=EN_COK_JETON)
        cikti = [*cikti, *sozcuk.batch_decode(uretilen, skip_special_tokens=True)]
    return cikti
