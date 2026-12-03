"""Ayrıntı #01 — Dünya haritası neden bize yalan söylüyor? Sahne tanımları.

Her sahne, gorsel-senaryo.md'deki bir satıra karşılık gelir ve seslendirmedeki
bir "çapa" metnine bağlanır; süreler ses dosyasından otomatik çıkar.
"""
from __future__ import annotations

import math

import skia

from ayrinti import cizim as cz
from ayrinti import cizimler as il
from ayrinti import harita as hr
from ayrinti.motor import Sahne
from ayrinti.sesmiks import EfektIpucu, MuzikIpucu, Otomasyon
from ayrinti.stil import (BORDO, H, HARDAL, KAHVE, KREM, W, font, tr_buyuk)

BASLANGIC = 0.8
BOSLUK = {1: 2.4}
SON_EKRAN = 15.0

# ------------------------------------------------------------------ ortak harita

DUNYA = hr.Kamera.kutu(-125, -42, 155, 84)          # tam dünya (yüksekliğe sığar)
ATLANTIK = hr.Kamera(float(hr.harita_x(-8)), 1.12, DUNYA.s * 1.10)
TURKIYE_YAKIN = hr.Kamera.kutu(-12, 14, 78, 64)

_onbellek: dict = {}


def _gb(kod: str) -> hr.GercekBoy:
    if kod not in _onbellek:
        _onbellek[kod] = hr.GercekBoy(hr.geometri(kod))
    return _onbellek[kod]


def _afrika_yolu() -> skia.Path:
    if "afr" not in _onbellek:
        _onbellek["afr"] = hr.geom_yolu(hr.kita("Africa"))
    return _onbellek["afr"]


def _buyuk_yazi(c, metin, x, y, boy, alfa, hex_=BORDO, ad="baslik_kalin", aralik=0):
    """Harita üstünde okunaklı büyük yazı (krem hale ile)."""
    f = font(ad, boy)
    hale = cz.boya(KREM, alfa * 0.92, boy * 0.16)
    cz.yazi(c, metin, x, y, f, p=hale, aralik=aralik)
    cz.yazi(c, metin, x, y, f, hex_, alfa, aralik=aralik)


# ------------------------------------------------------------------ Bölüm 1


def s1_harita(c, t, s):
    """1.1 + 1.2: Mercator haritası; Grönland kopar, ekvatora kayar, Afrika'ya oturur."""
    cz.zemin(c)
    t_son = s.z("Grönland'dan tam on dört kat", son=True) + 1.5
    kam = DUNYA.ara(ATLANTIK, cz.yumusak(cz.ilerleme(t, 0.0, t_son)))
    hr.harita_ciz(c, kam)

    t_gr = s.z("Grönland…")
    t_af = s.z("neredeyse Afrika")
    afr = _afrika_yolu()
    grl = hr.ulke_yolu("GRL")
    # Afrika vurgusu
    p_af = cz.yumusak(cz.ilerleme(t, t_af, 1.6))
    hr.yol_ciz(c, kam, afr, BORDO, 0.16 * p_af, BORDO, 2.6, 1.0, iz_orani=p_af)

    # Grönland kopuş ve kayma
    t_kay = s.z("Oysa gerçekte") + 0.2
    kay = cz.yumusak(cz.ilerleme(t, t_kay, 3.0))
    p_gr = cz.yumusak(cz.ilerleme(t, t_gr, 1.4))
    if kay <= 0:
        hr.yol_ciz(c, kam, grl, BORDO, 0.16 * p_gr, BORDO, 2.6, 1.0, iz_orani=p_gr)
    else:
        # geride kalan iz: kesikli hayalet
        hr.yol_ciz(c, kam, grl, BORDO, 0.07, BORDO, 1.6, 0.55 + 0.45 * (1 - kay), kesikli=True)
        yol, _ = _gb("GRL").yol(23.0, 2.0, kay)
        hr.yol_ciz(c, kam, yol, BORDO, 0.16 + 0.42 * kay, BORDO, 2.6, 1.0)

    # 14×
    t_14 = s.z("on dört kat")
    a14 = cz.yumusak_cikis(cz.ilerleme(t, t_14, 0.7))
    if a14 > 0:
        x, y = kam.ekran(-38, 13)
        olcek = 0.85 + 0.15 * a14
        c.save()
        c.translate(x, y)
        c.scale(olcek, olcek)
        _buyuk_yazi(c, "14×", 0, 0, 170, a14)
        f = font("metin_yari", 44)
        hale = cz.boya(KREM, a14 * 0.9, 9)
        cz.yazi(c, "Afrika = 14 × Grönland", 0, 70, f, p=hale)
        cz.yazi(c, "Afrika = 14 × Grönland", 0, 70, f, KAHVE, a14)
        c.restore()


