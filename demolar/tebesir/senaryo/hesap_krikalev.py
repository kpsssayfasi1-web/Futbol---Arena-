"""Krikalev senaryosundaki HESAP kodlu sayıları baştan hesaplar ve videoda söylenen değerle karşılaştırır."""
from datetime import date, datetime
from math import pi, sqrt

GM = 3.986004418e14        # m^3/s^2, Dünya
YARICAP = 6_371_000        # m, Dünya'nın ortalama yarıçapı
GUN = 86_400               # s
MIL = 1.609344             # km
ALCAK, YUKSEK = 380, 413   # km, Mir'in yörüngesi (NASA, Mir Hardware Heritage)

KALKIS, INIS = datetime(1991, 5, 18, 12, 50), datetime(1992, 3, 25, 8, 51)  # evrensel saat
DEGISIM = date(1991, 10, 10)  # ilk plandaki dönüş gemisinin inişi

YUKSEKLIK = (ALCAK + YUKSEK) / 2
R = YARICAP + YUKSEKLIK * 1000
TUR = 2 * pi * sqrt(R ** 3 / GM)
SURE = (INIS - KALKIS).total_seconds()


def gun(a: date, b: date) -> int:
    return (b - a).days


YURUYUS = date(1992, 2, 20)      # açılış sahnesi
ULKENIN_SONU = date(1991, 12, 25)
KARANLIK = date(1991, 5, 21)
AY = 30.4

# (ne, hesap, videoda söylenen, izin verilen oransal sapma)
KONTROL = [
    ("Mir'in ortalama yüksekliği (km)", YUKSEKLIK, 400, .02),
    ("Ülkenin sonundan açılış sahnesine (ay)", gun(ULKENIN_SONU, YURUYUS) / AY, 2, .07),
    ("Işıkların söndüğü günden açılış sahnesine (ay)", gun(KARANLIK, YURUYUS) / AY, 9, .02),
    ("Salyut 7 kurtarmasından o güne (yıl)", 1991 - 1985, 6, 0),
    ("Beş mil (km)", 5 * MIL, 8, .01),
    ("İlk plandaki süre (ay)", gun(KALKIS.date(), DEGISIM) / AY, 5, .06),
    ("27 Ağustos 1991'deki yaşı", 1991 - 1958, 33, 0),
    ("Bir turun süresi (saat)", TUR / 3600, 1.5, .03),
    ("Bir gündeki tur sayısı", GUN / TUR, 16, .04),
    ("Uçuş süresi (gün)", int(SURE / GUN), 311, 0),
    ("Mir'in 1989'da boş kaldığı süre (ay)", gun(date(1989, 4, 27), date(1989, 9, 6)) / AY, 4, .1),
    ("Mir'in 1989'daki yaşı", 6 - (1992 - 1989), 3, 0),
    ("Kaleri'nin gelişinden inişe (gün)", gun(date(1992, 3, 19), date(1992, 3, 25)), 6, 0),
]

# (anlatılan koşul, sağlanıyor mu)
KOSUL = [
    ("Açılış sahnesinde planlanan dönüşün üstünden 4 aydan fazla geçmiş", gun(DEGISIM, YURUYUS) > 4 * AY),
    ("Doğum günü darbenin çöküşünden 6 gün sonra", gun(date(1991, 8, 21), date(1991, 8, 27)) == 6),
    ("Mart geldiğinde 180 günün sonuna yaklaşılıyor", 145 < gun(date(1991, 10, 2), date(1992, 3, 1)) < 180),
    ("Dönüş gemisinin 175 günü, 180 günlük dayanma süresinin içinde", gun(date(1991, 10, 2), date(1992, 3, 25)) == 175 < 180),
    ("Kaleri 5 aydan uzun bir gecikmeyle geliyor", gun(date(1991, 10, 4), date(1992, 3, 19)) > 5 * AY),
]

SOYLENEN = {float(k[2]) for k in KONTROL}

if __name__ == "__main__":
    for ad, hesap, soylenen, sapma in KONTROL:
        durum = "TAMAM" if abs(hesap / soylenen - 1) <= sapma else "YANLIŞ"
        print(f"{durum}  {ad}: hesap {hesap:,.2f}, videoda {soylenen:,}")
    for ad, dogru in KOSUL:
        print(f"{'TAMAM' if dogru else 'YANLIŞ'}  {ad}")
