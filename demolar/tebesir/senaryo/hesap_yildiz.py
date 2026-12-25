"""Senaryodaki HESAP kodlu sayıları baştan hesaplar ve videoda söylenen değerle karşılaştırır."""
from math import asin, cos, log, log2, radians, sin, sqrt

C = 299_792.458            # km/s, tanım gereği kesin
YIL = 31_557_600           # s (Jülyen yılı)
SAAT = 3600                # s
MESAFE_IY = 4.24           # NASA-1
VOYAGER = 17.0             # km/s, HELLER
VOYAGER_SAAT = 61_000      # km/sa, NASA-1
PARKER_SAAT = 700_000      # km/sa, NASA-3
KATLANMA = 15              # yıl, HELLER
BASLANGIC = 2015           # HELLER eğrisinin son noktası
NESIL = 30                 # yıl, videoda söylenen varsayım
DUNYA_YARICAP = 6371       # km
ISTANBUL, ANKARA = (41.01, 28.98), (39.93, 32.86)


def sure(km_s: float) -> float:
    return MESAFE_IY * C / km_s


def hiz(yil: int) -> float:
    """Eğilimin verdiği hız; enerji büyümesiyle (görelilik dahil) hesaplanır, ışık hızını aşamaz."""
    klasik = VOYAGER * 2 ** ((yil - BASLANGIC) / KATLANMA) / C
    gama = 1 + klasik ** 2 / 2
    return C * sqrt(1 - 1 / gama ** 2)


def yol(yil: int) -> float:
    return sure(hiz(yil))


def varis(yil: int) -> float:
    return yil + yol(yil)


def yakalama(once: int, sonra: int) -> float:
    """Sonra çıkan geminin, önce çıkanı kaç yılda yakaladığı."""
    return (sonra - once) * hiz(once) / (hiz(sonra) - hiz(once))


def kus_ucusu(a: tuple[float, float], b: tuple[float, float]) -> float:
    e1, b1, e2, b2 = map(radians, (*a, *b))
    return 2 * DUNYA_YARICAP * asin(sqrt(sin((e2 - e1) / 2) ** 2 + cos(e1) * cos(e2) * sin((b2 - b1) / 2) ** 2))


VOYAGER_YOL = sure(VOYAGER)
EN_IYI = BASLANGIC + log2(VOYAGER_YOL * log(2) / KATLANMA) * KATLANMA

