const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { toTurkishSan } = require('../src/notation');
const { speakSquares, ttsPrompt } = require('../src/tts');
const { build } = require('../src/build');

test('converts English SAN piece letters to Turkish', () => {
  assert.strictEqual(toTurkishSan('Nxe5+'), 'Axe5+');
  assert.strictEqual(toTurkishSan('c8=Q'), 'c8=V');
  assert.strictEqual(toTurkishSan('Kc2'), 'Şc2');
  assert.strictEqual(toTurkishSan('O-O'), 'O-O');
});

test('spells squares for TTS and joins Turkish suffixes', () => {
  assert.strictEqual(speakSquares('Kale c8, mat!'), 'Kale ce sekiz, mat!');
  assert.strictEqual(speakSquares("kalesini a4'e getiriyor"), 'kalesini a dörde getiriyor');
  assert.strictEqual(speakSquares("vezir b2'yi alıyor"), 'vezir be ikiyi alıyor');
});

test('duygu: tek hafif etiket, seçilen cümlenin başında', () => {
  const { fullText, duyguError } = require('../src/tts');
  const scene = { say: 'Atın ortada. Onunki de!', duygu: 'slightly amused', duyguAt: 2 };
  assert.strictEqual(ttsPrompt(scene), 'Atın ortada. [slightly amused] Onunki de.');
  assert.strictEqual(ttsPrompt({ say: 'Alma.', mood: 'smile', duygu: 'serious' }), '[serious] Alma.');
  assert.strictEqual(duyguError({ say: 'Alma.' }), null);
  assert.match(duyguError({ say: 'Alma.', duygu: 'whispers' }), /izinsiz/);
  assert.match(duyguError({ ...scene, duyguAt: 3 }), /2 cümle/);
  assert.strictEqual(fullText({ scenes: [{ say: 'Bir.' }, { say: 'İki.' }, { say: 'Üç.', tag: 'Son' }] }), 'Bir. İki.\n\nÜç.');
});

test('prefixes the mood tag and honours a manual tts override', () => {
  assert.strictEqual(ttsPrompt({ mood: 'excited', say: 'Piyon c7!' }, 'energetic'), '[excited] Piyon ce yedi!');
  // calm: soft tag, no shouting, no ALL-CAPS emphasis
  assert.strictEqual(ttsPrompt({ mood: 'excited', say: 'c8, KALE!' }, 'calm'), '[warmly] ce sekiz, Kale.');
  // plain: no emotion tag at all
  assert.strictEqual(ttsPrompt({ mood: 'worried', say: 'Bu bir hata!' }, 'plain'), 'Bu bir hata.');
  // minimal (default): one light tag, never whispering or excitement
  assert.strictEqual(ttsPrompt({ mood: 'excited', say: 'c8, KALE!' }), '[warmly] ce sekiz, Kale.');
  assert.strictEqual(ttsPrompt({ mood: 'worried', say: 'Bu bir hata!' }), '[serious] Bu bir hata.');
  assert.strictEqual(ttsPrompt({ mood: 'neutral', say: 'Şah e8.' }), 'Şah e sekiz.');
  assert.strictEqual(ttsPrompt({ mood: 'excited', say: 'x', tts: 'özel' }), 'özel');
});

