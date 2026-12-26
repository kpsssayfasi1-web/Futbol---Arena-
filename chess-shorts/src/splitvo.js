#!/usr/bin/env node
// Kanal sahibinin ElevenLabs'te tek seferde (ya da birkaç parça hâlinde) ürettiği sesi sahnelere böler.
//
//   node src/splitvo.js scripts/<id>.json parca1.mp3 [parca2.mp3 ...] [--model medium] [--force]
//
// 1. Parçalar sırayla tek bir sese birleştirilir.
// 2. Whisper (src/align.py) bütün sesin kelime zamanlarını bulur.
// 3. Senaryodaki sahnelerin kelimeleri duyulan kelimelerle sıra korunarak eşleştirilir (düzenleme uzaklığı).
// 4. Her sahne sınırı, iki sahne arasındaki sessizliğin ortasından kesilir: vo/<id>/NN.mp3.
// Sonra render.js her sahneyi yeniden Whisper'dan geçirir (altyazı ve seslendirme kontrolü).
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { ttsPrompt } = require('./tts');

const ROOT = path.join(__dirname, '..');
const PYTHON = path.join(ROOT, '.venv', 'bin', 'python');

const norm = (w) => String(w).toLocaleLowerCase('tr-TR').replace(/[^\p{L}\p{N}]/gu, '');

// Seslendirmede söylenen kelimeler (etiketsiz, kareler yazıyla: "ge sekiz")
function spokenWords(scene, style) {
  return ttsPrompt(scene, style).replace(/\[[^\]]*\]/g, ' ').split(/\s+/).map(norm).filter(Boolean);
}

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 26, ...opts });
  if (r.status !== 0) throw new Error(`${cmd} çalışmadı: ${String(r.stderr || '').split('\n').filter(Boolean).slice(-3).join(' | ')}`);
  return r;
}

function concat(inputs, out) {
  const args = ['-v', 'error', '-y'];
  inputs.forEach((f) => args.push('-i', f));
  const filter = inputs.map((_, k) => `[${k}:a]`).join('') + `concat=n=${inputs.length}:v=0:a=1[a]`;
  run('ffmpeg', [...args, '-filter_complex', filter, '-map', '[a]', '-ac', '1', '-ar', '44100', out]);
}

function similar(a, b) {
  if (a === b) return true;
  if (!a || !b) return false;
  // Whisper ekleri ayırabilir ya da harf karıştırabilir: ortak önek yeterince uzunsa eş say
  let k = 0;
  while (k < a.length && k < b.length && a[k] === b[k]) k++;
  return k >= Math.min(4, Math.min(a.length, b.length));
}

// Beklenen kelime dizisini duyulan diziye hizalar; her beklenen kelime için duyulan kelimenin sırası (ya da -1)
function alignWords(expected, heard) {
  const n = expected.length;
  const m = heard.length;
  const cost = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = 1; i <= n; i++) cost[i][0] = i;
  for (let j = 1; j <= m; j++) cost[0][j] = j;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const sub = cost[i - 1][j - 1] + (similar(expected[i - 1], heard[j - 1]) ? 0 : 1);
      cost[i][j] = Math.min(sub, cost[i - 1][j] + 1, cost[i][j - 1] + 1);
    }
  }
  const map = new Array(n).fill(-1);
  let i = n;
  let j = m;
  while (i > 0 && j > 0) {
    const same = similar(expected[i - 1], heard[j - 1]);
    if (cost[i][j] === cost[i - 1][j - 1] + (same ? 0 : 1)) {
      if (same) map[i - 1] = j - 1;
      i--; j--;
    } else if (cost[i][j] === cost[i - 1][j] + 1) i--;
    else j--;
  }
  return map;
}

