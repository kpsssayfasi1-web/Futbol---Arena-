// Ekranda gösterilen her şey gerçek pozisyonla karşılaştırılır; tahta her stilde her an kadrajda kalır.
import test from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as Y from '../hikaye.mjs';
const { Chess } = createRequire(import.meta.url)('../../chess-shorts/node_modules/chess.js');
const konum = (t) => new Chess(Y.HAMLELER.filter((h) => t >= h.in).at(-1)?.fen ?? Y.FEN);

test('saldırı oku rakip taşa, koruma oku kendi taşına gider ve ikisi de gerçektir', () => {
  for (const o of Y.OKLAR) for (const t of [o.bas, Math.min(o.son, Y.SON) - 0.05]) { const c = konum(t), a = c.get(o.a), b = c.get(o.b); assert.ok(a && b, `${o.a}-${o.b}`); assert.strictEqual(a.color === b.color, o.tur === 'koru'); assert.ok(c.attackers(o.b, a.color).includes(o.a), `${o.a}-${o.b}`); }
});
test('f7 hesabı: iki taş saldırıyor, yalnız şah koruyor; Vxf7 mat, g6 sonrası mat yok', () => {
  const c = konum(12), rakip = (k) => { const p = k.fen().split(' '); p[1] = 'w'; p[3] = '-'; return new Chess(p.join(' ')); }, h = Y.HESAP.find((q) => q.sal);
  assert.deepStrictEqual(c.attackers('f7', 'w').sort(), ['c4', 'h5']); assert.deepStrictEqual(c.attackers('f7', 'b'), ['e8']); assert.strictEqual(h.sal.length, 2); assert.strictEqual(h.koru.length, 1);
  const m = rakip(c); m.move('Qxf7'); assert.ok(m.isCheckmate()); assert.ok(!rakip(konum(16)).moves().some((x) => x.includes('#')));
});
test('tahtanın 64 karesi her stilde ve her an ekranda, alttaki kartın üstünde', () => {
  const s = readFileSync(new URL('../stiller.mjs', import.meta.url), 'utf8'), kam = [...s.matchAll(/kamera: (\{.*?\]\] \})/g)].map((m) => Function('BAS', `return ${m[1]}`)(Y.BAS)); assert.strictEqual(kam.length, 3);
  for (const K of kam) for (let t = Y.BAS; t < Y.SON; t += 0.2) { const p = Y.kamera(t, K); for (const x of [-4, 4]) for (const z of [-4, 4]) { const [a, b] = Y.ekranda(p, x, 0, z); assert.ok(a >= 0 && a <= 1080 && b > 480 && b < 1400, `${t}: ${a | 0},${b | 0}`); } }
});