test('rejects an illegal move with the scene number', async () => {
  const tmp = path.join(__dirname, 'illegal.json');
  require('fs').writeFileSync(tmp, JSON.stringify({ id: 'illegal-test', title: 'T', fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', scenes: [{ say: 'a', move: 'e5' }] }));
  try {
    await assert.rejects(() => build(tmp), /Sahne 1: geçersiz hamle "e5"/);
  } finally {
    require('fs').unlinkSync(tmp);
  }
});

test('a script without "fen" starts from the initial position', async () => {
  const tmp = path.join(require('os').tmpdir(), `fensiz-${process.pid}.json`);
  require('fs').writeFileSync(tmp, JSON.stringify({ id: 'fensiz-deneme', title: 'X', scenes: [{ say: 'Piyon ilerliyor.', move: 'e4' }] }));
  try {
    const tl = await build(tmp, { depth: 8 });
    assert.match(tl.meta.startFen || tl.startFen, /^rnbqkbnr\/pppppppp/);
  } finally {
    require('fs').unlinkSync(tmp);
  }
});

test('builds the Saavedra timeline with a rewind back to the trap', async () => {
  const tl = await build(path.join(__dirname, '..', 'scripts', 'saavedra.json'), { depth: 12 });
  const rewind = tl.steps.find((s) => s.transition === 'rewind');
  const trap = tl.steps.find((s) => s.moves.some((m) => m.san === 'Rd4'));
  assert.ok(rewind, 'rewind step exists');
  assert.strictEqual(rewind.fenStart, trap.fenEnd);
  const stalemate = tl.steps.flatMap((s) => s.moves).find((m) => m.san === 'Qxc4');
  assert.ok(stalemate.stalemate);
  for (let i = 1; i < tl.steps.length; i++) assert.ok(tl.steps[i].t0 >= tl.steps[i - 1].t1 - 1e-9);
});

const { validate, tagsLength } = require('../src/publish');

test('YouTube sheet rejects missing titles, bad hashtags and over-long tags', () => {
  const ok = { titles: ['a', 'b', 'c'], hashtags: ['#satranç'], tags: ['satranç', 'chess shorts'] };
  assert.deepStrictEqual(validate(ok), []);
  assert.strictEqual(tagsLength(['satranç', 'chess shorts']), 7 + 14 + 1);
  const bad = { titles: ['a'], hashtags: ['satranç', '#iki kelime'], tags: [ 'x'.repeat(501) ] };
  assert.strictEqual(validate(bad).length, 4);
});

test('both published scripts carry valid YouTube data and a cover', () => {
  for (const id of ['saavedra', 'englund']) {
    const s = require(`../scripts/${id}.json`);
    assert.deepStrictEqual(validate(s.youtube), [], id);
    assert.ok(s.cover && s.cover.lines.length, id);
  }
});

test('reads a lone file letter before "dosya" / "piyon" aloud', () => {
  assert.strictEqual(speakSquares('h dosyası açık'), 'he dosyası açık');
  assert.strictEqual(speakSquares('Siyah b piyonuyla alıyor'), 'Siyah be piyonuyla alıyor');
  assert.strictEqual(speakSquares('Bu bir kale'), 'Bu bir kale');
});

test('builds the landscape long lesson: 7 chapters, each a new position ending in mate', async () => {
  const tl = await build(path.join(__dirname, '..', 'scripts', 'yedi-mat-deseni.json'), { depth: 10 });
  assert.strictEqual(tl.meta.layout, 'landscape');
  assert.deepStrictEqual([tl.meta.width, tl.meta.height], [1920, 1080]);
  assert.strictEqual(tl.chapters.length, 7);
  const starts = tl.steps.filter((s) => s.transition === 'chapter');
  assert.strictEqual(starts.length, 7);
  starts.forEach((s, i) => {
    assert.strictEqual(s.chapter.index, i);
    assert.strictEqual(s.line.length, 0, 'move list resets at a new chapter');
    const chapterSteps = tl.steps.filter((x) => x.chapter && x.chapter.index === i && x.chapter.name);
    assert.ok(chapterSteps.some((x) => x.moves.some((m) => m.mate)), `chapter ${i + 1} ends in mate`);
  });
  assert.ok(tl.steps.every((s) => !s.timer), 'no think timer in lessons');
  assert.ok(tl.steps[tl.steps.length - 1].cta);
});

test('lists YouTube chapters from 0:00 for long videos', () => {
  const { chapterLines } = require('../src/publish');
  const step = (t0, chapter) => ({ t0, chapter });
  const tl = { chapters: ['A', 'B', 'C'], steps: [step(0, null), step(17.4, { index: 0, name: 'A' }), step(30, { index: 0, name: 'A' }), step(66, { index: 1, name: 'B' }), step(130, { index: 2, name: 'C' }), step(200, { index: 3, name: null })] };
  assert.deepStrictEqual(chapterLines(tl), ['0:00 Giriş', '0:17 1. A', '1:06 2. B', '2:10 3. C']);
  assert.deepStrictEqual(chapterLines({ steps: [] }), []);
});

test('the long lesson has valid YouTube data without #shorts and with chess lab first', () => {
  const s = require('../scripts/yedi-mat-deseni.json');
  assert.deepStrictEqual(validate(s.youtube), []);
  assert.ok(!s.youtube.hashtags.includes('#shorts'));
  assert.ok(s.youtube.hashtags.includes('#chesslab'));
  assert.strictEqual(s.youtube.tags[0], 'chess lab');
});

test('minimal style never whispers, never gets excited, uses at most one tag', () => {
  const { MINIMAL_TAG } = require('../src/tts');
  Object.values(MINIMAL_TAG).forEach((tag) => {
    assert.ok(!/softly|whisper|excited|dramatic|surprised|nervous/.test(tag), tag);
    assert.ok((tag.match(/\[/g) || []).length <= 1, tag);
  });
});

test('upload sheet names the related long video for Shorts', () => {
  const fs = require('fs');
  const os = require('os');
  const path = require('path');
  const { writePublishSheet } = require('../src/publish');
  const yt = { titles: ['a', 'b', 'c'], description: 'd', hashtags: ['#chesslab'], tags: ['chess lab'], relatedVideo: '7 temel mat deseni' };
  const tl = { duration: 58, meta: { channel: {} } };
  const file = path.join(os.tmpdir(), `chesslab-sheet-${process.pid}.md`);
  writePublishSheet({ id: 'x', youtube: yt }, tl, file);
  const out = fs.readFileSync(file, 'utf8');
  fs.unlinkSync(file);
  assert.match(out, /## İlgili video[\s\S]*7 temel mat deseni/);
});

test('upload sheet keeps the hand-written cover prompts when it is written again', () => {
  const fs = require('fs');
  const os = require('os');
  const path = require('path');
  const { writePublishSheet } = require('../src/publish');
  const yt = { titles: ['a', 'b', 'c'], description: 'd', hashtags: ['#chesslab'], tags: ['chess lab'] };
  const tl = { duration: 58, meta: { channel: {} } };
  const file = path.join(os.tmpdir(), `chesslab-cover-${process.pid}.md`);
  writePublishSheet({ id: 'x', youtube: yt }, tl, file);
  fs.appendFileSync(file, '\n## Kapak promptları (şablon)\n\n**A:** prompt metni\n');
  writePublishSheet({ id: 'x', youtube: { ...yt, titles: ['yeni', 'b', 'c'] } }, tl, file);
  const out = fs.readFileSync(file, 'utf8');
  fs.unlinkSync(file);
  assert.match(out, /1\. yeni/);
  assert.match(out, /## Kapak promptları \(şablon\)\n\n\*\*A:\*\* prompt metni/);
  assert.equal(out.match(/## Kapak promptları/g).length, 1);
});

// Yeni kurallar (2026-12-14): ilk kare dolu, ses 0. saniyede, kelime kelime altyazı, 1,5 sn kapanış yazısı
test('new videos: speech starts at 0, words carry timings, a 1.5 s outro closes the video', async () => {
  const fs = require('fs');
  const tmp = path.join(__dirname, 'modern.json');
  fs.writeFileSync(tmp, JSON.stringify({
    id: 'modern-test', title: 'T', fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    scenes: [{ say: 'Beyaz kale arka yatayı izliyor. Siyah şahın kaçacak yeri yok.', highlights: [['d1', 'green']] },
      { move: 'Rd8#', say: 'Kale sekizinci yataya iniyor.' }],
  }));
  try {
    const tl = await build(tmp, { depth: 8 });
    assert.strictEqual(tl.meta.modern, true);
    assert.strictEqual(tl.steps[0].t0, 0);
    const w = tl.steps[0].words;
    assert.strictEqual(w.length, 10);
    assert.ok(w.every((x, k) => x.end > x.start && (k === 0 || x.start >= w[k - 1].start)));
    assert.ok(tl.steps[0].chunks.length >= 2);
    assert.strictEqual(tl.meta.outro.dur, 1.5);
    assert.ok(Math.abs(tl.duration - tl.contentEnd - 1.5) < 1e-9);
    // eski bir video eski görünümüyle kalır
    const old = await build(path.join(__dirname, '..', 'scripts', 'saavedra.json'), { depth: 12 });
    assert.strictEqual(old.meta.modern, false);
    assert.ok(!old.steps[0].words);
  } finally {
    fs.unlinkSync(tmp);
  }
});

test('Shorts rule 10: a stretch of more than 4 s with nothing new on screen is found', () => {
  const { staticGaps } = require('../src/narration');
  const step = (t0, t1, extra = {}) => ({ t0, t1, moves: [], arrows: [], beams: [], lanes: [], highlights: [], spotlight: [], threat: [], fx: [], banner: null, ...extra });
  const tl = { contentEnd: 12, steps: [step(0, 6, { highlights: [['d1', 'green']] }), step(6, 12, { moves: [{ at: 6.4 }] })] };
  assert.deepStrictEqual(staticGaps(tl).map((g) => [g.from, g.to]), [[0, 6.4], [6.4, 12]]);
  tl.steps[0].arrows = [['a1', 'a8', 'red']];
  tl.steps[0].arrowsAt = [3];
  tl.steps[1].arrows = [['a1', 'a8', 'red']];
  tl.steps[1].arrowsAt = [3];
  assert.deepStrictEqual(staticGaps(tl), []);
});

// Whisper (src/align.js): metin kelimeleri duyulan kelimelere eşlenir; seslendirme kontrolü atlanan kelimeyi bulur
test('Whisper alignment maps text words to heard words and fills numbers in between', () => {
  const { alignedTimes, speechCheck } = require('../src/align');
  const heard = [{ w: 'Lusena', s: 0, e: 0.5 }, { w: "'nın", s: 0.5, e: 0.68 }, { w: 'kitabı', s: 0.68, e: 1.2 },
    { w: "1497'de", s: 1.24, e: 2.5 }, { w: 'basıldı.', s: 2.52, e: 3.1 }];
  const syl = (w) => Math.max(1, (w.match(/[aeıioöuü]/gi) || []).length);
  const t = alignedTimes(["Lucena'nın", 'kitabı', "1497'de", 'basıldı.'], heard, syl, 3.2);
  assert.deepStrictEqual(t.map((x) => x.start), [0, 0.68, 1.24, 2.52]);
  const ok = speechCheck('Kale dördüncü yataya geçiyor.', [{ w: 'Kale', s: 0, e: 1 }, { w: 'dördüncü', s: 1, e: 2 }, { w: 'yataya', s: 2, e: 3 }, { w: 'geçiyor', s: 3, e: 4 }]);
  assert.strictEqual(ok.ratio, 1);
  const bad = speechCheck('Kale dördüncü yataya geçiyor.', [{ w: 'Kale', s: 0, e: 1 }, { w: 'geçiyor', s: 1, e: 2 }]);
  assert.deepStrictEqual(bad.missing, ['dördüncü', 'yataya']);
  // Whisper "Şah mat"ı bitişik yazabilir; iki kelime de duyulmuş sayılır
  const fused = speechCheck('At sıçrıyor. Şah mat.', [{ w: 'At', s: 0, e: 0.3 }, { w: 'sıçrıyor.', s: 0.3, e: 1 }, { w: 'Şahmat.', s: 1.2, e: 1.6 }]);
  assert.deepStrictEqual(fused.missing, []);
});

// Hamle simgeleri (src/icons.js): sınıf hamlenin kendisinden çıkar (kitap, feda, tek iyi hamle, kayıp)
test('move icons follow real chess classes', () => {
  const { classifyMove, isSacrifice, see, bookHas } = require('../src/icons');
  const { Chess } = require('chess.js');
  const rec = (fen, san, ev) => {
    const c = new Chess(fen);
    const mv = c.move(san);
    return { fenBefore: fen, fen: c.fen(), from: mv.from, to: mv.to, promotion: mv.promotion, color: mv.color, captured: mv.captured, eval: ev };
  };
  const start = new Chess().fen();
  // 1.e4 açılış kitabında
  assert.ok(bookHas(rec(start, 'e4').fen));
  assert.strictEqual(classifyMove(rec(start, 'e4', { cp: 30, mate: null }), [{ move: 'e2e4', cp: 30, mate: null }], { inBook: true }).icon, 'book');
  // motorun ilk hamlesi: en iyi; biraz geride: mükemmel; çok geride: büyük hata
  const lines = [{ move: 'e2e4', cp: 30, mate: null }, { move: 'd2d4', cp: 28, mate: null }];
  assert.strictEqual(classifyMove(rec(start, 'e4', { cp: 30, mate: null }), lines).icon, 'best');
  assert.strictEqual(classifyMove(rec(start, 'Nf3', { cp: 10, mate: null }), lines).icon, 'excellent');
  assert.strictEqual(classifyMove(rec(start, 'g4', { cp: -900, mate: null }), lines).icon, 'blunder');
  // rakip az önce hata yaptıysa ve hamle onu cezalandırmıyorsa: kaçırılan
  assert.strictEqual(classifyMove(rec(start, 'a3', { cp: -150, mate: null }), lines, { prevIcon: 'blunder' }).icon, 'miss');
  // tek iyi hamle: ikincisi çok geride → harika
  const only = [{ move: 'e2e4', cp: 300, mate: null }, { move: 'd2d4', cp: 0, mate: null }];
  assert.strictEqual(classifyMove(rec(start, 'e4', { cp: 300, mate: null }), only).icon, 'great');
  // feda: fil f7'de karşılıksız alınabilir (piyon karşılığı)
  const fen = 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 3';
  const sac = rec(fen, 'Bxf7+');
  assert.ok(isSacrifice(sac.fen, 'w', 1));
  assert.strictEqual(see(new Chess(sac.fen), 'f7'), 3);
  assert.strictEqual(classifyMove({ ...sac, eval: { cp: 200, mate: null } }, [{ move: 'c4f7', cp: 200, mate: null }]).icon, 'brilliant');
  // korunan taşı vermek feda değildir
  assert.ok(!isSacrifice(rec(start, 'Nf3').fen, 'w'));
});
