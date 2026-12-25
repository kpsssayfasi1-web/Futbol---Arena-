const test = require('node:test');
const assert = require('node:assert');
const { planCoins, coinSounds, COIN } = require('../src/coins');

const FEN = '5rk1/pp4pp/4p3/2R3Q1/3n4/6qr/P1P2PPP/5RK1 w - - 2 24';
const step = (over) => ({ index: 0, t0: 0, t1: 4, fenStart: FEN, fenEnd: FEN, moves: [], transition: null, coins: null, coinsOff: null, ...over });

test('sikkesi olmayan zaman çizelgesinde sikke yoktur', () => {
  assert.deepStrictEqual(planCoins([step()], 'white'), []);
});

test('sikkeler taşların üstüne ve birbirinin üstüne konmaz', () => {
  const coins = planCoins([step({ coins: { at: 0.2 } })], 'white');
  assert.ok(coins.length >= 30, `yalnızca ${coins.length} sikke`);
  const g3 = { x: 2.5, z: 1.5 };
  coins.forEach((c, i) => {
    assert.ok(Math.hypot(c.x - g3.x, c.z - g3.z) >= COIN.clear);
    coins.slice(i + 1).forEach((d) => assert.ok(Math.hypot(c.x - d.x, c.z - d.z) >= COIN.gap));
  });
});

test('siyahın tarafından bakınca da taşların karesi boş kalır', () => {
  planCoins([step({ coins: { at: 0 } })], 'black').forEach((c) => assert.ok(Math.hypot(c.x + 2.5, c.z + 1.5) >= COIN.clear));
});

test('sikkeler coinsOff anına ya da yeni pozisyona kadar kalır', () => {
  const kept = planCoins([step({ coins: { at: 0 } }), step({ index: 1, t0: 4, t1: 8, coinsOff: 1.5 })], 'white');
  assert.ok(kept.every((c) => c.tOff >= 5.5 && c.tOff <= 5.5 + COIN.offSpread));
  const cut = planCoins([step({ coins: { at: 0 } }), step({ index: 1, t0: 4, t1: 8, transition: 'rewind' })], 'white');
  assert.ok(cut.every((c) => c.tOff <= 4.2));
});

test('aynı senaryo her çizimde aynı sikkeleri verir ve sesler inişe denk gelir', () => {
  const steps = [step({ coins: { at: 0 } })];
  const a = planCoins(steps, 'white');
  assert.deepStrictEqual(a, planCoins(steps, 'white'));
  const lands = new Set(a.map((c) => c.tLand));
  const snd = coinSounds(a);
  assert.ok(snd.length > 5 && snd.every((e) => lands.has(e.t) && e.name.startsWith('coin')));
});
