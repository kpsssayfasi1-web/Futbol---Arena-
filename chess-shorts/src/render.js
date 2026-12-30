#!/usr/bin/env node
// Usage: node src/render.js scripts/saavedra.json [--stills 2,10,20] [--cover] [--workers 4]
//        [--music synth|none|path.mp3] (varsayılan: konuya göre bestelenir) [--name "KANAL ADI"] [--handle @kanal] [--fps 60]
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const { build } = require('./build');
const { mix, writeWav, mouthEnvelope } = require('./audio');
const { composeMusic } = require('./music');
const { writeVoiceoverSheet } = require('./voiceover');
const { writePublishSheet } = require('./publish');
const { verifyScript, writeReport } = require('./verify');
const { staticGaps } = require('./narration');
const { alignScript } = require('./align');

const ROOT = path.join(__dirname, '..');
const MOVE_DUR = 0.34;
const SHORTS_MAX = 180; // seconds: YouTube's own Shorts limit (3 min). Our Shorts have no duration rule (2026-12-18).
const LONG_WARN = 7 * 60; // seconds; below this a long video only gets a warning (channel owner's rule, 2026-12-30; FORMATLAR.md "Uzun videolar")
// olumlu işaretlerde kısa, hoş bir ses; olumsuz işaretlerde (?!, ?, ??) ses yok (kanal sahibi, 2026-12-14)
const GLYPH_SFX = { '!!': 'brilliant', '!': 'good', '★': 'good', '!?': 'good' };

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) args[key] = true;
      else { args[key] = next; i++; }
    } else args._.push(a);
  }
  return args;
}

