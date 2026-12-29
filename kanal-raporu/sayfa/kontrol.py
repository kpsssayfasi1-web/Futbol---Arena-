"""Günlük rapor dosyasını yayından önce denetler: python3 kontrol.py gun/2026-12-29.json"""
import json
import re
import sys

SAYI = (int, float)


def hatalar(r):
    """Sayfanın çizemeyeceği ya da yanlış göstereceği eksikler."""
    h = [f"eksik: {a}" for a in ("tarih", "baslik", "ozet", "sayilar", "bolumler", "kaynak") if not r.get(a)]
    if not re.fullmatch(r"\d{4}-\d\d-\d\d", str(r.get("tarih"))):
        h.append("tarih YYYY-AA-GG olmalı")
    if len(r.get("ozet") or []) > 3 or len(r.get("oneriler") or []) > 3:
        h.append("özet ve öneri en çok 3 olmalı")
    s = r.get("saat")
    if s and not (isinstance(s.get("yapilan"), SAYI) and isinstance(s.get("hedef"), SAYI) and s["hedef"] > 0):
        h.append("saat: yapilan ve hedef sayı olmalı")
    for n in (r.get("seri") or {}).get("noktalar", []):
        if not (re.fullmatch(r"\d{4}-\d\d-\d\d", str(n[0])) and isinstance(n[1], SAYI)):
            h.append(f"seri noktası bozuk: {n}")
    for o in r.get("oneriler") or []:
        h += [f"öneride eksik: {a}" for a in ("baslik", "bicim", "neden") if not o.get(a)]
    for b in r.get("bolumler") or []:
        t = b.get("tablo")
        if not b.get("baslik"):
            h.append("bölüm başlıksız")
        if t and (len(t["sutunlar"]) > 5 or any(len(x) != len(t["sutunlar"]) for x in t["satirlar"])):
            h.append(f"tablo en çok 5 sütun ve eşit satır olmalı: {b.get('baslik')}")
    return h


if __name__ == "__main__":
    with open(sys.argv[1], encoding="utf8") as f:
        bulunan = hatalar(json.load(f))
    print("\n".join(bulunan) or "TAMAM")
    sys.exit(bool(bulunan))
