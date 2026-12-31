#!/usr/bin/env node
// Original puzzle generator. Stockfish plays itself from varied openings (with
// occasional human-like mistakes), every position is scanned for a tactic, and
// candidates are re-checked deeply so each puzzle has ONE clear solution.
//
// Usage: node src/puzzlegen.js [--games 80] [--seed 1] [--verify 70] [--resume 1] [--out puzzles/candidates.json]
const fs = require('fs');
const path = require('path');
const { Chess } = require('chess.js');
const { Engine } = require('./engine');

const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const MATE = 100000;

function score(line) {
  if (!line) return -MATE * 2;
  if (line.mate !== null) return line.mate > 0 ? MATE - line.mate * 100 : -MATE - line.mate * 100;
  return line.cp;
}

function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function uciMove(chess, uci) {
  return chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
}

// Does the side that just moved leave its piece en prise for less material?
function isSacrifice(fenBefore, uci) {
  const c = new Chess(fenBefore);
  const mv = uciMove(c, uci);
  const gained = mv.captured ? VALUE[mv.captured] : 0;
  const moved = VALUE[mv.promotion || mv.piece];
  if (moved <= gained + 1) return false;
  return c.moves({ verbose: true }).some((r) => r.to === mv.to && r.captured);
}

// Material balance (pawns) from the side to move's point of view.
function balance(fen) {
  const [board, side] = fen.split(' ');
  let n = 0;
  for (const ch of board) {
    const v = VALUE[ch.toLowerCase()];
    if (v === undefined) continue;
    n += ch === ch.toUpperCase() ? v : -v;
  }
  return side === 'w' ? n : -n;
}

function material(fen) {
  const board = fen.split(' ')[0];
  let n = 0;
  for (const ch of board) if (/[pnbrq]/i.test(ch)) n++;
  return n;
}

async function playGame(engine, rand, onPosition) {
  const chess = new Chess();
  for (let ply = 0; ply < 140 && !chess.isGameOver(); ply++) {
    const fen = chess.fen();
    const lines = await engine.analyse(fen, { depth: ply < 8 ? 6 : 9, multipv: 4 });
    if (!lines.length) break;
    if (ply >= 10) await onPosition(fen, lines);
    let pick = lines[0];
    const r = rand();
    if (ply < 8) pick = lines[Math.floor(rand() * Math.min(4, lines.length))];
    else if (r < 0.06) {
      const legal = chess.moves({ verbose: true });
      const mv = legal[Math.floor(rand() * legal.length)];
      pick = { move: mv.from + mv.to + (mv.promotion || '') };
    } else if (r < 0.3 && lines.length > 1) {
      const alt = lines[1 + Math.floor(rand() * (lines.length - 1))];
      if (score(lines[0]) - score(alt) < 180) pick = alt;
    }
    uciMove(chess, pick.move);
  }
}

// Follows the engine line and checks every attacker move is the only one that works.
async function verify(engine, fen, kind, mateIn) {
  const chess = new Chess(fen);
  const solution = [];
  for (let i = 0; i < (kind === 'mate' ? mateIn * 2 - 1 : 3); i++) {
    const attacker = i % 2 === 0;
    const lines = await engine.analyse(chess.fen(), { depth: attacker ? 20 : 16, multipv: attacker ? 3 : 1 });
    if (!lines.length) return null;
    const best = lines[0];
    if (attacker) {
      const second = lines[1];
      if (kind === 'mate') {
        const left = mateIn - i / 2;
        if (best.mate === null || best.mate <= 0 || best.mate > left) return null;
        // Only the first move must be unique; later on any mate is fine.
        if (i === 0 && second && second.mate !== null && second.mate > 0 && second.mate <= best.mate) return null;
        if (best.mate < left) { mateIn -= left - best.mate; }
      } else if (i === 0 && (score(best) < 280 || score(best) > 1500 || (second && score(best) - score(second) < 250))) {
        return null;
      }
    }
    const mv = uciMove(chess, best.move);
    solution.push({ san: mv.san, uci: best.move, eval: i === 0 ? best : undefined });
    if (chess.isGameOver()) break;
  }
  if (kind === 'mate' && !chess.isCheckmate()) return null;
  if (kind === 'mate' && solution.length < 3) return null; // mate-in-1 is too easy
  return solution;
}

