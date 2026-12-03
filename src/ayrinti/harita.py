"""Natural Earth 1:50m ülkeleri, Mercator projeksiyonu ve "gerçek boy" efekti.

Koordinatlar: Mercator birimi; x = boylam (radyan), y = ln(tan(π/4 + φ/2)).
Skia yollarında y aşağı baktığı için yollar (x, -y) ile tutulur; Kamera bu
birimleri ekran piksellerine çevirir.

Gerçek boy: Ülke şekli küre üzerinde döndürülür (merkezi hedef enlem/boylama
büyük daire boyunca taşınır), sonra yeniden Mercator ile çizilir. Böylece ülke
ekvatora yaklaştıkça doğru oranda küçülür.
"""
from __future__ import annotations

import functools
import json
import math
import os
from dataclasses import dataclass

import numpy as np
import skia
from shapely.geometry import MultiPolygon, Polygon, box, shape
from shapely.ops import unary_union

from .stil import (DENIZ, H, METIN, KARA, SINIR, KOK, W, renk)

VERI = os.path.join(KOK, "veri", "ne_50m_admin_0_countries.geojson")
DIKIS = -169.0          # harita bu boylamdan kesilir (Bering Boğazı); Rusya bütün kalır
ENLEM_SINIR = 85.0


def merc_y(lat_derece):
    lat = np.radians(np.clip(lat_derece, -ENLEM_SINIR, ENLEM_SINIR))
    return np.log(np.tan(np.pi / 4 + lat / 2))


def merc_lat(y):
    return np.degrees(2 * np.arctan(np.exp(y)) - np.pi / 2)


def merc_x(lon_derece):
    return np.radians(lon_derece)


def harita_x(lon_derece):
    """Dikiş kaydırmalı x (lon < DIKIS ise +360)."""
    lon = np.asarray(lon_derece, dtype=float)
    return np.radians(np.where(lon < DIKIS, lon + 360, lon))


# ---------------------------------------------------------------- veri


@functools.lru_cache(maxsize=1)
def _ozellikler():
    d = json.load(open(VERI, encoding="utf-8"))
    return d["features"]


@functools.lru_cache(maxsize=None)
def geometri(kod: str):
    """ADM0_A3 kodlu ülkenin lon/lat geometrisi (shapely)."""
    for f in _ozellikler():
        if f["properties"]["ADM0_A3"] == kod:
            return shape(f["geometry"]).buffer(0)
    raise KeyError(kod)


@functools.lru_cache(maxsize=None)
def kita(ad: str):
    return unary_union([shape(f["geometry"]).buffer(0) for f in _ozellikler()
                        if f["properties"]["CONTINENT"] == ad])


def parca(geom, filtre):
    """Çok parçalı geometriden filtreye (lon, lat -> bool) uyan parçalar."""
    parcalar = list(geom.geoms) if hasattr(geom, "geoms") else [geom]
    secilen = [p for p in parcalar if filtre(p.centroid.x, p.centroid.y)]
    return unary_union(secilen)


def _dikis_kaydir(geom):
    """Dikişin batısını +360 kaydırır ve enlemleri sınırlar."""
    from shapely.affinity import translate
    sinir = box(-180, -ENLEM_SINIR, 180, ENLEM_SINIR)
    geom = geom.intersection(sinir)
    bati = geom.intersection(box(-180, -90, DIKIS, 90))
    dogu = geom.intersection(box(DIKIS, -90, 180, 90))
    if bati.is_empty:
        return dogu
    return unary_union([dogu, translate(bati, 360, 0)])


def _halkalar(geom):
    if geom.is_empty:
        return []
    polys = list(geom.geoms) if hasattr(geom, "geoms") else [geom]
    out = []
    for p in polys:
        if not isinstance(p, Polygon):
            continue
        out.append(np.asarray(p.exterior.coords))
        for i in p.interiors:
            out.append(np.asarray(i.coords))
    return out


