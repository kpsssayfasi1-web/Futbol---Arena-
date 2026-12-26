const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { normalizeTitle, findRepeats, repeatChecks, loadOtherScripts } = require('../src/repeats');

const FEN_A = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1';
const FEN_B = '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1';
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const video = (id, fen, title, ytTitles = [], extra = {}) =>
  ({ id, fen, title, youtube: { titles: ytTitles }, scenes: [], ...extra });

test('titles that differ only in case, accents, emoji and a channel suffix are the same', () => {
  assert.strictEqual(normalizeTitle('Satrancın en nadir matı: rokla mat ♟️'), normalizeTitle('SATRANCIN EN NADİR MATI rokla mat | ChessLab'));
});

test('the same starting position is a repeat, even with other move counters', () => {
  const found = findRepeats(video('new', FEN_A.replace('0 1', '3 20'), 'YENİ'), [video('old', FEN_A, 'ESKİ')]);
  assert.match(found.join('\n'), /pozisyon .* "old"/);
});

test('a position inside a scene is checked too', () => {
  const old = video('old', FEN_B, 'ESKİ', [], { scenes: [{ fen: FEN_A }] });
  assert.strictEqual(findRepeats(video('new', FEN_A, 'YENİ'), [old]).length, 1);
});

test('the standard starting position is no repeat', () => {
  assert.deepStrictEqual(findRepeats(video('new', START, 'YENİ'), [video('old', START, 'ESKİ')]), []);
});

test('a reused on-screen or YouTube title is a repeat', () => {
  const old = video('old', FEN_B, 'ROKLA GELEN MAT', ['Satrancın en nadir matı ♟️']);
  const found = findRepeats(video('new', FEN_A, 'Rokla gelen mat', ['satrancın en nadir matı']), [old]);
  assert.strictEqual(found.length, 2);
});

test('a new position and new titles pass', () => {
  assert.deepStrictEqual(findRepeats(video('new', FEN_A, 'YENİ', ['Yeni başlık']), [video('old', FEN_B, 'ESKİ', ['Eski başlık'])]), []);
});

test('repeats are errors, and warnings with allowRepeat', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'repeats-'));
  fs.writeFileSync(path.join(dir, 'old.json'), JSON.stringify(video('old', FEN_A, 'ESKİ')));
  const strict = { errors: [], warnings: [] };
  repeatChecks(video('new', FEN_A, 'YENİ'), strict, dir);
  assert.strictEqual(strict.errors.length, 1);
  const loose = { errors: [], warnings: [] };
  repeatChecks(video('new', FEN_A, 'YENİ', [], { verify: { allowRepeat: true } }), loose, dir);
  assert.deepStrictEqual([loose.errors.length, loose.warnings.length], [0, 1]);
  assert.deepStrictEqual(loadOtherScripts('old', dir), []);
});

test('the original is not a repeat of a cut that borrows its position (allowRepeat)', () => {
  const cut = video('cut', FEN_A, 'KESİT', [], { verify: { allowRepeat: true } });
  assert.deepStrictEqual(findRepeats(video('long', FEN_A, 'UZUN'), [cut]), []);
  assert.strictEqual(findRepeats(video('new', FEN_A, 'YENİ'), [cut, video('long', FEN_A, 'UZUN')]).length, 1);
});

test('no script in scripts/ repeats another one', () => {
  const all = loadOtherScripts(null);
  for (const s of all) {
    if (s.verify && s.verify.allowRepeat) continue;
    assert.deepStrictEqual(findRepeats(s, all.filter((o) => o.id !== s.id)), [], s.id);
  }
});
