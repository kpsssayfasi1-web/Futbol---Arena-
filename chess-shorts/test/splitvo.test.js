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

test('cuts at the quietest point of the pause, even past a too-early word end', () => {
  // Whisper kelimeyi 1,0'da bitiriyor ama ses 1,3'e kadar sürüyor; asıl sessizlik 1,7 civarı
  const env = new Float32Array(300).fill(1000);
  for (let i = 150; i < 190; i++) env[i] = 5;
  const heard = [{ s: 0, e: 0.5 }, { s: 0.6, e: 1.0 }, { s: 2.0, e: 2.4 }];
  const cuts = boundaries([{ from: 0, to: 2 }, { from: 2, to: 3 }], [0, 1, 2], heard, 3, env);
  assert.ok(cuts[1] > 1.5 && cuts[1] < 1.9, `kesim ${cuts[1]}`);
});

test('spoken words drop audio tags and spell squares', () => {
  assert.deepStrictEqual(spokenWords({ say: "Şah g8'e dönüyor.", mood: 'smile' }), ['şah', 'ge', 'sekize', 'dönüyor']);
});
