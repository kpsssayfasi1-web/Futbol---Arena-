// Altyazı balonu tek satırdır (2026-12-17): her parça kartın genişliğine sığar, ikinci satıra taşmaz.
const test = require('node:test');
const assert = require('node:assert');

const words = 'Vezirin ancak durmadan şah çekerek beraberliği kurtarıyor ve piyonlar ilerleyemiyor.'
  .split(' ').map((text, i) => ({ text, start: i * 0.4, end: i * 0.4 + 0.35, sentence: 0 }));
const measure = (text) => text.length * 34; // Poppins 800, 62 px için kaba genişlik

test('altyazı parçaları kartın genişliğine sığar (tek satır)', async () => {
  const { subtitleChunks, setSubtitleArea, SUB } = await import('../renderer3d/overlay.js');
  setSubtitleArea(true, null);
  const gap = Math.round(SUB.font * 0.48);
  const chunks = subtitleChunks(words, measure);
  assert.ok(chunks.length > 1);
  for (const c of chunks) {
    const w = c.reduce((a, x) => a + measure(x.text) * 1.06, 0) + gap * (c.length - 1);
    assert.ok(c.length === 1 || w <= SUB.maxW - 76, `taşan parça: ${c.map((x) => x.text).join(' ')}`);
  }
  assert.deepStrictEqual(chunks.flat().map((w) => w.text), words.map((w) => w.text));
});
