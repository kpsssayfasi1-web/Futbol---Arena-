// Ses için olay listesi: node olaylar.mjs -> uretim/olay-tam.json, uretim/olay-kisa.json
import fs from 'fs'; import { kur } from './zaman.mjs'; const H = Object.fromEntries(['A', 'B'].map((k) => [k, JSON.parse(fs.readFileSync(`uretim/altin${k}.json`)).hits]));
for (const tam of [true, false]) {
  const K = kur(tam), altin = []; const bit = K.S.at(-1).t0 + K.S.at(-1).donus; let onc = null, i = 0;
  for (let t = 0; t < bit; t += 1 / 480) { const c = K.altinSaat(t); if (c && onc && c[0] === onc[0] && c[1] >= onc[1]) { const h = H[c[0]]; while (i < h.length && h[i][0] <= c[1]) { if (h[i][0] > onc[1]) altin.push([+t.toFixed(4), ...h[i].slice(1)]); i++; } } else i = 0; onc = c; } // saat geri sararken çarpma sesi yok
  const son = K.S.at(-1); fs.writeFileSync(`uretim/olay-${tam ? 'tam' : 'kisa'}.json`, JSON.stringify({ DUR: K.DUR, vo: K.S.map((s) => [s.f, s.t0, s.d]), hamle: K.S.flatMap((s) => s.moves.map((m) => ({ a: s.t0 + m[2], t: s.t0 + m[2] + m[3], tur: m[4], cap: !!m[5] }))), alinan: K.alinan.map((o) => o.t), mat: K.mat.map((m) => m.t), tehdit: K.tehdit.map((o) => o.t), yazi: K.yazi.map((y) => [y.a, y.r]), kesme: K.S.slice(1).map((s) => s.t0), bayrak: K.bayrakT, selam: K.selam, esi: K.esi, terk: K.S.filter((s) => s.ad === 'terk').map((s) => [s.t0, s.t1]), geri: [son.t0 + son.donus, K.DUR], altin }));
}
