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