# (ne, hesap, videoda söylenen, izin verilen oransal sapma)
KONTROL = [
    ("Araba, 100 km/sa (milyon yıl)", sure(100 / SAAT) / 1e6, 46, .02),
    ("Uçak, 1.000 km/sa (milyon yıl)", sure(1000 / SAAT) / 1e6, 4.6, .02),
    ("İstanbul-Ankara, Voyager hızıyla (saniye)", kus_ucusu(ISTANBUL, ANKARA) / VOYAGER_SAAT * SAAT, 20, .06),
    ("Voyager 1 ile Proxima (yıl)", VOYAGER_YOL, 75_000, .01),
    ("Voyager 1 ile Proxima, NASA hızıyla (yıl)", sure(VOYAGER_SAAT / SAAT), 75_000, .01),
    ("150 yılda hız artışı (kat)", 2 ** (150 / KATLANMA), 1000, .03),
    ("15 yılda hız artışı (kat)", 2 ** (15 / KATLANMA), 2, 0),
    ("30 yılda hız artışı (kat)", 2 ** (30 / KATLANMA), 4, 0),
    ("45 yılda hız artışı (kat)", 2 ** (45 / KATLANMA), 8, 0),
    ("75.000 yıl, 150 yıl sonra (yıl)", VOYAGER_YOL / 2 ** 10, 73, .01),
    ("2. gemi kaç kat hızlı", hiz(2115) / VOYAGER, 100, .03),
    ("2. gemi varış", varis(2115), 2850, .001),
    ("1. gemi o sırada (yolun yüzdesi)", 100 * (varis(2115) - BASLANGIC) / VOYAGER_YOL, 1, .15),
    ("2. geminin avantajı (yıl)", 2165 - 2115, 50, 0),
    ("3. gemi, 2. gemiyi kaç yılda yakalar", yakalama(2115, 2165), 6, .1),
    ("3. gemi 2. gemiden kaç kat hızlı", hiz(2165) / hiz(2115), 10, .02),
    ("Haberin 2. gemiye ulaşması (ay)", MESAFE_IY * 50 / yol(2115) * 12, 3.5, .03),
    ("3. gemi varış", varis(2165), 2238, .001),
    ("2. gemi 3. gemiden kaç yıl sonra", varis(2115) - varis(2165), 600, .03),
    ("4. gemi ışık hızının yüzdesi", 100 * hiz(2191) / C, 20, .06),
    ("4. gemi yolculuk (yıl)", yol(2191), 22, .03),
    ("4. gemi varış", varis(2191), 2213, .001),
    ("5. gemi yolculuk (yıl)", yol(2215), 8, .03),
    ("En iyi çıkış yılı", EN_IYI, 2191, .001),
    ("Denge noktası (yıl)", KATLANMA / log(2), 22, .03),
    ("1.000 yıl, bir katlanma sonra", 1000 / 2, 500, 0),
    ("20 yıl, bir katlanma sonra", 20 / 2, 10, 0),
    ("Voyager'ın 1 ışık günü, %20 ışık hızıyla (gün)", 1 / .2, 5, 0),
    ("1. gemi varış yılı", varis(2015), 77_000, .01),
    ("50 yılda katlanırsa denge noktası (yıl)", 50 / log(2), 72, .01),
    ("Dünya-Güneş arası, %20 ışık hızıyla (dakika)", (8 + 20 / 60) / .2, 42, .01),
    ("Yelken çapı 4,1 m, yuvarlak", 4.1, 4, .03),
]
# Videoda "...dan fazla/uzak" ya da "yaklaşık yarı" denenler: (ne, doğru mu, videoda söylenen)
KOSUL = [
    ("Parker hızıyla 6.500 yıldan uzun", sure(PARKER_SAAT / SAAT) > 6500, 6500),
    ("6.500 yılda 200'den fazla nesil", 6500 / NESIL > 200, 200),
    ("Proxima 1.500 ışık gününden uzak", MESAFE_IY * YIL / 86_400 > 1500, 1500),
    ("4. gemi 3. gemiyi yolun yarısında geçer", .45 < yakalama(2165, 2191) / yol(2191) < .55, None),
    ("5. gemi yaklaşık ışık hızının yarısında", .47 < hiz(2215) / C < .53, None),
    ("Dengeden sonra 15 yıl beklemek kazandırmaz", varis(2191) < min(varis(2191 + n) for n in range(5, 200)), None),
    ("50 yıllık katlanmada da bir en iyi çıkış yılı var", VOYAGER_YOL > 72, None),
    ("Yıldızın 4 astronomi birimi yakınından geçiş birkaç saat", 2 < 4 * (8 + 20 / 60) / .2 / 60 < 5, None),
    ("5. gemi çıkmadan 4. gemi vardı", varis(2191) < 2215, 2215),
    ("Geç çıkan hep kazandı, 5. gemi kaybetti", varis(2015) > varis(2115) > varis(2165) > varis(2191) < varis(2215), None),
]
VARSAYIM = {2115, 2165, 2191, 2215, 100, 15, 20, 30, 45, 50, 150, 1000, 500, 49, 4.24}  # videonun kendi koyduğu ya da kaynaktan alınan girdiler
SOYLENEN = {float(s) for *_, s, _ in KONTROL} | {float(s) for *_, s in KOSUL if s} | {float(s) for s in VARSAYIM}

if __name__ == "__main__":
    kotu = 0
    for ad, bulunan, soylenen, pay in KONTROL:
        tamam = abs(bulunan - soylenen) <= pay * soylenen + 1e-9
        kotu += not tamam
        print("TAMAM " if tamam else "YANLIŞ", f"{ad}: hesap {bulunan:,.2f}, videoda {soylenen:,}")
    for ad, tamam, _ in KOSUL:
        kotu += not tamam
        print("TAMAM " if tamam else "YANLIŞ", ad)
    erken = min(range(BASLANGIC, 2400), key=varis)
    print("En erken varan çıkış yılı:", erken, "->", round(varis(erken)))
    raise SystemExit(kotu)
