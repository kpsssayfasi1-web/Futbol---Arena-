const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const { verifyScript } = require('../src/verify');

// Back-rank position: White Rd1, Kg1; Black Kg8 with pawns f7 g7 h7. Rd8 is mate.
const FEN = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1';
const base = (scenes, extra = {}) => ({ id: 't', fen: FEN, subtitle: 'Mat Deseni Dersi', scenes, ...extra });
const SIMPLE = { verify: { basitNot: 'test pozisyonu', mantikNot: 'test pozisyonu' } };
const check = (script) => verifyScript(script, { engine: false });

test('an illegal move is an error', async () => {
  const res = await check(base([{ move: 'Rd9', say: 'x' }]));
  assert.match(res.errors.join('\n'), /geçersiz hamle/);
});

test('a correct mate scene passes', async () => {
  const res = await check(base([{ move: 'Rd8#', say: 'Kale d8, bu mat.', caption: 'Kd8# *MAT*', banner: { text: 'MAT!' } }]));
  assert.deepStrictEqual(res.errors, []);
});

test('a MAT banner on a position that is not mate is an error', async () => {
  const res = await check(base([{ move: 'Rd7', say: 'Kale d7.', banner: { text: 'MAT!' } }]));
  assert.match(res.errors.join('\n'), /MAT afişi/);
});

test('the caption move must be a move played in the scene', async () => {
  const res = await check(base([{ move: 'Rd7', say: 'Kale d7.', caption: 'Kd8# *MAT*' }]));
  assert.match(res.errors.join('\n'), /bu sahnede oynanmıyor/);
});

test('a false "only square" claim is an error', async () => {
  const res = await check(base([{ move: 'Rd7', say: 'Şahın gidebileceği tek kare h8.' }]));
  assert.match(res.errors.join('\n'), /tek kare h8/);
});

test('a false piece-on-square claim is an error, a true one passes', async () => {
  const bad = await check(base([{ say: "d1'deki vezir hazır." }]));
  assert.match(bad.errors.join('\n'), /d1 karesinde o taş yok/);
  const good = await check(base([{ say: "d1'deki kale hazır. f7'de siyah piyon duruyor." }]));
  assert.deepStrictEqual(good.errors, []);
});

test('"çifte şah" needs a real double check', async () => {
  const res = await check(base([{ move: 'Rd8#', say: 'Bu çifte şah.' }]));
  assert.match(res.errors.join('\n'), /çifte şah/);
});

test('questions to the viewer are allowed (2026-12-30)', async () => {
  const res = await check(base([{ say: 'Sence bu oyunu kim kazanıyor? Kalen son yataya iniyor.' }]));
  assert.deepStrictEqual([...res.errors, ...res.warnings].filter((w) => /soru/.test(w)), []);
});

test('old spellings of the channel name are warned, "Chesslab" is not', async () => {
  const warned = async (title) => {
    const res = await check(base([], { youtube: { titles: [title] } }));
    return res.warnings.some((w) => /kanal adı Chesslab/.test(w));
  };
  assert.strictEqual(await warned('Chess Lab dersi'), true);
  assert.strictEqual(await warned('ChessLab dersi'), true);
  assert.strictEqual(await warned('Chesslab dersi'), false);
});

const hasStockfish = ['/usr/games/stockfish', '/usr/bin/stockfish'].some((p) => fs.existsSync(p));

test('engine: a move that throws away the mate is an error', { skip: !hasStockfish }, async () => {
  const res = await verifyScript(base([{ move: 'h3', say: 'Piyon h3.' }], { verify: { mode: 'mate' } }), { depth: 12 });
  assert.match(res.errors.join('\n'), /mat/);
});

test('engine: the fastest mate passes', { skip: !hasStockfish }, async () => {
  const res = await verifyScript(base([{ move: 'Rd8#', say: 'Kale d8, bu mat.' }], SIMPLE), { depth: 12 });
  assert.deepStrictEqual(res.errors, []);
});

test('engine: a new Short with a plain mate in one is too simple', { skip: !hasStockfish }, async () => {
  const scenes = [{ move: 'Rd8#', say: 'Kale d8, bu mat.' }];
  const short = await verifyScript(base(scenes), { depth: 12 });
  assert.match(short.errors.join('\n'), /çok basit/);
  const long = await verifyScript(base(scenes, { layout: 'landscape' }), { depth: 12 });
  assert.deepStrictEqual(long.errors, []);
  assert.match(long.warnings.join('\n'), /çok basit/);
});

