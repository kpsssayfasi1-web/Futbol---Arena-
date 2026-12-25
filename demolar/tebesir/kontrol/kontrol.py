"""Türkçe senaryo denetimi. Kullanım: KONTROL_ARAC=<klasör> python kontrol.py ../senaryo/yildiz_yarisi.py rapor.json

1. ALINTI: her bilginin dayandığı özgün cümle, kaynağın kendi metninde aynen aranır.
2. SAYI: cümledeki her sayı ya o alıntıda ya da hesap dosyasında bulunur.
3. YAZIM: Hunspell ve Zemberek sözcükleri ayrı ayrı denetler.
4. ANLATIM: kulakla izlenemeyecek uzun cümle, yan yana tekrar, üst üste aynı başlangıç.
5. ANLAM: Opus-MT cümleyi yazandan bağımsız İngilizceye çevirir; belirsiz cümle burada göze çarpar.
"""
import json
import os
import re
import subprocess
import sys
from pathlib import Path

from kontrol_ortak import ingilizce_sayilar, kaynak_metni, sade, senaryo_oku, turkce_sayilar

EN_COK_SOZCUK = 24
AYNI_BASLANGIC = 3
KODLAR = {"YORUM", "HESAP"}
IKILEME = {"bile", "kendi"}  # bile bile, kendi kendine


def sozcukler(metin: str) -> list[str]:
    """Sayılara gelen ekler (2115'te) ile özel adların kesmeden sonraki ekleri sözcük sayılmaz."""
    return re.findall(r"[^\W\d_]+", re.sub(r"(?<=\w)['’][^\W\d_]+", "", metin))


def yazim_hatalari(cumleler: list[str], ozel: set[str]) -> dict[str, list[str]]:
    from zemberek import TurkishMorphology
    hepsi = sorted({s for c in cumleler for s in sozcukler(c)} - ozel)
    red = subprocess.run(["hunspell", "-d", "tr_TR", "-l"], input="\n".join(hepsi), capture_output=True, text=True, check=True).stdout.split()
    zemberek = TurkishMorphology.create_with_defaults()
    return {s: [ad for ad, kotu in (("Hunspell", s in red), ("Zemberek", not zemberek.analyze(s).analysis_results)) if kotu] for s in hepsi}


def dayanak_sorunlari(metin: str, dayanaklar: tuple, kaynaklar: dict[str, str], adlar: dict[str, str], soylenen: set[float]) -> list[str]:
    sorun = [f"ALINTI: {d[0]} metninde yok: {d[1]}" for d in dayanaklar if isinstance(d, tuple) and sade(d[1]) not in kaynaklar[d[0]]]
    sorun += [f"KAYNAK: '{d}' tanımsız" for d in dayanaklar if isinstance(d, str) and d not in KODLAR]
    bilinen = set().union(*(ingilizce_sayilar(d[1] + " " + adlar[d[0]]) for d in dayanaklar if isinstance(d, tuple)))
    if "HESAP" in dayanaklar:
        bilinen |= soylenen
    eksik = turkce_sayilar(metin) - bilinen
    return sorun + ([f"SAYI: {sorted(eksik)} dayanaksız"] if eksik else [])


def anlatim_sorunlari(cumleler: list[str], i: int) -> list[str]:
    s = [x.lower() for x in sozcukler(cumleler[i])]
    sorun = [f"UZUN: {len(s)} sözcük"] if len(s) > EN_COK_SOZCUK else []
    sorun += [f"TEKRAR: {a}" for a, b in zip(s, s[1:]) if a == b and a not in IKILEME]
    ilkler = {sozcukler(c)[0].lower() for c in cumleler[max(0, i - AYNI_BASLANGIC + 1):i + 1] if sozcukler(c)}
    return sorun + (["BAŞLANGIÇ: üst üste aynı sözcük"] if i >= AYNI_BASLANGIC - 1 and len(ilkler) == 1 else [])


def denetle(senaryo) -> list[dict]:
    from hesap_yildiz import SOYLENEN
    from modeller import cevir
    satirlar = [(bolum, c[0], c[1:]) for bolum, _, _, cumleler in senaryo.BOLUMLER for c in cumleler]
    metinler = [s[1] for s in satirlar]
    kaynaklar = {k: kaynak_metni(k, sayfa, indir) for k, (_, sayfa, indir) in senaryo.KAYNAKLAR.items()}
    adlar = {k: v[0] for k, v in senaryo.KAYNAKLAR.items()}
    yazim = yazim_hatalari(metinler, getattr(senaryo, "OZEL_ADLAR", set()))
    bagimsiz = cevir(metinler)
    sonuc = []
    for i, (bolum, metin, dayanaklar) in enumerate(satirlar):
        sorun = dayanak_sorunlari(metin, dayanaklar, kaynaklar, adlar, SOYLENEN) + anlatim_sorunlari(metinler, i)
        sorun += [f"YAZIM: {s} ({', '.join(yazim[s])})" for s in sozcukler(metin) if yazim.get(s)]
        sonuc.append({"bolum": bolum, "metin": metin, "dayanak": dayanaklar, "bagimsiz": bagimsiz[i], "sorun": sorun})
    return sonuc


if __name__ == "__main__":
    os.environ.setdefault("TOKENIZERS_PARALLELISM", "false")
    rapor = denetle(senaryo_oku(sys.argv[1]))
    Path(sys.argv[2]).write_text(json.dumps(rapor, ensure_ascii=False, indent=1))
    print(len(rapor), "cümle,", sum(len(r["metin"].split()) for r in rapor), "sözcük,",
          sum(isinstance(d, tuple) for r in rapor for d in r["dayanak"]), "alıntı")
    for r in rapor:
        for s in r["sorun"]:
            print(" -", s, "|", r["metin"][:90])
