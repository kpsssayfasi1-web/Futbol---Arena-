"""Zaman çizelgesi, sahne yönetimi, paralel kare üretimi ve MP4 kodlama.

Her video klasöründe bir `sahneler.py` bulunur ve şunları tanımlar:
  BASLANGIC  : ilk sözden önceki boşluk (sn)
  BOSLUK     : {bölüm_no: bölümden sonra eklenecek sessizlik (sn)}  (varsayılan 0.6)
  SON_EKRAN  : bitiş ekranı süresi (sn)
  sahneler(v) -> list[Sahne]
  ses_plani(v) -> (müzik ipuçları, otomasyon, efektler)
"""
from __future__ import annotations

import importlib.util
import math
import multiprocessing as mp
import os
import subprocess
import sys
import time
from dataclasses import dataclass, field
from typing import Callable

import numpy as np

from . import zamanlama as zm
from .stil import FPS, H, W, ZEMIN, renk

VARSAYILAN_BOSLUK = 0.6


@dataclass
class Sahne:
    no: str
    bas: str | float                     # çapa metni (seslendirmeden) ya da mutlak saniye
    ciz: Callable                        # ciz(c, t, sahne)
    gecis: float = 0.6                   # bu sahneye çapraz geçiş süresi
    once: float = 0.15                   # çapadan bu kadar önce başla
    logo: float = 1.0                    # köşe logosunun görünürlüğü (0..1)
    bolum: int | None = None
    veri: dict = field(default_factory=dict)
    t0: float = 0.0
    t1: float = 0.0
    v: "Video" = None

    def z(self, parca: str, son: bool = False) -> float:
        return self.v.zt(parca, son=son, bolum=self.bolum)

    def kelimeler(self, parca: str) -> list[float]:
        return self.v.kelime_anlari(parca, self.bolum)

    def yerel(self, t: float) -> float:
        return t - self.t0


