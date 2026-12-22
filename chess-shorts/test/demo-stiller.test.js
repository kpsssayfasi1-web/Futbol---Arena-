// Stil demolarının hikâyesi gerçek kurallarla uyuşuyor mu?
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const { Chess } = require('chess.js');
const J = JSON.parse(fs.readFileSync(path.join(__dirname, '../scripts/gecerken-mat.json'), 'utf8'));
const load = async () => ({ h: await import('../demo-stiller/hikaye.mjs'), a: await import('../demo-stiller/altyazi.mjs'), u: await import('../demo-sinema/util.mjs') });
const kare = (p) => 'abcdefgh'[Math.round(p[0] + 3.5)] + (Math.round(3.5 - p[2]) + 1);
test('konum senaryodaki konumla aynı, hamleler tek yasal cevapla mata gidiyor', async () => {
  const { h } = await load(); assert.strictEqual(J.fen.split(' ')[0], h.FEN);
  const c = new Chess(J.fen); c.move('Bb3+'); assert.deepStrictEqual(c.moves(), ['d5']); c.move('d5'); const d = new Chess(c.fen()); d.move('Bxd5+'); assert.ok(!d.isCheckmate()); assert.ok(d.moves().includes('cxd5')); const m = c.move('exd6'); assert.ok(m.flags.includes('e')); assert.ok(c.isCheckmate());
});
test('taşlar doğru anda doğru karede', async () => {
  const { h: { state, T } } = await load(); const q = (t) => { const s = state(t); return [kare(s.B), kare(s.pd), kare(s.pe), s.dead]; };
  assert.deepStrictEqual(q(0), ['b3', 'd7', 'e5', false]); assert.deepStrictEqual(q(T.hmat), ['b3', 'd5', 'd6', true]); // kanca: son konum
  assert.deepStrictEqual(q(T.hr1 + 0.05), ['d1', 'd7', 'e5', false]); assert.deepStrictEqual(q(T.sah), ['b3', 'd7', 'e5', false]); assert.deepStrictEqual(q(T.d1), ['b3', 'd5', 'e5', false]);
  assert.deepStrictEqual(q(T.mat), ['b3', 'd5', 'd6', true]); assert.ok(state(T.mat + 0.1).hit > 0.9); assert.ok(state(T.d1 + 1).hit === 0 && state(T.ac - 0.1).hit === 0);
});
test('altyazı sırayla akar ve yalnız senaryodaki cümlelerden oluşur', async () => {
  const { a } = await load(); const w = a.CH.flat(); w.forEach((x, i) => i && assert.ok(x.s >= w[i - 1].e - 0.05)); const say = (n) => J.scenes[n - 1].say.replace(/'/g, '’');
  const metin = w.map((x) => x.w).join(' '); assert.strictEqual(metin, [say(1).split(' Sebebi')[0], say(6), say(7), say(9), say(10).split(' Yeni')[0], 'Şah mat.'].join(' '));
});
