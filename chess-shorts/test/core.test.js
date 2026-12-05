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
  // calm (default): soft tag, no shouting, no ALL-CAPS emphasis
  assert.strictEqual(ttsPrompt({ mood: 'excited', say: 'c8, KALE!' }), '[warmly] ce sekiz, Kale.');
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