def yol_halkalardan(halkalar_xy) -> skia.Path:
    yol = skia.Path()
    yol.setFillType(skia.PathFillType.kEvenOdd)
    for xy in halkalar_xy:
        if len(xy) < 3:
            continue
        yol.addPoly([skia.Point(float(x), float(y)) for x, y in xy], True)
    return yol


def geom_yolu(geom, kaydir: bool = True) -> skia.Path:
    """lon/lat geometriden Mercator yolu (y ters)."""
    if kaydir:
        geom = _dikis_kaydir(geom)
    halkalar = []
    for r in _halkalar(geom):
        x = np.radians(r[:, 0])
        y = -merc_y(r[:, 1])
        halkalar.append(np.column_stack([x, y]))
    return yol_halkalardan(halkalar)


@functools.lru_cache(maxsize=None)
def ulke_yolu(kod: str) -> skia.Path:
    return geom_yolu(geometri(kod))


@functools.lru_cache(maxsize=1)
def dunya_yollari():
    """(kara dolgu yolu, sınır çizgisi yolu)"""
    kara = skia.Path()
    kara.setFillType(skia.PathFillType.kWinding)
    for f in _ozellikler():
        g = shape(f["geometry"]).buffer(0)
        kara.addPath(geom_yolu(g))
    return kara, kara


# ---------------------------------------------------------------- kamera


@dataclass
class Kamera:
    cx: float  # Mercator x (radyan)
    cy: float  # Mercator y
    s: float   # piksel / birim

    @staticmethod
    def kutu(lon0, lat0, lon1, lat1, pay: float = 0.0) -> "Kamera":
        x0, x1 = harita_x(lon0), harita_x(lon1)
        if x1 < x0:
            x1 += 2 * math.pi
        y0, y1 = merc_y(lat0), merc_y(lat1)
        s = min(W / ((x1 - x0) * (1 + pay)), H / ((y1 - y0) * (1 + pay)))
        return Kamera(float((x0 + x1) / 2), float((y0 + y1) / 2), float(s))

    def ara(self, b: "Kamera", x: float) -> "Kamera":
        # ölçek logaritmik aradeğerlenir; merkez ekran-uzayında düzgün kayar
        ls = math.log(self.s) + (math.log(b.s) - math.log(self.s)) * x
        return Kamera(self.cx + (b.cx - self.cx) * x, self.cy + (b.cy - self.cy) * x, math.exp(ls))

    def matris(self) -> skia.Matrix:
        m = skia.Matrix()
        m.setTranslate(W / 2 - self.cx * self.s, H / 2 + self.cy * self.s)
        m.preScale(self.s, self.s)
        return m

    def ekran(self, lon, lat):
        x = float(harita_x(lon))
        y = float(merc_y(lat))
        return W / 2 + (x - self.cx) * self.s, H / 2 - (y - self.cy) * self.s

    def ekran_xy(self, x, y):
        return W / 2 + (x - self.cx) * self.s, H / 2 - (y - self.cy) * self.s


# ---------------------------------------------------------------- çizim