def s1_cizimler(c, t, s):
    """1.3: okul sırası, sınıf duvarı, telefon — sözlerle sırayla belirir."""
    cz.zemin(c)
    anlar = [s.z("okul sıralarında"), s.z("duvarlarda"), s.z("telefonlarımızda")]
    yazilar = ["Okul sıralarında", "Sınıf duvarlarında", "Telefonlarımızda"]
    xs = [W / 2 - 600, W / 2, W / 2 + 600]
    f = font("italik", 46)
    for k in range(3):
        p = cz.yumusak_cikis(cz.ilerleme(t, anlar[k] - 0.1, 0.7))
        if p <= 0:
            continue
        o = 0.92 + 0.08 * p
        dy = (1 - p) * 30
        c.saveLayerAlpha(None, int(255 * p))
        if k == 0:
            il.atlas_masa(c, xs[k], H / 2 + 20 + dy, o * 1.2)
        elif k == 1:
            il.sinif_duvari(c, xs[k], H / 2 - 10 + dy, o * 1.15)
        else:
            kay = 25 * math.sin(max(0, t - anlar[k]) * 0.9)
            il.telefon(c, xs[k], H / 2 - 10 + dy, o * 1.08, kaydir=kay)
        c.restore()
        cz.yazi(c, yazilar[k], xs[k], H / 2 + 300, f, KAHVE, p)


def s1_sorular_turkiye(c, t, s):
    """1.4 + 1.5: haritanın üstünde üç soru; ardından Türkiye parlar."""
    cz.zemin(c)
    t_tr_bas = s.z("Sonuna kadar kalın")
    kam = ATLANTIK.ara(TURKIYE_YAKIN, cz.yumusak(cz.ilerleme(t, t_tr_bas - 0.3, 2.6)))
    hr.harita_ciz(c, kam)

    # sorular: harita soluklaşır
    sorular = [("Bu yalanı kim söyledi?", s.z("Peki bu yalanı")),
               ("Neden hâlâ ona inanıyoruz?", s.z("Neden hâlâ")),
               ("Gerçek dünya nasıl görünüyor?", s.z("Ve en önemlisi"))]
    sol = cz.solma(t, s.t0, t_tr_bas + 0.2, 0.6, 0.8)
    if sol > 0:
        c.drawRect(skia.Rect(0, 0, W, H), cz.boya(KREM, 0.62 * sol))
        f = font("italik", 76)
        for k, (metin, an) in enumerate(sorular):
            y = H / 2 - 150 + k * 150
            ilerle = cz.ilerleme(t, an, 1.3)
            if ilerle <= 0:
                continue
            g = cz.yazi_genisligi(metin, f)
            x0 = W / 2 - g / 2
            c.saveLayerAlpha(None, int(255 * sol))
            cz.yazilan_yazi(c, metin, x0, y, f, cz.yumusak(ilerle), KAHVE)
            # küçük bordo madde işareti
            cz._elmas(c, x0 - 44, y - 22, 9 * cz.yumusak_cikis(ilerle * 3), BORDO, 1)
            c.restore()

    # Türkiye
    t_tr = s.z("Türkiye hakkında")
    p = cz.yumusak(cz.ilerleme(t, t_tr - 0.2, 0.9))
    if p > 0:
        tur = hr.ulke_yolu("TUR")
        nabiz = 0.5 + 0.5 * math.sin((t - t_tr) * 2.4)
        hr.parlama(c, kam, tur, BORDO, 0.35 * p * (0.6 + 0.4 * nabiz), 26)
        hr.yol_ciz(c, kam, tur, BORDO, 0.85 * p, BORDO, 2.2, p)
        x, y = kam.ekran(35.2, 44.6)
        zip_ = math.sin((t - t_tr) * 2.0) * 6
        il.soru_isareti(c, x, y - 10 + zip_, 96, cz.yumusak_cikis(cz.ilerleme(t, t_tr + 0.3, 0.6)))


