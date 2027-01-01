"""Zigetvar senaryosundaki HESAP kodlu sayıları baştan hesaplar ve videoda söylenen değerle karşılaştırır."""
from datetime import date, datetime, timedelta

OLUM = datetime(1566, 9, 7, 1, 15)    # gece 1 ile 1 buçuk arası (Fodor ve Varga 2016)
KALE = datetime(1566, 9, 7, 12, 0)    # öğle vakti
YOLA_CIKIS = date(1566, 10, 21)       # Selânikî, Thúry çevirisi
BELGRAD = date(1566, 10, 25)          # Önal 2025
ISTANBUL = date(1566, 12, 6)          # Önal 2025
SON_HUCUMLAR = date(1566, 9, 4)       # borazan ve sahte mektup dış kalenin düştüğü 5 Eylül dolayında (Selânikî)
DIVAN = date(1566, 9, 29)             # Selânikî
TOPRAKTA = 42                         # gün, Feridun Bey
HAFTA = 7


def gun(a: date, b: date) -> int:
    return (b - a).days


# (ne, hesap, videoda söylenen, izin verilen oransal sapma)
KONTROL = [
    ("Ölümden kalenin düşmesine (saat)", (KALE - OLUM).total_seconds() / 3600, 11, .03),
    ("Sırrın süresi, Belgrad'a kadar (hafta)", gun(OLUM.date(), BELGRAD) / HAFTA, 7, .03),
    ("Belgrad'dan İstanbul'a (hafta)", gun(BELGRAD, ISTANBUL) / HAFTA, 6, 0),
    ("Ölümden yola çıkışa (hafta)", gun(OLUM.date(), YOLA_CIKIS) / HAFTA, 6, .05),
    ("Yola çıkıştan geriye, kuşatmanın son günlerine (hafta)", gun(SON_HUCUMLAR, YOLA_CIKIS) / HAFTA, 7, .05),
    ("Ölümden ilk resmî açıklamaya (hafta)", gun(OLUM.date(), DIVAN) / HAFTA, 3, .06),
]
# Beden topraktan yola çıkıştan önce alınmış olmalı.
assert OLUM.date() + timedelta(days=TOPRAKTA) <= YOLA_CIKIS

for ne, hesap, soylenen, sapma in KONTROL:
    assert abs(hesap - soylenen) <= sapma * soylenen, (ne, hesap, soylenen)

SOYLENEN = {float(s) for _, _, s, _ in KONTROL}

if __name__ == "__main__":
    for ne, hesap, soylenen, _ in KONTROL:
        print(f"{ne}: {hesap:.2f} -> {soylenen}")
