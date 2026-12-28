import test from 'node:test'; import assert from 'node:assert/strict'; import { Chess } from 'chess.js';
import * as Y from '../hikaye.mjs'; import { tepki, tepkileri } from '../tepki.mjs';
const FPS = 60, konum = (t) => { const g = new Chess(Y.FEN); Y.MOVES.filter((m) => m.land <= t).forEach((m) => g.move({ from: m.from, to: m.to })); return g; };
const TASLAR = Y.buildPieces(Y.FEN), egim = (k) => Math.hypot(k.lx, k.lz);

test('tepkiler satranç kurallarına uyar: eğilen taş hedefini görür, geri çekilen taş tehdit altındadır', () => {
  Y.TEPKI.forEach((k) => {
    const g = konum(k.at), t = g.get(k.kare), ad = `${k.at.toFixed(2)} ${k.kare} ${k.tur}`; assert.ok(t, `${ad}: karede taş yok`);
    if (k.tur === 'yaklas') assert.ok(g.attackers(k.hedef, t.color).includes(k.kare), ad);
    if (k.tur === 'cekil' && t.type !== 'k') assert.ok(g.attackers(k.kare, t.color === 'w' ? 'b' : 'w').includes(k.hedef), ad);
    if (k.tur === 'egil') assert.ok(g.isCheckmate() && t.type === 'k', ad);
  });
});
test('her tepki tam bir taşa bağlanır', () => {
  assert.equal(TASLAR.reduce((n, p) => n + tepkileri(p).length, 0), Y.TEPKI.length);
});
test('kararan kareler: matta şahın yanındaki boş ve siyahın tuttuğu karelerin hepsi', () => {
  const g = konum(Y.T), sah = 'g1', yan = Y.SQUARES.filter((q) => { const A = Y.XZ(q), B = Y.XZ(sah); return q !== sah && Math.max(Math.abs(A.x - B.x), Math.abs(A.z - B.z)) === 1; });
  assert.ok(g.isCheckmate()); const bos = yan.filter((q) => !g.get(q)); bos.forEach((q) => assert.ok(g.attackers(q, 'b').length, q)); assert.deepEqual(Y.KAPALI.map((k) => k.kare).sort(), bos.sort());
});
test('taş titremez: yatma küçük, tek yönlü ve sıçramasız; hamleden önce biter', () => {
  TASLAR.forEach((p) => {
    let once = tepki(p, 5), tepe = -9, artiyor = false; // hikâye zamanı 5 = ilk hamleden önce
    for (let s = 5; s < Y.T; s += 1 / FPS) {
      const k = tepki(p, s), a = egim(k), b = egim(once), ad = `${p.type} ${p.home} s=${s.toFixed(2)}`;
      if (Y.pose(p, s).air) { assert.ok(b < 0.004 && Math.abs(once.yaw) < 0.01, `${ad}: tepki bitmeden oynuyor`); once = k; continue; }
      if (p.gone && s >= Y.gidis(p.gone)) return;
      assert.ok(a < 0.28 && Math.hypot(k.lx - once.lx, k.lz - once.lz) < 0.08 && Math.abs(k.yaw - once.yaw) < 0.08, ad);
      if (a < b - 1e-6 && artiyor) { assert.ok(s - tepe > 0.55, `${ad}: üst üste iki yatma`); tepe = s; } artiyor = a > b + 1e-6 || (artiyor && a >= b - 1e-6); once = k;
    }
  });
});
test('duran karede ve mat yazısından önce hiçbir taş yarım yatmış kalmaz', () => {
  [4.5].map(Y.storyTime).forEach((s) => TASLAR.filter((p) => !p.gone).forEach((p) => assert.ok(egim(tepki(p, s)) < 0.002, `${p.type} ${p.home}`)));
});
test('tempo: açılış çabuk, yem ağır, mat en uzun; alınan taş vuran taş değince gider', () => {
  const sure = Object.fromEntries(Y.MOVES.map((m) => [m.san, m.land - m.launch])); ['Nf3', 'Nc6', 'Bb5', 'Nf6'].forEach((q) => assert.ok(sure[q] < sure.Ng4 - 0.2, q)); assert.equal(Math.max(...Object.values(sure)), sure['Qh1#']);
  Y.MOVES.filter((m) => m.takes).forEach((m) => { const p = TASLAR.find((q) => q.moves.includes(m)), q = Y.pose(p, Y.gidis(m)), B = Y.XZ(m.to), uz = Math.hypot(q.x - B.x, q.z - B.z); assert.ok(uz > 0.1 && uz < 0.8, `${m.san} temas uzaklığı ${uz.toFixed(2)}`); });
});
