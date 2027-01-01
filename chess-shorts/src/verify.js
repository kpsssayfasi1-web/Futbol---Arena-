#!/usr/bin/env node
// Checks a video script before it is rendered, so no video goes out with a wrong move or
// a wrong claim. render.js runs this first and stops on any error (skip: --no-verify).
//
// Usage: node src/verify.js scripts/<id>.json [--depth 24] [--no-engine]
//
// Checks:
//   chess: every move is legal; "#" moves and MAT banners really are checkmate; the
//     caption's move matches the move played; squares in highlights and arrows exist.
//   arrows, light beams and lanes: the colour keeps its meaning (red: the piece attacks the square,
//     green: it moves there or guards it, blue: plan, yellow: attention); a lane is a straight line.
//   claims in the narration: "tek kare: e8" (the king's only square), "tek yasal hamle",
//     "çifte şah", "şah çekiyor", "bu mat", and "d6'daki piyon" style piece-on-square claims.
//   engine (Stockfish, depth >= 24):
//     mate videos: every unmarked move keeps the forced mate; the mating side plays the
//       fastest mate, the defender the longest resistance. A "!!" move or
//       "verify": { "unique": true } must be the only fastest mate.
//     other videos: every unmarked move is within the tolerance of the engine's best move
//       (default 50 centipawns, 90 in "fast" scenes); "?" and "??" moves must lose at least
//       a pawn; "!" and "!!" moves must be the best move.
//   move quality (src/mekanik.js, since 2026-12-30): how hidden, sacrificial, quiet or tempting-to-miss the moves are.
//     Too simple is an error for new Shorts, a warning for long videos and for older ones.
//   realism (src/gercekcilik.js, since 2026-12-30): would real players make these moves? Every move of both sides gets 0-10
//     from real game counts, the Maia human-move model and Stockfish; below 6 is an error for new Shorts, a warning otherwise.
//   house style (warnings): questions to the viewer, old spellings of the channel name.
//   YouTube info (src/publish.js, since 2026-12-26): no #short(s), no pawn emoji or font line in the description,
//     "satranç nasıl oynanır" always among the tags. Errors for new videos.
//   narration rules (src/narration.js, since 2026-12-14): sentence length, hype words, spoken squares,
//     spoken subscribe call, one answered objection question. Errors for new videos, warnings for old ones.
//   no repeats (src/repeats.js): the starting position, the on-screen title and the YouTube titles
//     must not appear in any other script in scripts/.
//
// Per-script options: "verify": { "mode": "mate" | "eval" | "result" (endgames: every move keeps win/draw), "unique": true, "tolerance": 50,
//   "historical": true (a real game or study: engine findings are warnings),
//   "seviye": "baslangic" | "orta" (default) | "ileri" (the audience: sets the lowest move-quality score), "kahraman": "w" | "b" (whose moves
//   are scored), "basitNot": "why simple moves are right here" (too simple becomes a warning),
//   "mantikNot": "why an unlikely move is right here" (unrealistic becomes a warning),
//   "allowRepeat": true (a compilation that reuses earlier positions on purpose: repeats become warnings) }
// Per-scene: "only": true (the scene's last move is the only good one: checked against the engine's next best),
//   "good": true (a good but not the best move, shown on purpose, e.g. the middle level in "Acemi, Orta, Usta":
//   it must keep a clear win, mate or at least +2), "alt": true (a "what if" side line: the defender may play a weaker move on purpose;
//   scenes with "goto" count as side lines too). A mistake shown on purpose carries "glyph": "?" or "??".
const fs = require('fs');
const path = require('path');
const { Chess } = require('chess.js');
const { Engine } = require('./engine');
const { toTurkishSan } = require('./notation');
const { repeatChecks } = require('./repeats');
const { narrationChecks, legacyIds } = require('./narration');
const { mechanics, heroSide, reportLines, problems } = require('./mekanik');
const { realism, realismLines, realismProblems } = require('./gercekcilik');
const { channelRuleProblems, isPublishedBefore } = require('./publish');
const GLYPHS = ['!!', '!', '★', '!?', '?!', '?', '??'];

const ROOT = path.join(__dirname, '..');
const CACHE_FILE = path.join(ROOT, '.cache', 'verify.json');
const SQ = /^[a-h][1-8]$/;

