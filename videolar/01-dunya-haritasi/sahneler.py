"""Ayrıntı #01 — Dünya haritası neden bize yalan söylüyor? Sahne tanımları.

Her sahne, gorsel-senaryo.md'deki bir satıra karşılık gelir ve seslendirmedeki
bir "çapa" metnine bağlanır; süreler ses dosyasından (kelime zamanlarından) çıkar.
"""
from __future__ import annotations

import math

import skia

from ayrinti import cizim as cz
from ayrinti import cizimler as il
from ayrinti import harita as hr
from ayrinti.motor import Sahne
from ayrinti.sesmiks import EfektIpucu, MuzikIpucu, Otomasyon
from ayrinti.stil import (H, METIN, METIN_ACIK, VURGU, W, ZEMIN, font, tr_buyuk)

BASLANGIC = 0.8
BOSLUK = {1: 2.4}
SON_EKRAN = 15.0

# ------------------------------------------------------------------ ortak harita

DUNYA = hr.Kamera.kutu(-125, -42, 155, 84)          # tam dünya (yüksekliğe sığar)


def _kam(lon: float, lat: float, olcek: float) -> hr.Kamera:
    """(lon, lat) merkezli, dünya görünümünün 'olcek' katı yakınlıkta kamera."""
    return hr.Kamera(float(hr.harita_x(lon)), float(hr.merc_y(lat)), DUNYA.s * olcek)


TURKIYE_YAKIN = hr.Kamera.kutu(-8, 18, 78, 62)

# Grönland ile Afrika'nın ikisi de tam görünür (Grönland'ın kuzey ucu 83,6°K)
GENEL = hr.Kamera(float(hr.harita_x(-14)), float((hr.merc_y(-45) + hr.merc_y(85.5)) / 2),
                  1080 / float(hr.merc_y(85.5) - hr.merc_y(-45)))
# Grönland yakın plan: adanın tamamı, çevresinde nefes payıyla
GRONLAND = hr.Kamera.kutu(-80, 57.5, -2, 85.5, pay=0.04)

_onbellek: dict = {}


def _gb(kod: str) -> hr.GercekBoy:
    if kod not in _onbellek:
        _onbellek[kod] = hr.GercekBoy(hr.geometri(kod))
    return _onbellek[kod]


def _afrika_yolu() -> skia.Path:
    if "afr" not in _onbellek:
        _onbellek["afr"] = hr.geom_yolu(hr.kita("Africa"))
    return _onbellek["afr"]


def _sayac(c, t, t0, hedef: int, x, y, boy, son_ek="×", sure=0.8):
    """Sayarak beliren iri rakam (1 → hedef), yerine otururken hafif zıplar."""
    p = cz.ilerleme(t, t0, sure)
    if p <= 0:
        return 0.0
    n = max(1, round(1 + (hedef - 1) * cz.yumusak_cikis(p)))
    o = cz.geri_yay(cz.ilerleme(t, t0, 0.55))
    c.save()
    c.translate(x, y)
    c.scale(o, o)
    f = font("baslik_kalin", boy)
    hale = cz.boya(ZEMIN, 0.85, boy * 0.12)
    cz.yazi(c, f"{n}{son_ek}", 0, 0, f, p=hale)
    cz.yazi(c, f"{n}{son_ek}", 0, 0, f, VURGU)
    c.restore()
    return o


# ------------------------------------------------------------------ Bölüm 1


