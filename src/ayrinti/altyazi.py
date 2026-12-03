"""Seslendirmeden etiketsiz Türkçe SRT altyazı."""
from __future__ import annotations

from .motor import Video

SATIR = 42
EN_UZUN = 2 * SATIR


def _sure(t: float) -> str:
    ms = int(round(t * 1000))
    s, ms = divmod(ms, 1000)
    d, s = divmod(s, 60)
    sa, d = divmod(d, 60)
    return f"{sa:02d}:{d:02d}:{s:02d},{ms:03d}"


def _satirla(metin: str) -> str:
    if len(metin) <= SATIR:
        return metin
    kelimeler = metin.split()
    en_iyi, fark = None, 1e9
    for i in range(1, len(kelimeler)):
        a, b = " ".join(kelimeler[:i]), " ".join(kelimeler[i:])
        if len(a) <= SATIR + 4 and len(b) <= SATIR + 4 and abs(len(a) - len(b)) < fark:
            en_iyi, fark = (a, b), abs(len(a) - len(b))
    return "\n".join(en_iyi) if en_iyi else metin


def ipuclari(v: Video, bolum: int | None = None):
    """[(bas, son, metin)] — cümleler, gerekirse öbek sınırlarından bölünür."""
    sonuc = []
    grup = []

    def bosalt():
        if not grup:
            return
        # 84 karakteri aşmayacak şekilde ardışık öbekleri birleştir
        parca = []
        for o in grup:
            aday = " ".join(x.metin for x in parca + [o])
            if parca and len(aday) > EN_UZUN:
                sonuc.append(parca)
                parca = []
            parca.append(o)
        if parca:
            sonuc.append(parca)
        grup.clear()

    for o in v.obekler:
        if bolum is not None and o.bolum != bolum:
            continue
        grup.append(o)
        if o.sert:
            bosalt()
    bosalt()
    cikti = []
    for parca in sonuc:
        b = v.v_zaman(parca[0].bas, parca[0].bolum)
        s = v.v_zaman(parca[-1].son, parca[-1].bolum)
        cikti.append([b, max(s + 0.25, b + 1.0), " ".join(o.metin for o in parca)])
    for a, b in zip(cikti, cikti[1:]):
        a[1] = min(a[1], b[0] - 0.05)
    return cikti


def srt_yaz(v: Video, yol: str, bolum: int | None = None, kaydir: float = 0.0) -> None:
    with open(yol, "w", encoding="utf-8") as f:
        for i, (b, s, m) in enumerate(ipuclari(v, bolum), 1):
            f.write(f"{i}\n{_sure(b - kaydir)} --> {_sure(s - kaydir)}\n{_satirla(m)}\n\n")
