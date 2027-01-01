#!/usr/bin/env node
// Gerçekçilik: videodaki hamleleri gerçek bir insan oynar mı? (30 Aralık 2026, kanal sahibinin kararı: izleyiciler
// "bu hamle gerçek hayatta böyle oynanmaz" diyor, hamleler mantıklı olmalı.) verify.js yeni Shorts'ta kendiliğinden çalıştırır.
//
// Kullanım:
//   node src/gercekcilik.js scripts/<id>.json
//   node src/gercekcilik.js --fen "<fen>|start" --moves "e4 e5 Nf3 ..."
//
// İki tarafın her hamlesi 0–10 mantık puanı alır. İki kaynaktan büyük olanı geçerlidir:
//   insan : bu konumda oyuncuların yüzde kaçı bu hamleyi oynuyor? Açılışta gerçek maç sayımı (data/acilis-sikligi.json),
//           sonrasında Maia-2 modeli (insan.py). 1100, 1500 ve 1900 düzeylerinden en yükseği alınır.
//   doğru : Stockfish'e göre hamle ne kadar kaybettiriyor? İyi hamle, az kişi görse de mantıklıdır.
//           Kaybedilmiş konumda her hamle "az kaybettirir"; orada yalnız motorun ilk hamlesi doğru sayılır.
// Rakibin hamlesinde bir şart daha var: oyuncuların en az %75'i başka hamle oynuyor, bunu %10'undan azı oynuyorsa ve
// hamle motorun ilk seçimi de değilse puan en çok 5'tir ("kimse o piyonu fille yemez, piyonla yer").
// Bir hamle 6'nın altındaysa yeni Short üretilmez. Kahramanın yan dalda gösterilen yanlış seçenekleri yalnız uyarıdır.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { Chess } = require('chess.js');
const { Engine } = require('./engine');
const { winPct, heroSide } = require('./mekanik');
const { toTurkishSan } = require('./notation');

const ROOT = path.join(__dirname, '..');
const ELOS = [1100, 1500, 1900];
const LIMITS = {
  depth: 14,
  minGames: 50, // bir puan diliminde sayımın kullanılması için en az maç
  lost: 10, // kazanma şansı bunun altındaysa konum kaybedilmiş sayılır
  lowest: 6, // hiçbir hamle bunun altında olamaz
  crowd: 50, // oyuncuların en az yarısı başka hamle oynuyorsa...
  rare: 25, // ...ve bu hamleyi dörtte birinden azı oynuyorsa anlatımda açıklanır
  oddCrowd: 75, // rakip herkesin oynadığını bırakıp...
  oddOwn: 10, // ...neredeyse kimsenin oynamadığını seçiyorsa
  oddScore: 5, // puanı bunu geçemez
};
const HUMAN_STEPS = [[25, 10], [15, 8], [10, 7], [5, 4], [2, 2]]; // [en az yüzde, puan]
const SOUND_STEPS = [[3, 10], [6, 8], [10, 6], [20, 3]]; // [bundan az kayıp, puan]

const humanScore = (pct) => (HUMAN_STEPS.find(([min]) => pct >= min) || [0, 0])[1];
const soundScore = (loss) => (SOUND_STEPS.find(([max]) => loss < max) || [0, 0])[1];
const positionKey = (fen) => fen.split(' ').slice(0, 4).join(' ');

let openings = null;
function openingTable() {
  if (!openings) openings = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'acilis-sikligi.json'), 'utf8'));
  return openings;
}

// Gerçek maçlardaki yüzdeler: her hamlenin iki puan dilimindeki sıklığının büyüğü. Yeterli maç yoksa null.
function fromGames(fen, table = openingTable()) {
  const rows = table[positionKey(fen)];
  if (!rows) return null;
  const totals = [0, 1].map((band) => Object.values(rows).reduce((sum, r) => sum + r[band], 0));
  if (Math.max(...totals) < LIMITS.minGames) return null;
  const share = (r) => Math.max(...totals.map((t, band) => (t >= LIMITS.minGames ? (100 * r[band]) / t : 0)));
  return { games: totals[0] + totals[1], pct: Object.fromEntries(Object.entries(rows).map(([uci, r]) => [uci, share(r)])) };
}

function askMaia(fens) {
  if (!fens.length) return [];
  const venv = path.join(ROOT, '.venv', 'bin', 'python');
  const out = execFileSync(fs.existsSync(venv) ? venv : 'python3', [path.join(__dirname, 'insan.py')], {
    input: JSON.stringify({ fens, elos: ELOS }), maxBuffer: 1 << 28, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'],
  });
  return JSON.parse(out).map((byElo) => {
    const moves = Object.keys(byElo[ELOS[0]]);
    return { games: 0, pct: Object.fromEntries(moves.map((m) => [m, 100 * Math.max(...ELOS.map((e) => byElo[e][m]))])) };
  });
}

function humanTables(fens) {
  const tables = new Map(fens.map((fen) => [fen, fromGames(fen)]));
  const unknown = fens.filter((fen) => !tables.get(fen));
  askMaia(unknown).forEach((t, i) => tables.set(unknown[i], t));
  return tables;
}

