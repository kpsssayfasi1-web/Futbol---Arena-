"""Rapor hesapları: ağ kullanmaz, bu yüzden tek başına sınanabilir."""
import re
import statistics
from collections import Counter
from datetime import datetime, timedelta, timezone

TURKIYE = timezone(timedelta(hours=3))
EN_AZ_OLGUN_SAAT = 48  # daha yeni videolar ortancayı aşağı çekmesin
EN_AZ_VIDEO = 4


def zaman(metin):
    return datetime.fromisoformat(metin.replace("Z", "+00:00"))


def saniye(sure):
    """ISO 8601 süreyi (PT1M17S) saniyeye çevirir; canlı yayın bekleyenlerde 0."""
    m = re.fullmatch(r"P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?", sure or "")
    if not m:
        return 0
    g, s, d, sn = (int(x or 0) for x in m.groups())
    return g * 86400 + s * 3600 + d * 60 + sn


def sade_video(ham, short_siniri):
    ist = ham.get("statistics", {})
    sn = saniye(ham.get("contentDetails", {}).get("duration"))
    return {
        "id": ham["id"],
        "kanal": ham["snippet"].get("channelTitle", "").strip(),
        "kanal_id": ham["snippet"].get("channelId"),
        "baslik": ham["snippet"]["title"].replace("|", "/").strip(),  # "|" tabloyu böler
        "yayin": ham["snippet"]["publishedAt"],
        "dil": ham["snippet"].get("defaultAudioLanguage") or ham["snippet"].get("defaultLanguage"),
        "sn": sn,
        "tur": "Short" if 0 < sn <= short_siniri else "Uzun",
        "izlenme": int(ist.get("viewCount", 0)),
        "begeni": int(ist.get("likeCount", 0)),
        "yorum": int(ist.get("commentCount", 0)),
    }


def yas_saat(video, simdi):
    return max((simdi - zaman(video["yayin"])).total_seconds() / 3600, 0.1)


def ortancalar(videolar, simdi):
    """Tür başına ortanca izlenme; az video varsa None."""
    sonuc = {}
    for tur in ("Short", "Uzun"):
        v = [x["izlenme"] for x in videolar if x["tur"] == tur and yas_saat(x, simdi) >= EN_AZ_OLGUN_SAAT]
        sonuc[tur] = statistics.median(v) if len(v) >= EN_AZ_VIDEO else None
    return sonuc


def kat(video, ortanca):
    o = ortanca.get(video["tur"])
    return video["izlenme"] / o if o else None


def kanal_basina(liste, sinir):
    """(puan, kanal, ...) listesinde her kanaldan en çok `sinir` kayıt bırakır; sıra korunur."""
    sayac = Counter()
    sonuc = []
    for kayit in liste:
        sayac[kayit[1]] += 1
        if sayac[kayit[1]] <= sinir:
            sonuc.append(kayit)
    return sonuc


def yeni_kanallar(videolar, bilinen, en_az):
    """Aramalarda çıkan ama izlenmeyen kanallar: toplam izlenmeye göre, en iyi videosuyla."""
    grup = {}
    for v in videolar:
        if v["kanal_id"] not in bilinen:
            grup.setdefault(v["kanal_id"], []).append(v)
    liste = [{"kanal_id": k, "kanal": l[0]["kanal"], "video": len(l), "izlenme": sum(v["izlenme"] for v in l),
              "en_iyi": max(l, key=lambda v: v["izlenme"])} for k, l in grup.items()]
    return sorted((k for k in liste if k["izlenme"] >= en_az), key=lambda k: -k["izlenme"])


def dil_uyar(video, dil):
    """YouTube'un dil ayarı kesin süzmez. Videonun kendi dili yazılıysa ona, yoksa başlığın harflerine bakılır."""
    if video["dil"]:
        return video["dil"].lower().startswith(dil)
    turkce = re.search(r"[çğışöüÇĞİŞÖÜ]|satran", video["baslik"]) is not None
    if dil == "tr":
        return turkce
    return not turkce and all(h.isascii() for h in video["baslik"] if h.isalpha())


def on_eleme(videolar, filtre, abone, abone_en_cok, haric, simdi):
    """Kanalın ortancası gerekmeyen koşullar: tür, tarih, izlenme, abone, dil."""
    return [v for v in videolar if v["tur"] == filtre["tur"] and v["izlenme"] > filtre["izlenme"]
            and yas_saat(v, simdi) <= filtre["gun"] * 24 and v["kanal_id"] not in haric
            and abone.get(v["kanal_id"], 0) < abone_en_cok and dil_uyar(v, filtre["dil"])]


def filtre_sonucu(adaylar, filtre, ortanca):
    """Geçenler (kat, video) olarak büyükten küçüğe; ortancası hesaplanamayan kanallar ayrı liste."""
    puanli = [(kat(v, ortanca[v["kanal_id"]]), v) for v in adaylar]
    gecen = sorted(((k, v) for k, v in puanli if k is not None and k >= filtre["kat"]), key=lambda x: -x[0])
    return gecen, [v for k, v in puanli if k is None]


def artis(video, eski):
    """Önceki kayda göre artış. Önceki kayıttan sonra çıkan videoda bütün izlenme artıştır."""
    if eski is None:
        return None
    if video["id"] in eski["izlenme"]:
        return video["izlenme"] - eski["izlenme"][video["id"]]
    return video["izlenme"] if zaman(video["yayin"]) >= zaman(eski["zaman"]) else None


def onceki_kayit(kayitlar, simdi, en_az_saat=6):
    """En az `en_az_saat` önce alınmış kayıtların en yenisi."""
    uygun = [k for k in kayitlar if simdi - zaman(k["zaman"]) >= timedelta(hours=en_az_saat)]
    return max(uygun, key=lambda k: zaman(k["zaman"])) if uygun else None


def sayi(n):
    return "?" if n is None else f"{n:,.0f}".replace(",", ".")


def arti(n):
    return "ilk ölçüm" if n is None else f"{'+' if n >= 0 else ''}{sayi(n)}"


def saat_tr(metin):
    return zaman(metin).astimezone(TURKIYE).strftime("%d.%m %H:%M")
