const test = require('node:test');
const assert = require('node:assert');
const { alignWords, boundaries, spokenWords } = require('../src/splitvo');

test('aligns scene words to heard words despite a dropped and a misheard word', () => {
  const expected = ['kalen', 'he', 'sekize', 'gidiyor', 'rakip', 'kaleyi', 'alıyor'];
  const heard = ['kalen', 'sekize', 'gidiyor', 'rakip', 'kaleyiii', 'alıyor'];
  const map = alignWords(expected, heard);
  assert.deepStrictEqual(map, [0, -1, 1, 2, 3, 4, 5]);
});

test('cuts between scenes in the middle of the pause', () => {
  const heard = [{ s: 0, e: 0.5 }, { s: 0.6, e: 1.0 }, { s: 2.0, e: 2.4 }];
  const cuts = boundaries([{ from: 0, to: 2 }, { from: 2, to: 3 }], [0, 1, 2], heard, 3);
  assert.deepStrictEqual(cuts, [0, 1.5, 3]);
});

test('spoken words drop audio tags and spell squares', () => {
  assert.deepStrictEqual(spokenWords({ say: "Şah g8'e dönüyor.", mood: 'smile' }), ['şah', 'ge', 'sekize', 'dönüyor']);
});
