const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { Chess } = require('chess.js');
const { realism, realismProblems, realismLines, fromGames, moveScore, humanScore, soundScore } = require('../src/gercekcilik');

const START = new Chess().fen();
const MODEL = path.join(os.homedir(), '.cache', 'chesslab', 'maia2-rapid.safetensors');
const canMeasure = fs.existsSync(MODEL) && ['/usr/games/stockfish', '/usr/bin/stockfish'].some((p) => fs.existsSync(p));

function line(sans, fen = START) {
  const chess = new Chess(fen);
  return sans.split(' ').map((san) => {
    const before = chess.fen();
    const m = chess.move(san);
    return { san: m.san, color: m.color, uci: m.from + m.to + (m.promotion || ''), before, mate: chess.isCheckmate() };
  });
}

test('scores: one player in ten is enough, and so is a move that loses little', () => {
  assert.strictEqual(humanScore(10), 7);
  assert.strictEqual(humanScore(9.9), 4);
  assert.strictEqual(humanScore(0), 0);
  assert.strictEqual(soundScore(9), 6);
  assert.strictEqual(soundScore(40), 0);
});

test('a rival who ignores what everyone plays is odd, unless it is the best move', () => {
  const facts = { pct: 5, topPct: 84, loss: 1, sound: 10, rival: true };
  assert.strictEqual(moveScore(facts), 5);
  assert.strictEqual(moveScore({ ...facts, loss: 0 }), 10);
  assert.strictEqual(moveScore({ ...facts, rival: false }), 10);
});

test('opening moves come from counted games; an unknown position gives null', () => {
  const { games, pct } = fromGames(START);
  assert.ok(games > 1000000);
  assert.ok(pct.e2e4 > 50 && pct.e2e4 < 70);
  assert.strictEqual(fromGames('4k3/8/8/8/8/8/8/4K3 w - - 0 1'), null);
  assert.strictEqual(fromGames('x w - - 0 1', { 'x w - -': { a: [10, 20] } }), null);
});

test('the wrong options the hero only shows are not errors', () => {
  const row = { color: 'w', san: 'Ra1', pct: 0, score: 0, loss: 50 };
  assert.strictEqual(realismProblems({ rows: [row] }).errors.length, 1);
  assert.strictEqual(realismProblems({ rows: [{ ...row, shown: true }] }).errors.length, 0);
});

const COPYCAT = 'e4 e5 Nf3 Nf6 Nc3 Nc6 Bb5 Bb4 O-O O-O d3 d6 Bg5 Bg4 Nd5 Nd4 Nxb4 Nxb5 Nd5 Nd4 Qd2';

test('engine and Maia: moves viewers called unreal fail, natural ones pass', { skip: !canMeasure }, async () => {
  // 11...Qd7 loses and hardly anyone plays it; 11...Bxf3 is the usual human mistake
  const odd = await realism(line(`${COPYCAT} Qd7`), 'w');
  assert.match(realismProblems(odd).errors.join(), /siyah Vd7 gerçekçi değil/);
  const natural = await realism(line(`${COPYCAT} Bxf3 Bxf6 gxf6 Qh6`), 'w');
  assert.deepStrictEqual(realismProblems(natural).errors, []);
  assert.match(realismLines(natural)[0], /en düşük \d+\/10/);
});
