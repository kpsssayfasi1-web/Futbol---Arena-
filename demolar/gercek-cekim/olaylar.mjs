// Ses için olay listesi: hamle inişleri, kaymalar, geri sarmalar, sikke çarpmaları (video zamanında)
import fs from 'fs'; import { TAKES, VO, DUR, coinTime, clock, ATT, ATT2 } from './story.mjs';
const moves = TAKES.flatMap((k) => k.moves.map((m) => ({ t: m[2] + m[3], d: m[3], style: m[4], cap: !!m[5] }))), rew = TAKES.map((k) => [k.t1, k.rw]);
const { hits } = JSON.parse(fs.readFileSync(new URL('./uretim/altin.json', import.meta.url))), coins = [];
for (const [a, z] of [[0, TAKES[0].t1], [TAKES[3].t0, TAKES[3].t1]]) { let i = 0; const H = hits.filter((h) => h[0] >= coinTime(a)); for (let t = a; t < z; t += 1 / 480) { const c = coinTime(t); while (i < H.length && H[i][0] <= c) { coins.push([+t.toFixed(4), H[i][1], H[i][2], H[i][3], H[i][4]]); i++; } } }
void clock; fs.writeFileSync(new URL('./uretim/olaylar.json', import.meta.url), JSON.stringify({ DUR, VO, moves, rew, coins, nudge: [...ATT, ...ATT2].map((a) => a[1]) })); console.log(moves.length, 'hamle', coins.length, 'sikke sesi');
