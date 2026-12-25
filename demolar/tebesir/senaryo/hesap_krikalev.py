"""Krikalev senaryosundaki HESAP kodlu sayıları baştan hesaplar ve videoda söylenen değerle karşılaştırır."""
from datetime import date, datetime, timedelta
from math import pi, sqrt

GM = 3.986004418e14        # m^3/s^2, Dünya
C = 299_792_458            # m/s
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
# Hız saati yavaşlatır, yükseklik hızlandırır; ikisinin farkı yaşlanma farkını verir.
YAS_FARKI = SURE * (GM / R / (2 * C ** 2) - GM / C ** 2 * (1 / YARICAP - 1 / R))


def gun(a: date, b: date) -> int:
    return (b - a).days


# (ne, hesap, videoda söylenen, izin verilen oransal sapma)
KONTROL = [
    ("Mir'in ortalama yüksekliği (km)", YUKSEKLIK, 400, .02),
    ("Bayrağın takılmasından Kremlin'dekinin inişine (ay)", gun(date(1991, 7, 27), date(1991, 12, 25)) / 30.4, 5, .03),
    ("Salyut 7 kurtarmasından kalkışa (yıl)", 1991 - 1985, 6, 0),
    ("Beş mil (km)", 5 * MIL, 8, .01),
    ("İlk plandaki süre (ay)", gun(KALKIS.date(), DEGISIM) / 30.4, 5, .06),
    ("Uzayan sürenin plana oranı (kat)", SURE / GUN / gun(KALKIS.date(), DEGISIM), 2, .08),
    ("27 Ağustos 1991'deki yaşı", 1991 - 1958, 33, 0),
    ("Bir gündeki tur sayısı", GUN / TUR, 16, .04),
    ("Uçuştaki tur sayısı", SURE / TUR, 4800, .015),
    ("Uçuş süresi (gün)", int(SURE / GUN), 311, 0),
    ("Mir'in 1989'da boş kaldığı süre (ay)", gun(date(1989, 4, 27), date(1989, 9, 6)) / 30.4, 4, .1),
    ("Yaşlanma farkı (saniyenin binde biri)", YAS_FARKI * 1000, 8, .05),
]

# (anlatılan koşul, sağlanıyor mu)
KOSUL = [
    ("Doğum günü darbenin çöküşünden 6 gün sonra", gun(date(1991, 8, 21), date(1991, 8, 27)) == 6),
    ("Dönüş gemisinin 175 günü, 180 günlük dayanma süresinin içinde", gun(date(1991, 10, 2), date(1992, 3, 25)) == 175 < 180),
    ("180 gün 1992 baharında doluyor", date(1992, 3, 20) < date(1991, 10, 2) + timedelta(180) < date(1992, 6, 21)),
    ("Mir'de hızın etkisi yüksekliğin etkisinden büyük", YAS_FARKI > 0),
    ("Yaşlanma farkı saniyenin yüzde birinden az", YAS_FARKI < .01),
]

SOYLENEN = {float(k[2]) for k in KONTROL}

if __name__ == "__main__":
    for ad, hesap, soylenen, sapma in KONTROL:
        durum = "TAMAM" if abs(hesap / soylenen - 1) <= sapma else "YANLIŞ"
        print(f"{durum}  {ad}: hesap {hesap:,.2f}, videoda {soylenen:,}")
    for ad, dogru in KOSUL:
        print(f"{'TAMAM' if dogru else 'YANLIŞ'}  {ad}")
