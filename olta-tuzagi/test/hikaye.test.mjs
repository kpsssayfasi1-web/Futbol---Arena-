import test from 'node:test'; import assert from 'node:assert/strict'; import { Chess } from 'chess.js'; import * as THREE from 'three';
import * as Y from '../hikaye.mjs';
const YAYIN = 'Ng4 h3 h5 hxg4 hxg4 Ne1 Qh4 f4 g3 Qh5 Qxh5 Bxc6 Qh1#'; // yayınlanan Short'un hamleleri

test('hamleler kurallı, yayınlanan videoyla aynı ve sonu mat', () => {
  const g = new Chess(Y.FEN); Y.MOVES.forEach((m) => { assert.equal(+g.fen().split(' ')[5], m.no, m.san); const r = g.move({ from: m.from, to: m.to }); assert.equal(r.san, m.san); assert.equal(r.color, m.side); assert.equal(!!r.captured, !!m.takes); });
  assert.ok(g.isCheckmate()); assert.equal(Y.MOVES.map((m) => m.san).join(' '), YAYIN); assert.equal(Y.MATE.no - Y.MOVES[0].no, 6); // "6 hamle önce"
});
test('mat açıklaması doğru: h8 kalesi olmadan mat değil, kale hiç oynamadı', () => {
  const g = new Chess(Y.FEN); Y.MOVES.forEach((m) => g.move({ from: m.from, to: m.to })); ['f2', 'h2', 'h1'].forEach((q) => assert.ok(g.isAttacked(q, 'b'), q)); const k = new Chess(g.fen()); k.remove('h8'); assert.ok(!k.isCheckmate()); assert.ok(!Y.MOVES.some((m) => m.from === 'h8'));
});
test('başlangıç 4.O-O sonrasıdır; taşlar doğru karelere iner', () => {
  const g = new Chess(); ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'Nf6', 'O-O'].forEach((x) => g.move(x)); assert.equal(g.fen().split(' ').slice(0, 3).join(' '), Y.FEN.split(' ').slice(0, 3).join(' '));
  const son = new Chess(Y.FEN); Y.MOVES.forEach((m) => son.move({ from: m.from, to: m.to })); Y.buildPieces(Y.FEN).filter((p) => !p.gone).forEach((p) => { const q = Y.pose(p, Y.T), sq = Y.SQUARES.find((k) => Math.hypot(Y.XZ(k).x - q.x, Y.XZ(k).z - q.z) < 0.01), t = son.get(sq); assert.ok(t && t.type === p.type && t.color === p.color, `${p.type} ${sq}`); });
});
test('süre 15-20 sn; replikler çakışmaz; çekimler sıralı ve renkler tanımlı', () => {
  assert.ok(Y.T >= 15 && Y.T <= 20); Y.LINES.forEach((l, i) => assert.ok(l.at + l.src[2] <= (Y.LINES[i + 1]?.at ?? Y.T) + 0.05, `replik ${i + 1}`)); Y.CEKIM.forEach((c, i) => { assert.ok(Y.SETLER[c.set]); if (i) assert.ok(c.at - Y.CEKIM[i - 1].at > 0.7, `çekim ${i} çok kısa`); });
});
test('parlak flaş yok: saniyede en çok 3 renk değişimi', () => { const d = Y.CEKIM.filter((c, i) => i && c.set !== Y.CEKIM[i - 1].set).map((c) => c.at); d.forEach((t) => assert.ok(d.filter((q) => q >= t && q < t + 1).length <= 3)); });
test('kareler ve kamera her an sonlu; çekim içinde sıçrama yok', () => {
  let once = null; for (let t = 0; t < Y.T; t += 1 / 60) { const s = Y.storyTime(t), k = Y.kamera(t); Object.values(Y.squares(s)).flat().forEach((v) => assert.ok(Number.isFinite(v) && Math.abs(v) <= 1)); ['x', 'y', 'z', 'd', 'az', 'el'].forEach((q) => assert.ok(Number.isFinite(k[q]))); assert.ok(Y.hat(s).every(Number.isFinite)); if (once && once.no === k.no) assert.ok(Math.hypot(k.x - once.x, k.y - once.y, k.z - once.z) < 0.3 && Math.abs(k.az - once.az) < 3, `sıçrama t=${t}`); once = k; }
});
test('önemli kareler kadrajda: her iniş, yem, açılan hat ve finaldeki kale', () => {
  const bak = (t, sq, ad, y = 0.5) => { const p = Y.kamera(t), az = p.az * Math.PI / 180, el = p.el * Math.PI / 180, c = new THREE.PerspectiveCamera(26, 1080 / 1920, 1, 200); c.position.set(p.x + p.d * Math.sin(az) * Math.cos(el), p.y + p.d * Math.sin(el), p.z + p.d * Math.cos(az) * Math.cos(el)); c.lookAt(p.x, p.y, p.z); c.updateMatrixWorld(); c.updateProjectionMatrix(); const q = Y.XZ(sq), v = new THREE.Vector3(q.x, y, q.z).project(c); v.y -= p.kay; assert.ok(Math.abs(v.x) < 0.92 && Math.abs(v.y) < 0.92, `${ad} t=${t} x=${v.x.toFixed(2)} y=${v.y.toFixed(2)}`); };
  Y.MOVES.forEach((m) => bak(m.land, m.to, m.san)); bak(0.33, 'g4', 'açılış'); bak(2.6, 'h1', 'açılış mat'); bak(2.6, 'g1', 'açılış şah'); bak(6, 'g4', 'yem'); bak(10.3, 'h8', 'kale'); bak(11.4, 'h1', 'açık hat'); [17.6, 18.2, 18.9].forEach((t) => ['h8', 'h1', 'g1'].forEach((q) => bak(t, q, 'final ' + q))); bak(19.6, 'g1', 'şah mat'); for (let q = 14; q < 15.6; q += 0.1) ['h4', 'h5', 'h8'].forEach((k) => bak(q, k, 'kuş bakışı ' + k, 0.2));
});