function beauty(fen, solution, kind) {
  const first = solution[0];
  const c = new Chess(fen);
  const mv = c.move(first.san);
  let b = 0;
  const tags = [];
  if (isSacrifice(fen, first.uci)) { b += mv.piece === 'q' ? 6 : 4; tags.push(mv.piece === 'q' ? 'vezir fedası' : 'feda'); }
  if (!mv.san.includes('+') && !mv.captured) { b += 3; tags.push('sessiz hamle'); }
  if (mv.san.includes('+')) b -= 1;
  if (mv.promotion) { b += 2; tags.push('terfi'); }
  if (mv.piece === 'n' || mv.piece === 'b') b += 1;
  if (kind === 'mate') { b += 2; tags.push(`${solution.length > 1 ? (solution.length + 1) / 2 : 1} hamlede mat`); }
  const pieces = material(fen);
  if (pieces <= 20) b += 1; // cleaner boards read better on a phone screen
  if (pieces > 26) b -= 2;
  return { beauty: b, tags };
}

async function main() {
  const args = process.argv.slice(2);
  const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
  const games = parseInt(opt('games', '80'), 10);
  const seed = parseInt(opt('seed', '1'), 10);
  const out = path.resolve(opt('out', path.join(__dirname, '..', 'puzzles', 'candidates.json')));
  const engine = new Engine();
  const rand = rng(seed);
  const seen = new Set();
  const raw = [];

  const rawFile = out.replace(/\.json$/, '.raw.json');
  if (opt('resume', null) && fs.existsSync(rawFile)) raw.push(...JSON.parse(fs.readFileSync(rawFile, 'utf8')));
  const playGames = raw.length ? 0 : games;
  for (let g = 0; g < playGames; g++) {
    await playGame(engine, rand, async (fen, lines) => {
      const key = fen.split(' ').slice(0, 2).join(' ');
      if (seen.has(key)) return;
      const best = lines[0];
      const second = lines[1];
      if (best.mate !== null && best.mate >= 2 && best.mate <= 4) {
        if (second && second.mate !== null && second.mate > 0 && second.mate <= best.mate) return;
        seen.add(key);
        raw.push({ fen, kind: 'mate', mateIn: best.mate, first: best.move, game: g });
      } else if (best.mate === null && best.cp >= 300 && best.cp <= 1200 && Math.abs(balance(fen)) <= 2 && second && score(best) - score(second) >= 300) {
        seen.add(key);
        raw.push({ fen, kind: 'win', first: best.move, game: g });
      }
    });
    process.stdout.write(`\r  oyun ${g + 1}/${playGames}  aday ${raw.length}`);
  }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(rawFile, JSON.stringify(raw));

  // Pre-rank cheaply (first move only) and keep at most 2 per game, so the slow
  // deep check is spent on the most promising, varied positions.
  const limit = parseInt(opt('verify', '70'), 10);
  const perGame = {};
  const shortlist = raw
    .filter((c) => c.kind === 'mate' || Math.abs(balance(c.fen)) <= 2)
    .map((c) => {
      const san = new Chess(c.fen).move({ from: c.first.slice(0, 2), to: c.first.slice(2, 4), promotion: c.first[4] }).san;
      return { ...c, pre: beauty(c.fen, [{ san, uci: c.first }], c.kind).beauty + (c.kind === 'mate' ? 2 : 0) };
    })
    .sort((a, b) => b.pre - a.pre)
    .filter((c) => (perGame[c.game] = (perGame[c.game] || 0) + 1) <= 2)
    .slice(0, limit);
  process.stdout.write(`\n  derin doğrulama: ${shortlist.length}/${raw.length} aday\n`);

  const puzzles = [];
  for (const [i, c] of shortlist.entries()) {
    const solution = await verify(engine, c.fen, c.kind, c.mateIn);
    if (solution && c.kind === 'mate') c.mateIn = (solution.length + 1) / 2;
    process.stdout.write(`\r  ${i + 1}/${shortlist.length}  geçerli ${puzzles.length}`);
    if (!solution) continue;
    const side = c.fen.split(' ')[1] === 'w' ? 'Beyaz' : 'Siyah';
    const { beauty: b, tags } = beauty(c.fen, solution, c.kind);
    puzzles.push({
      fen: c.fen,
      kind: c.kind,
      mateIn: c.mateIn || null,
      prompt: c.kind === 'mate' ? `${side} oynar, ${c.mateIn} hamlede mat` : `${side} oynar ve kazanır`,
      solution: solution.map((s) => s.san),
      beauty: b,
      tags,
      pieces: material(c.fen),
    });
  }
  engine.quit();
  puzzles.sort((a, b) => b.beauty - a.beauty);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(puzzles, null, 1));
  console.log(`\n${puzzles.length} bulmaca -> ${out}`);
}

if (require.main === module) main().catch((e) => { console.error(e); process.exit(1); });

module.exports = { isSacrifice, score, beauty };
