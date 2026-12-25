// Whisper ile seslendirmenin gerçek kelime zamanları (altyazı) ve seslendirme kontrolü.
//
//   node src/align.js scripts/<id>.json [--model medium] [--force]
//
// - Her sahnenin sesi için vo/<id>/NN.words.json yazar (src/align.py, faster-whisper). Dosyalar depoya girer,
//   böylece video sonradan Whisper kurulmadan da aynı altyazıyla üretilir.
// - Seslendirme kontrolü: ses metindeki kelimeleri gerçekten söylüyor mu? Eksik/yanlış okunan kelime oranı
//   yüksekse uyarır (ElevenLabs bazen kelime atlar ya da yanlış okur).
// - render.js bunu kendisi çalıştırır (Whisper kuruluysa); kurulu değilse altyazı zamanları tahmin edilir.
// Kurulum: python3 -m venv .venv && .venv/bin/pip install faster-whisper
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const PYTHON = path.join(ROOT, '.venv', 'bin', 'python');

function whisperAvailable() {
  if (!fs.existsSync(PYTHON)) return false;
  const r = spawnSync(PYTHON, ['-c', 'import faster_whisper'], { stdio: 'ignore' });
  return r.status === 0;
}

function voiceFiles(script) {
  const dir = path.join(ROOT, 'vo', script.id);
  return script.scenes.map((_, i) => {
    const base = String(i + 1).padStart(2, '0');
    for (const ext of ['wav', 'mp3', 'm4a', 'ogg']) {
      const p = path.join(dir, `${base}.${ext}`);
      if (fs.existsSync(p)) return p;
    }
    return null;
  });
}

const wordsFile = (voFile) => voFile.replace(/\.[^.]+$/, '.words.json');

function loadWords(voFile) {
  if (!voFile) return null;
  const f = wordsFile(voFile);
  if (!fs.existsSync(f)) return null;
  // ses yeniden üretildiyse eski zamanlar geçersiz
  if (fs.statSync(f).mtimeMs + 1000 < fs.statSync(voFile).mtimeMs) return null;
  try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; }
}

// Whisper "Lucena'nın" kelimesini "Lusena" + "'nın" diye bölebilir: kesme işaretiyle başlayanı öncekine ekle
function mergeSuffixes(words) {
  const out = [];
  words.forEach((w) => {
    if (out.length && /^['’]/.test(w.w)) {
      const last = out[out.length - 1];
      out[out.length - 1] = { w: last.w + w.w, s: last.s, e: w.e };
    } else out.push({ ...w });
  });
  return out;
}

const norm = (w) => String(w).toLocaleLowerCase('tr-TR').replace(/[^\p{L}\p{N}]/gu, '');

function similarity(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const m = a.length;
  const n = b.length;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return 1 - prev[n] / Math.max(m, n);
}

// En uzun ortak dizi (benzerlik ≥ 0,6 olan kelimeler eşleşir): metindeki kelime → Whisper kelimesi
function matchSequence(textWords, heard) {
  const a = textWords.map(norm);
  const b = heard.map((h) => norm(h.w));
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Float64Array(n + 1));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const s = similarity(a[i - 1], b[j - 1]);
      dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1], s >= 0.6 ? dp[i - 1][j - 1] + s : -1);
    }
  }
  const pairs = new Array(m).fill(-1);
  let i = m;
  let j = n;
  while (i > 0 && j > 0) {
    const s = similarity(a[i - 1], b[j - 1]);
    if (s >= 0.6 && Math.abs(dp[i][j] - (dp[i - 1][j - 1] + s)) < 1e-9) { pairs[i - 1] = j - 1; i--; j--; } else if (dp[i - 1][j] >= dp[i][j - 1]) i--;
    else j--;
  }
  return pairs;
}

// Metindeki kelimelere Whisper zamanları: eşleşenler doğrudan, eşleşmeyenler (sayılar, kare adları)
// komşu eşleşmelerin arasına hece sayısıyla yayılır. Döner: [{ start, end }] (sesin başından saniye).
function alignedTimes(textWords, heardRaw, syllables, speech) {
  const heard = mergeSuffixes(heardRaw);
  if (!heard.length) return null;
  const pairs = matchSequence(textWords, heard);
  if (pairs.filter((p) => p >= 0).length < Math.max(1, textWords.length * 0.5)) return null; // güvenilmez
  const out = textWords.map((_, k) => (pairs[k] >= 0 ? { start: heard[pairs[k]].s, end: heard[pairs[k]].e } : null));
  let k = 0;
  while (k < out.length) {
    if (out[k]) { k++; continue; }
    let e = k;
    while (e < out.length && !out[e]) e++;
    const from = k > 0 ? out[k - 1].end : heard[0].s;
    const to = e < out.length ? out[e].start : Math.min(speech, heard[heard.length - 1].e);
    const span = Math.max(0.05 * (e - k), to - from);
    const w = textWords.slice(k, e).map(syllables);
    const sum = w.reduce((x, y) => x + y, 0);
    let t = from;
    for (let q = k; q < e; q++) {
      const d = (span * w[q - k]) / sum;
      out[q] = { start: t, end: t + d };
      t += d;
    }
    k = e;
  }
  // sıra korunur
  for (let q = 1; q < out.length; q++) if (out[q].start < out[q - 1].start) out[q].start = out[q - 1].start;
  return out;
}

