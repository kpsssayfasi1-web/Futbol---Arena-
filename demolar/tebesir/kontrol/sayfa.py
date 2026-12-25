"""Denetim raporunu telefonda okunan Türkçe bir sayfaya çevirir. Kullanım: python sayfa.py senaryo.py rapor.json cikti.html"""
import json
import sys
from html import escape
from pathlib import Path

from kontrol_ortak import senaryo_oku

BICIM = """:root{color-scheme:light}*{box-sizing:border-box}body{margin:0;background:#faf4e6;color:#22252b;font:17px/1.55 system-ui,sans-serif}
main{max-width:760px;margin:auto;padding:20px 16px 60px}h1{font-size:1.6rem;line-height:1.25;margin:.2em 0}h2{font-size:1.25rem;margin:2em 0 .3em;color:#1d4f91}
.tahta{background:#fff;border-left:4px solid #d9822b;padding:10px 14px;margin:.6em 0 1em;font-size:.95rem}.c{padding:12px 0;border-top:1px solid #e3d9c2}
.tr{font-weight:600}.en{color:#3d4350}.b{color:#6a6f7a;font-size:.88rem}.k{font-size:.8rem;color:#6a6f7a}.k a{color:#1d4f91}.n{font-size:.85rem;color:#9a4a00}ul{padding-left:1.2em}"""


def cumle_html(r: dict, kaynaklar: dict) -> str:
    adlar = [f'<a href="{escape(kaynaklar[k][1])}">{escape(k)}</a>' if k in kaynaklar
             else {"HESAP": "kendi hesabımız", "YORUM": "anlatım"}[k] for k in r["kaynak"]]
    notu = f'<div class="n">Araç uyarısı incelendi: {escape(r["gerekce"])}</div>' if r["sorun"] else ""
    return (f'<div class="c"><div class="tr">{escape(r["tr"])}</div><div class="en" lang="en">{escape(r["en"])}</div>'
            f'<div class="b">Bağımsız çeviri: {escape(r["bagimsiz"])}</div><div class="k">{", ".join(adlar)}</div>{notu}</div>')


def sayfa(senaryo, rapor: list[dict]) -> str:
    govde, sira = [], iter(rapor)
    for ad, cizim, cumleler in senaryo.BOLUMLER:
        satirlar = "".join(cumle_html(next(sira), senaryo.KAYNAKLAR) for _ in cumleler)
        govde.append(f'<h2>{escape(ad)}</h2><div class="tahta"><b>Tahtada:</b> {escape(cizim)}</div>{satirlar}')
    kaynak = "".join(f'<li><b>{escape(k)}</b>: <a href="{escape(u)}">{escape(a)}</a></li>' for k, (a, u) in senaryo.KAYNAKLAR.items())
    en, tr = senaryo.BASLIK
    return (f'<!DOCTYPE html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{escape(tr)}</title><style>{BICIM}</style><main><h1>{escape(tr)}</h1><p class="en" lang="en">{escape(en)}</p>'
            f'<p>Kalın yazı benim Türkçem, altındaki videoda okunacak İngilizce. "Bağımsız çeviri" ise ayrı bir programın yalnızca '
            f'İngilizceye bakarak yaptığı çeviri. Makine çevirisi olduğu için dili yer yer bozuk; kalın yazıyla aynı şeyi anlatıyor mu diye bak.</p>'
            f'{"".join(govde)}<h2>Kaynaklar</h2><ul>{kaynak}</ul></main></html>')


if __name__ == "__main__":
    Path(sys.argv[3]).write_text(sayfa(senaryo_oku(sys.argv[1]), json.loads(Path(sys.argv[2]).read_text())))