// Sahne sınırları (2026-12-15, kanal sahibi: "seslerde kesme olmuş"): Whisper'ın kelime sonları çoğu zaman erken
// biter; sınırın ortadan kesilmesi son heceyi yutuyordu. Şimdi kesim, iki kelime arasındaki (iki yana 0,25 sn
// genişletilmiş) aralığın en sessiz 60 ms'lik yerine düşer.
const ENV_HZ = 100;
function envelope(file) {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], { maxBuffer: 1 << 30 });
  const pcm = new Int16Array(r.stdout.buffer, r.stdout.byteOffset, Math.floor(r.stdout.length / 2));
  const step = 16000 / ENV_HZ;
  const env = new Float32Array(Math.ceil(pcm.length / step));
  for (let i = 0; i < env.length; i++) {
    let a = 0;
    for (let k = i * step; k < Math.min(pcm.length, (i + 1) * step); k++) a += pcm[k] * pcm[k];
    env[i] = Math.sqrt(a / step);
  }
  return env;
}
function quietest(env, from, to) {
  const W = 3; // 60 ms pencere (yarıçap 3 kare)
  let best = (from + to) / 2;
  let bestE = Infinity;
  for (let i = Math.floor(from * ENV_HZ); i <= Math.ceil(to * ENV_HZ); i++) {
    let e = 0;
    for (let k = i - W; k <= i + W; k++) e += env[Math.max(0, Math.min(env.length - 1, k))];
    if (e < bestE) { bestE = e; best = i / ENV_HZ; }
  }
  return best;
}
function boundaries(sceneRanges, map, heard, total, env) {
  const firstHeard = (r) => { for (let k = r.from; k < r.to; k++) if (map[k] >= 0) return map[k]; return -1; };
  const lastHeard = (r) => { for (let k = r.to - 1; k >= r.from; k--) if (map[k] >= 0) return map[k]; return -1; };
  const cuts = [0];
  for (let s = 0; s < sceneRanges.length - 1; s++) {
    const a = lastHeard(sceneRanges[s]);
    const b = firstHeard(sceneRanges[s + 1]);
    if (a < 0 || b < 0) throw new Error(`Sahne ${s + 1}/${s + 2} sınırı bulunamadı (kelimeler duyulmadı); sesi kontrol et`);
    const end = heard[a].e;
    const start = heard[b].s;
    const lo = Math.max(cuts[cuts.length - 1] + 0.3, Math.min(end, start) - 0.1);
    const hi = Math.max(lo, Math.max(end, start) + 0.25);
    // ses zarfı yoksa (testler) eski kural: boşluğun ortası
    cuts.push(env ? quietest(env, lo, hi) : Math.max(end, Math.min((end + start) / 2, start - 0.05)));
  }
  cuts.push(total);
  return cuts;
}

function duration(file) {
  const r = run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]);
  return parseFloat(r.stdout);
}

function main() {
  const args = process.argv.slice(2);
  const scriptPath = args.find((a) => a.endsWith('.json'));
  const mi = args.indexOf('--model');
  const model = mi >= 0 ? args[mi + 1] : 'medium';
  const inputs = args.filter((a, k) => !a.endsWith('.json') && !a.startsWith('--') && args[k - 1] !== '--model');
  if (!scriptPath || !inputs.length) {
    console.error('Kullanım: node src/splitvo.js scripts/<id>.json parca1.mp3 [parca2.mp3 ...] [--model medium] [--force]');
    process.exit(1);
  }
  const script = JSON.parse(fs.readFileSync(path.resolve(scriptPath), 'utf8'));
  const dir = path.join(ROOT, 'vo', script.id);
  fs.mkdirSync(dir, { recursive: true });
  if (!args.includes('--force') && fs.readdirSync(dir).some((f) => /^\d\d\.(mp3|wav)$/.test(f))) {
    console.error(`${path.relative(ROOT, dir)} içinde ses dosyaları var; üzerine yazmak için --force`);
    process.exit(1);
  }
  if (!fs.existsSync(PYTHON)) throw new Error('Whisper kurulu değil (CLAUDE.md, Kurulum)');

  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'splitvo-'));
  const full = path.join(tmp, 'tum.wav');
  concat(inputs.map((f) => path.resolve(f)), full);
  run(PYTHON, ['-I', path.join(ROOT, 'src', 'align.py'), '--model', model, full], { stdio: ['ignore', 'inherit', 'pipe'] });
  const heard = JSON.parse(fs.readFileSync(full.replace(/\.wav$/, '.words.json'), 'utf8'))
    .map((w) => ({ ...w, n: norm(w.w) })).filter((w) => w.n);

  const expected = [];
  const ranges = script.scenes.map((scene) => {
    const from = expected.length;
    expected.push(...spokenWords(scene, script.style));
    return { from, to: expected.length };
  });
  const map = alignWords(expected, heard.map((w) => w.n));
  const found = map.filter((x) => x >= 0).length;
  console.log(`Eşleşen kelime: ${found}/${expected.length} (%${Math.round((100 * found) / expected.length)})`);

  const total = duration(full);
  const cuts = boundaries(ranges, map, heard, total, envelope(full));
  script.scenes.forEach((_, s) => {
    const out = path.join(dir, `${String(s + 1).padStart(2, '0')}.mp3`);
    run('ffmpeg', ['-v', 'error', '-y', '-ss', cuts[s].toFixed(3), '-to', cuts[s + 1].toFixed(3), '-i', full,
      // baş ve sondaki sessizlik en fazla 0,12 sn kalacak biçimde kısalır (doğal nefes payı); kısa yumuşak geçiş
      '-af', 'silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.12,areverse,silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.12,areverse,afade=t=in:d=0.015',
      '-c:a', 'libmp3lame', '-b:a', '128k', out]);
    console.log(`${path.relative(ROOT, out)}  ${(cuts[s + 1] - cuts[s]).toFixed(1)} sn`);
  });
  fs.rmSync(tmp, { recursive: true, force: true });
}

module.exports = { alignWords, boundaries, spokenWords };

if (require.main === module) {
  try { main(); } catch (e) { console.error(`HATA: ${e.message}`); process.exit(1); }
}