function run(cmd, cmdArgs) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, cmdArgs, { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => { err += d; });
    p.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} hata verdi (${code}): ${err.slice(-800)}`))));
  });
}

// Pieces are passed as data URLs: file:// images would taint the canvas.
function pieceDataUrls(set) {
  const dir = path.join(ROOT, 'assets', 'pieces', set);
  if (!fs.existsSync(dir)) throw new Error(`Taş seti bulunamadı: ${set}`);
  const out = {};
  fs.readdirSync(dir).filter((f) => f.endsWith('.svg')).forEach((f) => {
    out[path.basename(f, '.svg')] = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(dir, f)).toString('base64');
  });
  return out;
}

// Channel logo silhouette (white, transparent background), drawn in a corner of each frame.
function watermarkDataUrl(name = 'watermark.png') {
  const file = path.join(ROOT, 'assets', 'brand', name);
  return fs.existsSync(file) ? 'data:image/png;base64,' + fs.readFileSync(file).toString('base64') : null;
}

async function openRenderer(browser, timeline) {
  if (timeline.meta.renderer === '3d') return openRenderer3d(browser, timeline);
  if (timeline.meta.renderer === 'long') return openRenderer3d(browser, timeline, 'renderer-long');
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error('Sayfa hatası:', e.message));
  await page.goto('file://' + path.join(ROOT, 'renderer', 'index.html'));
  const pieceData = pieceDataUrls(timeline.meta.pieceSet);
  const watermark = timeline.meta.watermark ? watermarkDataUrl() : null;
  // the channel name as lettered in the logo ("CHESSLAB", one word)
  const watermarkName = timeline.meta.watermark ? watermarkDataUrl('watermark-name.png') : null;
  await page.evaluate(
    ([tl, pd, wm, wn]) => window.CS.init(tl, { pieceData: pd, watermark: wm, watermarkName: wn }),
    [timeline, pieceData, watermark, watermarkName],
  );
  return page;
}

// 3B görünüm: sayfa ES modülleri (three.js) yüklediği için dosyalar sanal bir adresten sunulur.
const LOCAL_HOST = 'http://chesslab.local/';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary' };
async function openRenderer3d(browser, timeline, dir = 'renderer3d') {
  const page = await browser.newPage({ viewport: { width: timeline.meta.width || 1080, height: timeline.meta.height || 1920 } });
  page.on('pageerror', (e) => console.error('Sayfa hatası:', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.error('Sayfa:', m.text()); });
  await page.route(LOCAL_HOST + '**', (route) => {
    const rel = decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\/+/, '');
    const file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
    route.fulfill({ status: 200, contentType: MIME[path.extname(file)] || 'application/octet-stream', body: fs.readFileSync(file) });
  });
  // "kalite": 3 kenarları alt karelerle pürüzsüzleştirir; tarayıcının kenar yumuşatması yalnızca yavaşlatırdı
  await page.goto(LOCAL_HOST + dir + '/index.html' + (timeline.meta.quality === 3 ? '?altkare' : ''));
  await page.waitForFunction(() => window.CS3 && window.CS3.ready);
  await page.evaluate((tl) => window.CS.init(tl), timeline);
  return page;
}

async function renderSegment(browser, timeline, from, to, fps, outFile, onFrame) {
  const page = await openRenderer(browser, timeline);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(fps), outFile], { stdio: ['pipe', 'ignore', 'inherit'] });
  const done = new Promise((resolve, reject) => ff.on('close', (c) => (c === 0 ? resolve() : reject(new Error('ffmpeg segment hatası')))));
  for (let f = from; f < to; f++) {
    const data = await page.evaluate((t) => {
      window.CS.renderFrame(t);
      return document.getElementById('c').toDataURL('image/jpeg', 0.95).split(',')[1];
    }, f / fps);
    if (!ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
    onFrame();
  }
  ff.stdin.end();
  await done;
  await page.close();
}

async function renderStills(browser, timeline, times, dir) {
  const page = await openRenderer(browser, timeline);
  for (const t of times) {
    const data = await page.evaluate((tt) => {
      window.CS.renderFrame(tt);
      return document.getElementById('c').toDataURL('image/png').split(',')[1];
    }, t);
    const file = path.join(dir, `still_${t.toFixed(2)}.png`);
    fs.writeFileSync(file, Buffer.from(data, 'base64'));
    console.log('  ' + file);
  }
}

// Resolves the script's "cover" block against the timeline (position, last move).
function coverSpec(script, timeline) {
  const c = script.cover;
  if (!c) return null;
  const step = timeline.steps[(c.scene || 1) - 1];
  if (!step) throw new Error(`Kapak: ${c.scene}. sahne yok`);
  const last = step.moves[step.moves.length - 1];
  const glyphBg = { '!!': '#1baca6', '!': '#5c8bb0', '★': '#81b64c', '!?': '#7aa6d6', '?!': '#f0b630', '?': '#ff9a3c', '??': '#fa412d' };
  return {
    ...c,
    fen: c.fen || step.fenEnd,
    lastMove: c.lastMove ?? (last ? [last.from, last.to] : []),
    lastColor: last && last.glyph ? glyphBg[last.glyph] : undefined,
    badge: c.badge ?? (last && last.glyph ? [last.to, last.glyph] : null),
  };
}

async function renderCover(browser, timeline, spec) {
  // kapak her zaman 2B kapak çizicisiyle (renderer/cover.js); 3B sayfada kapak yok
  const page = await openRenderer(browser, { ...timeline, meta: { ...timeline.meta, renderer: '2d' } });
  const data = await page.evaluate(([c, meta]) => {
    window.CS.renderCover(c, meta);
    return document.getElementById('c').toDataURL('image/jpeg', 0.94).split(',')[1];
  }, [spec, timeline.meta]);
  await page.close();
  fs.mkdirSync(path.join(ROOT, 'output'), { recursive: true });
  const file = path.join(ROOT, 'output', `${timeline.id}_kapak.jpg`);
  if (timeline.meta.layout === 'landscape') {
    // YouTube thumbnails: 1280x720, under 2 MB.
    const raw = path.join(ROOT, 'build', timeline.id, 'kapak_full.jpg');
    fs.writeFileSync(raw, Buffer.from(data, 'base64'));
    await run('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-vf', 'scale=1280:720:flags=lanczos', '-q:v', '3', file]);
  } else {
    fs.writeFileSync(file, Buffer.from(data, 'base64'));
  }
  console.log('Kapak hazır: ' + file);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const scriptPath = args._[0];
  if (!scriptPath) {
    console.error('Kullanım: node src/render.js scripts/<video>.json [--stills 1,5] [--workers 4] [--music synth|none|dosya] [--range 36-41.5] [--no-verify]');
    process.exit(1);
  }
  const fps = parseInt(args.fps || '60', 10);
  const script = JSON.parse(fs.readFileSync(scriptPath, 'utf8'));
  script.id = script.id || path.basename(scriptPath, '.json');
  // No video is rendered until every move and claim checks out (src/verify.js). Skip: --no-verify
  if (!args['no-verify']) {
    const depth = Math.max(24, parseInt(args['verify-depth'] || '24', 10));
    const res = await verifyScript(script, { depth });
    writeReport(script, res, depth);
    res.warnings.forEach((w) => console.warn(`UYARI: ${w}`));
    if (res.errors.length) {
      res.errors.forEach((e) => console.error(`HATA: ${e}`));
      console.error(`Doğrulama başarısız (${res.errors.length} hata), video üretilmedi. Rapor: dogrulama/${script.id}.md`);
      process.exit(2);
    }
    console.log(`Doğrulama: hata yok (Stockfish derinlik ${depth}, ${res.mode}).`);
  }
  const channel = {};
  if (args.name) channel.name = args.name;
  if (args.handle) channel.handle = args.handle;

  // Whisper: seslendirmenin gerçek kelime zamanları (altyazı) ve seslendirme kontrolü (src/align.js)
  if (!args['no-align']) {
    const al = alignScript(script);
    if (al.reason) console.log(`Bilgi: ${al.reason}`);
    (al.warnings || []).forEach((w) => console.warn(`UYARI: ${w}`));
  }
  const timeline = await build(path.resolve(scriptPath), { fps, channel, depth: parseInt(args.depth || '20', 10) });
  // Shorts kuralı 10: ekranda 4 sn'den uzun süre hiçbir şey değişmez (yeni videolar; atlamak: --no-verify)
  if (timeline.meta.modern) {
    const gaps = staticGaps(timeline);
    if (gaps.length) {
      const list = gaps.map((g) => `${g.from.toFixed(1)}–${g.to.toFixed(1)} sn`).join(', ');
      if (args['no-verify']) console.warn(`UYARI: ekranda değişiklik olmayan aralıklar: ${list}`);
      else {
        console.error(`HATA: ekranda 4 sn'den uzun durgunluk: ${list}. Bu aralıklara hamle, ok, işaret, ışık ya da görsel ekle (Shorts kuralı 10).`);
        process.exit(2);
      }
    }
  }
  const outDir = path.join(ROOT, 'build', timeline.id);
  fs.mkdirSync(outDir, { recursive: true });

  // yeni videolarda müzik konuya göre bestelenir (muzik/README.md); eski videolar kendi zeminini korur
  const music = args.music || (timeline.meta.modern ? composeMusic(script, timeline, path.join(outDir, 'muzik.wav')) : 'synth');
  const audio = mix(timeline, { glyphSfx: GLYPH_SFX, moveDur: timeline.meta.moveDur || MOVE_DUR, music });
  if (audio.voice) timeline.envelope = mouthEnvelope(audio.voice, fps);
  const wavFile = path.join(outDir, 'audio.wav');
  writeWav(wavFile, audio.samples, audio.side);

  fs.writeFileSync(path.join(outDir, 'timeline.json'), JSON.stringify(timeline, null, 1));
  fs.writeFileSync(path.join(outDir, 'timeline.js'), 'window.TIMELINE = ' + JSON.stringify(timeline) + ';');
  fs.mkdirSync(path.join(ROOT, 'seslendirme'), { recursive: true });
  writeVoiceoverSheet(timeline, path.join(ROOT, 'seslendirme', `${timeline.id}.md`), script);
  if (script.youtube) writePublishSheet(script, timeline, path.join(ROOT, 'yayin', `${timeline.id}.md`));
  console.log(`Zaman çizelgesi: ${timeline.steps.length} sahne, ${timeline.duration.toFixed(1)} sn${audio.voice ? ' (seslendirme bulundu)' : ' (seslendirme yok, tahmini süreler)'}`);
  if (timeline.meta.layout !== 'landscape' && timeline.duration > SHORTS_MAX) {
    console.warn(`UYARI: Shorts ${timeline.duration.toFixed(0)} sn; YouTube Shorts sınırı ${SHORTS_MAX} sn.`);
  }
  if (timeline.meta.layout === 'landscape' && audio.voice) {
    const min = (timeline.duration / 60).toFixed(1);
    if (timeline.duration < LONG_WARN) {
      console.warn(`UYARI: Uzun video ${min} dk, ${LONG_WARN / 60} dk'nın altında. Eksik kalan gerçek içerik yoksa böyle kalır; dolgu eklenmez.`);
    }
  }


  const browser = await chromium.launch();
  try {
    const cover = coverSpec(script, timeline);
    if (cover && !args['no-cover'] && !args.range) await renderCover(browser, timeline, cover);
    if (args.cover) return;
    if (args.stills) {
      const times = String(args.stills).split(',').map(Number);
      await renderStills(browser, timeline, times, outDir);
      return;
    }
    // --range 36-41.5 renders only that stretch (a short preview clip), to output/<id>_klip.mp4 or --out
    const [rangeFrom, rangeTo] = args.range ? String(args.range).split('-').map(Number) : [0, timeline.duration];
    if (!(rangeFrom >= 0 && rangeTo > rangeFrom && rangeTo <= timeline.duration + 0.001)) {
      throw new Error(`--range geçersiz: ${args.range} (video ${timeline.duration.toFixed(1)} sn)`);
    }
    const firstFrame = Math.floor(rangeFrom * fps);
    const totalFrames = Math.ceil(rangeTo * fps) - firstFrame;
    const workers = Math.max(1, parseInt(args.workers || '4', 10));
    const per = Math.ceil(totalFrames / workers);
    let doneFrames = 0;
    const started = Date.now();
    const tick = () => {
      doneFrames++;
      if (doneFrames % 60 === 0 || doneFrames === totalFrames) {
        const el = (Date.now() - started) / 1000;
        process.stdout.write(`\r  kare ${doneFrames}/${totalFrames}  (${(doneFrames / el).toFixed(1)} kare/sn)`);
      }
    };
    const segs = [];
    const jobs = [];
    for (let w = 0; w < workers; w++) {
      const from = firstFrame + w * per;
      const to = Math.min(firstFrame + totalFrames, from + per);
      if (from >= to) break;
      const seg = path.join(outDir, `seg${w}.mp4`);
      segs.push(seg);
      // her işçinin kendi tarayıcısı: ortak GPU süreci darboğaz olmaz (3B sahnede belirgin hızlanma)
      jobs.push((async () => {
        const own = await chromium.launch();
        try {
          await renderSegment(own, timeline, from, to, fps, seg, tick);
        } finally {
          await own.close();
        }
      })());
    }
    await Promise.all(jobs);
    process.stdout.write('\n');
    const list = path.join(outDir, 'segments.txt');
    fs.writeFileSync(list, segs.map((s) => `file '${s}'`).join('\n'));
    fs.mkdirSync(path.join(ROOT, 'output'), { recursive: true });
    const outFile = args.out ? path.resolve(String(args.out))
      : path.join(ROOT, 'output', args.range ? `${timeline.id}_klip.mp4` : `${timeline.id}.mp4`);
    await run('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list,
      '-ss', (firstFrame / fps).toFixed(3), '-i', wavFile,
      '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', (totalFrames / fps).toFixed(3), '-movflags', '+faststart', outFile]);
    segs.forEach((s) => fs.unlinkSync(s));
    console.log('Video hazır: ' + outFile);
  } finally {
    await browser.close();
  }
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