def harita_ciz(c: skia.Canvas, kam: Kamera, alfa: float = 1.0, cerceve: bool = False,
               kara_renk: str = KARA, deniz_renk: str = DENIZ,
               sinir_alfa: float = 0.55, sinir_px: float = 0.9,
               enlem_ust: float = 84.0, enlem_alt: float = -80.0) -> None:
    """Deniz + kara + sınırlar. Harita yatayda kesintisizdir (kenarda boşluk kalmaz):
    görünen alana düşen her dünya kopyası çizilir."""
    kara, sinir = dunya_yollari()
    c.save()
    c.concat(kam.matris())
    s = kam.s
    tur = 2 * math.pi
    sol = kam.cx - (W / 2) / s
    sag = kam.cx + (W / 2) / s
    ust = kam.cy + (H / 2) / s
    alt = kam.cy - (H / 2) / s
    c.drawRect(skia.Rect(sol - 1, -ust - 1, sag + 1, -alt + 1),
               skia.Paint(AntiAlias=False, Color=renk(deniz_renk, alfa)))
    x0 = math.radians(DIKIS)
    p_kara = skia.Paint(AntiAlias=True, Color=renk(kara_renk, alfa))
    p = skia.Paint(AntiAlias=True, Color=renk(SINIR, alfa * sinir_alfa),
                   Style=skia.Paint.kStroke_Style, StrokeWidth=sinir_px / s)
    p.setStrokeJoin(skia.Paint.kRound_Join)
    for k in (-1, 0, 1):
        if x0 + k * tur > sag or x0 + (k + 1) * tur < sol:
            continue
        c.save()
        c.translate(k * tur, 0)
        c.drawPath(kara, p_kara)
        c.drawPath(sinir, p)
        c.restore()
    if cerceve:
        deniz = skia.Rect(x0, -float(merc_y(enlem_ust)), x0 + tur, -float(merc_y(enlem_alt)))
        c.drawRect(deniz, skia.Paint(AntiAlias=True, Color=renk(METIN, alfa * 0.8),
                                     Style=skia.Paint.kStroke_Style, StrokeWidth=2.0 / s))
    c.restore()


def yol_ciz(c: skia.Canvas, kam: Kamera, yol: skia.Path, dolgu: str | None = None,
            dolgu_alfa: float = 0.0, kontur: str | None = None, kontur_px: float = 2.5,
            kontur_alfa: float = 1.0, iz_orani: float = 1.0, golge_px: float = 0.0,
            kesikli: bool = False) -> None:
    """Mercator biriminde bir yolu kameraya göre çizer."""
    from .cizim import kismi_yol
    c.save()
    c.concat(kam.matris())
    if dolgu and dolgu_alfa > 0:
        p = skia.Paint(AntiAlias=True, Color=renk(dolgu, dolgu_alfa))
        if golge_px:
            p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, golge_px / kam.s))
        c.drawPath(yol, p)
    if kontur and kontur_alfa > 0 and iz_orani > 0:
        p = skia.Paint(AntiAlias=True, Color=renk(kontur, kontur_alfa),
                       Style=skia.Paint.kStroke_Style, StrokeWidth=kontur_px / kam.s)
        p.setStrokeJoin(skia.Paint.kRound_Join)
        p.setStrokeCap(skia.Paint.kRound_Cap)
        if kesikli:
            p.setPathEffect(skia.DashPathEffect.Make([10 / kam.s, 8 / kam.s], 0))
        c.drawPath(kismi_yol(yol, iz_orani) if iz_orani < 1 else yol, p)
    c.restore()


def parlama(c: skia.Canvas, kam: Kamera, yol: skia.Path, hex_: str, alfa: float,
            yaricap_px: float = 22) -> None:
    """Yolun etrafında yumuşak ışıma."""
    c.save()
    c.concat(kam.matris())
    p = skia.Paint(AntiAlias=True, Color=renk(hex_, alfa))
    p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, yaricap_px / kam.s))
    p.setStyle(skia.Paint.kStrokeAndFill_Style)
    p.setStrokeWidth(yaricap_px * 0.6 / kam.s)
    c.drawPath(yol, p)
    c.restore()


# ---------------------------------------------------------------- gerçek boy


def _xyz(lon, lat):
    lo, la = np.radians(lon), np.radians(lat)
    return np.stack([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)], -1)


def _lonlat(v):
    lat = np.degrees(np.arcsin(np.clip(v[..., 2], -1, 1)))
    lon = np.degrees(np.arctan2(v[..., 1], v[..., 0]))
    return lon, lat


def esit_alan_merkezi(geom):
    """Alan ağırlıklı merkez (küre üzerinde)."""
    from pyproj import Geod
    geod = Geod(ellps="WGS84")
    polys = list(geom.geoms) if hasattr(geom, "geoms") else [geom]
    toplam = np.zeros(3)
    for p in polys:
        a = abs(geod.geometry_area_perimeter(p)[0])
        toplam += a * _xyz(p.centroid.x, p.centroid.y)
    lon, lat = _lonlat(toplam / np.linalg.norm(toplam))
    return float(lon), float(lat)


