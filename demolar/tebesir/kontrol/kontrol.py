"""Senaryo denetimi. Kullanım: KONTROL_ARAC=<klasör> python kontrol.py ../senaryo/yildiz_yarisi.py rapor.json

1. LanguageTool (kural tabanlı) ve GEC-T5 (model) İngilizceyi ayrı ayrı denetler.
2. Opus-MT İngilizceyi yazardan bağımsız olarak Türkçeye çevirir; anlam karşılaştırması bu çeviriyle yapılır.
3. İngilizce ve Türkçe cümledeki sayılar birebir karşılaştırılır; kaynağı olmayan cümle hata sayılır.
"""
import json
import os
import re
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor
from multiprocessing import get_context
from pathlib import Path

from kontrol_ortak import senaryo_oku
from modeller import ARAC, cevir, duzelt

BURASI = Path(__file__).parent
KAYNAKSIZ_KODLAR = {"HESAP", "YORUM"}
SAYI_SOZCUKLERI = {"one": "1", "bir": "1", "birinci": "1", "two": "2", "ikinci": "2", "three": "3", "üçüncü": "3",
                   "four": "4", "dördüncü": "4", "five": "5", "beşinci": "5"}


def sayilar(metin: str, turkce: bool) -> list[str]:
    bulunan = re.findall(r"\d[\d.,]*", metin.replace("Voyager 1", "Voyager"))
    binlik, ondalik = (".", ",") if turkce else (",", ".")
    return sorted(s.rstrip(".,").replace(binlik, "").replace(ondalik, ".") for s in bulunan)


def gemi_no(metin: str) -> list[str]:
    en = re.findall(r"Ship (One|Two|Three|Four|Five)", metin)
    tr = re.findall(r"(Birinci|İkinci|Üçüncü|Dördüncü|Beşinci) Gemi", metin)
    return sorted(SAYI_SOZCUKLERI[s.replace("İ", "i").lower()] for s in [*en, *tr])


def dil_kurallari(cumleler: list[str]) -> dict[int, list[str]]:
    komut = ["java", "-cp", f"{ARAC}/lt/jar/*", str(BURASI / "Dil.java")]
    cikti = subprocess.run(komut, input="\n".join(cumleler), capture_output=True, text=True, check=True).stdout
    uyari: dict[int, list[str]] = {}
    for satir in cikti.splitlines():
        no, kural, yer, aciklama, oneri = satir.split("\t")
        uyari.setdefault(int(no), []).append(f"{kural}: '{yer}' {aciklama} -> {oneri}")
    return uyari


def denetle(senaryo) -> list[dict]:
    satirlar = [(bolum, *c) for bolum, _, cumleler in senaryo.BOLUMLER for c in cumleler]
    ingilizce = [s[1] for s in satirlar]
    with ProcessPoolExecutor(3, mp_context=get_context("spawn")) as havuz:
        isler = [havuz.submit(f, ingilizce) for f in (dil_kurallari, duzelt, cevir)]
        kurallar, duzeltilen, bagimsiz = (i.result() for i in isler)
    gerekceler = getattr(senaryo, "GEREKCE", {})
    sonuc = []
    for i, (bolum, en, tr, kod) in enumerate(satirlar):
        kodlar = kod.split()
        sorun = list(kurallar.get(i, []))
        if duzeltilen[i].replace(" ", "") != en.replace(" ", ""):
            sorun.append(f"GEC: {duzeltilen[i]}")
        if sayilar(en, False) != sayilar(tr, True) or gemi_no(en) != gemi_no(tr):
            sorun.append(f"SAYI: {sayilar(en, False)} / {sayilar(tr, True)}")
        if not kodlar or any(k not in senaryo.KAYNAKLAR and k not in KAYNAKSIZ_KODLAR for k in kodlar):
            sorun.append(f"KAYNAK: '{kod}' tanımsız")
        if sayilar(en, False) and kodlar == ["YORUM"]:
            sorun.append("KAYNAK: sayı var, kaynak yok")
        sonuc.append({"no": i + 1, "bolum": bolum, "en": en, "tr": tr, "kaynak": kodlar, "bagimsiz": bagimsiz[i],
                      "sorun": sorun, "gerekce": next((g for b, g in gerekceler.items() if en.startswith(b)), "")})
    return sonuc


if __name__ == "__main__":
    os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")
    rapor = denetle(senaryo_oku(sys.argv[1]))
    Path(sys.argv[2]).write_text(json.dumps(rapor, ensure_ascii=False, indent=1))
    print(len(rapor), "cümle,", sum(len(r["en"].split()) for r in rapor), "sözcük,", sum(bool(r["sorun"]) for r in rapor), "uyarılı,",
          sum(bool(r["sorun"]) and not r["gerekce"] for r in rapor), "açıklanmamış")