def s1_logo(c, t, s):
    """1.6: logo ortada, altında AYRINTI."""
    cz.zemin(c)
    t0 = s.z("Ayrıntı'ya hoş geldiniz") - 0.25
    p = cz.yumusak_cikis(cz.ilerleme(t, t0, 1.4))
    boy = 380 * (0.94 + 0.06 * p)
    cz.logo(c, W / 2, H / 2 - 70, boy, p)
    py = cz.yumusak(cz.ilerleme(t, t0 + 0.6, 1.2))
    f = font("baslik", 70)
    cz.yazi(c, "AYRINTI", W / 2, H / 2 + 220, f, BORDO, py, aralik=26)
    cizgi = cz.yumusak(cz.ilerleme(t, t0 + 0.9, 1.4)) * 210
    for sx in (-1, 1):
        x1 = W / 2 + sx * 250
        c.drawLine(x1, H / 2 + 196, x1 + sx * cizgi, H / 2 + 196, cz.boya(BORDO, 0.8, 1.5))


# ------------------------------------------------------------------ taslak sahneler
# (Bölüm 2–8: onaydan sonra gerçek sahnelerle değiştirilecek)


def _taslak(ad):
    def ciz(c, t, s):
        cz.bolum_karti(c, ad, t - s.t0)
    return ciz


def sahneler(v):
    L = [
        Sahne("1.1", 0.0, s1_harita, gecis=0, bolum=1),
        Sahne("1.3", "Yıllarca okul sıralarında", s1_cizimler, gecis=0.6, once=0.35, bolum=1),
        Sahne("1.4", "Peki bu yalanı kim söyledi?", s1_sorular_turkiye, gecis=0.6, once=0.45, bolum=1),
        Sahne("1.6", "Ayrıntı'ya hoş geldiniz.", s1_logo, gecis=0.9, once=0.5, logo=0.0, bolum=1),
    ]
    for b in v.bolumler[1:]:
        L.append(Sahne(f"{b.no}.1", v.bolum_bas(b.no) - 0.3, _taslak(b.ad), gecis=0.5,
                       bolum=b.no))
    return L


def ses_plani(v):
    t_logo = v.zt("Ayrıntı'ya hoş geldiniz") - 0.35
    muzik = [
        MuzikIpucu(t_logo, "acilis"),
        MuzikIpucu(v.bolum_bas(2) - 0.4, "tema", giris=2.5),
        MuzikIpucu(v.ses_sonu - 3.0, "kapanis"),
    ]
    # logo anında konuşma yok: müzik öne çıkar, 2. bölümde konuşmanın altına iner
    oto = [Otomasyon(0, 0),
           Otomasyon(v.zt("Ayrıntı'ya hoş geldiniz", son=True), 9, 0.8),
           Otomasyon(v.bolum_bas(2) - 0.6, 0, 1.2)]
    ef = [
        EfektIpucu(0.25, "kagit", -8),
        EfektIpucu(v.zt("on dört kat") - 0.05, "vurus", -7),
        EfektIpucu(v.zt("okul sıralarında") - 0.1, "kucuk_tik", -6),
        EfektIpucu(v.zt("duvarlarda") - 0.1, "kucuk_tik", -6),
        EfektIpucu(v.zt("telefonlarımızda") - 0.1, "kucuk_tik", -6),
        EfektIpucu(v.zt("Peki bu yalanı"), "kalem", -10, {"sure": 1.3}),
        EfektIpucu(v.zt("Neden hâlâ"), "kalem", -10, {"sure": 1.3}),
        EfektIpucu(v.zt("Ve en önemlisi"), "kalem", -10, {"sure": 1.3}),
        EfektIpucu(v.zt("Türkiye hakkında") - 0.15, "parilti", -10),
    ]
    for b in v.bolumler[1:]:
        ef.append(EfektIpucu(v.bolum_bas(b.no) - 0.3, "sayfa", -10))
    return muzik, oto, ef


def kapak(yol: str) -> None:
    raise NotImplementedError("Kapak tam videoda üretilecek")


_ = (HARDAL, tr_buyuk)
