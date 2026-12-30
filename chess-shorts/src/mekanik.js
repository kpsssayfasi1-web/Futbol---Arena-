#!/usr/bin/env node
// Hamle mekaniği: hamleler doğru mu diye değil, ne kadar güçlü diye bakar (30 Aralık 2026, kanal sahibinin kararı:
// "güçlü bir hamle mekaniği olsun, aşırı basit de olmasın"). verify.js yeni Shorts'ta bunu kendiliğinden çalıştırır.
//
// Kullanım:
//   node src/mekanik.js scripts/<id>.json
//   node src/mekanik.js --fen "<fen>|start" --moves "d4 d5 Qd3 ..." [--side white]   (senaryodan önce fikir sınamak için)
//
// Ölçülen taraf: "verify": { "kahraman": "w" | "b" }, yoksa "!!"/"!" alan taraf, o da yoksa mat eden, en son orientation.
// En düşük puan izleyicinin düzeyine göre: "verify": { "seviye": "baslangic" (3) | "orta" (4, varsayılan) | "ileri" (6) }.
// O tarafın her hamlesi için ölçülenler:
//   derin   : Stockfish hamleyi kaçıncı derinlikten sonra hep birinci sırada tutuyor (geç buluyorsa gizli hamledir)
//   feda    : hamleden sonra rakip en az 2 puanlık taş kazanabiliyor
//   sessiz  : alış, şah ya da terfi değil, üstelik tek iyi hamle
//   terfi   : piyon vezir değil başka taş oluyor ve bu gerekli
//   tek     : ikinci en iyi hamle kazanma şansını en az 20 puan düşürüyor
//   yem     : göze ilk çarpan hamle (alış, şah, vezir çıkma) kazanma şansını en az 20 puan düşürüyor
// Motorun birinci seçmediği hamle derinlikten puan almaz; tek hamlede mat en çok 2 puandır.
// İzleyicinin hamlesi kazanma şansını en az 10 puan düşürüp 65'in altına indiriyorsa "riskli" yazılır: rakip doğru oynarsa plan çöker.
// Rakibin hatası da ölçülür: motor daha ilk bakışta hata olduğunu görüyorsa "kaba" yazılır; gerçek oyunda sık yapıldığı
// bilinmiyorsa rakip bile bile yeniliyor gibi durur. Puanı düşürmez, uyarı verir.
// Puanlar bizim ölçümüzdür, oyuncuların Elo'su değildir.
const fs = require('fs');
const path = require('path');
const { Chess } = require('chess.js');
const { Engine } = require('./engine');
const { toTurkishSan } = require('./notation');

const LIMITS = {
  depth: 16, // hamlenin izlendiği derinlik
  lureDepth: 13,
  lures: 3, // sınanan göz alıcı hamle sayısı
  gap: 20, // kazanma şansı farkı (0–100)
  blunder: 10, // hata sayılan kayıp
  safe: 65, // kazanma şansı hâlâ bunun üstündeyse hamle riskli sayılmaz
  shallow: 3, // "ilk bakış" derinliği
  mateInOne: 2, // tek hamlede matın en çok puanı
  simple: 3, // bu puanın altı: çok basit
  strong: 6, // bu puan ve üstü: güçlü
};
const LEVELS = { baslangic: 3, orta: 4, ileri: 6 };
const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const MISTAKES = ['?', '??', '?!'];

// Motor puanını (cp ya da mat) 0–100 kazanma şansına çevirir (Lichess'in formülü).
function winPct({ cp, mate }) {
  if (mate !== null && mate !== undefined) return mate > 0 ? 100 : 0;
  return 100 / (1 + Math.exp(-0.00368208 * cp));
}

// Sırası gelen tarafın karedeki taşı almakla kazanacağı taş puanı (en ucuz taşla alarak, karşılıklı).
function exchangeGain(fen, square) {
  const chess = new Chess(fen);
  const target = chess.get(square);
  if (!target || target.color === chess.turn()) return 0;
  const captures = chess.moves({ verbose: true }).filter((m) => m.to === square && m.captured);
  if (!captures.length) return 0;
  const cheapest = captures.reduce((a, b) => (VALUE[b.piece] < VALUE[a.piece] ? b : a));
  chess.move({ from: cheapest.from, to: cheapest.to, promotion: 'q' });
  return Math.max(0, VALUE[target.type] - exchangeGain(chess.fen(), square));
}

// Hamleden sonra rakibin kazanabileceği taş eksi hamlenin aldığı taş.
function sacrificed(before, uci) {
  const chess = new Chess(before);
  const move = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  if (chess.isGameOver()) return 0;
  const fen = chess.fen();
  const hanging = chess.board().flat().filter((p) => p && p.color === move.color && p.type !== 'k')
    .map((p) => exchangeGain(fen, p.square));
  return Math.max(0, Math.max(0, ...hanging) - (move.captured ? VALUE[move.captured] : 0));
}

