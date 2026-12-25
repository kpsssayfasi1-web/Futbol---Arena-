// Hamle simgeleri (kanal sahibi, 2026-12-14): "hamle simgeleri gerçek satrançta nasıl olması gerekiyorsa öyle olsun".
// Simge senaryodan değil, hamlenin kendisinden çıkar (oyun sitelerinin sınıflarıyla aynı anlam):
//   kitap       açılış veritabanındaki pozisyon (data/openings.json, Lichess chess-openings, CC0)
//   parlak  !!  en iyi hamle + gerçek taş fedası (fil, at, kale ya da vezir karşılıksız alınabilir) + kötü duruma düşmez
//   harika  !   en iyi hamle ve tek iyi hamle: ikinci en iyi hamle kazanma şansında en az 15 puan geride
//   en iyi  ★   motorun ilk hamlesi
//   mükemmel    kayıp ≤ 2 puan · iyi ✓ kayıp ≤ 5 · kararsız ?! ≤ 10 · hata ? ≤ 20 · büyük hata ?? > 20
//               ayrıca daha iyi yol varken rakibe zorunlu mat veren hamle büyük hatadır
//   kaçırılan ✗ rakip az önce hata yaptı ve bu hamle onu cezalandırmadı (kayıp 5–20 puan)
// "Kayıp": hamleyi yapan tarafın kazanma şansındaki düşüş (yüzde puan), motorun en iyi hamlesine göre.
// Senaryo yalnızca "icon": false ile simgeyi gizleyebilir; sınıfı değiştiremez.
const fs = require('fs');
const path = require('path');
const { Chess } = require('chess.js');

const ICONS = ['brilliant', 'great', 'best', 'excellent', 'good', 'book', 'inaccuracy', 'mistake', 'miss', 'blunder'];
const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
// eşikler oyun sitelerinin "beklenen puan" ölçeğiyle aynı (yüzde puan)
const LOSS_STEPS = [[2, 'excellent'], [5, 'good'], [10, 'inaccuracy'], [20, 'mistake']];
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';

let BOOK = null;
function bookHas(fen) {
  if (!BOOK) BOOK = new Set(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'openings.json'), 'utf8')).positions);
  return BOOK.has(fen.split(' ').slice(0, 4).join(' '));
}

// kazanma şansı (0–100): cp ya da mat, verilen tarafın gözünden
function winPct(cp, mate) {
  if (mate !== null && mate !== undefined) return mate > 0 ? 100 : 0;
  const c = Math.max(-1500, Math.min(1500, cp || 0));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * c)) - 1);
}
// build.js değerlendirmesi beyazın gözündendir ({ cp, mate } ya da mat olmuş pozisyonda { mate: 0, winner })
function whiteWinPct(ev) {
  if (!ev) return 50;
  if (ev.mate === 0) return ev.winner === 'w' ? 100 : 0;
  return winPct(ev.cp, ev.mate);
}

// Statik değiş tokuş: sırası gelen taraf bu karedeki taşı en ucuz taşıyla alırsa net kazancı (≥ 0)
function see(chess, sq) {
  const target = chess.get(sq);
  if (!target) return 0;
  const caps = chess.moves({ verbose: true }).filter((mv) => mv.to === sq && mv.captured && (!mv.promotion || mv.promotion === 'q'));
  if (!caps.length) return 0;
  caps.sort((a, b) => VALUE[a.piece] - VALUE[b.piece]);
  chess.move(caps[0]);
  const gain = VALUE[target.type] - see(chess, sq);
  chess.undo();
  return Math.max(0, gain);
}
// Hamleden sonra rakip, hamleyi yapanın bir taşını (fil ve üstü) en az 2 puan kârla alabiliyor mu?
// Hamlenin kendi aldığı taşın değeri düşülür (fil verip piyon almak 2 puanlık fedadır).
function isSacrifice(fenAfter, mover, capturedValue = 0) {
  const chess = new Chess(fenAfter);
  if (chess.isGameOver()) return false;
  let worst = 0;
  chess.board().flat().forEach((sqr) => {
    if (!sqr || sqr.color !== mover || VALUE[sqr.type] < 3 || sqr.type === 'k') return;
    worst = Math.max(worst, see(chess, sqr.square));
  });
  return worst - capturedValue >= 2;
}

// m: build.js hamle kaydı (fenBefore, fen, from, to, promotion, color, captured, eval)
// lines: hamleden önceki pozisyonun motor analizi (sırası gelen tarafın gözünden, en iyisi önce, en az 1 satır)
// ctx: { prevIcon (rakibin bir önceki hamlesinin simgesi), inBook (bu hamleye kadar her hamle kitaptaydı) }
function classifyMove(m, lines, ctx = {}) {
  const uci = m.from + m.to + (m.promotion || '');
  if (ctx.inBook && bookHas(m.fen)) return { icon: 'book', loss: 0 };
  if (!lines || !lines.length) return { icon: null, loss: 0 };
  const best = lines[0];
  const bestWin = winPct(best.cp, best.mate);
  const sign = m.color === 'w' ? 1 : -1;
  const afterWin = sign > 0 ? whiteWinPct(m.eval) : 100 - whiteWinPct(m.eval);
  const isTop = best.move === uci;
  const loss = isTop ? 0 : Math.max(0, bestWin - afterWin);
  const legal = new Chess(m.fenBefore).moves().length;
  if (isTop || loss <= 0.5) {
    const capturedValue = m.captured ? VALUE[m.captured] : 0;
    if (legal > 1 && afterWin >= 50 && isSacrifice(m.fen, m.color, capturedValue)) return { icon: 'brilliant', loss };
    const second = lines[1];
    const recapture = m.captured && ctx.prevTo === m.to;
    if (second && legal > 1 && !recapture && winPct(second.cp, second.mate) <= bestWin - 15 && afterWin >= 40) return { icon: 'great', loss };
    if (isTop) return { icon: 'best', loss };
  }
  // rakibe zorunlu mat veren hamle (en iyi yolda mat yokken ya da daha uzun sürerken)
  const matedAfter = m.eval && ((m.eval.mate !== null && m.eval.mate !== undefined && m.eval.mate !== 0 && Math.sign(m.eval.mate) === -sign));
  const bestMated = best.mate !== null && best.mate !== undefined && best.mate < 0;
  if (matedAfter && !bestMated) return { icon: 'blunder', loss };
  if (ctx.prevIcon && ['mistake', 'blunder'].includes(ctx.prevIcon) && loss >= 5 && loss < 20) return { icon: 'miss', loss };
  for (const [max, name] of LOSS_STEPS) if (loss <= max) return { icon: name, loss };
  return { icon: 'blunder', loss };
}

const isStart = (fen) => fen.split(' ').slice(0, 4).join(' ') === START;

module.exports = { ICONS, VALUE, winPct, whiteWinPct, see, isSacrifice, classifyMove, bookHas, isStart };
