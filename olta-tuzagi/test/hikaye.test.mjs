import test from 'node:test'; import assert from 'node:assert/strict'; import { execFileSync } from 'node:child_process'; import { Chess } from 'chess.js'; import * as THREE from 'three';
import * as Y from '../hikaye.mjs'; import { ISARETLER } from '../isaretler.mjs';
const YAZI_ALTI = 575, SON = Y.T - 1e-3, TUR = { p: 'PİYON', n: 'AT', b: 'FİL', r: 'KALE', q: 'VEZİR', k: 'ŞAH' };
const cam = new THREE.PerspectiveCamera(Y.FOV, 1080 / 1920, 1, 200), v = new THREE.Vector3();
function bak(t) { const p = Y.kamera(t), az = p.az * Math.PI / 180, el = p.el * Math.PI / 180; cam.position.set(p.x + p.d * Math.sin(az) * Math.cos(el), p.y + p.d * Math.sin(el), p.z + p.d * Math.cos(az) * Math.cos(el)); cam.lookAt(p.x, p.y, p.z); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); return (x, y, z) => { v.set(x, y, z).project(cam); return [540 * (1 + v.x), 960 * (1 - v.y + p.kay)]; }; }
const yerde = (t, sq) => { const q = Y.XZ(sq); return bak(t)(q.x, 0, q.z); };

test('hamleler kurallı, doğru numaralı ve sonu mat', () => {
  const g = new Chess(Y.FEN); Y.MOVES.forEach((m, i) => { assert.equal(+g.fen().split(' ')[5], m.no, m.san); const r = g.move({ from: m.from, to: m.to }); assert.equal(r.san, m.san); assert.equal(r.color, m.side); assert.equal(!!r.captured, !!m.takes); assert.equal(Y.HAMLE_AD[i].yazi, `${TUR[r.piece]} ${m.to}`); assert.equal(Y.HAMLE_AD[i].kim, r.color === 'b' ? 'sen' : 'rakip'); });
  assert.ok(g.isCheckmate()); g.remove('h8'); assert.ok(!g.isCheckmate(), 'mat h8 kalesine dayanıyor');
});
test('"MAT TEHDİDİ" doğru: vezir h4e gelince Qh1 tek hamlede mat', () => { const g = new Chess(Y.FEN); Y.MOVES.slice(0, 7).forEach((m) => g.move(m.san)); const k = new Chess(g.fen().replace(' w ', ' b ')); assert.equal(k.move('Qh1').san, 'Qh1#'); });
test('oklar konumdan hesaplanmış ve güncel', () => { execFileSync('python3', ['isaret.py', '--denetle'], { cwd: new URL('..', import.meta.url) }); assert.deepEqual(ISARETLER.map((i) => i.ok[0].join('')), ['h3g4', 'h5g4', 'g4f3', 'h4h1', 'h8h1']); });
test('taşlar doğru karelerde biter, inince dimdik durur, yol boyunca sıçramaz', () => {
  const g = new Chess(Y.FEN); Y.MOVES.forEach((m) => g.move(m.san)); Y.buildPieces(Y.FEN).forEach((p) => { if (!p.gone) { const t = g.get(Y.squareAt(p, 99)); assert.ok(t && t.type === p.type && t.color === p.color); } let o = Y.pose(p, 0); for (let s = 0; s < Y.T; s += 1 / 60) { const q = Y.pose(p, s); assert.ok(Math.hypot(q.x - o.x, q.y - o.y, q.z - o.z) < 0.5, `${p.type}${p.home} ${s.toFixed(2)}`); if (!q.air) assert.ok(q.y === 0 && q.lean === 0); o = q; } });
});
test('her hamlenin iki karesi de hamle boyunca kadrajda ve yazının altında', () => {
  Y.MOVES.forEach((m) => { for (let t = m.launch - 0.1; t < m.land + 0.1; t += 0.05) for (const q of t < m.launch + 0.3 * (m.land - m.launch) ? [m.from, m.to] : [m.to]) { const [x, y] = yerde(Math.max(0, t), q); assert.ok(x > 40 && x < 1040 && y > YAZI_ALTI && y < 1700, `${m.san} ${q} t=${t.toFixed(2)} ${x | 0},${y | 0}`); } });
});
test('duvardaki yazıya hiçbir duran taş değmez', () => {
  const L = Y.buildPieces(Y.FEN), kotu = new Map(); for (let t = 0; t < SON; t += 0.1) { const w = Y.SOZLER.find((q) => t >= q.at && t < q.son); if (!w) continue; const p2 = bak(t); L.forEach((p) => { if (p.gone && t >= Y.gidis(p.gone)) return; const q = Y.pose(p, t); if (q.air) return; const [x, y] = p2(q.x, Y.heightOf(p), q.z); if (x > 40 && x < 1000 && y > 0 && y < YAZI_ALTI) { const k = `${w.soz}: ${p.color}${p.type}`; kotu.set(k, `${(kotu.get(k) ?? '').split(' … ')[0] || t.toFixed(1)} … ${t.toFixed(1)} y=${y | 0} x=${x | 0}`); } }); } assert.deepEqual([...kotu], []);
});
test('h8 kalesi ve h1, "AÇIK HAT" ile "KALE" yazarken kadrajda', () => { Y.SOZLER.filter((w) => ['AÇIK HAT', 'KALE'].includes(w.soz)).forEach((w) => { for (let t = w.at + 0.5; t < w.son - 0.35; t += 0.1) for (const q of ['h8', 'h1', 'g1']) { const [x, y] = yerde(t, q); assert.ok(x > 60 && x < 1020 && y < 1760, `${w.soz} ${q} ${t.toFixed(1)} ${x | 0},${y | 0}`); } }); });
test('kamera hep siyahın tarafında, akıcı; bütün tahta sık sık görünür', () => {
  let o = Y.kamera(0), ov = null, tam = 0, n = 0; for (let t = 1 / 60; t < SON; t += 1 / 60) { const k = Y.kamera(t), h = Math.hypot((k.az - o.az) / 20, (k.el - o.el) / 20, Math.log(k.d / o.d) * 2); assert.ok(Math.abs(k.az) < 45); assert.ok(h < 0.09, `hızlı kamera ${t.toFixed(2)} ${h.toFixed(3)}`); if (ov !== null) assert.ok(Math.abs(h - ov) < 0.012, `kamera sıçraması ${t.toFixed(2)}`); ov = h; o = k; n++; if (['a1', 'h1', 'a8', 'h8'].every((q) => { const [x] = yerde(t, q); return x > 30 && x < 1050; })) tam++; } assert.ok(tam / n > 0.25, `bütün tahta ${(100 * tam / n) | 0}%`); console.log(`bütün tahta: %${(100 * tam / n) | 0}`);
});
test('sesler sığar, yazılar çakışmaz, hamlelerin ardından duruş var', () => {
  Y.LINES.forEach((l, i) => assert.ok(l.at + l.src[2] <= (Y.LINES[i + 1]?.at ?? Y.T) + 0.05, `replik ${i + 1}`)); Y.SOZLER.forEach((w, i) => assert.ok(!Y.SOZLER[i + 1] || w.son <= Y.SOZLER[i + 1].at + 1e-6, w.soz)); Y.MOVES.forEach((m, i) => { assert.ok(m.land - m.launch >= 0.45); assert.ok((Y.MOVES[i + 1]?.launch ?? Y.T) - m.land >= 0.9, m.san); });
});
