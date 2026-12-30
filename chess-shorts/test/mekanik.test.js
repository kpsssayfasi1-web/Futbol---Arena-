const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const { Chess } = require('chess.js');
const { mechanics, heroSide, problems, winPct, exchangeGain, sacrificed, temptingMoves, settledDepth, heroPoints, rate } = require('../src/mekanik');

const MARSHALL = '5rk1/pp4pp/4p3/2R3Q1/3n4/2q4r/P1P2PPP/5RK1 b - - 1 23';

function line(fen, sans) {
  const chess = new Chess(fen);
  return sans.map((san) => {
    const before = chess.fen();
    const m = chess.move(san);
    return { san: m.san, color: m.color, uci: m.from + m.to + (m.promotion || ''), before, after: chess.fen(), mate: chess.isCheckmate(), glyph: null };
  });
}

test('winning chances: level is 50, mates are 0 and 100', () => {
  assert.strictEqual(Math.round(winPct({ cp: 0, mate: null })), 50);
  assert.strictEqual(winPct({ cp: null, mate: 3 }), 100);
  assert.strictEqual(winPct({ cp: null, mate: -3 }), 0);
});

test('exchanges: a guarded pawn is worth nothing to a queen, a loose knight is', () => {
  assert.strictEqual(exchangeGain('4k3/8/2p5/3p4/8/8/3Q4/4K3 w - - 0 1', 'd5'), 0);
  assert.strictEqual(exchangeGain('4k3/8/8/3n4/8/8/3Q4/4K3 w - - 0 1', 'd5'), 3);
});

test('sacrifice: Marshall puts his queen where three pieces can take it', () => {
  assert.ok(sacrificed(MARSHALL, 'c3g3') >= 2);
  assert.strictEqual(sacrificed('4k3/8/8/3n4/8/8/3Q4/4K3 w - - 0 1', 'd2d5'), 0);
});

test('tempting moves: the free piece comes first and the played move is left out', () => {
  const fen = '4k3/8/8/3n4/8/8/3Q4/4K3 w - - 0 1';
  assert.strictEqual(temptingMoves(fen, null)[0], 'd2d5');
  assert.ok(!temptingMoves(fen, 'd2d5').includes('d2d5'));
});

test('settled depth: the first depth after which the move stays on top', () => {
  const by = [['a', 1], ['b', 2], ['a', 3], ['a', 4]].map(([best, depth]) => ({ best, depth }));
  assert.strictEqual(settledDepth(by, 'a'), 3);
  assert.strictEqual(settledDepth(by, 'b'), null);
});

test('points: forced and weakening moves earn nothing, a mate in one is capped', () => {
  const great = { settled: 15, sacrifice: true, quiet: true, only: true, lure: 'a1a2' };
  assert.strictEqual(heroPoints(great), 9);
  assert.strictEqual(heroPoints({ ...great, forced: true }), 0);
  assert.strictEqual(heroPoints({ ...great, risky: true }), 0);
  assert.strictEqual(heroPoints({ ...great, mate: true }), 2);
});

test('the lowest score depends on the audience', () => {
  const res = { ...rate([{ points: 3 }]), heroMoves: [], mistakes: [] };
  assert.deepStrictEqual(problems(res, 'baslangic').errors, []);
  assert.match(problems(res, 'orta').errors[0], /çok basit/);
  assert.match(problems(res, 'uzman').errors[0], /seviye/);
});

test('hero: the side with the praised move, not the side the board is shown from', () => {
  const moves = line(MARSHALL, ['Qg3', 'hxg3', 'Ne2#']);
  moves[0].glyph = '!!';
  assert.strictEqual(heroSide({ orientation: 'white' }, moves), 'b');
  assert.strictEqual(heroSide({ orientation: 'white', verify: { kahraman: 'w' } }, moves), 'w');
});

const hasStockfish = ['/usr/games/stockfish', '/usr/bin/stockfish'].some((p) => fs.existsSync(p));

test('engine: Marshall\'s queen move is strong, the four-move copycat mate is too simple', { skip: !hasStockfish }, async () => {
  const [strong, simple] = await Promise.all([
    mechanics(line(MARSHALL, ['Qg3', 'hxg3', 'Ne2#']), 'b'),
    mechanics(line(new Chess().fen(), ['d4', 'd5', 'Qd3', 'Qd6', 'Qh3', 'Qh6', 'Qxc8#']), 'w'),
  ]);
  assert.strictEqual(strong.level, 'güçlü');
  assert.match(problems(simple, 'baslangic').errors.join(), /çok basit/);
  assert.match(problems(simple).warnings.join(), /Vh3 riskli/);
});
