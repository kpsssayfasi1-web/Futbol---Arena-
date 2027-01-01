const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { channelRuleProblems, isPublishedBefore, parseSheet, buildDescription, REQUIRED_TAG } = require('../src/publish');
const { verifyScript } = require('../src/verify');

const good = { description: 'Vezir geri dönüyor.', hashtags: ['#satranç', '#chesslab'], tags: ['chesslab', REQUIRED_TAG] };
const YAYIN = path.join(__dirname, '..', 'yayin');

test('YouTube info that follows the channel rules has no problems', () => {
  assert.deepStrictEqual(channelRuleProblems(good), []);
  assert.deepStrictEqual(channelRuleProblems({ ...good, hashtags: ['#shortsatranç'] }), []);
});

test('#short and #shorts are rejected in the hashtags and in the description', () => {
  ['#short', '#shorts', '#Shorts'].forEach((h) => {
    assert.match(channelRuleProblems({ ...good, hashtags: [h] }).join(), /#shorts/, h);
    assert.match(channelRuleProblems({ ...good, description: `Mat. ${h}` }).join(), /#shorts/, h);
  });
});

test('pawn emoji and font line are rejected in the description', () => {
  ['♟️ Chesslab', '♟ Chesslab', '♙'].forEach((d) => assert.match(channelRuleProblems({ ...good, description: d }).join(), /piyon emojisi/));
  assert.match(channelRuleProblems({ ...good, description: 'Mat.\n\nFont: Poppins (SIL OFL)' }).join(), /font satırı/);
});

test('the tag "satranç nasıl oynanır" is required', () => {
  assert.match(channelRuleProblems({ ...good, tags: ['satranç'] }).join(), /satranç nasıl oynanır/);
});

test('the generated description of a 3D video carries no credit line', () => {
  const text = buildDescription(good, null, { meta: { renderer: '3d' } });
  assert.strictEqual(text, 'Vezir geri dönüyor.\n\n#satranç #chesslab');
});

test('verify reports a broken rule as an error for new videos only', async () => {
  const youtube = { titles: [], ...good, hashtags: ['#shorts'] };
  const script = (id) => ({ id, fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', subtitle: 'Mat Deseni Dersi', scenes: [{ move: 'Rd8#', say: 'Kale d8, bu mat.' }], youtube });
  const errors = async (id) => (await verifyScript(script(id), { engine: false })).errors.join('\n');
  assert.match(await errors('yeni-video'), /YouTube bilgileri: #short/);
  assert.doesNotMatch(await errors('bedava-piyon'), /YouTube bilgileri: #short/);
});

test('upload sheets are read back: description, hashtags, tags', () => {
  const sheet = parseSheet(fs.readFileSync(path.join(YAYIN, 'olta-tuzagi.md'), 'utf8'));
  assert.match(sheet.description, /^Siyahla oynuyorsun/);
  assert.ok(sheet.hashtags.includes('#chesslab'));
  assert.ok(sheet.tags.includes('olta tuzağı'));
});

test('every new upload sheet (Shorts and long videos) follows the channel rules', () => {
  fs.readdirSync(YAYIN).filter((f) => f.endsWith('.md')).forEach((f) => {
    const id = path.basename(f, '.md');
    if (isPublishedBefore(id)) return;
    const sheet = parseSheet(fs.readFileSync(path.join(YAYIN, f), 'utf8'));
    assert.deepStrictEqual(channelRuleProblems(sheet), [], f);
  });
});