def gercek_alan_km2(geom) -> float:
    from pyproj import Geod
    return abs(Geod(ellps="WGS84").geometry_area_perimeter(geom)[0]) / 1e6


class GercekBoy:
    """Bir şekli küre üzerinde taşıyıp Mercator'da yeniden çizer."""

    def __init__(self, geom, merkez: tuple[float, float] | None = None,
                 kuzey_sabit: bool = True):
        self.kuzey_sabit = kuzey_sabit
        self.halkalar = [_xyz(r[:, 0], r[:, 1]) for r in _halkalar(geom)]
        self.merkez = merkez or esit_alan_merkezi(geom)
        self.c = _xyz(*self.merkez)

    def yol(self, hedef_lon: float, hedef_lat: float, x: float = 1.0,
            donus: float = 0.0) -> tuple[skia.Path, tuple[float, float]]:
        """x ∈ [0,1]: kaynak → hedef büyük daire üzerindeki ilerleme.
        donus: hedefte şeklin kendi merkezi etrafında ek dönüşü (derece)."""
        g = _xyz(hedef_lon, hedef_lat)
        eksen = np.cross(self.c, g)
        n = np.linalg.norm(eksen)
        aci = math.atan2(n, float(np.dot(self.c, g))) * x
        R = _rodrigues(eksen / n if n > 1e-12 else np.array([0, 0, 1.0]), aci)
        yeni_merkez = R @ self.c
        if self.kuzey_sabit:
            # şeklin "kuzeyi" hedefte de yukarı baksın
            kn = R @ _kuzey(self.c)
            hn = _kuzey(yeni_merkez)
            duz = math.atan2(float(np.dot(yeni_merkez, np.cross(kn, hn))), float(np.dot(kn, hn)))
            R = _rodrigues(yeni_merkez, duz) @ R
        if donus:
            R = _rodrigues(yeni_merkez, math.radians(donus) * x) @ R
        mlon, mlat = _lonlat(yeni_merkez)
        ref = float(harita_x(mlon))
        halkalar = []
        for h in self.halkalar:
            v = h @ R.T
            lon, lat = _lonlat(v)
            xr = np.radians(lon)
            # merkeze göre süreklilik (boylam sarması)
            xr = _sar(xr, ref)
            halkalar.append(np.column_stack([xr, -merc_y(lat)]))
        return yol_halkalardan(halkalar), (float(mlon), float(mlat))


def _sar(xr, ref):
    # her noktayı önce bir öncekine göre sürekli yap, sonra halkayı ref'e yaklaştır
    u = np.unwrap(xr)
    k = np.round((np.mean(u) - ref) / (2 * np.pi))
    return u - k * 2 * np.pi


def _kuzey(v):
    lon, lat = _lonlat(v)
    lo, la = math.radians(float(lon)), math.radians(float(lat))
    return np.array([-math.sin(la) * math.cos(lo), -math.sin(la) * math.sin(lo), math.cos(la)])


def _rodrigues(k, aci):
    k = k / np.linalg.norm(k)
    K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]])
    return np.eye(3) + math.sin(aci) * K + (1 - math.cos(aci)) * (K @ K)


_ = (MultiPolygon, H)


def kamera_akisi(anahtarlar: list[tuple[float, "Kamera"]], t: float) -> "Kamera":
    """Zaman anahtarlarındaki kameralar arasında yumuşak geçiş (her aralık ease-in-out)."""
    if t <= anahtarlar[0][0]:
        return anahtarlar[0][1]
    for (t0, k0), (t1, k1) in zip(anahtarlar, anahtarlar[1:]):
        if t <= t1:
            x = (t - t0) / max(t1 - t0, 1e-6)
            x = 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2
            return k0.ara(k1, x)
    return anahtarlar[-1][1]