test('engine: a "good" move may be slower than the best but must keep the win', { skip: !hasStockfish }, async () => {
  // Rd8# mates at once; Rd7 is slower but keeps a clear win, h3 too (the extra rook); a "good" blunder is an error
  const ok = await verifyScript(base([{ move: 'Rd7', say: 'Kale d7.', good: true }], SIMPLE), { depth: 12 });
  assert.deepStrictEqual(ok.errors, []);
  const bad = await verifyScript({ id: 't', fen: '6k1/5ppp/8/8/8/8/1q3PPP/3R2K1 w - - 0 1', subtitle: 'Mat Deseni Dersi', scenes: [{ move: 'Rd2', say: 'Kale d2.', good: true }] }, { depth: 12 });
  assert.match(bad.errors.join('\n'), /iyi hamle/);
});

test('square names in capitalised text (title, subtitle, cover) are errors', async () => {
  const res = await check(base([{ say: 'x' }], { title: 'ZAYIF KARE: g7', cover: { lines: ['h3 DEĞİL,', '*g3!*'] } }));
  assert.strictEqual(res.errors.filter((e) => /kare adı/.test(e)).length, 3);
  const ok = await check(base([{ say: 'x' }], { title: 'TEST ÇATALI', subtitle: 'Taktik Motif Dersi' }));
  assert.deepStrictEqual(ok.errors, []);
});

test('lesson numbers are errors anywhere; the subtitle must be the format name', async () => {
  const res = await check(base([{ say: 'Taktik motifleri, birinci ders: çatal.' }], {
    subtitle: 'Taktik motifleri · Ders 1',
    cover: { chip: 'Taktik motifleri · Ders 1', lines: ['ÇATAL'] },
    youtube: { titles: ['Atın çatalı | Ders 1'] },
  }));
  const msg = res.errors.join('\n');
  assert.match(msg, /alt başlık ders numarası/);
  assert.match(msg, /kapak çipi ders numarası/);
  assert.match(msg, /YouTube başlığı ders numarası/);
  assert.match(msg, /Sahne 1 anlatımı ders numarası/);
  assert.match(msg, /alt başlık formatın adı olmalı/);
  const ok = await check(base([{ say: 'Çatal: bir taş, iki hedef.' }], { title: 'TEST ÇATALI', subtitle: 'Taktik Motif Dersi', cover: { chip: 'Taktik Motif Dersi', lines: ['ÇATAL'] } }));
  assert.deepStrictEqual(ok.errors, []);
});

test('normal (non-lesson) formats are valid subtitles and warn when they speak of a lesson', async () => {
  const res = await check(base([{ say: 'Bu derste ters köşeyi göreceğiz.' }, { say: 'Yeni dersler geliyor.' }], {
    title: 'SON ANDA PAT', subtitle: 'Ters Köşe', cover: { chip: 'Ters Köşe', lines: ['SON ANDA PAT'] },
  }));
  assert.deepStrictEqual(res.errors, []);
  assert.strictEqual(res.warnings.filter((w) => /normal video formatı/.test(w)).length, 2);
  const ok = await check(base([{ say: 'Beyaz kazanmak üzere. Ama bir hamle her şeyi değiştiriyor.' }, { say: 'Siyah son anda kurtuluyor.' }], {
    title: 'SON ANDA PAT', subtitle: 'Ters Köşe', cover: { chip: 'Ters Köşe', lines: ['SON ANDA PAT'] },
  }));
  assert.deepStrictEqual(ok.warnings.filter((w) => /normal video formatı/.test(w)), []);
});

test('every format in the FORMATLAR.md table is a valid subtitle', () => {
  const { FORMAT_NAMES, NORMAL_FORMATS } = require('../src/verify');
  const table = fs.readFileSync(require('path').join(__dirname, '..', 'FORMATLAR.md'), 'utf8')
    .split('\n').map((l) => l.match(/^\| \d+ \| \*\*(.+?)\*\* \| (Ders|Normal) \|/)).filter(Boolean);
  assert.strictEqual(table.length, FORMAT_NAMES.length);
  table.forEach(([, name, type]) => {
    assert.ok(FORMAT_NAMES.includes(name), name);
    assert.strictEqual(NORMAL_FORMATS.includes(name), type === 'Normal', name);
  });
});

