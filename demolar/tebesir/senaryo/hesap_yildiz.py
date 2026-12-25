"""Senaryodaki HESAP kodlu sayıları baştan hesaplar ve videoda söylenen değerle karşılaştırır."""
from math import log, log2, sqrt

C = 299_792.458            # km/s, tanım gereği kesin
YIL = 31_557_600           # s (Jülyen yılı)
MIL = 1.609344             # km
MESAFE_IY = 4.24           # NASA-1
VOYAGER = 17.0             # km/s, HELLER
KATLANMA = 15              # yıl, HELLER
BASLANGIC = 2015           # HELLER eğrisinin son noktası


def sure(km_s: float) -> float:
    return MESAFE_IY * C / km_s


def hiz(yil: int) -> float:
    """Eğilimin verdiği hız; enerji büyümesiyle (görelilik dahil) hesaplanır, ışık hızını aşamaz."""
    klasik = VOYAGER * 2 ** ((yil - BASLANGIC) / KATLANMA) / C
    gama = 1 + klasik ** 2 / 2
    return C * sqrt(1 - 1 / gama ** 2)


def varis(yil: int) -> float:
    return yil + sure(hiz(yil))


ES = log2(sure(VOYAGER) * log(2) / KATLANMA) * KATLANMA
KONTROL = [
    ("Araba, 60 mil/s (milyon yıl)", sure(60 * MIL / 3600) / 1e6, 47, .02),
    ("Uçak, 600 mil/s (milyon yıl, 'neredeyse 5')", sure(600 * MIL / 3600) / 1e6, 5, .06),
    ("Proxima, ışık günü (1.500'den fazla)", MESAFE_IY * 365.25, 1549, .01),
    ("Voyager (yıl)", sure(VOYAGER), 75_000, .01),
    ("Voyager, NASA'nın 38.000 mil/s hızıyla", sure(38_000 * MIL / 3600), 75_000, .01),
    ("Parker, 430.000 mil/s (yıl)", sure(430_000 * MIL / 3600), 6_600, .01),
    ("150 yılda hız artışı (kat)", 2 ** (150 / KATLANMA), 1_000, .03),
    ("150 yıl sonra yolculuk (yıl)", sure(VOYAGER) / 2 ** 10, 73, .01),
    ("100 yılda hız artışı (kat)", hiz(2115) / VOYAGER, 100, .03),
    ("2. gemi varış", varis(2115), 2850, .001),
    ("3. gemi varış", varis(2165), 2238, .001),
    ("3. gemi 2.'den kaç yıl önce", varis(2115) - varis(2165), 600, .03),
    # HELLER 2191 için doğrudan %20 der; bizim hesap %19,0 verir (yuvarlama). Videoda "yaklaşık yüzde 20" denir.
    ("4. gemi ışık hızı %", 100 * hiz(2191) / C, 20, .05),
    ("4. gemi varış", varis(2191), 2213, .001),
    ("5. gemi ışık hızı %", 100 * hiz(2215) / C, 50, .06),
    ("5. gemi yolculuk (yıl)", sure(hiz(2215)), 8, .03),
    ("En iyi çıkış yılı", BASLANGIC + ES, 2191, .001),
    ("1. gemi 836 yılda yol %", 100 * 836 / sure(VOYAGER), 1, .15),
    ("Sihirli sayı (yıl)", KATLANMA / log(2), 22, .03),
    ("İlk 15 yılda kısalma (yıl, on binlerce)", sure(VOYAGER) / 2, 37_400, .01),
    ("Bir ışık günü, %20 ışık hızıyla (gün)", 1 / .2, 5, 0),
    ("%20 ışık hızıyla yolculuk (yıl, 20'den biraz fazla)", MESAFE_IY / .2, 21.2, .01),
    ("Lokomotif 4 km/s (mil/s)", 4 / MIL, 2.5, .01),
    ("Wright 11 km/s (mil/s)", 11 / MIL, 7, .03),
    ("1940'lar 1000 km/s (mil/s)", 1000 / MIL, 600, .04),
    ("Proxima (trilyon mil)", MESAFE_IY * C * YIL / MIL / 1e12, 25, .01),
]

if __name__ == "__main__":
    kotu = 0
    for ad, bulunan, soylenen, pay in KONTROL:
        tamam = abs(bulunan - soylenen) <= pay * soylenen + 1e-9
        kotu += not tamam
        print("TAMAM " if tamam else "YANLIŞ", f"{ad}: hesap {bulunan:,.2f}, videoda {soylenen:,}")
    erken = min(range(2015, 2400), key=varis)
    print("En erken varan çıkış yılı:", erken, "->", round(varis(erken)))
    raise SystemExit(kotu)