// Seslendirme kontrolü: söylenmesi gereken kelimelerin ne kadarı seste duyuluyor?
// Kare adları ve sayılar yazıyla okunduğu için ("de bir", "bin dört yüz") sayılmaz.
function speechCheck(spokenText, heardRaw) {
  const expected = String(spokenText || '').replace(/\[[^\]]*\]/g, ' ').split(/\s+/)
    .filter((w) => /\p{L}/u.test(w) && !/\d/.test(w) && norm(w).length > 1);
  if (!expected.length) return { ratio: 1, missing: [] };
  const heard = mergeSuffixes(heardRaw);
  const pairs = matchSequence(expected, heard);
  // Whisper bazen iki kelimeyi bitişik yazar ("Şah mat" → "Şahmat"): komşusuyla birleşince duyulan kelime de sayılır
  const heardNorms = heard.map((h) => norm(h.w));
  const fused = (k, l) => l >= 0 && l < expected.length && heardNorms.some((h) => similarity(norm(expected[Math.min(k, l)]) + norm(expected[Math.max(k, l)]), h) >= 0.8);
  const missing = expected.filter((_, k) => pairs[k] < 0 && !fused(k, k - 1) && !fused(k, k + 1));
  return { ratio: 1 - missing.length / expected.length, missing };
}

function alignScript(script, { model = 'medium', force = false, log = console.log } = {}) {
  const files = voiceFiles(script);
  const todo = files.filter((f) => f && (force || !loadWords(f)));
  if (todo.length) {
    if (!whisperAvailable()) return { ran: false, reason: 'Whisper kurulu değil (.venv); altyazı zamanları tahmin edilecek' };
    log(`Whisper: ${todo.length} ses dosyası çözümleniyor (model ${model})`);
    const r = spawnSync(PYTHON, ['-I', path.join(__dirname, 'align.py'), '--model', model, ...todo], {
      stdio: ['ignore', 'inherit', 'pipe'], env: { ...process.env, HF_HUB_DISABLE_XET: '1' },
    });
    if (r.status !== 0) throw new Error(`Whisper çalışmadı: ${String(r.stderr).split('\n').filter(Boolean).slice(-3).join(' | ')}`);
  }
  const warnings = [];
  files.forEach((f, i) => {
    if (!f) return;
    const heard = loadWords(f);
    if (!heard) return;
    const scene = script.scenes[i];
    // "tts" metninde yazıyla okunan sayılar ("bin dört yüz…") Whisper'da rakamla çıkar: iki metinden iyi olanı
    const tries = [scene.say, scene.tts].filter(Boolean).map((t) => speechCheck(t, heard));
    const { ratio, missing } = tries.sort((x, y) => y.ratio - x.ratio)[0];
    if (ratio < 0.85) {
      warnings.push(`Sahne ${i + 1}: seslendirme metinden sapıyor olabilir (kelimelerin %${Math.round(ratio * 100)}'i duyuldu); duyulmayanlar: ${missing.slice(0, 8).join(', ')}`);
    }
  });
  return { ran: todo.length > 0, warnings };
}

module.exports = { alignScript, alignedTimes, loadWords, speechCheck, matchSequence, whisperAvailable };

if (require.main === module) {
  const args = process.argv.slice(2);
  const file = args.find((a) => a.endsWith('.json'));
  if (!file) {
    console.error('Kullanım: node src/align.js scripts/<id>.json [--model medium] [--force]');
    process.exit(1);
  }
  const mi = args.indexOf('--model');
  const script = JSON.parse(fs.readFileSync(path.resolve(file), 'utf8'));
  script.id = script.id || path.basename(file, '.json');
  const res = alignScript(script, { model: mi >= 0 ? args[mi + 1] : 'medium', force: args.includes('--force') });
  if (res.reason) console.log(res.reason);
  (res.warnings || []).forEach((w) => console.log(`UYARI: ${w}`));
  if (res.warnings && !res.warnings.length) console.log('Seslendirme metinle uyuşuyor.');
}
