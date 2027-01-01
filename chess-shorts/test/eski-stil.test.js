// Eski Shorts stili, izleyici oylaması sonuçlanana kadar silinmez (kanal sahibinin kararı, 31 Aralık 2026; SHORTS-STANDARDI-ESKI.md)
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const KOK = path.join(__dirname, '..');

test('eski Shorts stilinin dosyaları ve örnek videosu yerinde durur', () => {
  ['SHORTS-STANDARDI-ESKI.md', 'src/render.js', 'src/build.js', 'renderer3d/looks.json', 'scripts/vezir-sekiz-piyon.json',
    'vo/vezir-sekiz-piyon/01.mp3', 'branding/shorts-video-referans-1.jpg', 'branding/shorts-video-referans-2.jpg'].forEach((yol) => {
    assert.ok(fs.existsSync(path.join(KOK, yol)), `${yol} yok: eski stil oylama bitene kadar silinmez`);
  });
  const gorunum = JSON.parse(fs.readFileSync(path.join(KOK, 'renderer3d', 'looks.json'), 'utf8'));
  assert.ok(JSON.stringify(gorunum).includes('adacayi') && JSON.stringify(gorunum).includes('klasik'));
});

test('eski uzun video stilinin dosyaları ve örnek senaryoları yerinde durur', () => {      // kanal sahibinin kararı, 1 Ocak 2027; UZUN-VIDEO-STANDARDI-ESKI.md
  ['chess-shorts/UZUN-VIDEO-STANDARDI-ESKI.md', 'chesslab-video/CLAUDE.md', 'chesslab-video/src/engine3.js', 'chesslab-video/render/run_gf.js', 'chesslab-video/tools/build_gf.py',
    'chesslab-video/tools/finish_gf.py', 'chesslab-video/senaryo/gpt63_fable52.py', 'chesslab-video/senaryo/sekiz_tuzak.py', 'muzik/bestele.py'].forEach((yol) => {
    assert.ok(fs.existsSync(path.join(KOK, '..', yol)), `${yol} yok: eski stil kanal sahibi söyleyene kadar silinmez`);
  });
});
