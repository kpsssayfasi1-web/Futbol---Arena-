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
  const son = new Chess(Y.FEN); Y.MOVES.forEach((m) => son.move({ from: m.from, to: m.to })); Y.buildPieces(Y.FEN).filter((p) => !p.gone).forEach((p) => { const q = Y.pose(p, 99), sq = Y.SQUARES.find((k) => Math.hypot(Y.XZ(k).x - q.x, Y.XZ(k).z - q.z) < 0.01), t = son.get(sq); assert.ok(t && t.type === p.type && t.color === p.color, `${p.type} ${sq}`); });
});
test('süre 15-20 sn; replikler çakışmaz', () => { assert.ok(Y.T >= 15 && Y.T <= 20); Y.LINES.forEach((l, i) => assert.ok(l.at + l.src[2] <= (Y.LINES[i + 1]?.at ?? Y.T) + 0.05, `replik ${i + 1}`)); Y.CEKIM.forEach((c) => assert.ok(Y.SETLER[c.set])); });

const OYUN = Y.MOVES.filter((m) => m.land < Y.T), TAS = { n: 'AT', p: 'PİYON', q: 'VEZİR' };
const izdusum = (t, sq, y) => { const p = Y.kamera(t), az = p.az * Math.PI / 180, el = p.el * Math.PI / 180, c = new THREE.PerspectiveCamera(26, 1080 / 1920, 1, 200); c.position.set(p.x + p.d * Math.sin(az) * Math.cos(el), p.y + p.d * Math.sin(el), p.z + p.d * Math.cos(az) * Math.cos(el)); c.lookAt(p.x, p.y, p.z); c.updateMatrixWorld(); c.updateProjectionMatrix(); const q = Y.XZ(sq), v = new THREE.Vector3(q.x, y, q.z).project(c); return [540 * (1 + v.x), 960 * (1 - v.y + p.kay)]; };
test('anlaşılırlık: duvardaki ad ve taraf, oynanan hamleyle birebir aynı', () => {
  const g = new Chess(Y.FEN); OYUN.forEach((m) => { const r = g.move({ from: m.from, to: m.to }), ad = `${TAS[r.piece]} ${m.to}`, w = Y.SOZLER.find((q) => q.soz === ad && q.kim === (m.side === 'b' ? 'sen' : 'rakip') && q.at <= m.launch && q.son > m.launch); assert.ok(w, `${m.san}: duvarda "${ad}" yok`); assert.ok(w.son - w.at >= 0.79, `${ad} okunacak kadar durmuyor`); });
});
test('anlaşılırlık: hamleler tek tek; taş görülecek hızda, sonrasında durulacak zaman var', () => {
  OYUN.forEach((m, i) => { assert.ok(m.land - m.launch >= 0.42, `${m.san} çok hızlı`); const n = OYUN[i + 1]?.launch ?? Y.T; assert.ok(n - m.land >= 0.7, `${m.san} sonrası ${(n - m.land).toFixed(2)} sn`); });
});
test('anlaşılırlık: her hamle tek çekimde; kamera hep siyahın tarafında, tahtanın yönü değişmez', () => {
  OYUN.forEach((m) => { const no = Y.cekimNo(m.launch), bit = Y.CEKIM[no + 1]?.at ?? Y.T; assert.ok(m.launch - Y.CEKIM[no].at >= 0.33, `${m.san} kesmeye çok yakın başlıyor`); assert.ok(bit - m.land >= 0.35, `${m.san} inince hemen kesiliyor`); });
  for (let t = 0; t < Y.T; t += 0.05) assert.ok(Math.abs(Y.kamera(t).az) <= 32, `t=${t}`);
});
test('kalkış ve varış kareleri hamle boyunca kadrajda; yazının ve YouTube düğmelerinin altında kalmaz', () => {
  OYUN.forEach((m) => { for (let t = m.launch - 0.25; t < m.land + 0.35; t += 0.05) [m.from, m.to].filter((q) => q === m.to || t <= m.land).forEach((q) => { const [x, y] = izdusum(t, q, 0); assert.ok(x > 70 && x < 1010 && y > 650 && y < 1560, `${m.san} ${q} t=${t.toFixed(2)} x=${x | 0} y=${y | 0}`); }); });
  [[0.33, 'g4'], [2.6, 'h1'], [2.6, 'g1'], [6.5, 'g4'], [14, 'h8'], [15.5, 'h1'], [15.5, 'h8'], [19.8, 'h4'], [19.8, 'g1'], [19.8, 'h1']].forEach(([t, q]) => { const [x, y] = izdusum(t, q, 0.4); assert.ok(x > 40 && x < 1040 && y > 400 && y < 1650, `${q} t=${t} x=${x | 0} y=${y | 0}`); });
});
test('taş indiği an kıpırtısız durur', () => { const L = Y.buildPieces(Y.FEN); L.forEach((p) => { for (let s = 3.5; s < Y.T; s += 1 / 60) { const q = Y.pose(p, s); if (!q.air) assert.ok(q.y === 0 && q.lean === 0 && Number.isInteger(q.x - 0.5), `${p.type} ${p.home} s=${s}`); } }); });
test('kareler ve kamera her an sonlu; çekim içinde sıçrama yok', () => {
  let once = null; for (let t = 0; t < Y.T; t += 1 / 60) { const s = Y.storyTime(t), k = Y.kamera(t); Object.values(Y.squares(s)).flat().forEach((v) => assert.ok(v >= 0 && v <= 1)); ['x', 'y', 'z', 'd', 'az', 'el'].forEach((q) => assert.ok(Number.isFinite(k[q]))); assert.ok(Y.hat(s).every(Number.isFinite)); if (once && once.no === k.no) assert.ok(Math.hypot(k.x - once.x, k.y - once.y, k.z - once.z, k.d - once.d) < 0.3 && Math.abs(k.az - once.az) < 0.5, `sıçrama t=${t}`); once = k; }
});