class Video:
    def __init__(self, klasor: str):
        self.klasor = os.path.abspath(klasor)
        self.ad = os.path.basename(self.klasor)
        self.no = self.ad.split("-")[0]
        self.mod = _modul_yukle(os.path.join(self.klasor, "sahneler.py"))
        self.bolumler = zm.seslendirme_oku(os.path.join(self.klasor, "seslendirme.md"))
        self.ses_yolu = self._ses_dosyasi()
        self._zamanla()
        self.toz = getattr(self.mod, "TOZ", True)
        self.sahne_listesi = self.mod.sahneler(self)
        kisa = os.path.join(self.klasor, "shorts.py")
        self.shorts = _modul_yukle(kisa).SHORTS if os.path.exists(kisa) else []
        for s in self.sahne_listesi:
            s.v = self
        self._sahneleri_yerlestir()

    # ------------------------------------------------------------ ses / zaman
    def _ses_dosyasi(self) -> str:
        tam = os.path.join(self.klasor, "sesler", "tam.mp3")
        if os.path.exists(tam):
            return tam
        raise FileNotFoundError("sesler/tam.mp3 bulunamadı (bölüm dosyaları için birleştirme "
                                "henüz eklenmedi)")

    def _zamanla(self) -> None:
        onbellek = os.path.join(self.klasor, "zamanlama.json")
        if os.path.exists(onbellek) and os.path.getmtime(onbellek) > max(
                os.path.getmtime(self.ses_yolu),
                os.path.getmtime(os.path.join(self.klasor, "seslendirme.md"))):
            self.obekler = zm.yukle(onbellek)
        else:
            self.obekler = zm.obeklere_bol(self.bolumler)
            sess, sure = zm.sessizlikleri_bul(self.ses_yolu)
            zm.hizala(self.obekler, sess, sure)
            kelime_yolu = os.path.join(self.klasor, "kelimeler.json")
            if os.path.exists(kelime_yolu):  # konuşma tanıma sonucu varsa kelime hassasiyeti
                import json
                oran = zm.kelimelerle_hizala(self.obekler, json.load(open(kelime_yolu)))
                print(f"kelime hizalama: harflerin %{oran}'i eşleşti")
            zm.kaydet(self.obekler, onbellek)
        # bölüm kesim noktaları (ses dosyası zamanı)
        nolar = sorted({o.bolum for o in self.obekler})
        self.kesim = {}
        for b in nolar:
            ilk = min(o.bas for o in self.obekler if o.bolum == b)
            son = max(o.son for o in self.obekler if o.bolum == b)
            self.kesim[b] = [ilk, son]
        for b, b2 in zip(nolar, nolar[1:]):
            orta = (self.kesim[b][1] + self.kesim[b2][0]) / 2
            self.kesim[b][1] = orta
            self.kesim[b2][0] = orta
        self.kesim[nolar[0]][0] = 0.0
        self.kesim[nolar[-1]][1] += 0.4
        # bölümlerin video zamanındaki başlangıçları
        bosluk = getattr(self.mod, "BOSLUK", {})
        t = getattr(self.mod, "BASLANGIC", 0.6)
        self.bolum_video = {}
        for b in nolar:
            a, e = self.kesim[b]
            self.bolum_video[b] = (t, t + (e - a))
            t += (e - a) + bosluk.get(b, VARSAYILAN_BOSLUK)
        self.ses_sonu = t
        self.sure = t + getattr(self.mod, "SON_EKRAN", 15.0)

    def v_zaman(self, ses_t: float, bolum: int) -> float:
        a, _ = self.kesim[bolum]
        return self.bolum_video[bolum][0] + (ses_t - a)

    def zt(self, parca: str, son: bool = False, bolum: int | None = None) -> float:
        """Seslendirmede 'parca' metninin söylenmeye başladığı (son=True: bittiği) video anı."""
        for o in self.obekler:
            if bolum is not None and o.bolum != bolum:
                continue
            i = o.metin.find(parca)
            if i >= 0:
                k = i + len(parca) if son else i
                return self.v_zaman(zm.obek_ici_zaman(o, k), o.bolum)
        if bolum is not None:
            return self.zt(parca, son, None)
        # birden çok öbeğe yayılan parça: ilk kelimelerle dene
        kelimeler = parca.split()
        if len(kelimeler) > 1:
            return self.zt(" ".join(kelimeler[:-1]) if not son else " ".join(kelimeler[1:]),
                           son, bolum)
        raise KeyError(f"Seslendirmede bulunamadı: {parca!r}")

    def bolum_bas(self, b: int) -> float:
        return self.bolum_video[b][0]

    def bolum_son(self, b: int) -> float:
        """Bölümün son sözünün bittiği video anı."""
        son = max(o.son for o in self.obekler if o.bolum == b)
        return self.v_zaman(son, b)

    # ------------------------------------------------------------ sahneler
    def _sahneleri_yerlestir(self) -> None:
        for s in self.sahne_listesi:
            if isinstance(s.bas, str):
                s.t0 = max(0.0, self.zt(s.bas, bolum=s.bolum) - s.once)
            else:
                s.t0 = float(s.bas)
        self.sahne_listesi.sort(key=lambda s: s.t0)
        for a, b in zip(self.sahne_listesi, self.sahne_listesi[1:]):
            a.t1 = b.t0
        self.sahne_listesi[-1].t1 = self.sure

    def kare_ciz(self, c, t: float) -> None:
        """Sahneyi çizer; geçişte giden sahne hafifçe büyüyüp solar, gelen sahne
        hafif küçükten yerine oturur (içinden geçiyormuş hissi)."""
        from .cizim import kose_logosu, toz
        L = self.sahne_listesi
        i = max(0, max((k for k, s in enumerate(L) if s.t0 <= t), default=0))
        s = L[i]
        nxt = L[i + 1] if i + 1 < len(L) else None
        a = 0.0
        if nxt and nxt.gecis > 0 and t >= nxt.t0 - nxt.gecis:
            a = (t - (nxt.t0 - nxt.gecis)) / nxt.gecis
            a = a * a * (3 - 2 * a)
        if a > 0:
            c.save()
            _olcekle(c, 1 + 0.05 * a)
            s.ciz(c, t, s)
            c.restore()
            c.saveLayerAlpha(None, int(round(a * 255)))
            _olcekle(c, 0.96 + 0.04 * a)
            nxt.ciz(c, t, nxt)
            c.restore()
        else:
            s.ciz(c, t, s)
        logo = s.logo + ((nxt.logo - s.logo) * a if nxt else 0)
        if self.toz:
            toz(c, t, 0.8)
        if logo > 0:
            kose_logosu(c, 0.7 * logo)

    def kelime_anlari(self, parca: str, bolum: int | None = None) -> list[float]:
        """'parca' içindeki her kelimenin söylenmeye başladığı video anları."""
        for o in self.obekler:
            if bolum is not None and o.bolum != bolum:
                continue
            i = o.metin.find(parca)
            if i < 0:
                continue
            anlar, k = [], i
            for kelime in parca.split():
                j = o.metin.find(kelime, k)
                anlar.append(self.v_zaman(zm.obek_ici_zaman(o, j), o.bolum))
                k = j + len(kelime)
            return anlar
        raise KeyError(f"Seslendirmede bulunamadı: {parca!r}")