async function soundness(engine, move) {
  const [best] = (await engine.profile(move.before, { depth: LIMITS.depth })).lines;
  if (best.move === move.uci) return { loss: 0, sound: 10 };
  const [played] = (await engine.profile(move.before, { depth: LIMITS.depth, only: move.uci })).lines;
  const loss = Math.max(0, winPct(best) - winPct(played));
  return { loss, sound: winPct(best) < LIMITS.lost ? 0 : soundScore(loss) };
}

const sanOf = (fen, uci) => new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san;

function moveScore({ pct, topPct, loss, sound, rival }) {
  const score = Math.max(humanScore(pct), sound);
  const odd = rival && loss > 0 && topPct >= LIMITS.oddCrowd && pct < LIMITS.oddOwn;
  return odd ? Math.min(score, LIMITS.oddScore) : score;
}

/** moves: verify.js'in replay() çıktısındaki hamleler (before, uci, san, color); hero: kahramanın rengi. */
async function realism(moves, hero) {
  const unique = [...new Map(moves.map((m) => [`${m.before}|${m.uci}`, m])).values()];
  const tables = humanTables([...new Set(unique.map((m) => m.before))]);
  const engine = new Engine();
  engine.send('setoption name Threads value 1'); // aynı senaryo hep aynı puanı alsın
  try {
    const rows = [];
    for (const m of unique) {
      const { pct, games } = tables.get(m.before);
      const own = pct[m.uci] || 0;
      const [topMove, topPct] = Object.entries(pct).sort((a, b) => b[1] - a[1])[0];
      const { loss, sound } = m.mate ? { loss: 0, sound: 10 } : await soundness(engine, m);
      const crowd = topMove !== m.uci && topPct >= LIMITS.crowd && own < LIMITS.rare ? { san: sanOf(m.before, topMove), pct: topPct } : null;
      rows.push({ ...m, pct: own, games, loss, crowd, score: moveScore({ pct: own, topPct, loss, sound, rival: m.color !== hero }), shown: Boolean(m.sideline) && m.color === hero });
    }
    return summary(rows);
  } finally {
    engine.quit();
  }
}

function summary(rows) {
  const scores = rows.map((r) => r.score);
  return { rows, lowest: Math.min(...scores), average: scores.reduce((a, b) => a + b, 0) / scores.length };
}

const nameOf = (r) => `${r.color === 'w' ? 'beyaz' : 'siyah'} ${toTurkishSan(r.san)}`;

function realismLines(res) {
  const rows = res.rows.map((r) => {
    const source = r.games ? `${r.games} gerçek maçta` : 'Maia tahmini';
    return `${nameOf(r)}: ${r.score}/10 (oynayan %${Math.round(r.pct)}, ${source}${r.loss >= 3 ? `; kazanma şansı −${Math.round(r.loss)}` : ''})`;
  });
  return [`Gerçekçilik: en düşük ${res.lowest}/10, ortalama ${res.average.toFixed(1)}/10`, ...rows];
}

function realismProblems(res) {
  const errors = res.rows.filter((r) => r.score < LIMITS.lowest && !r.shown)
    .map((r) => `${nameOf(r)} gerçekçi değil (${r.score}/10): bu hamleyi oynayan yalnız %${Math.round(r.pct)}${r.crowd ? `, çoğu ${toTurkishSan(r.crowd.san)} oynuyor (%${Math.round(r.crowd.pct)})` : ''}`);
  const warnings = res.rows.filter((r) => r.score >= LIMITS.lowest && r.crowd)
    .map((r) => `${nameOf(r)}: çoğu oyuncu burada ${toTurkishSan(r.crowd.san)} oynar (%${Math.round(r.crowd.pct)}); neden oynanmadığı anlatımda ya da ekranda belli olmalı`);
  return { errors, warnings };
}

module.exports = { realism, realismLines, realismProblems, fromGames, moveScore, humanScore, soundScore, summary, LIMITS };

if (require.main === module) {
  (async () => {
    const args = process.argv.slice(2);
    const opt = (name) => { const i = args.indexOf(name); return i < 0 ? null : args[i + 1]; };
    let moves;
    let script = {};
    if (opt('--moves')) {
      const chess = new Chess(opt('--fen') && opt('--fen') !== 'start' ? opt('--fen') : undefined);
      moves = opt('--moves').trim().split(/\s+/).map((san) => {
        const before = chess.fen();
        const m = chess.move(san);
        return { before, uci: m.from + m.to + (m.promotion || ''), san: m.san, color: m.color, mate: chess.isCheckmate() };
      });
    } else {
      const file = args.find((a) => a.endsWith('.json'));
      if (!file) throw new Error('Kullanım: node src/gercekcilik.js scripts/<id>.json | --fen "<fen>|start" --moves "..."');
      script = JSON.parse(fs.readFileSync(file, 'utf8'));
      moves = require('./verify').replay(script).flatMap((s) => s.moves);
    }
    const res = await realism(moves, heroSide(script, moves));
    const { errors, warnings } = realismProblems(res);
    console.log([...realismLines(res), ...warnings.map((w) => `UYARI: ${w}`), ...errors.map((e) => `HATA: ${e}`)].join('\n  '));
  })().catch((e) => { console.error(e.message); process.exit(1); });
}