def s1_harita(c, t, s):
    """1.1 + 1.2: kamera Grönland'a yaklaşır, Afrika'ya iner; Grönland kopar,
    kamera onu takip eder ve Grönland Afrika'nın içine gerçek boyuyla oturur."""
    cz.zemin(c)
    t_gr = s.z("Grönland…")
    t_af = s.z("Afrika kadar")
    t_kay = s.z("Oysa gerçekte") + 0.25
    t_14 = s.z("on dört kat")
    KAY = 3.2
    kam = hr.kamera_akisi([
        (0.0, GENEL),
        (t_gr - 0.4, GENEL.ara(GRONLAND, 0.06)),
        (t_gr + 0.9, GRONLAND),
        (t_af + 0.1, hr.Kamera(GRONLAND.cx + 0.03, GRONLAND.cy, GRONLAND.s * 1.03)),
        (t_af + 1.9, GENEL),
        (t_kay, hr.Kamera(GENEL.cx + 0.05, GENEL.cy, GENEL.s * 1.01)),
        (t_kay + KAY, _kam(10, 4, 2.55)),
        (t_14 + 0.2, _kam(8, 4, 2.6)),
        (s.t1 + 1.0, _kam(4, 4, 2.8)),
    ], t)
    c.saveLayerAlpha(None, int(255 * cz.yumusak(cz.ilerleme(t, 0.0, 0.7))))
    hr.harita_ciz(c, kam)

    afr = _afrika_yolu()
    grl = hr.ulke_yolu("GRL")
    p_af = cz.yumusak(cz.ilerleme(t, t_af, 1.4))
    hr.yol_ciz(c, kam, afr, VURGU, 0.18 * p_af, VURGU, 3.0, 1.0, iz_orani=p_af)

    kay = cz.yumusak(cz.ilerleme(t, t_kay, KAY))
    p_gr = cz.yumusak(cz.ilerleme(t, t_gr, 1.2))
    if kay <= 0:
        # kopmadan önce kısa bir "nefes": parlama
        nefes = cz.ilerleme(t, t_kay - 0.6, 0.6)
        if nefes > 0:
            hr.parlama(c, kam, grl, VURGU, 0.35 * math.sin(math.pi * nefes), 24)
        hr.yol_ciz(c, kam, grl, VURGU, 0.22 * p_gr, VURGU, 3.0, 1.0, iz_orani=p_gr)
        gx, gy = kam.ekran(-41, 74.5)
    else:
        hr.yol_ciz(c, kam, grl, VURGU, 0.06, VURGU, 1.8, 0.4 + 0.5 * (1 - kay), kesikli=True)
        yol, (mlon, mlat) = _gb("GRL").yol(23.0, 2.0, kay)
        hr.parlama(c, kam, yol, VURGU, 0.25 * math.sin(math.pi * kay), 20)
        hr.yol_ciz(c, kam, yol, VURGU, 0.3 + 0.55 * kay, VURGU, 3.0, 1.0)
        gx, gy = kam.ekran(mlon, mlat)
    c.restore()

    # etiketler
    a_gr = cz.geri_yay(cz.ilerleme(t, t_gr + 0.2, 0.5))
    cz.etiket(c, "Grönland", gx, gy - 75, 28,
              olcek=a_gr)
    ax, ay = kam.ekran(22, 22)
    cz.etiket(c, "Afrika", ax, ay, 28, olcek=cz.geri_yay(cz.ilerleme(t, t_af + 0.3, 0.5)))

    # 14×
    x14, y14 = kam.ekran(-24, 9)
    o = _sayac(c, t, t_14, 14, x14, y14, 230)
    if o > 0:
        cz.etiket(c, "Afrika = 14 × Grönland", x14, y14 + 80, 26,
                  olcek=cz.geri_yay(cz.ilerleme(t, t_14 + 0.5, 0.5)))


def s1_cizimler(c, t, s):
    """1.3: okul sırası, sınıf duvarı, telefon — sözlerle sırayla yaylanarak gelir."""
    cz.zemin(c)
    anlar = [s.z("okul sıralarında"), s.z("duvarlarda"), s.z("telefonlarımızda")]
    yazilar = ["Okul sıralarında", "Sınıf duvarlarında", "Telefonlarımızda"]
    itme = 1 + 0.05 * cz.ilerleme(t, s.t0, max(1.0, s.t1 - s.t0))
    c.save()
    c.translate(W / 2, H / 2)
    c.scale(itme, itme)
    c.translate(-W / 2, -H / 2)
    xs = [W / 2 - 600, W / 2, W / 2 + 600]
    for k in range(3):
        p = cz.ilerleme(t, anlar[k] - 0.15, 0.7)
        if p <= 0:
            continue
        o = 0.55 + 0.45 * cz.geri_yay(p)
        don = -8 * (1 - cz.yumusak_cikis(p)) * (1 if k % 2 else -1)
        yuz = 40 * math.sin(t * 0.9 + k) * 0  # (sabit)
        c.saveLayerAlpha(None, int(255 * min(1, p * 2.5)))
        c.save()
        c.translate(xs[k], H / 2 - 20)
        c.rotate(don)
        c.translate(-xs[k], -(H / 2 - 20))
        if k == 0:
            il.atlas_masa(c, xs[k], H / 2 + 10 + yuz, o * 1.2)
        elif k == 1:
            il.sinif_duvari(c, xs[k], H / 2 - 20, o * 1.15)
        else:
            kay = 30 * math.sin(max(0, t - anlar[k]) * 0.9)
            il.telefon(c, xs[k], H / 2 - 20, o * 1.08, kaydir=kay)
        c.restore()
        c.restore()
        cz.etiket(c, yazilar[k], xs[k], H / 2 + 300, 26,
                  olcek=cz.geri_yay(cz.ilerleme(t, anlar[k] + 0.25, 0.5)))
    c.restore()


