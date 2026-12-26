"""Senaryo dosyasını, kaynak metinlerini ve sayıları okuyan ortak yardımcılar."""
import html
import importlib.util
import os
import re
import subprocess
import sys
from pathlib import Path

ARAC = Path(os.environ.get("KONTROL_ARAC", Path.home() / ".cache" / "tebesir-kontrol"))


def senaryo_oku(yol: str):
    sys.path.insert(0, str(Path(yol).parent))
    tanim = importlib.util.spec_from_file_location("senaryo", yol)
    modul = importlib.util.module_from_spec(tanim)
    tanim.loader.exec_module(modul)
    return modul


def sade(metin: str) -> str:
    return re.sub(r"\s+", " ", metin).strip()


def kaynak_metni(kod: str, sayfa: str, indir: str | None) -> str:
    """Kaynağı bir kez indirir, düz metnini döndürür (PDF için pdftotext gerekir)."""
    klasor = ARAC / "kaynak"
    klasor.mkdir(parents=True, exist_ok=True)
    dosya = klasor / f"{kod}{'.pdf' if indir else '.html'}"
    if not dosya.exists():
        subprocess.run(["curl", "-fsSL", "-m", "90", "-o", str(dosya), indir or sayfa], check=True)
    if indir:
        ham = subprocess.run(["pdftotext", str(dosya), "-"], capture_output=True, text=True, check=True).stdout
        return sade(re.sub(r"[-\u00ad]\s*\n\s*", "", ham))
    ham = re.sub(r"(?s)<(script|style).*?</\1>", " ", dosya.read_text(errors="replace"))
    return sade(html.unescape(re.sub(r"<[^>]+>", " ", ham)))


def turkce_sayilar(metin: str) -> set[float]:
    metin = metin.replace("Voyager 1", "Voyager").replace("Salyut 7", "Salyut")
    return {float(s.rstrip(".,").replace(".", "").replace(",", ".")) for s in re.findall(r"\d[\d.,]*", metin)}


YAZIYLA = {ad: str(i) for i, ad in enumerate("one two three four five six seven eight nine ten".split(), 1)}
# Osmanlıca ve Macarca alıntılarda yazıyla geçen sayılar ("on iki" önce gelmeli, "iki" ile karışmasın).
YAZIYLA |= {"kırk iki": "42", "on iki": "12", "kırk": "40", "altı": "6", "Altı": "6", "két": "2", "hatodik": "6", "száz": "100"}


def ingilizce_sayilar(metin: str) -> set[float]:
    metin = re.sub(rf"\b({'|'.join(YAZIYLA)})\b", lambda m: YAZIYLA[m[0]], metin)
    metin = re.sub(r"(?<=\d) (?=000\b)", "", metin)
    return {float(s.rstrip(".,").replace(",", "")) for s in re.findall(r"\d[\d.,]*", metin)}
