// Film motoru (film/): her videonun ortak kuralları, varsa kendi kuralları ve görsel işaretlerin tekrar etmemesi
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const { execFile } = require('child_process');
const FILM = path.join(__dirname, '..', 'film'), VIDEOLAR = path.join(FILM, 'videolar');
const videolar = fs.readdirSync(VIDEOLAR).filter((ad) => fs.existsSync(path.join(VIDEOLAR, ad, 'senaryo.mjs')));
const calis = (ad, dosyalar) => new Promise((ok, ret) => {
  const env = { ...process.env, VIDEO: ad };
  delete env.NODE_TEST_CONTEXT; // yoksa iç koşudaki hatalar sayılmaz
  execFile('node', ['--test', '--test-reporter=spec', ...dosyalar], { cwd: FILM, env }, (hata, cikti) => (hata ? ret(new Error(`${ad}\n${cikti}`)) : ok(cikti)));
});

test('film videoları kurallara uyar', { concurrency: true }, async (t) => {
  await Promise.all(videolar.map((ad) => t.test(ad, () => {
    const ozel = path.join('videolar', ad, 'ozel.test.mjs');
    const dosyalar = ad === 'ornek-kurallar' ? ['test/kurallar.test.mjs'] : ['test/ortak.test.mjs', ...(fs.existsSync(path.join(FILM, ozel)) ? [ozel] : [])];
    return calis(ad, dosyalar);
  })));
});

test('her videonun görsel işareti kendine özgüdür', async () => {
  const kullanan = new Map();
  for (const ad of videolar) {
    const { SIMGE, MOTOR_ORNEGI } = await import(path.join(VIDEOLAR, ad, 'senaryo.mjs'));
    assert.ok(SIMGE && SIMGE.ad, `${ad}: SIMGE yok`);
    assert.ok(fs.existsSync(path.join(VIDEOLAR, ad, 'simge.mjs')), `${ad}: simge.mjs yok`);
    if (MOTOR_ORNEGI) continue;
    const isim = SIMGE.ad.toLocaleLowerCase('tr');
    assert.ok(!kullanan.has(isim), `"${SIMGE.ad}" ${kullanan.get(isim)} videosunda kullanıldı`);
    kullanan.set(isim, ad);
  }
});

test('altyazı metni senaryodan gelir, Whisper yanlış duysa da yazım bozulmaz', () => {
  const { kelimeler } = require('../film/kelime.cjs');
  ['olta-tuzagi', 'yedi-mat-daha', 'kopyaci-rakip'].forEach((ad) => {
    const senaryo = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'scripts', `${ad}.json`), 'utf8'));
    Object.entries(kelimeler(ad)).forEach(([no, liste]) => {
      assert.equal(liste.map((k) => k[0]).join(' '), senaryo.scenes[no - 1].say.split(/\s+/).join(' '));
      liste.forEach(([kelime, bas, son], i) => assert.ok(son >= bas && (!i || bas >= liste[i - 1][1]), `${ad} ${no}: ${kelime}`));
    });
  });
});
