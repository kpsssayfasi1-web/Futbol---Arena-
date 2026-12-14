// Hamle simgeleri (kanal sahibi, 2026-12-14): oyun sitelerindeki gibi her hamlenin üstünde bir değerlendirme simgesi.
// Simgeler ChessLab'in kendi çizimidir (renderer3d/icons.js); sınıf burada belirlenir:
//   1. sahnedeki "icon" alanı (false: o hamlede simge yok),
//   2. senaryo işareti ("glyph": "!!", "!", "?!", "?", "??", "miss", "book"),
//   3. yoksa Stockfish: hamleyi yapan tarafın kazanma şansındaki düşüş (yüzde puan).
// "Parlak" (!!) ve "harika" (!) yalnızca senaryoda verilir: bunu motor değil hikâye söyler (fedayı verify.js denetler).

const ICONS = ['brilliant', 'great', 'best', 'excellent', 'good', 'book', 'inaccuracy', 'mistake', 'miss', 'blunder'];

const GLYPH_ICON = {
  '!!': 'brilliant',
  '!': 'great',
  '★': 'best',
  '!?': 'excellent',
  '?!': 'inaccuracy',
  '?': 'mistake',
  '??': 'blunder',
  miss: 'miss',
  '✗': 'miss',
  book: 'book',
};

// kazanma şansındaki düşüşe göre eşikler (yüzde puan); aşağıdan yukarı ilk uyan sınıf
const LOSS_STEPS = [
  [2, 'best'],
  [5, 'excellent'],
  [10, 'good'],
  [20, 'inaccuracy'],
  [30, 'mistake'],
];

// Stockfish değerlendirmesi (beyazın gözünden) → beyazın kazanma şansı, 0–100
function whiteWinPct(ev) {
  if (!ev) return 50;
  if (ev.mate === 0) return ev.winner === 'w' ? 100 : 0;
  if (ev.mate !== null && ev.mate !== undefined) return ev.mate > 0 ? 100 : 0;
  const cp = Math.max(-1500, Math.min(1500, ev.cp || 0));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);
}

function classifyByEval(before, after, color) {
  const sign = color === 'w' ? 1 : -1;
  const loss = sign * (whiteWinPct(before) - whiteWinPct(after));
  for (const [max, name] of LOSS_STEPS) if (loss <= max) return name;
  return 'blunder';
}

// scene: senaryodaki sahne; move: build.js hamle kaydı (eval dolu); before: hamleden önceki değerlendirme
function iconFor({ scene = {}, move, before, isLast, enabled = true }) {
  if (!enabled) return null;
  if (isLast && scene.icon === false) return null;
  if (isLast && typeof scene.icon === 'string' && ICONS.includes(scene.icon)) return scene.icon;
  if (scene.book) return 'book'; // açılış kitabı: sahnedeki bütün hamleler
  if (move.glyph && GLYPH_ICON[move.glyph]) return GLYPH_ICON[move.glyph];
  if (!move.eval || !before) return null;
  return classifyByEval(before, move.eval, move.color);
}

module.exports = { ICONS, GLYPH_ICON, whiteWinPct, classifyByEval, iconFor };