SORULAR = [
    ("Bu yalanı kim söyledi?", "bu yalanı kim söyledi?", {1}),
    ("Neden hâlâ ona inanıyoruz?", "Neden hâlâ ona inanıyoruz?", {3}),
    ("Gerçek dünya nasıl görünüyor?", "gerçek dünya nasıl görünüyor?", {1}),
]


def s1_sorular_turkiye(c, t, s):
    """1.4 + 1.5: kayan haritanın üstünde kelime kelime üç soru;
    ardından kamera Türkiye'ye uçar, Türkiye dalga dalga parlar."""
    cz.zemin(c)
    t_tr_bas = s.z("Sonuna kadar kalın")
    t_tr = s.z("Türkiye hakkında")
    kam = hr.kamera_akisi([
        (s.t0 - 0.6, _kam(-50, 30, 1.25)),
        (t_tr_bas - 0.4, _kam(10, 30, 1.3)),
        (t_tr_bas + 1.6, TURKIYE_YAKIN),
        (s.t1 + 1.0, hr.Kamera(TURKIYE_YAKIN.cx, TURKIYE_YAKIN.cy, TURKIYE_YAKIN.s * 1.12)),
    ], t)
    hr.harita_ciz(c, kam)

    # sorular
    sol = cz.solma(t, s.t0, t_tr_bas + 0.3, 0.6, 0.7)
    if sol > 0:
        c.drawRect(skia.Rect(0, 0, W, H), cz.boya(ZEMIN, 0.78 * sol))
        f = font("baslik", 82)
        anlar_hep = [s.kelimeler(cumle) for _, cumle, _ in SORULAR]
        for k, (gor, _, vurgu) in enumerate(SORULAR):
            anlar = anlar_hep[k]
            sonraki = anlar_hep[k + 1][0] if k + 1 < len(SORULAR) else 1e9
            soluk = 1 - 0.55 * cz.yumusak(cz.ilerleme(t, sonraki - 0.2, 0.5))
            y = H / 2 - 140 + k * 160
            cz.kelime_kelime(c, gor, W / 2, y, f, anlar, t, METIN, vurgu=vurgu,
                             alfa=sol * soluk)

    # Türkiye
    p = cz.yumusak(cz.ilerleme(t, t_tr - 0.2, 0.8))
    if p > 0:
        tur = hr.ulke_yolu("TUR")
        nabiz = 0.5 + 0.5 * math.sin((t - t_tr) * 2.4)
        cx, cy = kam.ekran(35.2, 39.0)
        for k in range(3):  # dalgalar
            q = ((t - t_tr) - k * 0.7) % 2.1 / 2.1
            if t - t_tr - k * 0.7 < 0:
                continue
            c.drawCircle(cx, cy, 60 + 360 * q, cz.boya(VURGU, 0.45 * (1 - q) * p, 3))
        hr.parlama(c, kam, tur, VURGU, 0.4 * p * (0.6 + 0.4 * nabiz), 28)
        hr.yol_ciz(c, kam, tur, VURGU, 0.92 * p, VURGU, 2.2, p)
        x, y = kam.ekran(35.2, 44.8)
        o = cz.geri_yay(cz.ilerleme(t, t_tr + 0.3, 0.6))
        if o > 0:
            c.save()
            c.translate(x, y - 20 + math.sin((t - t_tr) * 2.2) * 8)
            c.scale(o, o)
            il.soru_isareti(c, 0, 0, 120, 1.0)
            c.restore()
        lx, ly = kam.ekran(35.2, 35.0)
        cz.etiket(c, "Türkiye", lx, ly + 40, 28, olcek=cz.geri_yay(cz.ilerleme(t, t_tr + 0.6, 0.5)))


