// Hamle anları → hamle.json (kareler, alınan taş ve şah chess.js'ten). node hamle-uret.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { Chess } = createRequire(import.meta.url)('../chess-shorts/node_modules/chess.js');
const SURE = 0.55; // taşın yolda geçirdiği süre (sn)
const PERDE = [
  ['r2qk2r/ppp2p1p/6p1/3Ppb2/1Q1n4/3P4/PPP2PPP/RNB1K1NR b KQkq - 0 10', [['Nxc2+', 0.2]]],
  ['rnbqkbnr/pppp1ppp/8/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR b KQkq - 1 2', [['Nc6', 7.35], ['Qh5', 8.45], ['g6', 14.4], ['Qf3', 17.0], ['Nf6', 20.75], ['Qb3', 26.75], ['Nd4', 31.45], ['Qc3', 34.35]]],
];
const cikti = PERDE.flatMap(([fen, hamleler], perde) => { const c = new Chess(fen); return hamleler.map(([san, kalk]) => { const m = c.move(san); return { san, renk: m.color, tur: m.piece, a: m.from, b: m.to, alinan: m.captured ?? null, sah: m.san.includes('+'), kalk, in: +(kalk + SURE).toFixed(3), perde, fen: c.fen() }; }); });
fs.writeFileSync(new URL('./hamle.json', import.meta.url), JSON.stringify(cikti, null, 1));
