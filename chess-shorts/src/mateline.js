#!/usr/bin/env node
// Plays a position out to checkmate with Stockfish on both sides: the attacker
// takes the fastest mate, the defender the longest resistance. Used to build
// the "and a few moves later... mate" continuation of a video.
//
// Usage: node src/mateline.js "<fen>" [--depth 24] [--moves "c7 Rd6+ ..."]
//   --moves  play these SAN moves first, then continue to mate
const { Chess } = require('chess.js');
const { Engine } = require('./engine');

const MAX_PLIES = 80;

async function mateLine(engine, fen, { depth = 24 } = {}) {
  const chess = new Chess(fen);
  const line = [];
  let mateIn = null;
  for (let ply = 0; ply < MAX_PLIES && !chess.isGameOver(); ply++) {
    const [best] = await engine.analyse(chess.fen(), { depth, multipv: 1 });
    if (!best) break;
    if (ply === 0) mateIn = best.mate;
    const mv = chess.move({ from: best.move.slice(0, 2), to: best.move.slice(2, 4), promotion: best.move[4] });
    line.push({ san: mv.san, mate: best.mate, cp: best.cp });
  }
  return { line: line.map((m) => m.san), mateIn, checkmate: chess.isCheckmate(), detail: line, fen: chess.fen() };
}

module.exports = { mateLine };

if (require.main === module) {
  (async () => {
    const args = process.argv.slice(2);
    const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
    const fen = args[0];
    if (!fen) {
      console.error('Kullanım: node src/mateline.js "<fen>" [--depth 24] [--moves "c7 Rd6+"]');
      process.exit(1);
    }
    const chess = new Chess(fen);
    (opt('moves', '') || '').split(/\s+/).filter(Boolean).forEach((m) => chess.move(m));
    const engine = new Engine();
    const res = await mateLine(engine, chess.fen(), { depth: +opt('depth', 24) });
    engine.quit();
    console.log(`Başlangıç: ${chess.fen()}`);
    console.log(`Mat: ${res.mateIn !== null ? res.mateIn + ' hamlede' : 'bulunamadı'} · ${res.line.length} yarım hamle · ${res.checkmate ? 'MAT' : 'mat değil'}`);
    console.log(res.detail.map((m, i) => `${i % 2 ? '' : Math.floor(i / 2) + 1 + '.'}${m.san}${m.mate !== null ? ` (M${m.mate})` : ''}`).join(' '));
    process.exit(0);
  })().catch((e) => { console.error(e); process.exit(1); });
}
