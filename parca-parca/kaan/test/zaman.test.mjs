import test from 'node:test'; import assert from 'node:assert/strict';
import * as Z from '../zaman.mjs'; import * as G from '../govde.mjs';
test('kamera başta ve sonda aynı yerde, yolda sıçramaz', () => {
  assert.deepEqual(Z.kamera(0), Z.kamera(60)); let o = Z.kamera(0), e = 0;
  for (let b = 1 / 15; b <= 60; b += 1 / 15) { const k = Z.kamera(b); e = Math.max(e, Math.hypot(k[4] - o[4], k[5] - o[5]), Math.abs(k[2] - o[2]) / k[3] * 3, Math.abs(Math.log(k[3] / o[3]))); o = k; } assert.ok(e < 0.1, 'en büyük adım ' + e.toFixed(3));
});
test('kamera zeminin altına inmez', () => { for (let b = 0; b <= 60; b += 0.1) { const [, y, , d, , yu] = Z.kamera(b); assert.ok(y + d * Math.sin(yu) > G.ZEMIN + 0.5, 'b=' + b); } });
test('ilk ve son an aynı görünür', () => { assert.equal(Z.plan(0), 1); assert.equal(Z.plan(60), 1); for (const f of [Z.ates, Z.sizinti, Z.pist, Z.karart, Z.yuksel]) { assert.equal(f(0), 0); assert.ok(Math.abs(f(60)) < 1e-9); } });
test('parça vuruşunda oturur, döngü başında havada olan sonda da havadadır', () => {
  assert.ok(Z.ucus({ B: 5, D: 1 }, 4.999).uzak < 0.001); assert.equal(Z.ucus({ B: 5, D: 1 }, 3.9), null);
  const p = { B: 0.5, D: 1.5 }, a = Z.ucus(p, 0), s = Z.ucus(p, 59.9999); assert.ok(Math.abs(a.uzak - s.uzak) < 0.001); assert.equal(Z.ucus({ B: 30, D: 1 }, 59.5), null);
});
test('ölçüler gerçek uçakla aynı', () => { const k = G.KANAT; assert.ok(Math.abs(2 * k.x1 - 13.4) < 0.01); const alan = (k.x1 - k.x0) * ((k.te0 - k.le0) + (k.te1 - k.le1)) + 2 * k.x0 * (k.te0 - k.le0); assert.ok(alan > 68 && alan < 80, 'kanat alanı ' + alan); const c = G.dikey(1, 0, 0, 1)[1] - G.ZEMIN; assert.ok(Math.abs(c - 5) < 0.3, 'yükseklik ' + c); });
test('gövde kalbi, kanalları ve motorları içine alır', () => {
  assert.ok(G.ust(0, G.KALP[2]) > G.KALP[1] + 0.6); for (let z = 3; z < 7.5; z += 0.25) { assert.ok(G.ust(0.98, z) > G.MOTOR.y + 0.66, 'üst z=' + z); assert.ok(G.alt(0.98, z) < G.MOTOR.y - 0.66, 'alt z=' + z); }
  for (let t = 0.1; t < 0.95; t += 0.1) for (let a = 0; a < 6.28; a += 0.2) { const [x, y, z] = G.kanal(a, t, 1); assert.ok(y < G.ustYan(x, z) && y > G.alt(x, z) - 0.02, `kanal t=${t.toFixed(1)} a=${a.toFixed(1)} y=${y.toFixed(2)} üst=${G.ustYan(x, z).toFixed(2)} alt=${G.alt(x, z).toFixed(2)}`); }
});
test('kanat iskeleti kaplamadan taşmaz', () => { for (let n = 0; n <= 1; n += 0.1) for (let c = 0.05; c < 0.96; c += 0.05) { const r = 0.02; assert.ok(Math.abs(G.kanatIc(n, c, 1, 1, r)[1] - G.kanat(n, c, 0, 1)[1]) + r < Math.abs(G.kanat(n, c, 1, 1)[1] - G.kanat(n, c, 0, 1)[1]) + 0.021); } });
test('silme çizgisi bitince yeni turun parçaları görünür', () => assert.equal(Z.silme(59.5), -99));
