// Altyazı kelimeleri: yazı doğrulanmış senaryodan (scripts/<ad>.json), zaman Whisper'dan (vo/<ad>/NN.words.json). Whisper'ın yanlış duyduğu kelime ekrana çıkmaz.
// VIDEO=<ad> node film/kelime.cjs → videolar/<ad>/kelimeler.mjs
const fs = require('fs'), path = require('path');
const { alignedTimes, loadWords } = require('../src/align'), { syllables } = require('../src/narration');
const KOK = path.join(__dirname, '..'), iki = (n) => Math.round(n * 100) / 100;
function kelimeler(ad) { // { '01': [[kelime, başla, bitir], ...] }
  const j = JSON.parse(fs.readFileSync(path.join(KOK, 'scripts', `${ad}.json`), 'utf8')), out = {};
  j.scenes.forEach((s, i) => {
    const no = String(i + 1).padStart(2, '0'), ses = path.join(KOK, 'vo', ad, `${no}.mp3`); if (!s.say || !fs.existsSync(ses)) return;
    const duyulan = loadWords(ses); if (!duyulan) throw new Error(`vo/${ad}/${no}.words.json yok ya da sesten eski: node src/align.js scripts/${ad}.json`);
    const metin = s.say.split(/\s+/).filter(Boolean), z = alignedTimes(metin, duyulan, syllables, duyulan.at(-1).e); if (!z) throw new Error(`${ad} sahne ${i + 1}: ses metne uymuyor, yeniden üretilmeli`);
    out[no] = metin.map((k, n) => [k, iki(z[n].start), iki(z[n].end)]);
  }); return out;
}
module.exports = { kelimeler };
if (require.main === module) {
  const ad = process.env.VIDEO, k = kelimeler(ad); if (!Object.keys(k).length) { console.error(`vo/${ad}/ içinde ses yok`); process.exit(1); }
  fs.writeFileSync(path.join(__dirname, 'videolar', ad, 'kelimeler.mjs'), `// Bu dosyayı kelime.cjs yazar; elle değiştirme.\nexport const KELIMELER = {\n${Object.entries(k).map(([n, v]) => `  '${n}': ${JSON.stringify(v)},\n`).join('')}};\n`); console.log(`${Object.keys(k).length} sahnenin kelimeleri yazıldı`);
}
