import test from 'node:test'; import assert from 'node:assert/strict'; import { Chess } from 'chess.js'; import * as H from '../hikaye.mjs';
const yer = (s) => { const o = {}; for (const p of H.taslariKur()) { if (p.gone && s >= p.gone.land) continue; const d = H.durus(p, s); o[d.sq] = p.color + p.type; } return o; };
test('her hamle kurallara uygun ve ekrandaki taşlar her hamleden sonra gerçek konumla aynı', () => {
  const c = new Chess(H.FEN); for (const m of H.MOVES) { const r = c.move(m.san); assert.equal(r.from + r.to, m.from + m.to); const b = {}; c.board().flat().filter(Boolean).forEach((p) => { b[p.square] = p.color + p.type; }); assert.deepEqual(yer(m.land + .25), b, m.san); } assert.ok(c.isCheckmate());
});
test('hamleler çakışmaz; mat için duraklama vardır', () => { H.MOVES.forEach((m, i) => { assert.ok(m.land - m.launch >= .5, m.san); if (i) assert.ok(m.launch >= H.MOVES[i - 1].land + .3, m.san); }); });
test('replikler çakışmaz, kelimeler sıralıdır', () => { H.LINES.forEach((l, i) => { if (i) assert.ok(l.at >= H.LINES[i - 1].at + H.LINES[i - 1].sure, l.no); l.words.forEach((w, j) => { assert.ok(w.e > w.s); if (j) assert.ok(w.s >= l.words[j - 1].e - 1e-9); }); }); });
test('hamle boyunca kalkış ve varış kareleri kadrajdadır; kamera siyahın tarafındadır', () => {
  const FOV = 46 * Math.PI / 180; for (const m of H.MOVES) for (const t of [m.launch, (m.launch + m.land) / 2, m.land + .15]) { const c = H.kamera(t), a = c.az * Math.PI / 180, e = c.el * Math.PI / 180; assert.ok(Math.abs(c.az) <= 25);
    const P = [c.x + c.d * Math.cos(e) * Math.sin(a), c.y + c.d * Math.sin(e), c.z + c.d * Math.cos(e) * Math.cos(a)], f = [c.x - P[0], c.y - P[1], c.z - P[2]].map((v) => v / c.d), r = [Math.cos(a), 0, -Math.sin(a)], u = [-Math.sin(e) * Math.sin(a), Math.cos(e), -Math.sin(e) * Math.cos(a)], dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    for (const sq of [m.from, m.to]) { const q = H.XZ(sq), v = [q.x - P[0], -P[1], q.z - P[2]], w = dot(v, f), k = 1 / Math.tan(FOV / 2) / w, X = dot(v, r) * k * 16 / 9, Y = dot(v, u) * k - 2 * c.kay; assert.ok(Math.abs(X) < .93 && Math.abs(Y) < .8, `${m.san} ${sq} t=${t.toFixed(2)} X=${X.toFixed(2)} Y=${Y.toFixed(2)}`); } }
});
