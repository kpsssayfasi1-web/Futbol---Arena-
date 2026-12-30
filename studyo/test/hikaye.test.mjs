// Ekranda gösterilen her şey gerçek pozisyonla karşılaştırılır; açıklama çekimlerinde tahtanın tamamı görünür, kamera hiç sıçramaz.
import test from 'node:test';
import assert from 'node:assert';
import { createRequire } from 'node:module';
import * as Y from '../hikaye.mjs';
const { Chess } = createRequire(import.meta.url)('../../chess-shorts/node_modules/chess.js');
const konum = (t) => { const i = t >= Y.PERDE ? 1 : 0, h = Y.HAMLELER.filter((m) => t >= m.in && m.kalk >= Y.PERDELER[i].bas).at(-1); return new Chess(h?.fen ?? Y.PERDELER[i].fen); };

test('her hamle geçerlidir ve sonraki pozisyonu verir', () => {
  for (const h of Y.HAMLELER) { const c = konum(h.kalk), m = c.move(h.san); assert.strictEqual(m.from + m.to, h.a + h.b); assert.strictEqual(c.fen(), h.fen); }
});
test('ekrandaki taşlar gerçek pozisyonla aynı karededir', () => {
  for (const t of [0, 3, 5.9, 7.1, 8.2, 10, 16]) { const c = konum(t), var2 = Y.taslarKur(t >= Y.PERDE ? 1 : 0).filter((p) => !(p.gone && t >= p.gone.land)); assert.strictEqual(var2.length, c.board().flat().filter(Boolean).length); for (const p of var2) { const d = Y.pose(p, t), k = 'hgfedcba'[Math.round(d.x + 3.5)] + Math.round(d.z + 4.5), q = c.get(k); assert.ok(q && q.type === p.type && q.color === p.color, `${t}: ${k}`); } }
});
test('saldırı oku rakip taşa, koruma oku kendi taşına gider ve ikisi de gerçektir', () => {
  for (const o of Y.OKLAR) for (const t of [o.bas, Math.min(o.son, Y.T) - 0.05]) { const c = konum(t), a = c.get(o.a), b = c.get(o.b); assert.ok(a && b, `${o.a}-${o.b}`); assert.strictEqual(a.color === b.color, o.tur === 'koru'); assert.ok(c.attackers(o.b, a.color).includes(o.a), `${o.a}-${o.b}`); }
});
test('f7 hesabı: iki taş saldırıyor, yalnız şah koruyor; Vxf7 mat, g6 sonrası mat yok', () => {
  const rakip = (k) => { const p = k.fen().split(' '); p[1] = 'w'; p[3] = '-'; return new Chess(p.join(' ')); }, c = konum(12), h = Y.HESAP.find((q) => q.sal);
  assert.deepStrictEqual(c.attackers('f7', 'w').sort(), ['c4', 'h5']); assert.deepStrictEqual(c.attackers('f7', 'b'), ['e8']); assert.strictEqual(h.sal.length, 2); assert.strictEqual(h.koru.length, 1);
  const m = rakip(c); m.move('Qxf7'); assert.ok(m.isCheckmate()); assert.ok(!rakip(konum(16)).moves().some((x) => x.includes('#')));
});
for (const [ad, K] of Object.entries(Y.KADRAJ)) {
  test(`${ad}: açıklama sırasında 64 karenin hepsi görünür, kartın altında kalmaz`, () => {
    for (const [a, b] of [[2.5, 5.8], [9.3, Y.T]]) for (let t = a; t < b; t += 0.1) { const p = Y.kamera(ad, t); for (const x of [-4, 4]) for (const z of [-4, 4]) { const [u, v] = Y.izdusum(K, p, x, 0, z); assert.ok(ad === 'dikey' ? u >= 20 && u <= 1060 && v > 300 && v < 1420 : u >= 510 && u <= 1610 && v > 130 && v < 1075, `${t.toFixed(1)}: ${u | 0},${v | 0}`); } }
  });
  test(`${ad}: kamera sıçramaz ve taşların içinden geçmez`, () => {
    for (let t = 0; t < Y.T; t += 1 / 60) { const p = Y.kamera(ad, t), g = Y.goz(p); assert.ok(g[1] > 1.75 || Math.max(Math.abs(g[0]), Math.abs(g[2])) > 4.4, `${t.toFixed(2)}: ${g.map((v) => v.toFixed(2))}`); if (t > 0) { const o = Y.goz(Y.kamera(ad, t - 1 / 60)); assert.ok(Math.hypot(g[0] - o[0], g[1] - o[1], g[2] - o[2]) < 0.6, `${t.toFixed(2)} sıçrama`); } }
  });
}
test('hamle: taş yolundan sapmaz, dikleşerek iner, indiği an durur; kare başına hareketi yumuşaktır', () => {
  for (const m of Y.MOVES) { const p = Y.taslarKur(m.perde).find((q) => q.moves.includes(m)), son = Y.pose(p, m.land - 1e-4), B = Y.XZ(m.to); assert.ok(Math.hypot(son.x - B.x, son.y, son.z - B.z) < 0.02 && Math.abs(son.lean) < 0.01, m.san); let o = Y.pose(p, m.launch); for (let s = m.launch; s < m.land; s += 1 / 240) { const q = Y.pose(p, s); assert.ok(q.y >= -0.001, `${m.san} tahtaya gömülüyor`); assert.ok(Math.hypot(q.x - o.x, q.y - o.y, q.z - o.z) < 0.16, `${m.san} sıçrama`); o = q; } }
});
test('başa dönüş: her taş sonunda başlangıç karesindedir', () => { for (const p of Y.taslarKur(1)) { const q = Y.pose(p, Y.PERDE + Y.DIZIL), B = Y.XZ(p.home); assert.ok(Math.hypot(q.x - B.x, q.y, q.z - B.z) < 0.01, p.home); } });