const isQuiet = (before, uci) => {
  const m = new Chess(before).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
  return !m.captured && !m.promotion && !/[+#]/.test(m.san);
};

// Göze ilk çarpan hamleler: önce en çok taş kazandıran alış ve vezir çıkma, sonra şahlar.
function temptingMoves(fen, except, limit = LIMITS.lures) {
  return new Chess(fen).moves({ verbose: true })
    .map((m) => {
      const uci = m.from + m.to + (m.promotion || '');
      const after = new Chess(fen);
      after.move(m.san);
      const gain = (m.captured ? VALUE[m.captured] : 0) + (m.promotion === 'q' ? 8 : 0) - exchangeGain(after.fen(), m.to);
      return { uci, pull: Math.max(0, gain) * 2 + (/[+#]/.test(m.san) ? 1 : 0) };
    })
    .filter((m) => m.uci !== except && m.pull > 0)
    .sort((a, b) => b.pull - a.pull)
    .slice(0, limit)
    .map((m) => m.uci);
}

// Hamlenin birinci sıraya yerleştiği ve bir daha düşmediği ilk derinlik (hiç yerleşmediyse null).
function settledDepth(byDepth, uci) {
  let found = null;
  byDepth.forEach(({ depth, best }) => {
    if (best !== uci) found = null;
    else if (found === null) found = depth;
  });
  return found;
}

function heroPoints({ settled, sacrifice, quiet, underpromotion, only, lure, risky, forced, mate }) {
  if (risky || forced) return 0; // zayıf hamle güzel sayılmaz, zorunlu hamle bulunmaz
  const hidden = settled === null ? 0 : settled > 10 ? 3 : settled > 6 ? 2 : settled > 2 ? 1 : 0;
  const sum = hidden + (sacrifice ? 2 : 0) + (quiet && only ? 1 : 0) + (underpromotion && only ? 2 : 0) + (only ? 1 : 0) + (lure ? 2 : 0);
  return mate ? Math.min(sum, LIMITS.mateInOne) : sum;
}

function rate(heroMoves) {
  const points = heroMoves.map((m) => m.points).sort((a, b) => b - a);
  const extra = Math.min(2, points.slice(1).filter((p) => p >= LIMITS.simple).length);
  const total = (points[0] || 0) + extra;
  const level = total < LIMITS.simple ? 'basit' : total < LIMITS.strong ? 'orta' : 'güçlü';
  return { total, level };
}

async function heroReport(engine, move) {
  const { lines, byDepth } = await engine.profile(move.before, { depth: LIMITS.depth, multipv: 2 });
  const rival = lines.find((l) => l.move !== move.uci);
  const played = lines.find((l) => l.move === move.uci)
    || (await engine.profile(move.before, { depth: LIMITS.depth, only: move.uci })).lines[0];
  const own = move.mate ? 100 : winPct(played);
  let lure = null;
  for (const uci of temptingMoves(move.before, move.uci)) {
    const [line] = (await engine.profile(move.before, { depth: LIMITS.lureDepth, only: uci })).lines;
    if (own - winPct(line) >= LIMITS.gap) { lure = uci; break; }
  }
  const facts = {
    settled: settledDepth(byDepth, move.uci),
    sacrifice: sacrificed(move.before, move.uci) >= 2,
    quiet: isQuiet(move.before, move.uci),
    underpromotion: /^....[nbr]$/.test(move.uci),
    only: !rival || own - winPct(rival) >= LIMITS.gap,
    lure,
    mate: move.mate,
    risky: !move.mate && winPct(lines[0]) - own >= LIMITS.blunder && own < LIMITS.safe,
    forced: new Chess(move.before).moves().length === 1,
  };
  return { ...move, ...facts, points: heroPoints(facts) };
}

async function rivalReport(engine, move) {
  const chess = new Chess(move.before);
  if (chess.moves().length === 1) return null;
  const lossAt = async (depth) => {
    const [best] = (await engine.profile(move.before, { depth })).lines;
    const [played] = (await engine.profile(move.before, { depth, only: move.uci })).lines;
    return winPct(best) - winPct(played);
  };
  const loss = await lossAt(LIMITS.lureDepth);
  if (loss < LIMITS.blunder) return null;
  const natural = temptingMoves(move.before, null).includes(move.uci) || (await lossAt(LIMITS.shallow)) < LIMITS.gap;
  return { ...move, loss, natural };
}

// Videonun güzel hamlelerini oynayan taraf.
function heroSide(script, moves) {
  if (script.verify && script.verify.kahraman) return script.verify.kahraman;
  const praised = moves.find((m) => m.glyph === '!!') || moves.find((m) => m.glyph === '!') || [...moves].reverse().find((m) => m.mate);
  if (praised) return praised.color;
  return script.orientation === 'black' ? 'b' : 'w';
}

/** moves: verify.js'in replay() çıktısındaki hamleler; side: izleyicinin tarafı ('w' | 'b'). */
async function mechanics(moves, side) {
  const seen = new Set();
  const unique = moves.filter((m) => {
    const key = `${m.before}|${m.uci}`;
    return !seen.has(key) && seen.add(key);
  });
  const engine = new Engine();
  engine.send('setoption name Threads value 1'); // aynı senaryo hep aynı puanı alsın
  try {
    const heroMoves = [];
    const mistakes = [];
    for (const m of unique) {
      if (m.color === side) {
        if (!MISTAKES.includes(m.glyph)) heroMoves.push(await heroReport(engine, m));
      } else {
        const r = await rivalReport(engine, m);
        if (r) mistakes.push(r);
      }
    }
    return { heroMoves, mistakes, ...rate(heroMoves) };
  } finally {
    engine.quit();
  }
}

function reportLines(res) {
  const tr = (before, uci) => toTurkishSan(new Chess(before).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san);
  const hero = res.heroMoves.map((m) => {
    const marks = [
      m.forced ? 'zorunlu' : m.risky ? 'RİSKLİ' : m.settled === null ? 'motorun ilk seçimi değil' : `derinlik ${m.settled}`,
      m.sacrifice && 'feda', m.quiet && 'sessiz', m.underpromotion && 'alt terfi', m.only && 'tek hamle', m.lure && `yem: ${tr(m.before, m.lure)}`,
    ].filter(Boolean);
    return `${toTurkishSan(m.san)}: ${m.points} puan (${marks.join(', ')})`;
  });
  const rival = res.mistakes.map((m) => `rakip ${toTurkishSan(m.san)}: hata (kazanma şansı −${Math.round(m.loss)}), ${m.natural ? 'inandırıcı' : 'KABA'}`);
  return [`Hamle mekaniği: ${res.level} (${res.total} puan)`, ...hero, ...rival];
}

// { errors, warnings }: basitlik hatadır; riskli hamle ve kaba rakip hatası yazara hatırlatılır.
function problems(res, level = 'orta') {
  const min = LEVELS[level];
  if (!min) return { errors: [`"seviye" şunlardan biri olmalı: ${Object.keys(LEVELS).join(', ')}`], warnings: [] };
  const errors = res.total >= min ? [] : [`hamleler çok basit: ${res.total} puan, "${level}" düzeyi için en az ${min}; gizli, sessiz ya da feda içeren bir hamle ya da göz alıcı ama yanlış bir seçenek gerekir`];
  const risky = res.heroMoves.filter((m) => m.risky)
    .map((m) => `${toTurkishSan(m.san)} riskli: rakip doğru oynarsa bu taraf kötüleşiyor, anlatımda söylenmeli`);
  const crude = res.mistakes.filter((m) => !m.natural)
    .map((m) => `rakibin ${toTurkishSan(m.san)} hatası kaba: gerçek oyunlarda sık yapıldığı bilinmiyorsa daha inandırıcı bir hata seçilmeli`);
  return { errors, warnings: [...risky, ...crude] };
}

module.exports = {
  mechanics, heroSide, reportLines, problems, winPct, exchangeGain, sacrificed, temptingMoves, settledDepth, heroPoints, rate, LIMITS, LEVELS,
};

if (require.main === module) {
  (async () => {
    const { replay } = require('./verify');
    const args = process.argv.slice(2);
    const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
    const file = args.find((a) => a.endsWith('.json'));
    if (!file && !opt('--moves')) throw new Error('Kullanım: node src/mekanik.js scripts/<id>.json | --fen "<fen>|start" --moves "..." [--side white|black]');
    const fen = opt('--fen');
    const script = file ? JSON.parse(fs.readFileSync(path.resolve(file), 'utf8'))
      : { fen: !fen || fen === 'start' ? new Chess().fen() : fen, orientation: opt('--side') || 'white', scenes: [{ moves: opt('--moves').split(/\s+/) }] };
    const moves = replay(script).flatMap((s) => s.moves);
    const res = await mechanics(moves, heroSide(script, moves));
    const { errors, warnings } = problems(res, (script.verify && script.verify.seviye) || opt('--seviye') || 'orta');
    console.log([...reportLines(res), ...warnings.map((w) => `UYARI: ${w}`), ...errors.map((e) => `HATA: ${e}`)].join('\n  '));
  })().catch((e) => { console.error(e.message); process.exit(1); });
}