def s1_logo(c, t, s):
    """1.6: logo daire şeklinde açılarak belirir, halka dışa yayılır, AYRINTI harf harf gelir."""
    cz.zemin(c)
    t0 = s.z("Ayrıntı'ya hoş geldiniz") - 0.2
    p = cz.ilerleme(t, t0, 1.1)
    cx, cy = W / 2, H / 2 - 80
    boy = 360
    if p > 0:
        c.save()
        yol = skia.Path()
        yol.addCircle(cx, cy, boy * 0.55 * cz.yumusak_cikis(p))
        c.clipPath(yol, doAntiAlias=True)
        cz.logo(c, cx, cy, boy * (0.9 + 0.1 * cz.yumusak_cikis(p)), 1.0)
        c.restore()
        h = cz.ilerleme(t, t0 + 0.5, 1.6)
        if 0 < h < 1:
            c.drawCircle(cx, cy, boy * 0.5 + 260 * cz.yumusak_cikis(h),
                         cz.boya(VURGU, 0.6 * (1 - h), 3 * (1 - h) + 1))
    f = font("baslik_kalin", 84)
    harfler = list("AYRINTI")
    ara = 34
    gen = [f.measureText(h) for h in harfler]
    x = W / 2 - (sum(gen) + ara * (len(gen) - 1)) / 2
    for i, harf in enumerate(harfler):
        q = cz.ilerleme(t, t0 + 0.6 + 0.07 * i, 0.5)
        if q > 0:
            e = cz.yumusak_cikis(q)
            cz.yazi(c, harf, x, H / 2 + 200 + (1 - e) * 30, f, METIN, e, "sol")
        x += gen[i] + ara
    q = cz.yumusak(cz.ilerleme(t, t0 + 1.4, 0.8))
    cz.yazi(c, "Bildiğin şeylerin bilmediğin hikâyeleri", W / 2, H / 2 + 262,
            font("metin", 32), METIN_ACIK, q)
    c.drawRRect(skia.RRect.MakeRectXY(skia.Rect(W / 2 - 60 * q, H / 2 + 224, W / 2 + 60 * q, H / 2 + 230), 3, 3),
                cz.boya(VURGU, q))


# ------------------------------------------------------------------ taslak sahneler
# (Bölüm 2–8: onaydan sonra gerçek sahnelerle değiştirilecek)


def _taslak(ad, no):
    def ciz(c, t, s):
        cz.bolum_karti(c, ad, t - s.t0, no)
    return ciz


def sahneler(v):
    L = [
        Sahne("1.1", 0.0, s1_harita, gecis=0, bolum=1),
        Sahne("1.3", "Yıllarca okul sıralarında", s1_cizimler, gecis=0.6, once=0.35, bolum=1),
        Sahne("1.4", "Peki bu yalanı kim söyledi?", s1_sorular_turkiye, gecis=0.6, once=0.5, bolum=1),
        Sahne("1.6", "Ayrıntı'ya hoş geldiniz.", s1_logo, gecis=0.7, once=0.45, logo=0.0, bolum=1),
    ]
    for b in v.bolumler[1:]:
        L.append(Sahne(f"{b.no}.1", v.bolum_bas(b.no) - 0.3, _taslak(b.ad, b.no), gecis=0.5,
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
    z = lambda p: v.zt(p, bolum=1)  # noqa: E731
    ef = [
        EfektIpucu(0.25, "kagit", -8),
        EfektIpucu(z("Grönland…") + 0.2, "kucuk_tik", -4),
        EfektIpucu(z("Afrika kadar") + 0.3, "kucuk_tik", -4),
        EfektIpucu(z("Oysa gerçekte") - 0.1, "gecis", -6),
        EfektIpucu(z("on dört kat") - 0.05, "vurus", -6),
        EfektIpucu(z("Yıllarca okul") - 0.85, "gecis", -9),
        EfektIpucu(z("okul sıralarında") - 0.15, "kucuk_tik", -4),
        EfektIpucu(z("duvarlarda") - 0.15, "kucuk_tik", -4),
        EfektIpucu(z("telefonlarımızda") - 0.15, "kucuk_tik", -4),
        EfektIpucu(z("Peki bu yalanı") - 1.0, "gecis", -9),
        EfektIpucu(z("Sonuna kadar kalın") - 0.6, "gecis", -8),
        EfektIpucu(z("Türkiye hakkında") - 0.15, "parilti", -9),
        EfektIpucu(z("Ayrıntı'ya hoş") - 1.0, "gecis", -9),
    ]
    for b in v.bolumler[1:]:
        ef.append(EfektIpucu(v.bolum_bas(b.no) - 0.6, "gecis", -10))
    return muzik, oto, ef


def kapak(yol: str) -> None:
    raise NotImplementedError("Kapak tam videoda üretilecek")


_ = (tr_buyuk,)