test('a long video that opens with a greeting or a subscribe call gets warnings', async () => {
  const opts = { title: 'ÖLÜMSÜZ OYUN', subtitle: 'Ölümsüz Oyun', layout: 'landscape' };
  const res = await check(base([{ say: 'Merhaba arkadaşlar, kanalıma hoş geldiniz. Abone olmayı unutmayın.' }, { say: 'x' }], opts));
  assert.strictEqual(res.warnings.filter((w) => /girişinde/.test(w)).length, 2);
  const ok = await check(base([{ say: 'Bu hamleyle bir oyun ölümsüzleşti.' }, { say: 'x' }], opts));
  assert.deepStrictEqual(ok.warnings.filter((w) => /girişinde/.test(w)), []);
});

test('"threat": the shaking piece must stand there and be attacked', async () => {
  const good = await check(base([{ move: 'Rd7', say: 'Kale d7.', threat: ['f7'] }]));
  assert.deepStrictEqual(good.errors, []);
  const notAttacked = await check(base([{ move: 'Rd7', say: 'Kale d7.', threat: ['h7'] }]));
  assert.match(notAttacked.errors.join('\n'), /h7'deki taş saldırı altında değil/);
  const empty = await check(base([{ move: 'Rd7', say: 'Kale d7.', threat: ['e5'] }]));
  assert.match(empty.errors.join('\n'), /e5 boş/);
});

test('unknown board themes and piece sets are errors; the new ones pass', async () => {
  const bad = await check(base([{ say: 'x' }], { theme: 'pembe', pieceSet: 'yok' }));
  assert.match(bad.errors.join('\n'), /Bilinmeyen tahta teması "pembe"/);
  assert.match(bad.errors.join('\n'), /Bilinmeyen taş seti "yok"/);
  const good = await check(base([{ say: 'x', theme: 'coral' }], { theme: 'marble', pieceSet: 'celtic' }));
  assert.deepStrictEqual(good.errors, []);
});

test('arrow colours keep their meaning: red attacks, green is a real move or guard, blue is a plan', async () => {
  const ok = await check(base([{ say: 'x', arrows: [['d1', 'd8', 'red'], ['g1', 'f1', 'green'], ['d1', 'a4', 'blue'], ['g8', 'h8', 'yellow']] }]));
  assert.deepStrictEqual(ok.errors, []);
  const red = await check(base([{ say: 'x', arrows: [['d1', 'a4', 'red']] }]));
  assert.match(red.errors.join('\n'), /kırmızı ok d1-a4/);
  const green = await check(base([{ say: 'x', arrows: [['g1', 'g3', 'green']] }]));
  assert.match(green.errors.join('\n'), /yeşil ok g1-g3/);
  const colour = await check(base([{ say: 'x', arrows: [['d1', 'd8', 'pink']] }]));
  assert.match(colour.errors.join('\n'), /renk "pink"/);
  const timing = await check(base([{ say: 'x', arrows: [['d1', 'd8', 'red']], arrowsAt: [1, 2] }]));
  assert.match(timing.errors.join('\n'), /arrowsAt/);
  const movesTiming = await check(base([{ say: 'x', moves: ['Rd7', 'g6'], movesAt: [2, 1] }]));
  assert.match(movesTiming.errors.join('\n'), /movesAt/);
});

test('light beams and lanes keep the arrow colours; a lane is a straight line', async () => {
  const ok = await check(base([{ say: 'x', beams: [['d1', 'd8', 'red']], beamsAt: [1], lanes: [['d1', 'd8', 'red'], ['d1', 'a4', 'blue']], spotlight: ['d8'] }]));
  assert.deepStrictEqual(ok.errors, []);
  const red = await check(base([{ say: 'x', beams: [['d1', 'a4', 'red']] }]));
  assert.match(red.errors.join('\n'), /kırmızı hüzme d1-a4/);
  const green = await check(base([{ say: 'x', lanes: [['g1', 'g3', 'green']] }]));
  assert.match(green.errors.join('\n'), /yeşil hat g1-g3/);
  const crooked = await check(base([{ say: 'x', lanes: [['d1', 'e3', 'blue']] }]));
  assert.match(crooked.errors.join('\n'), /hat d1-e3: düz bir çizgi değil/);
  const timing = await check(base([{ say: 'x', lanes: [['d1', 'd8', 'red']], lanesAt: [1, 2] }]));
  assert.match(timing.errors.join('\n'), /lanesAt/);
  const spot = await check(base([{ say: 'x', spotlight: ['z9'] }]));
  assert.match(spot.errors.join('\n'), /spotlight/);
});

// Anlatım dili ve Shorts kuralları (2026-12-14): yeni videolarda hata, eski videolarda uyarı
test('narration rules: long sentences, hype words, spoken subscribe call and too many squares are errors', async () => {
  const res = await check(base([
    { say: 'Bu efsane hamle bütün oyunu tek başına değiştiriyor ve siyahın elinde hiçbir savunma ya da kaçış yolu kalmıyor artık.' },
    { say: "Kale d1'den d8'e, şah g8'de, piyon h7'de duruyor." },
    { say: 'Daha fazlası için abone ol.' },
  ]));
  const e = res.errors.join('\n');
  assert.match(e, /kelime, en fazla 14/);
  assert.match(e, /abartı kelimesi "efsane"/);
  assert.match(e, /abone ol/);
  assert.match(e, /4 kare adı/);
});

test('narration rules: several questions pass, but the video never ends on a question', async () => {
  const two = await check(base([{ say: 'Peki kaleyi alırsa? Mat geliyor. Peki almazsa? Yine mat geliyor.' }]));
  assert.deepStrictEqual(two.errors, []);
  const open = await check(base([{ say: 'Peki rakip ne yapacak?' }]));
  assert.match(open.errors.join('\n'), /video soruyla bitmez/);
});

test('narration rules: calling viewers to the comments is still an error', async () => {
  const res = await check(base([{ say: 'Sence kim kazanıyor? Yorumlara yaz.' }]));
  assert.match(res.errors.join('\n'), /yorum çağrısı yok/);
});

test('narration rules: old videos (before 2026-12-14 in GECMIS.md) only get warnings', async () => {
  const res = await check(base([{ say: 'Bu efsane hamle. Daha fazlası için abone ol.' }], { legacy: true }));
  assert.deepStrictEqual(res.errors, []);
  assert.ok(res.warnings.some((w) => /abartı/.test(w)));
});

test('narration rules: a sentence ending in the aorist is warned, a conditional one is not', () => {
  const { isAorist } = require('../src/narration');
  assert.strictEqual(isAorist('Kale d4\'e geçer.'), true);
  assert.strictEqual(isAorist('Kale d4\'e geçiyor.'), false);
  assert.strictEqual(isAorist('Şah çekilirse siyah kale durmadan şah çeker.'), false);
  assert.strictEqual(isAorist('Piyon vezir oluyor.'), false);
});

test('camera and labels: focus, dive, tag and keywords are checked', async () => {
  const good = await check(base([
    { move: 'Rd7', say: 'Kale d7.', tag: 'Hazırlık', focus: { squares: ['d7', 'f7'], at: 0.4, zoom: 1.8 } },
    { fen: FEN, dive: 'd1', move: 'Rd8#', say: 'Kale d8, bu mat.', tag: 'Mat' },
  ], { keywords: ['mat'] }));
  assert.deepStrictEqual(good.errors, []);
  const bad = await check(base([
    { move: 'Rd7', say: 'Kale d7.', dive: 'd1', tag: 'Kale d7 ile çok uzun bir bölüm adı', focus: { squares: ['z9'], zoom: 3 } },
    { move: 'Kh8', say: 'Şah köşeye gidiyor.', dive: 'd7' },
  ], { keywords: 'mat' }));
  const msg = bad.errors.join('\n');
  assert.match(msg, /geçersiz kare "z9" \(focus\)/);
  assert.match(msg, /focus.zoom/);
  assert.match(msg, /ilk sahnede dive olmaz/);
  assert.match(msg, /Sahne 2: dive yalnızca yeni pozisyonla/);
  assert.match(msg, /tag en fazla 22 harf/);
  assert.match(msg, /"keywords"/);
  const square = await check(base([{ move: 'Rd7', say: 'Kale d7.', tag: 'Kale d7' }]));
  assert.match(square.errors.join('\n'), /tag kare adı içeremez/);
});

test('camera: a zoom below 1.2 needs an explicit "wide": true, and never goes below 0.9', async () => {
  const scene = (focus) => base([{ move: 'Rd7', say: 'Kale d7.', focus: { squares: ['d7'], at: 0.4, ...focus } }]);
  assert.match((await check(scene({ zoom: 1 }))).errors.join('\n'), /focus.zoom 1,2/);
  assert.deepStrictEqual((await check(scene({ zoom: 1, wide: true }))).errors, []);
  assert.match((await check(scene({ zoom: 0.5, wide: true }))).errors.join('\n'), /focus.zoom 0,9/);
});

test('3D look: board, piece set, label, dim and rings are checked', async () => {
  const good = await check(base([
    { move: 'Rd7', say: 'Kalen yedinci sıraya çıkıyor.', label: 'Hazırlık', rings: ['d7'], ringsAt: [0.5] },
    { move: 'Kh8', say: 'Rakip şahını köşeye kaçırıyor.', dim: true },
  ], { renderer: '3d', board: 'adacayi', pieces: 'klasik' }));
  assert.deepStrictEqual(good.errors, []);
  const bad = await check(base([
    { move: 'Rd7', say: 'Kalen yedinci sıraya çıkıyor.', label: 'Kale d7 çok uzun bir etiket adı', rings: ['z9'], dim: 'evet' },
  ], { renderer: '4d', board: 'yok', pieces: 'yok' }));
  const msg = bad.errors.join('\n');
  assert.match(msg, /"renderer"/);
  assert.match(msg, /Bilinmeyen 3B tahta "yok"/);
  assert.match(msg, /Bilinmeyen 3B taş seti "yok"/);
  assert.match(msg, /label en fazla 20 harf/);
  assert.match(msg, /geçersiz kare "z9" \(rings\)/);
  assert.match(msg, /dim true ya da false/);
  const clash = await check(base([{ move: 'Rd7', say: 'Kalen yedinci sıraya çıkıyor.' }], { board: 'ceviz', pieces: 'ahsap' }));
  assert.match(clash.errors.join('\n'), /ayrışmıyor/);
});

test('narration: no comment bait, and "sen" language instead of colour subjects', async () => {
  const bait = await check(base([{ move: 'Rd7', say: 'Kalen yedinci sıraya çıkıyor. Cevabını yorumlara yaz.' }]));
  assert.match(bait.errors.join('\n'), /yorum çağrısı yok/);
  const third = await check(base([{ move: 'Rd7', say: 'Beyaz kalesini yedinci sıraya çıkarıyor.' }]));
  assert.match(third.warnings.join('\n'), /sen dili/);
  const ok = await check(base([{ move: 'Rd7', say: 'Beyaz kalesini yedinci sıraya çıkarıyor.' }], { anlatim: 'ucuncu' }));
  assert.doesNotMatch(ok.warnings.join('\n'), /sen dili/);
});

test('move icons: unknown glyph or icon is an error, icon needs a move', async () => {
  const bad = await check(base([
    { move: 'Rd7', say: 'Kalen yedinci sıraya çıkıyor.', glyph: '?!?', icon: 'best' },
    { say: 'Rakip düşünüyor.', icon: false },
  ]));
  const msg = bad.errors.join('\n');
  assert.match(msg, /bilinmeyen işaret "\?!\?"/);
  assert.match(msg, /"icon" yalnızca false olabilir/);
  assert.match(msg, /icon yalnızca hamlesi olan sahnede/);
  const ok = await check(base([{ move: 'Rd7', say: 'Kalen yedinci sıraya çıkıyor.', icon: false }]));
  assert.doesNotMatch(ok.errors.join('\n'), /simge/);
});

test('rhythm: a row of sentences ending in "-yor" is reported as monotonous', () => {
  const { narrationChecks, rhythm } = require('../src/narration');
  const flat = { id: 't', scenes: [{ say: 'Atın çıkıyor. O da çıkıyor. Filin gidiyor. Vezirin geliyor. Rakip bakıyor.' }] };
  const lively = { id: 't', scenes: [{ say: 'Atın ortada. Onunki de. Filin gidiyor. Vezirin geliyor. Bak sen!' }] };
  assert.deepStrictEqual(rhythm(flat), { longest: 5, share: 100, count: 5 });
  const lint = (script) => { const out = { errors: [], warnings: [] }; narrationChecks(script, out); return out; };
  assert.match(lint(flat).warnings.join(), /tekdüze/);
  assert.deepStrictEqual(lint(lively), { errors: [], warnings: [] });
});
