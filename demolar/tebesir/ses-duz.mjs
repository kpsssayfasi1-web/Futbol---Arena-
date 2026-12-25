// duz-demo.js çizim olaylarını ses.py için dışa aktarır.
import fs from 'fs'; import { AYAR, IZ, Z } from './duz-demo.js';
const olay = [];
for (const [ad, izler] of Object.entries(IZ)) { const [a, b] = Z[ad]; const L = izler.reduce((s, i) => s + i.boy, 0); let v = 0;
  for (const i of izler) { if (i.boy > 5) olay.push([a + (v / L) * (b - a), a + ((v + i.boy) / L) * (b - a), i.w]); v += i.boy; } }
fs.writeFileSync('cikti/olay-duz.json', JSON.stringify({ olay, Z, sure: AYAR.sure, ruzgar: [Z.ruzgar[0] - 0.2, Z.silgi[0] + 0.2], su: [Z.su[0], Z.silgi[0] + 0.5], bat: [Z.bat[0] + 1, Z.bat[1] + 0.2] }));
