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
