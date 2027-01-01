// Compiles a video script (scripts/*.json) into a frame-accurate timeline:
// validates every move with chess.js, evaluates positions with Stockfish,
// and derives scene timing from voice-over files (or a reading-speed estimate).
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { Chess, DEFAULT_POSITION } = require('chess.js');
const { Engine } = require('./engine');
const { toTurkishSan } = require('./notation');
const { styleOf, wordTimings, chunkWords } = require('./narration');
const { classifyMove, isStart } = require('./icons');
const { planCoins } = require('./coins');

const ROOT = path.join(__dirname, '..');
const CACHE_FILE = path.join(ROOT, '.cache', 'evals.json');

const TIMING = {
  charsPerSecond: 15.5, // energetic Turkish narrator pace
  minScene: 1.8,
  tailPad: 0.45, // silence after each line
  firstMoveAt: 0.35,
  moveGap: 0.62, // spacing of moves in multi-move scenes
  fastGap: 0.5, // fast-forward scenes ("fast": true) that play a long finish
  moveDuration: 0.34,
  // 3B masa: taş havada daha uzun süzülür (kanal sahibi, 14 Aralık: "hamle hızı biraz yavaş olsun")
  moveDuration3d: 0.56,
  moveGap3d: 0.95,
  ctaMin: 4.2,
  introPad: 0.6, // board intro animation before the first line (old videos)
  outro: 1.5, // Shorts kuralı 12: kapanış yazısı en fazla 1,5 sn (yeni videolar)
};

function audioDuration(file) {
  const out = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]);
  return parseFloat(out.toString().trim());
}