def _olcekle(c, o: float) -> None:
    c.translate(W / 2, H / 2)
    c.scale(o, o)
    c.translate(-W / 2, -H / 2)


def _modul_yukle(yol: str):
    spec = importlib.util.spec_from_file_location(f"sahneler_{abs(hash(yol))}", yol)
    mod = importlib.util.module_from_spec(spec)
    sys.path.insert(0, os.path.dirname(yol))
    spec.loader.exec_module(mod)
    return mod


# ---------------------------------------------------------------- kare üretimi


def _isci(args):
    klasor, k0, k1, cikti, crf = args
    import skia
    v = Video(klasor)
    dizi = np.zeros((H, W, 4), np.uint8)
    yuzey = skia.Surface(dizi)
    c = yuzey.getCanvas()
    ff = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}",
         "-r", str(FPS), "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv",
         "-c:v", "libx264", "-preset", "medium", "-crf", str(crf), "-tune", "animation",
         "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709",
         "-color_trc", "bt709", "-g", str(FPS * 2), cikti],
        stdin=subprocess.PIPE)
    for k in range(k0, k1):
        c.clear(renk(ZEMIN))
        v.kare_ciz(c, k / FPS)
        yuzey.flushAndSubmit()
        ff.stdin.write(dizi.tobytes())
    ff.stdin.close()
    if ff.wait() != 0:
        raise RuntimeError("ffmpeg kodlama hatası")
    return cikti


def goruntu_uret(klasor: str, t0: float, t1: float, cikti: str, isci: int = 4,
                 crf: int = 19) -> None:
    k0, k1 = int(round(t0 * FPS)), int(round(t1 * FPS))
    gecici = cikti + ".parcalar"
    os.makedirs(gecici, exist_ok=True)
    # parçaları küçük tut ki işçiler dengeli dolsun
    adim = max(FPS * 4, (k1 - k0) // (isci * 6) + 1)
    isler = [(klasor, a, min(k1, a + adim), os.path.join(gecici, f"{a:07d}.mp4"), crf)
             for a in range(k0, k1, adim)]
    bas = time.time()
    ctx = mp.get_context("spawn")
    with ctx.Pool(isci) as havuz:
        for i, _ in enumerate(havuz.imap(_isci, isler), 1):
            gecen = time.time() - bas
            print(f"  görüntü {i}/{len(isler)}  ({gecen:.0f} sn)", flush=True)
    liste = os.path.join(gecici, "liste.txt")
    with open(liste, "w") as f:
        for _, _, _, yol, _ in isler:
            f.write(f"file '{yol}'\n")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", liste,
                    "-c", "copy", cikti], check=True)
    for _, _, _, yol, _ in isler:
        os.remove(yol)
    os.remove(liste)
    os.rmdir(gecici)


def kare_png(klasor: str, t: float, cikti: str) -> None:
    """Tek kare önizleme."""
    import skia
    v = Video(klasor)
    dizi = np.zeros((H, W, 4), np.uint8)
    yuzey = skia.Surface(dizi)
    c = yuzey.getCanvas()
    c.clear(renk(ZEMIN))
    v.kare_ciz(c, t)
    yuzey.makeImageSnapshot().save(cikti)


_ = math
