const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const { verifyScript } = require('../src/verify');

// Back-rank position: White Rd1, Kg1; Black Kg8 with pawns f7 g7 h7. Rd8 is mate.
const FEN = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1';
const base = (scenes, extra = {}) => ({ id: 't', fen: FEN, scenes, ...extra });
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

test('questions to the viewer and "Chess Lab" written apart are warned', async () => {
  const res = await check(base([{ say: 'Sence en iyi hamle ne?' }], { youtube: { titles: ['Chess Lab dersi'] } }));
  assert.ok(res.warnings.some((w) => /soru/.test(w)));
  assert.ok(res.warnings.some((w) => /ChessLab/.test(w)));
});

const hasStockfish = ['/usr/games/stockfish', '/usr/bin/stockfish'].some((p) => fs.existsSync(p));

test('engine: a move that throws away the mate is an error', { skip: !hasStockfish }, async () => {
  const res = await verifyScript(base([{ move: 'h3', say: 'Piyon h3.' }], { verify: { mode: 'mate' } }), { depth: 12 });
  assert.match(res.errors.join('\n'), /mat/);
});

test('engine: the fastest mate passes', { skip: !hasStockfish }, async () => {
  const res = await verifyScript(base([{ move: 'Rd8#', say: 'Kale d8, bu mat.' }]), { depth: 12 });
  assert.deepStrictEqual(res.errors, []);
});

test('square names in capitalised text (title, subtitle, cover) are errors', async () => {
  const res = await check(base([{ say: 'x' }], { title: 'ZAYIF KARE: g7', cover: { lines: ['h3 DEĞİL,', '*g3!*'] } }));
  assert.strictEqual(res.errors.filter((e) => /kare adı/.test(e)).length, 3);
  const ok = await check(base([{ say: 'x' }], { title: 'ATIN ÇATALI', subtitle: 'Taktik motifleri · Ders 1' }));
  assert.deepStrictEqual(ok.errors, []);
});
