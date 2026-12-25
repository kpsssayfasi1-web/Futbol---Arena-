"""Araştırmayı, iskeleti ve senaryoyu telefonda okunan tek sayfada toplar.
Kullanım: python sayfa.py senaryo.py rapor.json sure.json cikti.html"""
import json
import sys
from html import escape
from itertools import accumulate
from pathlib import Path

import markdown

from kontrol_ortak import senaryo_oku

YAPI = Path(__file__).parent.parent / "YAPI.md"
ETIKET = {"HESAP": "kendi hesabımız", "YORUM": "anlatım"}
BICIM = """:root{color-scheme:light}*{box-sizing:border-box}body{margin:0;background:#faf4e6;color:#22252b;font:17px/1.6 system-ui,sans-serif}
main{max-width:760px;margin:auto;padding:20px 16px 60px}h1{font-size:1.7rem;line-height:1.25;margin:.2em 0;text-wrap:balance}h2{font-size:1.3rem;margin:2em 0 .3em;color:#1d4f91}
a{color:#1d4f91}nav{display:flex;flex-wrap:wrap;gap:8px 18px;margin:1em 0}.kutu{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:.95rem}
td,th{text-align:left;vertical-align:top;padding:9px 8px;border-top:1px solid #e3d9c2}.z{white-space:nowrap;font-variant-numeric:tabular-nums;color:#9a4a00;font-weight:600}
.tahta{background:#fff;border-left:4px solid #d9822b;padding:10px 14px;margin:.6em 0 1em;font-size:.95rem}.gorev{color:#555b67;margin:.2em 0}
.c{margin:.75em 0}details{font-size:.85rem;color:#555b67}summary{cursor:pointer}q{font-style:italic}ul,ol{padding-left:1.3em}"""


def zaman(saniye: float) -> str:
    return f"{int(saniye) // 60}:{int(saniye) % 60:02d}"


def dayanak_html(dayanaklar: list, kaynaklar: dict) -> str:
    alintilar = [d for d in dayanaklar if isinstance(d, list)]
    if not alintilar:
        return f'<details><summary>{ETIKET["HESAP"]}</summary>Sayı, hesap dosyasında yeniden hesaplandı.</details>' if "HESAP" in dayanaklar else ""
    adlar = ", ".join(dict.fromkeys(kaynaklar[k][0] for k, _ in alintilar))
    ic = "".join(f'<div><a href="{escape(kaynaklar[k][1])}">{escape(kaynaklar[k][0])}</a>: <q>{escape(a)}</q></div>' for k, a in alintilar)
    return f"<details><summary>Kaynak: {escape(adlar)}</summary>{ic}</details>"


def dokum(satirlar: list[dict], kaynaklar: dict) -> str:
    """Her cümle, altında dayandığı kaynakla."""
    return "".join(f'<div class="c">{escape(r["metin"])}{dayanak_html(r["dayanak"], kaynaklar)}</div>' for r in satirlar)


def bolum_html(cizim: str, adimlar: list | None, satirlar: list[dict], kaynaklar: dict) -> str:
    """Adımları olan senaryo akıcı paragraflarla, eskiler cümle cümle gösterilir."""
    if not adimlar:
        return f'<div class="tahta"><b>Tahtada:</b> {escape(cizim)}</div>{dokum(satirlar, kaynaklar)}'
    sira = iter(satirlar)
    paragraflar = "".join(f'<div class="tahta"><b>Tahtada:</b> {escape(gorunen)}</div><p>{" ".join(escape(next(sira)["metin"]) for _ in cumleler)}</p>'
                          for gorunen, cumleler in adimlar)
    return f'{paragraflar}<details><summary>Bu bölümün kaynakları</summary>{dokum(satirlar, kaynaklar)}</details>'


def sayfa(senaryo, rapor: list[dict], sureler: list[float]) -> str:
    baslar, sira = [0.0, *accumulate(sureler)], iter(rapor)
    iskelet = "".join(f'<tr><td class="z">{zaman(b)}</td><td><b><a href="#b{i}">{escape(ad)}</a></b><br>{escape(gorev)}</td></tr>'
                      for i, (b, (ad, gorev, *_)) in enumerate(zip(baslar, senaryo.BOLUMLER)))
    metin = ""
    adimlar = [a for *_, a in getattr(senaryo, "ADIMLAR", [])]
    for i, (ad, _, cizim, cumleler) in enumerate(senaryo.BOLUMLER):
        govde = bolum_html(cizim, adimlar[i] if adimlar else None, [next(sira) for _ in cumleler], senaryo.KAYNAKLAR)
        metin += f'<h2 id="b{i}"><span class="z">{zaman(baslar[i])}</span> {escape(ad)}</h2>{govde}'
    kaynak = "".join(f'<li><a href="{escape(v[1])}">{escape(v[0])}</a></li>' for v in senaryo.KAYNAKLAR.values())
    arastirma = YAPI.parent / getattr(senaryo, "ARASTIRMA", YAPI.name)
    adaylar = "".join(f"<li>{escape(a)}</li>" for a in senaryo.BASLIK_ADAYLARI)
    yapi = markdown.markdown(arastirma.read_text().split("\n", 1)[1], extensions=["tables"]).replace("<table>", '<div class="kutu"><table>').replace("</table>", "</table></div>")
    return (f'<!DOCTYPE html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{escape(senaryo.BASLIK)}</title><style>{BICIM}</style><main><h1>{escape(senaryo.BASLIK)}</h1>'
            f'<p>Süre: yaklaşık {round(baslar[-1] / 60)} dakika. Metni bilgisayara okutup ölçtüm, çizim beklemeleri buna eklenecek.</p>'
            f'<nav><a href="#senaryo">Senaryo</a><a href="#iskelet">Bölümler</a><a href="#arastirma">Araştırma</a><a href="#kaynaklar">Kaynaklar</a></nav>'
            f'<h2 id="senaryo">Senaryo</h2>'
            f'<p>Kaynak satırına dokununca cümlelerin dayandığı özgün metin açılır. Kaynağı olmayan cümleler anlatımdır, bilgi iddiası taşımaz.</p>{metin}'
            f'<h2 id="iskelet">Bölümler ne işe yarıyor?</h2><table>{iskelet}</table>'
            f'<h2>Diğer başlık önerileri</h2><ul>{adaylar}</ul><div id="arastirma">{yapi}</div>'
            f'<h2 id="kaynaklar">Videonun bilgi kaynakları</h2><ul>{kaynak}</ul></main></html>')


if __name__ == "__main__":
    rapor, sureler = (json.loads(Path(p).read_text()) for p in sys.argv[2:4])
    Path(sys.argv[4]).write_text(sayfa(senaryo_oku(sys.argv[1]), rapor, sureler))
