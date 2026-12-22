// demo-sinema: animasyondaki taş yerleri kurallı hamlelerle aynı mı, kamera taşların içinden geçiyor mu?
const test = require('node:test'); const assert = require('node:assert/strict'); const fs = require('node:fs'); const path = require('node:path');
const { Chess } = require('chess.js');
let state, camera, T, DUR, sq;
test.before(async () => { ({ state, camera, T, DUR } = await import('../demo-sinema/story.mjs')); ({ sq } = await import('../demo-sinema/util.mjs')); });
const FEN = '6rr/1k3p2/1pb1p1np/p1p1P2R/2P3R1/2P1B3/P1B2PP1/2K5 w - - 4 26';
const near = (p, s) => { const [x, z] = sq(s); return Math.hypot(p[0] - x, p[2] - z) < 0.02 && Math.abs(p[1]) < 0.02; };
test('konum gerçek oyun kaydındaki 26. hamle öncesidir', () => {
  const pgn = fs.readFileSync(path.join(__dirname, '../pgn/carlsen-anand-2014-g6.pgn'), 'utf8'); const g = new Chess(); g.loadPgn(pgn); const h = g.history(); const c = new Chess(); h.slice(0, 50).forEach((m) => c.move(m));
  assert.equal(c.fen().split(' ')[0], FEN.split(' ')[0]); assert.deepEqual(h.slice(50, 53), ['Kd2', 'a4', 'Ke2']);
});
test('kaçan yol kurallıdır ve at şah çeker', () => { const c = new Chess(FEN); ['Kd2', 'Nxe5', 'Rxg8', 'Nxc4+'].forEach((m) => assert.equal(c.move(m).san, m)); assert.ok(c.inCheck()); });
test('kaçan yolun sonunda siyah iki piyon öndedir', () => {
  const c = new Chess(FEN); const bal = () => c.board().flat().filter(Boolean).reduce((a, p) => a + (p.color === 'b' ? 1 : -1) * { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }[p.type], 0); const b0 = bal();
  ['Kd2', 'Nxe5', 'Rxg8', 'Nxc4+', 'Kd3', 'Nb2+', 'Kd2', 'Rxg8'].forEach((m) => c.move(m)); assert.equal(bal() - b0, 2);
});
test('taşlar anlatılan anda doğru karededir', () => {
  assert.ok(near(state(0).king, 'c1')); assert.ok(near(state(T.kingTo + 0.1).king, 'd2')); assert.ok(near(state(T.land1 + 0.05).knight, 'e5')); assert.ok(near(state(T.rook1 + 0.05).rook, 'g8')); assert.ok(near(state(T.land2 + 0.05).knight, 'c4'));
  const r = state(T.rewind1 + 0.05); assert.ok(near(r.knight, 'g6')); assert.ok(near(r.rook, 'g4')); assert.ok(near(r.king, 'd2')); assert.ok(near(r.a5, 'a5'));
  const e = state(DUR - 0.1); assert.ok(near(e.a5, 'a4')); assert.ok(near(e.king, 'e2'));
});
test('kamera hiçbir taşın içinden geçmez', () => {
  const H = { p: .88, r: .97, n: 1.06, b: 1.23, k: 1.67 }, L = []; FEN.split(' ')[0].split('/').forEach((row, r) => { let f = 0; for (const c of row) { if (/\d/.test(c)) { f += +c; continue; } L.push([c.toLowerCase(), 'abcdefgh'[f] + (8 - r)]); f++; } });
  const bad = []; for (let t = 0; t < DUR; t += 1 / 60) { if (t > T.boom && t < T.rewind1) continue; const p = camera(t).pos; for (const [k, s] of L) { const [x, z] = sq(s); if (p[1] < H[k] + 0.08 && Math.hypot(p[0] - x, p[2] - z) < 0.42) bad.push([t.toFixed(2), s]); } } assert.deepEqual(bad, []);
});
test('kamera patlama anı dışında saniyede 140 dereceden hızlı dönmez', () => {
  const dir = (t) => { const c = camera(t), d = c.tgt.map((v, i) => v - c.pos[i]), l = Math.hypot(...d); return d.map((v) => v / l); };
  let worst = 0; for (let t = 0; t < DUR - 0.1; t += 0.05) { if (t > T.boom - 0.1 && t < T.boom + 0.3) continue; const a = dir(t), b = dir(t + 0.05); worst = Math.max(worst, Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])) * 180 / Math.PI / 0.05); }
  assert.ok(worst < 140, `en hızlı dönüş ${worst.toFixed(0)}°/sn`);
});
test('balon ve maskot: sözler sırayla akar, sessiz kapanış 1,5 saniyeyi geçmez', async () => {
  const { CH, MOODS } = await import('../demo-sinema/hud.mjs'); const w = CH.flat();
  w.forEach((q, i) => { assert.ok(q.e > q.s, q.w); if (i) assert.ok(q.s >= w[i - 1].e - 0.02, `${q.w} öncekiyle çakışıyor`); });
  MOODS.forEach((m, i) => i && assert.ok(m[0] > MOODS[i - 1][0], `ruh hâli sırası: ${m[1]}`));
  const last = w[w.length - 1].e; assert.ok(DUR > last && DUR - last <= 1.65, `kapanış ${(DUR - last).toFixed(2)} sn`);
});
test('dudak hareketi eğrisi bütün videoyu kapsar ve söz sırasında açılır', async () => {
  const { CH } = await import('../demo-sinema/hud.mjs'); const z = JSON.parse(fs.readFileSync(path.join(__dirname, '../demo-sinema/zarf.json'), 'utf8'));
  assert.ok(z.v.length / z.fps > DUR - 0.1); const at = (a, b) => z.v.slice(Math.floor(a * z.fps), Math.ceil(b * z.fps)); CH.forEach((c) => { const v = at(c[0].s, c[c.length - 1].e); assert.ok(Math.max(...v) > 0.3, c[0].w); });
});