function findVoiceFile(voDir, index) {
  const base = String(index + 1).padStart(2, '0');
  for (const ext of ['wav', 'mp3', 'm4a', 'ogg']) {
    const p = path.join(voDir, `${base}.${ext}`);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function estimateSpeech(text) {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  const pauses = (clean.match(/[.!?…]/g) || []).length * 0.18 + (clean.match(/[,;:]/g) || []).length * 0.08;
  return clean.length / TIMING.charsPerSecond + pauses;
}

function loadCache() {
  try { return JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8')); } catch { return {}; }
}

function saveCache(cache) {
  fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
  fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 1));
}

function moveRecord(chess, san, sceneIndex) {
  const fenBefore = chess.fen();
  let mv;
  try {
    mv = chess.move(san);
  } catch (e) {
    throw new Error(`Sahne ${sceneIndex + 1}: geçersiz hamle "${san}" (pozisyon: ${fenBefore})`);
  }
  const rec = {
    san: mv.san,
    sanTr: toTurkishSan(mv.san),
    color: mv.color,
    piece: mv.piece,
    from: mv.from,
    to: mv.to,
    captured: mv.captured || null,
    promotion: mv.promotion || null,
    flags: mv.flags,
    fenBefore,
    fen: chess.fen(),
    check: chess.inCheck(),
    mate: chess.isCheckmate(),
    stalemate: chess.isStalemate(),
    moveNumber: parseInt(fenBefore.split(' ')[5], 10),
  };
  // şah veren taşlar (3B'de şaha uzanan tehdit hattı bunlardan çizilir)
  if (rec.check) {
    const king = chess.board().flat().find((p) => p && p.type === 'k' && p.color !== mv.color);
    rec.checkers = chess.attackers(king.square, mv.color);
  }
  if (mv.flags.includes('k') || mv.flags.includes('q')) {
    const rank = mv.color === 'w' ? '1' : '8';
    rec.rook = mv.flags.includes('k') ? { from: 'h' + rank, to: 'f' + rank } : { from: 'a' + rank, to: 'd' + rank };
  }
  if (mv.flags.includes('e')) rec.epSquare = mv.to[0] + mv.from[1];
  return rec;
}

async function analyseAll(fens, depth) {
  const cache = loadCache();
  const key = (f) => `${depth}|mpv2|${f}`;
  const missing = [...new Set(fens)].filter((f) => !cache[key(f)] && !new Chess(f).isGameOver());
  if (missing.length) {
    const engine = new Engine();
    for (const fen of missing) {
      cache[key(fen)] = (await engine.analyse(fen, { depth, multipv: 2 })).map(({ move, cp, mate }) => ({ move, cp, mate }));
      process.stdout.write('.');
    }
    engine.quit();
    process.stdout.write('\n');
    saveCache(cache);
  }
  return (fen) => cache[key(fen)] || null;
}

async function addIcons(steps, script, depth) {
  const all = steps.flatMap((s) => s.moves);
  console.log(`Hamle simgeleri için ${new Set(all.map((m) => m.fenBefore)).size} pozisyon inceleniyor`);
  const linesOf = await analyseAll(all.map((m) => m.fenBefore), depth);
  let prev = null;
  let inBook = isStart(script.fen);
  steps.forEach((s, i) => {
    const scene = script.scenes[s.index] || {};
    if (prev && prev.fen !== s.fenStart) { prev = null; inBook = false; } // geri sarma ya da yan hat: zincir kopar
    s.moves.forEach((m, k) => {
      const { icon, loss } = classifyMove(m, linesOf(m.fenBefore), { prevIcon: prev && prev.icon, prevTo: prev && prev.to, inBook });
      if (icon !== 'book') inBook = false;
      m.icon = scene.icon === false && k === s.moves.length - 1 ? null : icon;
      m.iconClass = icon; // gizlense de sınıf zincir için tutulur
      m.loss = Math.round(loss * 10) / 10;
      prev = { fen: m.fen, icon, to: m.to };
    });
  });
  console.log('Simgeler: ' + all.map((m) => `${m.sanTr} ${m.iconClass || '-'}`).join(' · '));
}

async function evaluateAll(fens, depth) {
  const cache = loadCache();
  const missing = [...new Set(fens)].filter((f) => !cache[`${depth}|${f}`]);
  if (missing.length) {
    const engine = new Engine();
    for (const fen of missing) {
      const c = new Chess(fen);
      let ev;
      if (c.isCheckmate()) ev = { cp: null, mate: 0, winner: c.turn() === 'w' ? 'b' : 'w' };
      else if (c.isDraw() || c.isStalemate()) ev = { cp: 0, mate: null };
      else ev = await engine.evaluate(fen, depth);
      cache[`${depth}|${fen}`] = ev;
      process.stdout.write('.');
    }
    engine.quit();
    process.stdout.write('\n');
    saveCache(cache);
  }
  return (fen) => cache[`${depth}|${fen}`];
}

// lead: yeni pozisyonla açılan (geçişli) sahnede hamleler 0,9 sn geç başlar; son hamle sahne bitmeden inmeli
function sceneDuration(scene, speech, moveCount, pace, lead = 0) {
  const timed = Array.isArray(scene.movesAt) && scene.movesAt.length === moveCount && moveCount > 0;
  const moveSpan = !moveCount ? 0
    : lead + (timed ? scene.movesAt[moveCount - 1] + pace.dur + 0.5
      : TIMING.firstMoveAt + (moveCount - 1) * (scene.fast ? TIMING.fastGap : pace.gap) + pace.dur + 0.5);
  let d = Math.max(TIMING.minScene, speech + TIMING.tailPad, moveSpan);
  if (scene.timer) d = Math.max(d, scene.timer + 1.2);
  if (scene.cta) d = Math.max(d, TIMING.ctaMin);
  if (scene.goto) d = Math.max(d, 2.2);
  return d + (scene.pause || 0);
}

async function build(scriptPath, opts = {}) {
  // "fen" yazılmamışsa oyun baştan başlar
  const script = { fen: DEFAULT_POSITION, ...JSON.parse(fs.readFileSync(scriptPath, 'utf8')) };
  const id = script.id || path.basename(scriptPath, '.json');
  const voDir = path.join(ROOT, 'vo', id);
  const chess = new Chess(script.fen);
  const marks = {};
  const steps = [];
  const layout = script.layout === 'landscape' ? 'landscape' : 'portrait';
  // yeni kurallar (2026-12-14): ilk kare dolu, ses 0. saniyede, kelime kelime altyazı, kısa kapanış yazısı.
  // Eski videolar yeniden üretilirse eski görünümüyle çıkar. Şimdilik yalnızca dikey Shorts.
  const style = styleOf({ ...script, id });
  const modern = style >= 2 && layout === 'portrait';
  // yatay 3B ders görünümü (uzun videolar, 2026-12-15): "renderer": "3d" ile; kelime kelime altyazı, hamle
  // simgeleri ve sunucu maskot Shorts'takiyle aynı, açılış boşluğu ve kapanış yazısı eski uzun videolardaki gibi
  // uzun videoya özgü sinematik görünüm (2026-12-15, renderer-long/): "renderer": "long", "look": "zumrut" | "bordo"
  const longLook = layout === 'landscape' && script.renderer === 'long';
  const lesson3d = layout === 'landscape' && script.renderer === '3d';
  const rich = modern || lesson3d || longLook;
  const is3d = script.renderer ? ['3d', 'long'].includes(script.renderer) : modern;
  const pace = is3d ? { dur: TIMING.moveDuration3d, gap: TIMING.moveGap3d } : { dur: TIMING.moveDuration, gap: TIMING.moveGap };
  let t = modern ? 0 : TIMING.introPad;
  let line = []; // move list currently on the board
  const chapters = []; // long videos: a scene with "chapter" + "fen" starts a new position
  let chapter = null;

  script.scenes.forEach((scene, i) => {
    let transition = null;
    if (scene.chapter) {
      if (!scene.fen) throw new Error(`Sahne ${i + 1}: "chapter" sahnesinin "fen" alanı olmalı`);
      chapter = { index: chapters.length, name: scene.chapter };
      chapters.push(scene.chapter);
    }
    if (scene.chaptersDone) chapter = { index: chapters.length, name: null, done: true };
    if (scene.fen) {
      try {
        chess.load(scene.fen);
      } catch (e) {
        throw new Error(`Sahne ${i + 1}: geçersiz FEN (${e.message})`);
      }
      line = [];
      // "dive": kamera bir önceki sahnede bu kareye dalar, yeni pozisyon aynı kareden açılır (bölüm kartı yok)
      transition = scene.dive ? 'dive' : 'chapter';
    }
    if (scene.goto) {
      const m = marks[scene.goto];
      if (!m) throw new Error(`Sahne ${i + 1}: "${scene.goto}" işareti bulunamadı`);
      chess.load(m.fen);
      line = m.line.slice();
      transition = 'rewind';
    }
    const fenStart = chess.fen();
    const sans = scene.moves || (scene.move ? [scene.move] : []);
    const moves = sans.map((s) => moveRecord(chess, s, i));

    const voFile = findVoiceFile(voDir, i);
    const speech = voFile ? audioDuration(voFile) : estimateSpeech(scene.say);
    const dur = sceneDuration(scene, speech, moves.length, pace, transition ? 0.9 : 0);
    const gap = moves.length > 1
      ? scene.fast ? TIMING.fastGap : Math.min(1.3, Math.max(pace.gap, (speech - 0.4) / moves.length))
      : 0;

    // "movesAt": one start time per move (seconds from the scene start), to follow the narration
    const timed = Array.isArray(scene.movesAt) && scene.movesAt.length === moves.length;
    moves.forEach((m, k) => {
      m.at = t + (transition ? 0.9 : 0) + (timed ? scene.movesAt[k] : (scene.moveAt ?? TIMING.firstMoveAt) + k * gap);
      m.glyph = k === moves.length - 1 ? scene.glyph || null : null;
      line = line.concat([{ san: m.sanTr, color: m.color, num: m.moveNumber, glyph: m.glyph }]);
    });

    const step = {
      index: i,
      t0: t,
      t1: t + dur,
      pause: scene.pause || 0,
      speechStart: t + 0.08,
      speechEnd: t + 0.08 + speech,
      voFile,
      say: scene.say || '',
      caption: scene.caption || (scene.say || '').toLocaleUpperCase('tr-TR'),
      mood: scene.mood || 'neutral',
      fenStart,
      fenEnd: chess.fen(),
      moves,
      line,
      arrows: scene.arrows || [],
      highlights: scene.highlights || [],
      banner: scene.banner === false ? false : scene.banner || null, // false: matta ŞAH MAT amblemi çıkmaz
      fx: scene.fx || [],
      zoom: scene.zoom || null,
      timer: scene.timer || 0,
      cta: !!scene.cta,
      fast: !!scene.fast,
      transition,
      chapter: chapter && !chapter.done ? chapter : chapter && { index: chapter.index, name: null },
      theme: scene.theme || null, // a scene may show another board theme
      lastMoveColor: scene.lastMoveColor || null, // overrides the theme's last-move colour
      threat: scene.threat || [], // squares whose pieces shake briefly: they are under attack
      // her tehdit karesine saldıran taşlar (sahne sonundaki pozisyonda): 3B tehdit hattı
      threatFrom: (scene.threat || []).map((sq) => {
        const pc = chess.get(sq);
        return pc ? chess.attackers(sq, pc.color === 'w' ? 'b' : 'w') : [];
      }),
      // timing to match the narration, in seconds from the scene start: when each arrow is drawn
      // and when the threatened pieces shake
      arrowsAt: scene.arrowsAt || null,
      threatAt: scene.threatAt ?? null,
      // light effects (renderer/fx.js)
      beams: scene.beams || [],
      beamsAt: scene.beamsAt || null,
      lanes: scene.lanes || [],
      lanesAt: scene.lanesAt || null,
      spotlight: scene.spotlight || [],
      // kamera hareketleri ve etiketler (2026-12-14 demo): önemli anda yaklaşma, kareye dalış, bölüm etiketi
      focus: scene.focus || null,
      dive: scene.dive || null,
      tag: scene.tag || null,
      // 3B görünüm: tahtaya yatık kavram etiketi, sahneyi karartma, ek halkalar
      label: scene.label || null,
      dim: !!scene.dim,
      rings: scene.rings || [],
      ringsAt: scene.ringsAt || null,
      // altın sikke yağmuru (src/coins.js)
      coins: scene.coins || null,
      coinsOff: scene.coinsOff ?? null,
    };
    if (rich) {
      const words = wordTimings(scene.say || '', voFile, speech)
        .map((w) => ({ ...w, start: step.speechStart + w.start, end: step.speechStart + w.end }));
      const keys = (script.keywords || []).map((k) => k.toLocaleLowerCase('tr-TR'));
      words.forEach((w) => { w.key = keys.some((k) => w.text.toLocaleLowerCase('tr-TR').replace(/^[^\p{L}]+/u, '').startsWith(k)); });
      step.words = words;
      step.chunks = chunkWords(words, 20, 2);
    }
    steps.push(step);
    if (scene.mark) marks[scene.mark] = { fen: chess.fen(), line: line.slice() };
    t += dur;
  });

  const fens = [script.fen, ...steps.flatMap((s) => [s.fenStart, ...s.moves.map((m) => m.fen)])];
  console.log(`Stockfish ile ${new Set(fens).size} pozisyon değerlendiriliyor`);
  const evalOf = await evaluateAll(fens, opts.depth || 20);
  steps.forEach((s) => {
    s.evalStart = evalOf(s.fenStart);
    s.moves.forEach((m) => { m.eval = evalOf(m.fen); });
  });
  // hamle simgeleri (src/icons.js): hamlenin kendisinden çıkar; "icons": false senaryonun tamamında kapatır
  if (rich && script.icons !== false) await addIcons(steps, script, opts.depth || 20);

  const contentEnd = t;
  return {
    id,
    coins: planCoins(steps, script.orientation || 'white'),
    chapters,
    meta: {
      title: script.title,
      subtitle: script.subtitle || '',
      orientation: script.orientation || 'white',
      theme: script.theme || 'walnut',
      pieceSet: script.pieceSet || 'cburnett',
      channel: { ...(script.channel || {}), ...(opts.channel || {}) },
      // channel logo watermark in a corner of every frame; "watermark": false turns it off
      watermark: script.watermark !== false,
      fps: opts.fps || 30,
      layout,
      width: layout === 'landscape' ? 1920 : 1080,
      height: layout === 'landscape' ? 1080 : 1920,
      startFen: script.fen,
      // 3B görünüm (renderer3d/): 14 Aralık'tan beri yeni Shorts'un varsayılanı; "renderer": "2d" ile düz tahta
      renderer: script.renderer ? (['3d', 'long'].includes(script.renderer) ? script.renderer : '2d') : (modern ? '3d' : '2d'),
      look: longLook ? script.look || 'lab' : null,
      board: script.board || null,
      pieces3d: script.pieces || null,
      // "kalite": 2: güçlendirilmiş ışık, malzeme ve gölge (renderer3d/quality.js); yoksa eski çizim
      quality: script.kalite || 1,
      // sunucu maskot (3B): sağ üstte kart; "host": false kapatır
      moveDur: pace.dur,
      host: rich && (!script.renderer || script.renderer === '3d') && script.host !== false,
      lesson3d,
      style,
      modern,
      // kapanış yazısı: son sahnenin üstünde, doruk anının hemen ardından
      outro: modern ? { t: contentEnd, dur: TIMING.outro } : null,
    },
    contentEnd,
    duration: contentEnd + (modern ? TIMING.outro : 0.3),
    steps,
  };
}

module.exports = { build, TIMING };
