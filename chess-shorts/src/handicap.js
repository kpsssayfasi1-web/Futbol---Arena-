#!/usr/bin/env node
// Plays a real game between two Stockfish settings, for the "Handikap Maçları" format:
// one side starts without a piece, the other side plays at a lower skill level.
// The game is played once and saved as it comes (no re-rolls), with the settings.
//
// Usage: node src/handicap.js --name vezirsiz --remove d1 [--strong-depth 18] [--weak-skill 5] [--weak-depth 10]
//   --remove  squares to empty in the start position (the handicapped side is the side of those pieces)
//   Output: maclar/<name>.json  { settings, startFen, moves (SAN), result, evals }
const fs = require('fs');
const path = require('path');
const { Chess } = require('chess.js');
const { Engine } = require('./engine');

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const MAX_PLIES = 400;

function removePieces(fen, squares) {
  const c = new Chess(fen);
  squares.forEach((sq) => c.remove(sq));
  // castling rights stay as chess.js recomputes them from the board
  return c.fen();
}

async function bestMove(engine, fen, { depth, skill }) {
  engine.send(`setoption name Skill Level value ${skill}`);
  engine.send(`position fen ${fen}`);
  engine.send(`go depth ${depth}`);
  const line = await engine.waitFor((l) => l.startsWith('bestmove'));
  return line.split(' ')[1];
}

async function playGame({ startFen, strongColor, strong, weak, judgeDepth = 14 }) {
  const engines = { strong: new Engine(), weak: new Engine(), judge: new Engine() };
  const chess = new Chess(startFen);
  const moves = [];
  const evals = [];
  for (let ply = 0; ply < MAX_PLIES && !chess.isGameOver(); ply++) {
    const who = chess.turn() === strongColor ? 'strong' : 'weak';
    const uci = await bestMove(engines[who], chess.fen(), who === 'strong' ? strong : weak);
    const mv = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    moves.push(mv.san);
    const ev = await engines.judge.evaluate(chess.fen(), judgeDepth);
    evals.push({ cp: ev.cp, mate: ev.mate });
  }
  Object.values(engines).forEach((e) => e.quit());
  let result = '*';
  if (chess.isCheckmate()) result = chess.turn() === 'w' ? '0-1' : '1-0';
  else if (chess.isGameOver()) result = '1/2-1/2';
  const reason = chess.isCheckmate() ? 'mat' : chess.isStalemate() ? 'pat' : chess.isThreefoldRepetition() ? 'üç kez tekrar'
    : chess.isInsufficientMaterial() ? 'yetersiz taş' : chess.isDraw() ? '50 hamle kuralı' : 'bitmedi';
  return { moves, evals, result, reason, finalFen: chess.fen() };
}

module.exports = { playGame, removePieces };

if (require.main === module) {
  (async () => {
    const args = process.argv.slice(2);
    const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
    const name = opt('name');
    const remove = (opt('remove', '') || '').split(',').filter(Boolean);
    if (!name || !remove.length) {
      console.error('Kullanım: node src/handicap.js --name vezirsiz --remove d1 [--strong-depth 18] [--weak-skill 5] [--weak-depth 10]');
      process.exit(1);
    }
    const startFen = removePieces(opt('fen', START), remove);
    const strongColor = new Chess(opt('fen', START)).get(remove[0]).color;
    const strong = { depth: +opt('strong-depth', 18), skill: 20 };
    const weak = { depth: +opt('weak-depth', 10), skill: +opt('weak-skill', 5) };
    const out = path.join(__dirname, '..', 'maclar', `${name}.json`);
    if (fs.existsSync(out)) {
      console.error(`${out} zaten var: maç bir kez oynanır, sonucu değiştirilmez.`);
      process.exit(1);
    }
    const game = await playGame({ startFen, strongColor, strong, weak });
    const record = {
      name, playedAt: new Date().toISOString(), startFen, removed: remove, strongColor,
      settings: { strong: `Stockfish, derinlik ${strong.depth}, tam güç`, weak: `Stockfish, beceri seviyesi ${weak.skill}, derinlik ${weak.depth}` },
      ...game,
    };
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, JSON.stringify(record, null, 2) + '\n');
    console.log(`${name}: ${game.result} (${game.reason}), ${game.moves.length} yarım hamle`);
    console.log(game.moves.map((m, i) => (i % 2 ? '' : `${Math.floor(i / 2) + 1}.`) + m).join(' '));
    process.exit(0);
  })().catch((e) => { console.error(e); process.exit(1); });
}