// Board themes as defined in the renderer, and the piece sets on disk.
function themeNames() {
  const src = fs.readFileSync(path.join(ROOT, 'renderer', 'util.js'), 'utf8');
  const block = src.slice(src.indexOf('CS.THEMES = {'), src.indexOf('CS.COLORS'));
  return [...block.matchAll(/^\s{4}(\w+): \{/gm)].map((m) => m[1]);
}
function pieceSets() {
  return fs.readdirSync(path.join(ROOT, 'assets', 'pieces')).filter((d) => fs.statSync(path.join(ROOT, 'assets', 'pieces', d)).isDirectory());
}
// 3B görünüm adları (renderer3d/looks.json)
function looks3d() {
  const L = JSON.parse(fs.readFileSync(path.join(ROOT, 'renderer3d', 'looks.json'), 'utf8'));
  return { boards: Object.keys(L.boards), pieces: Object.keys(L.pieces), avoid: L.avoid || [], def: L.default };
}
// the format pool (FORMATLAR.md); a video's subtitle is one of these names
const FORMAT_NAMES = ['Laboratuvar Dersi', 'Mat Deseni Dersi', 'Bulmaca: Sen Bul', 'Açılış Tuzağı', 'Efsane Oyunlar ve Etütler',
  'Uzun Ders (yatay)', 'Taktik Motif Dersi', 'Oyunsonu Tekniği', 'Taşın Gücü', 'Hamle Hamle Bir Oyun', 'Plan Dersi',
  'Savunma Dersi', 'Kural ve İstisna', 'Zayıf Kare', 'Açılış Fikri', 'Tek Hata',
  'Ters Köşe', 'Satranç Hikâyesi', 'Motorun Hamlesi', 'Kıl Payı', 'İlginç Bilgiler',
  'Ya Zafer Ya Felaket', 'Acemi, Orta, Usta', 'Şampiyonların Gafları', 'Nadir Matlar', 'İlk 5', 'Seri Matlar', 'Yanlış Bilinenler',
  'Satranç Belgeseli', 'Ölümsüz Oyun', 'Dünya Şampiyonları', 'En İyi 10', 'Kolaydan İmkânsıza', 'Maç Anlatımı', 'Tuzak Derlemesi', 'Açılış Rehberi',
  'Satranç Gizemleri', 'Unutulan Dâhiler', 'Handikap Maçları', 'Açılış Turnuvası', 'Ekrandaki Satranç', 'Satranç Rekorları'];
// since 2026-12-07 most videos are "normal" (not lessons): these formats tell a story and never speak of a lesson
const NORMAL_FORMATS = ['Bulmaca: Sen Bul', 'Açılış Tuzağı', 'Efsane Oyunlar ve Etütler', 'Hamle Hamle Bir Oyun', 'Tek Hata',
  'Ters Köşe', 'Satranç Hikâyesi', 'Motorun Hamlesi', 'Kıl Payı', 'İlginç Bilgiler',
  'Ya Zafer Ya Felaket', 'Acemi, Orta, Usta', 'Şampiyonların Gafları', 'Nadir Matlar', 'İlk 5', 'Seri Matlar',
  'Satranç Belgeseli', 'Ölümsüz Oyun', 'Dünya Şampiyonları', 'En İyi 10', 'Kolaydan İmkânsıza', 'Maç Anlatımı', 'Tuzak Derlemesi',
  'Satranç Gizemleri', 'Unutulan Dâhiler', 'Handikap Maçları', 'Açılış Turnuvası', 'Ekrandaki Satranç', 'Satranç Rekorları'];
const PIECE_WORDS = [
  ['p', /^piyon/], ['n', /^at(ı|a|ın|la|ı|tan)?$/], ['b', /^fil/], ['r', /^kale/], ['q', /^vezir/], ['k', /^şah(ı|a|ın|tan)?$/],
];

function pieceOfWord(word) {
  const w = word.toLocaleLowerCase('tr-TR');
  const hit = PIECE_WORDS.find(([, re]) => re.test(w));
  return hit ? hit[0] : null;
}

function loadCache() {
  try { return JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8')); } catch { return {}; }
}

// Replays the script scene by scene: positions before/after each scene and every move.
function replay(script) {
  const chess = new Chess(script.fen);
  const marks = {};
  const scenes = [];
  script.scenes.forEach((scene, i) => {
    if (scene.fen) chess.load(scene.fen);
    if (scene.goto) {
      if (!marks[scene.goto]) throw new Error(`Sahne ${i + 1}: "${scene.goto}" işareti yok`);
      chess.load(marks[scene.goto]);
    }
    const start = chess.fen();
    const sans = scene.moves || (scene.move ? [scene.move] : []);
    const moves = sans.map((san, k) => {
      const before = chess.fen();
      let mv;
      try { mv = chess.move(san); } catch (e) { throw new Error(`Sahne ${i + 1}: geçersiz hamle "${san}" (${before})`); }
      return {
        san: mv.san, sanTr: toTurkishSan(mv.san), color: mv.color, uci: mv.from + mv.to + (mv.promotion || ''),
        before, after: chess.fen(), mate: chess.isCheckmate(), check: chess.inCheck(),
        glyph: k === sans.length - 1 ? scene.glyph || null : null, fast: !!scene.fast, scene: i,
        sideline: !!(scene.goto || scene.alt),
        only: k === sans.length - 1 && !!scene.only, // "the only move": every other move is clearly worse // "what if" scenes show a weaker defence on purpose
        good: k === sans.length - 1 && !!scene.good, // a good but not the best move (format 23 "orta" level): must keep a clear win
      };
    });
    scenes.push({ scene, index: i, start, end: chess.fen(), moves });
    if (scene.mark) marks[scene.mark] = chess.fen();
  });
  return scenes;
}

function kingSquare(chess, color) {
  for (const row of chess.board()) for (const p of row) if (p && p.type === 'k' && p.color === color) return p.square;
  return null;
}

function checkers(fen) {
  const c = new Chess(fen);
  const side = c.turn();
  const ks = kingSquare(c, side);
  return c.attackers(ks, side === 'w' ? 'b' : 'w');
}

// Arrow colours have fixed meanings (FORMATLAR.md, ev kuralı 13):
//   red    = attack / threat: the piece hits that square (or could move there on its turn)
//   green  = good move or protection: the move is played, is legal, or the piece guards that square
//   blue   = plan: a later idea, no condition
//   yellow = caution: a doubtful move or something easy to miss, no condition
const ARROW_COLORS = ['red', 'green', 'blue', 'yellow'];

function withTurn(fen, color) {
  const f = fen.split(' ');
  f[1] = color;
  f[3] = '-';
  try { return new Chess(f.join(' ')); } catch { return null; }
}

// Does the piece on `a` attack, guard or (on its turn) move to `b` in this position?
function reaches(fen, a, b) {
  const piece = new Chess(fen).get(a);
  if (!piece) return false;
  const c = withTurn(fen, piece.color);
  if (!c) return false;
  if (c.attackers(b, piece.color).includes(a)) return true;
  if (c.moves({ square: a, verbose: true }).some((m) => m.to === b)) return true;
  return xray(c, a, b, piece.type);
}

// A pin or a battery: a bishop, rook or queen on `a` aims at `b` through exactly one piece.
function xray(c, a, b, type) {
  const df = b.charCodeAt(0) - a.charCodeAt(0);
  const dr = b.charCodeAt(1) - a.charCodeAt(1);
  const straight = df === 0 || dr === 0;
  const diagonal = Math.abs(df) === Math.abs(dr);
  if (!(straight || diagonal) || (df === 0 && dr === 0)) return false;
  if (type === 'b' && !diagonal) return false;
  if (type === 'r' && !straight) return false;
  if (!['b', 'r', 'q'].includes(type)) return false;
  const n = Math.max(Math.abs(df), Math.abs(dr));
  let between = 0;
  for (let k = 1; k < n; k++) {
    const sq = String.fromCharCode(a.charCodeAt(0) + Math.sign(df) * k) + String.fromCharCode(a.charCodeAt(1) + Math.sign(dr) * k);
    if (c.get(sq)) between++;
  }
  return between <= 1;
}

function straightLine(a, b) {
  const df = Math.abs(b.charCodeAt(0) - a.charCodeAt(0));
  const dr = Math.abs(b.charCodeAt(1) - a.charCodeAt(1));
  return (df || dr) && (df === 0 || dr === 0 || df === dr);
}

function arrowMeaningError(a, b, col, positions, moves) {
  if (!ARROW_COLORS.includes(col)) return `ok ${a}-${b}: renk "${col}" değil, ${ARROW_COLORS.join('/')} olmalı`;
  if (col === 'blue' || col === 'yellow') return null;
  const played = moves.some((m) => m.from === a && m.to === b);
  if (played || positions.some((fen) => reaches(fen, a, b))) return null;
  return col === 'red'
    ? `kırmızı ok ${a}-${b}: ${a} karesindeki taş ${b} karesine saldırmıyor (plan ise mavi ok)`
    : `yeşil ok ${a}-${b}: hamle oynanmıyor; ${a} karesindeki taş ${b} karesine gidemiyor, onu korumuyor (plan ise mavi ok)`;
}

// Static checks: no engine needed.
function staticChecks(script, scenes, out) {
  const style = narrationChecks(script, out);
  const err = (i, msg) => out.errors.push(`Sahne ${i + 1}: ${msg}`);
  const warn = (i, msg) => out.warnings.push(`Sahne ${i + 1}: ${msg}`);
  const themes = themeNames();
  const sets = pieceSets();
  if (script.theme && !themes.includes(script.theme)) out.errors.push(`Bilinmeyen tahta teması "${script.theme}" (${themes.join(', ')})`);
  if (script.keywords != null && (!Array.isArray(script.keywords) || script.keywords.length > 3 || script.keywords.some((k) => typeof k !== 'string' || !k.trim())))
    out.errors.push('"keywords" en fazla 3 kelimelik bir liste olmalı');
  // 3B görünüm (ev kuralı 16): tahta ve taş seti renderer3d/looks.json'dan, ayrışmayan eşleşmeler yasak
  if (script.renderer != null && !['2d', '3d', 'long'].includes(script.renderer)) out.errors.push(`"renderer" "2d", "3d" ya da "long" (uzun video, yatay) olmalı`);
  if (script.renderer === 'long' && script.layout !== 'landscape') out.errors.push('"renderer": "long" yalnızca yatay (landscape) uzun videoda kullanılır');
  const looks = looks3d();
  if (script.host != null && typeof script.host !== 'boolean') out.errors.push('"host" true ya da false olmalı (sunucu maskot)');
  if (script.board != null && !looks.boards.includes(script.board)) out.errors.push(`Bilinmeyen 3B tahta "${script.board}" (${looks.boards.join(', ')})`);
  if (script.pieces != null && !looks.pieces.includes(script.pieces)) out.errors.push(`Bilinmeyen 3B taş seti "${script.pieces}" (${looks.pieces.join(', ')})`);
  const pair = [script.pieces || looks.def.pieces, script.board || looks.def.board];
  if (looks.avoid.some(([p, b]) => p === pair[0] && b === pair[1])) out.errors.push(`"${pair[0]}" taşları "${pair[1]}" tahtasında tahtadan ayrışmıyor; başka bir tahta ya da taş seti seç`);
  if (script.pieceSet && !sets.includes(script.pieceSet)) out.errors.push(`Bilinmeyen taş seti "${script.pieceSet}" (${sets.join(', ')})`);
  scenes.forEach(({ scene, index: i, start, end, moves }) => {
    const text = `${scene.say || ''} ${(scene.caption || '').replace(/\*/g, '')}`;
    if (scene.theme && !themes.includes(scene.theme)) err(i, `bilinmeyen tahta teması "${scene.theme}"`);
    // "threat": the shaking piece must stand there and really be attacked at the end of the scene
    (scene.threat || []).forEach((sq) => {
      if (!SQ.test(sq)) return err(i, `geçersiz kare "${sq}" (threat)`);
      const c = new Chess(end);
      const piece = c.get(sq);
      if (!piece) return err(i, `threat: ${sq} boş, titreyecek taş yok`);
      if (!c.attackers(sq, piece.color === 'w' ? 'b' : 'w').length) err(i, `threat: ${sq}'deki taş saldırı altında değil`);
    });
    const last = moves[moves.length - 1];
    const endPos = new Chess(end);
    const positions = [start, ...moves.map((mv) => mv.after)]; // every position shown in the scene

    (scene.highlights || []).forEach(([sq]) => { if (!SQ.test(sq)) err(i, `geçersiz kare "${sq}" (highlights)`); });
    // arrows, light beams and lit lanes carry the same colour meanings
    [['arrows', 'ok'], ['beams', 'hüzme'], ['lanes', 'hat']].forEach(([key, name]) => {
      (scene[key] || []).forEach(([a, b, col]) => {
        if (!SQ.test(a) || !SQ.test(b)) return err(i, `geçersiz ${name} ${a}-${b}`);
        if (!new Chess(start).get(a) && !endPos.get(a)) warn(i, `${name} ${a}'den başlıyor ama ${a} boş`);
        if (key === 'lanes' && !straightLine(a, b)) return err(i, `hat ${a}-${b}: düz bir çizgi değil (dikey, yatay ya da çapraz olmalı)`);
        const bad = arrowMeaningError(a, b, col, positions, moves);
        if (bad) err(i, key === 'arrows' ? bad : bad.replace(/^(kırmızı |yeşil )?ok /, `$1${name} `));
      });
      const at = scene[`${key}At`];
      if (at && (!Array.isArray(at) || at.length !== (scene[key] || []).length)) err(i, `"${key}At" her ${name} için bir zaman içermeli`);
    });
    (scene.spotlight || []).forEach((sq) => { if (!SQ.test(sq)) err(i, `geçersiz kare "${sq}" (spotlight)`); });
    // kamera ve etiketler (ev kuralı 15): yaklaşma, kareye dalış, bölüm etiketi
    if (scene.focus) {
      const sqs = scene.focus.squares || (scene.focus.square ? [scene.focus.square] : []);
      if (!sqs.length) err(i, 'focus: en az bir kare gerekli ("squares")');
      sqs.forEach((sq) => { if (!SQ.test(sq)) err(i, `geçersiz kare "${sq}" (focus)`); });
      const z = scene.focus.zoom ?? 1.7;
      // "wide": true: yaklaşma değil geniş kadraj (dikey videoda kenardaki taşlar kesilmesin diye)
      const min = scene.focus.wide === true ? 0.9 : 1.2;
      if (typeof z !== 'number' || z < min || z > 2.4) err(i, `focus.zoom ${String(min).replace('.', ',')} ile 2,4 arasında olmalı`);
    }
    if (scene.dive) {
      if (!SQ.test(scene.dive)) err(i, `geçersiz kare "${scene.dive}" (dive)`);
      if (!scene.fen) err(i, 'dive yalnızca yeni pozisyonla ("fen") açılan sahnede kullanılır');
      if (i === 0) err(i, 'ilk sahnede dive olmaz (dalınacak önceki sahne yok)');
    }
    if (scene.tag != null) {
      if (typeof scene.tag !== 'string' || !scene.tag.trim()) err(i, 'tag boş olamaz');
      else if (scene.tag.length > 22) err(i, `tag en fazla 22 harf: "${scene.tag}"`);
      else if (/\b[a-h][1-8]\b/i.test(scene.tag)) err(i, `tag kare adı içeremez: "${scene.tag}"`);
    }
    // 3B: tahtaya yatan etiket, karartma, halkalar
    if (scene.label != null) {
      const text = typeof scene.label === 'string' ? scene.label : scene.label && scene.label.text;
      if (typeof text !== 'string' || !text.trim()) err(i, 'label boş olamaz');
      else if (text.length > 20) err(i, `label en fazla 20 harf: "${text}"`);
      else if (/\b[a-h][1-8]\b/i.test(text)) err(i, `label kare adı içeremez: "${text}"`);
      if (typeof scene.label === 'object' && scene.label.square && !SQ.test(scene.label.square)) err(i, `geçersiz kare "${scene.label.square}" (label)`);
    }
    // hamle simgeleri (src/icons.js): senaryo işareti ya da elle verilen simge tanınmalı
    if (scene.glyph != null && !GLYPHS.includes(scene.glyph)) err(i, `bilinmeyen işaret "${scene.glyph}" (glyph: ${GLYPHS.join(' ')})`);
    // simge hamleden çıkar (src/icons.js); senaryo yalnızca "icon": false ile gizleyebilir
    if (scene.icon != null && scene.icon !== false) err(i, `"icon" yalnızca false olabilir: simge hamlenin kendisinden çıkar ("${scene.icon}" yazılamaz)`);
    if (scene.icon === false && !(scene.moves || scene.move)) err(i, 'icon yalnızca hamlesi olan sahnede kullanılır');
    if (scene.dim != null && typeof scene.dim !== 'boolean') err(i, 'dim true ya da false olmalı');
    (scene.rings || []).forEach((r) => {
      const sq = typeof r === 'string' ? r : Array.isArray(r) ? r[0] : r && r.square;
      if (!SQ.test(sq || '')) err(i, `geçersiz kare "${sq}" (rings)`);
    });
    if (scene.ringsAt && (!Array.isArray(scene.ringsAt) || scene.ringsAt.length !== (scene.rings || []).length)) err(i, '"ringsAt" her halka için bir zaman içermeli');
    if (scene.movesAt) {
      const n = (scene.moves || (scene.move ? [scene.move] : [])).length;
      const ok = Array.isArray(scene.movesAt) && scene.movesAt.length === n && scene.movesAt.every((v, k) => typeof v === 'number' && v >= 0 && (k === 0 || v > scene.movesAt[k - 1]));
      if (!ok) err(i, '"movesAt" her hamle için artan bir zaman içermeli');
    }

    // the caption's move must be the move played
    const token = (scene.caption || '').replace(/\*/g, '').trim().split(/[\s:]+/)[0];
    if (last && /^(O-O(-O)?|[ŞVKFA]?[a-h]?[1-8]?x?[a-h][1-8](=[VKFA])?)[+#]?[!?]*$/.test(token)) {
      const shown = moves.find((mv) => mv.sanTr === token.replace(/[!?]+$/, ''));
      if (!shown) err(i, `yazıdaki hamle "${token}" bu sahnede oynanmıyor (${moves.map((mv) => mv.sanTr).join(' ')})`);
    }
    if (scene.banner && /MAT/i.test(scene.banner.text) && !/PAT/i.test(scene.banner.text) && !endPos.isCheckmate()) err(i, 'MAT afişi var ama pozisyon mat değil');
    if (/\b(bu|ve) mat(\.|,|!|$)/i.test(scene.say || '') && !endPos.isCheckmate()) err(i, 'anlatım "mat" diyor ama pozisyon mat değil');
    moves.forEach((m) => { if (/#$/.test(m.san) !== m.mate) err(i, `${m.sanTr}: mat işareti tutarsız`); });

    // "tek kare: e8" -> the king of the side to move has exactly that square
    const only = text.match(/tek kare\s*:?\s*([a-h][1-8])/i);
    if (only) {
      const ok = positions.some((fen) => {
        const c = new Chess(fen);
        const dest = [...new Set(c.moves({ verbose: true }).filter((m) => m.piece === 'k').map((m) => m.to))];
        return dest.length === 1 && dest[0] === only[1];
      });
      if (!ok) err(i, `"tek kare ${only[1]}" iddiası doğru değil`);
    }
    // "tek yasal hamle" / "başka yasal hamlesi yok"
    if (/tek yasal hamle|başka yasal hamlesi yok|başka yasal hamle yok/i.test(text)) {
      const ok = positions.some((fen) => new Chess(fen).moves().length === 1);
      if (!ok) err(i, '"tek yasal hamle" iddiası doğru değil');
    }
    if (/çifte şah/i.test(text) && moves.length && !positions.some((fen) => checkers(fen).length === 2)) err(i, '"çifte şah" denmiş ama çifte şah yok');
    if (/şah çekiyor/i.test(scene.say || '') && moves.length && !moves.some((m) => m.check)) err(i, '"şah çekiyor" denmiş ama hamle şah çekmiyor');

    // "d6'daki piyon", "f8'de kendi kalesi": a piece of that kind stands on that square
    const re = /([a-h][1-8])['’]?(?:(?:de|da|te|ta)ki\s+(?:beyaz\s+|siyah\s+)?([a-zçğıöşü]+)|(?:de|da|te|ta)\s+(?:kendi\s+|beyaz\s+|siyah\s+)?([a-zçğıöşü]+)\s+(?:duruyor|var|bekliyor))/gi;
    let m;
    while ((m = re.exec(scene.say || ''))) {
      const type = pieceOfWord(m[2] || m[3]);
      if (!type) continue;
      const ok = positions.some((fen) => { const p = new Chess(fen).get(m[1]); return p && p.type === type; });
      if (!ok) err(i, `"${m[0]}" denmiş ama ${m[1]} karesinde o taş yok`);
    }
  });
  // since 2026-12-06: no lesson numbers ("Ders 2", "birinci ders") anywhere; the subtitle is the format's name
  const numbered = /\bders\s*\d+|\b(birinci|ikinci|üçüncü|dördüncü|beşinci|altıncı|yedinci|sekizinci|dokuzuncu|onuncu)\s+ders\b/i;
  const yt0 = script.youtube || {};
  [['başlık', script.title], ['alt başlık', script.subtitle], ['kapak çipi', script.cover && script.cover.chip],
    ...((script.cover && script.cover.lines) || []).map((l) => ['kapak yazısı', l]),
    ...(yt0.titles || []).map((t) => ['YouTube başlığı', t]),
    ...script.scenes.map((s, k) => [`Sahne ${k + 1} anlatımı`, s.say]),
  ].forEach(([where, text]) => {
    if (text && numbered.test(text)) out.errors.push(`${where} ders numarası içeriyor: "${text.match(numbered)[0]}" (numara kullanılmaz)`);
  });
  if (NORMAL_FORMATS.includes(script.subtitle)) {
    const lesson = /\bders(ler|leri|lerde|te|i|in)?\b|\bderste\b/i;
    [...script.scenes.map((s, k) => [`Sahne ${k + 1} anlatımı`, s.say]), ...script.scenes.map((s, k) => [`Sahne ${k + 1} balonu`, s.caption]),
      ...(yt0.titles || []).map((t) => ['YouTube başlığı', t]), ['YouTube açıklaması', yt0.description], ['sabit yorum', yt0.pinnedComment]]
      .forEach(([where, text]) => {
        if (text && lesson.test(text)) out.warnings.push(`${where} "ders" diyor; "${script.subtitle}" normal video formatı, ders sözü kullanılmaz`);
      });
  }
  // long videos: the first 30 seconds carry the hook; no greeting, no subscribe call, no question (FORMATLAR.md)
  if (script.layout === 'landscape') {
    script.scenes.slice(0, 2).forEach((s, k) => {
      if (/merhaba|hoş ?geldin|kanalıma/i.test(s.say || '')) out.warnings.push(`Sahne ${k + 1}: uzun videonun girişinde selamlama var; ilk cümle videonun en çarpıcı anıyla başlar`);
      if (/abone/i.test(s.say || '')) out.warnings.push(`Sahne ${k + 1}: uzun videonun girişinde abone çağrısı var; çağrı ortada ve kapanışta yapılır`);
    });
  }
  if (!FORMAT_NAMES.includes(script.subtitle)) out.errors.push(`alt başlık formatın adı olmalı (${FORMAT_NAMES.join(', ')}); şu an: "${script.subtitle}"`);
  if (script.cover && script.cover.chip && script.cover.chip !== script.subtitle) out.errors.push(`kapak çipi format adı olmalı ("${script.subtitle}"); şu an: "${script.cover.chip}"`);

  // title, subtitle and cover lines are shown in capitals: "g3" would read "G3", wrong notation
  const upper = [['title', script.title], ['subtitle', script.subtitle], ...((script.cover && script.cover.lines) || []).map((l) => ['kapak yazısı', l])];
  upper.forEach(([where, text]) => {
    const sq = String(text || '').replace(/\*/g, '').match(/(^|[^A-Za-zÇĞİÖŞÜçğıöşü])([a-h][1-8])(?![0-9])/);
    if (sq) out.errors.push(`${where} "${text}" kare adı içeriyor (${sq[2]}); büyük harfe çevrilince yanlış yazılır`);
  });
  const yt = JSON.stringify(script.youtube || {});
  if (script.youtube && !isPublishedBefore(script.id)) {
    channelRuleProblems(script.youtube).forEach((p) => out.errors.push(`YouTube bilgileri: ${p}`));
  }
  const oldName = yt.match(/Chess Lab|ChessLab/);
  if (oldName) out.warnings.push(`YouTube bilgilerinde eski kanal adı "${oldName[0]}" geçiyor; kanal adı Chesslab`);
  if (/\?/.test((script.youtube && script.youtube.pinnedComment) || '')) out.warnings.push('sabit yorum soru içeriyor');
}

// Engine checks: every move judged against Stockfish.
async function engineChecks(script, scenes, out, depth) {
  const cache = loadCache();
  const engine = new Engine();
  const analyse = async (fen, multipv = 2) => {
    const key = `${depth}|${multipv}|${fen}`;
    if (!cache[key]) cache[key] = await engine.analyse(fen, { depth, multipv });
    return cache[key];
  };
  const opts = script.verify || {};
  const allMoves = scenes.flatMap((s) => s.moves);
  const mode = opts.mode || (allMoves.some((m) => m.mate) ? 'mate' : 'eval');
  const tol = opts.tolerance || 50;
  let err = (m, msg) => out.errors.push(`Sahne ${m.scene + 1}, ${m.sanTr}: ${msg}`);
  const warn = (m, msg) => out.warnings.push(`Sahne ${m.scene + 1}, ${m.sanTr}: ${msg}`);
  const score = (l) => (l.mate !== null ? (l.mate > 0 ? 100000 - l.mate : -100000 - l.mate) : l.cp);
  // outcome class for endgames: win (1), draw (0), loss (-1)
  const cls = (l) => (l.mate !== null ? Math.sign(l.mate) : l.cp >= 200 ? 1 : l.cp <= -200 ? -1 : 0);
  const CLS_TR = { 1: 'kazanç', 0: 'beraberlik', '-1': 'kayıp' };

  // historical games and studies: the moves are what was played; engine findings become warnings
  if (opts.historical) err = (m, msg) => warn(m, `(tarihi oyun) ${msg}`);
  try {
    for (const m of allMoves) {
      const lines = await analyse(m.before, 3);
      const best = lines[0];
      const mine = lines.find((l) => l.move === m.uci);
      let after = null;
      if (!m.mate && !new Chess(m.after).isGameOver()) after = (await analyse(m.after, 1))[0];
      // the mover's result after the move (sign flipped back to the mover)
      const res = m.mate ? { mate: 1, cp: null } : after ? { mate: after.mate === null ? null : -after.mate + (after.mate > 0 ? 0 : 1), cp: after.cp === null ? null : -after.cp } : { mate: null, cp: 0 };
      const mistake = m.glyph === '?' || m.glyph === '??' || m.glyph === '?!';
      const loss = score(best) - score(mine || res);
      out.lines.push(`${m.sanTr}${m.glyph || ''}: en iyi ${best.move} (${best.mate !== null ? 'M' + best.mate : (best.cp / 100).toFixed(2)}), oynanan ${mine ? (mine.mate !== null ? 'M' + mine.mate : (mine.cp / 100).toFixed(2)) : 'ilk 3 dışında'}`);

      const played = mine || res;
      if (m.good) {
        // "good": true shows a good but not the best move on purpose; it must still keep a clear win (mate or +2)
        if (cls(played) < 1) err(m, `"iyi hamle" (good) denmiş ama kazancı korumuyor (${played.mate !== null ? 'M' + played.mate : (played.cp / 100).toFixed(2)})`);
        continue;
      }
      if (mistake) {
        if (mode === 'result' ? cls(played) >= cls(best) : loss < 100) err(m, `"${m.glyph}" ile hata denmiş ama hamle kaybettirmiyor (kayıp ${(loss / 100).toFixed(2)})`);
        continue;
      }
      if (m.only) {
        const alt = lines.find((l) => l.move !== m.uci);
        const altMoves = lines.filter((l) => l.move !== m.uci).map((l) => l.move).join(', ');
        if (alt && mode === 'result' && cls(alt) >= cls(played)) err(m, `"tek hamle" denmiş ama ${alt.move} de ${CLS_TR[cls(alt)]} getiriyor`);
        else if (alt && mode === 'mate' && best.mate !== null && best.mate > 0) {
          if (alt.mate !== null && alt.mate > 0) err(m, `"tek hamle" denmiş ama ${altMoves} de mat ediyor`);
        } else if (alt && mode !== 'result' && score(played) - score(alt) < 150) err(m, `"tek hamle" denmiş ama ${alt.move} neredeyse aynı (fark ${((score(played) - score(alt)) / 100).toFixed(2)})`);
      }
      if (mode === 'result') {
        if (cls(played) < cls(best)) err(m, `sonucu bozuyor: ${CLS_TR[cls(best)]} yerine ${CLS_TR[cls(played)]}; en iyi ${best.move}`);
        continue;
      }
      if (mode === 'mate') {
        if (best.mate !== null && best.mate > 0) {
          // the attacker: must keep the mate, and take the fastest one
          const got = m.mate ? 1 : (mine || res).mate;
          if (!(got > 0)) err(m, `zorunlu matı kaçırıyor; en iyi hamle ${best.move} (M${best.mate})`);
          else if (got > best.mate) err(m, `mat ${got} hamlede; daha hızlısı var: ${best.move} (M${best.mate})`);
          const rivals = lines.filter((l) => l.move !== m.uci && l.mate === best.mate);
          if (rivals.length && (m.glyph === '!!' || opts.unique)) err(m, `tek çözüm değil; ${rivals.map((l) => l.move).join(', ')} de M${best.mate}`);
          else if (rivals.length) warn(m, `alternatif çözüm var: ${rivals.map((l) => l.move).join(', ')} (M${best.mate})`);
        } else if (best.mate !== null && best.mate < 0 && !m.sideline) {
          // the defender: the longest resistance
          const mm = (mine || res).mate;
          if (mm !== null && mm > best.mate) err(m, `savunma en iyisi değil: mat ${mm === null ? '-' : -mm} hamlede, ${best.move} ile ${-best.mate}`);
        } else if (loss > tol) {
          err(m, `en iyi hamle değil (kayıp ${(loss / 100).toFixed(2)}); en iyi ${best.move}`);
        }
      } else {
        const limit = m.fast ? Math.max(tol, 90) : tol;
        if (loss > limit) err(m, `en iyi hamleye göre ${(loss / 100).toFixed(2)} piyon kötü; en iyi ${best.move}`);
        if ((m.glyph === '!' || m.glyph === '!!') && loss > 20) err(m, `"${m.glyph}" verilmiş ama en iyi hamle ${best.move}`);
      }
    }
  } finally {
    engine.quit();
    fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
    fs.writeFileSync(CACHE_FILE, JSON.stringify(cache));
  }
  out.mode = mode;
}

const MECHANICS_SINCE = '2026-12-30';

// Move quality: a wrong move never gets here, a dull one is stopped here.
async function mechanicsChecks(script, scenes, out) {
  const moves = scenes.flatMap((s) => s.moves);
  if (!moves.length) return;
  const opts = script.verify || {};
  const res = await mechanics(moves, heroSide(script, moves));
  out.mechanics = reportLines(res);
  const { errors, warnings } = problems(res, opts.seviye);
  report(script, out, errors, opts.basitNot);
  out.warnings.push(...warnings);
}

// New Shorts are held to these rules; long videos, older ones and those with a stated reason only get a warning.
function report(script, out, errors, reason) {
  const strict = script.layout !== 'landscape' && !legacyIds(MECHANICS_SINCE).has(script.id) && !reason;
  (strict ? out.errors : out.warnings).push(...errors.map((e) => (reason ? `${e} (gerekçe: ${reason})` : e)));
}

// Realism: viewers object to moves nobody would play. Moves of a real game or a published study were really played.
async function realismChecks(script, scenes, out) {
  const moves = scenes.flatMap((s) => s.moves);
  if (!moves.length) return;
  const opts = script.verify || {};
  const reason = opts.mantikNot || (opts.historical ? 'gerçek oyun ya da yayımlanmış etüt' : null);
  let res;
  try {
    res = await realism(moves, heroSide(script, moves));
  } catch (e) {
    report(script, out, [`gerçekçilik ölçülemedi (kurulum: pip install numpy chess): ${e.message.split('\n')[0]}`], reason);
    return;
  }
  out.realism = realismLines(res);
  const { errors, warnings } = realismProblems(res);
  report(script, out, errors, reason);
  out.warnings.push(...warnings);
}

async function verifyScript(script, { depth = 24, engine = true } = {}) {
  const out = { errors: [], warnings: [], lines: [], mode: null };
  let scenes;
  try { scenes = replay(script); } catch (e) { out.errors.push(e.message); return out; }
  staticChecks(script, scenes, out);
  repeatChecks(script, out);
  if (engine && !out.errors.length) {
    await engineChecks(script, scenes, out, depth);
    await mechanicsChecks(script, scenes, out);
    await realismChecks(script, scenes, out);
  }
  return out;
}

function writeReport(script, res, depth) {
  const dir = path.join(ROOT, 'dogrulama');
  fs.mkdirSync(dir, { recursive: true });
  const lines = [
    `# Doğrulama — ${script.id}`, '',
    `Stockfish derinlik ${depth} · mod: ${res.mode || '-'} · ${res.errors.length ? `**${res.errors.length} HATA**` : 'hata yok'} · ${res.warnings.length} uyarı`, '',
    '## Hamleler', '', ...res.lines.map((l) => `- ${l}`), '',
    ...[res.mechanics, res.realism].filter(Boolean).flatMap(([title, ...rows]) => [`## ${title}`, '', ...rows.map((l) => `- ${l}`), '']),
  ];
  if (res.errors.length) lines.push('## Hatalar', '', ...res.errors.map((e) => `- ${e}`), '');
  if (res.warnings.length) lines.push('## Uyarılar', '', ...res.warnings.map((e) => `- ${e}`), '');
  fs.writeFileSync(path.join(dir, `${script.id}.md`), lines.join('\n'));
}

module.exports = { verifyScript, writeReport, replay, FORMAT_NAMES, NORMAL_FORMATS };

if (require.main === module) {
  (async () => {
    const args = process.argv.slice(2);
    const file = args.find((a) => a.endsWith('.json'));
    const di = args.indexOf('--depth');
    const depth = di >= 0 ? +args[di + 1] : 24;
    const script = JSON.parse(fs.readFileSync(path.resolve(file), 'utf8'));
    script.id = script.id || path.basename(file, '.json');
    const res = await verifyScript(script, { depth, engine: !args.includes('--no-engine') });
    writeReport(script, res, depth);
    res.lines.forEach((l) => console.log('  ' + l));
    [res.mechanics, res.realism].filter(Boolean).forEach((part) => part.forEach((l, k) => console.log((k ? '  ' : '') + l)));
    res.warnings.forEach((w) => console.log('UYARI: ' + w));
    res.errors.forEach((e) => console.log('HATA: ' + e));
    console.log(res.errors.length ? `${script.id}: ${res.errors.length} hata` : `${script.id}: doğrulandı (${res.mode})`);
    process.exit(res.errors.length ? 1 : 0);
  })().catch((e) => { console.error(e); process.exit(1); });
}
