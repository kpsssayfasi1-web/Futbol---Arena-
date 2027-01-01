// Procedural sound design + mixing. Everything is synthesised here, so the
// soundtrack is royalty-free. Voice-over files (vo/<id>/NN.mp3) are mixed in.
const fs = require('fs');
const { execFileSync } = require('child_process');
const { coinSounds } = require('./coins');
const { underscoreStereo, quietSpans } = require('./music');

const SR = 48000;

function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return (s / 4294967296) * 2 - 1;
  };
}

function buf(sec) { return new Float32Array(Math.ceil(sec * SR)); }

function knock(gain = 1, pitch = 1, seed = 1) {
  const b = buf(0.18);
  const r = rng(seed);
  let lp = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    lp += 0.35 * (r() - lp);
    const body = Math.sin(2 * Math.PI * 190 * pitch * t) * Math.exp(-t * 38) + 0.6 * Math.sin(2 * Math.PI * 455 * pitch * t) * Math.exp(-t * 55);
    const click = lp * Math.exp(-t * 160) * 1.4;
    b[i] = gain * (body * 0.7 + click);
  }
  return b;
}

function tone(freqs, dur, decay, gain, attack = 0.005) {
  const b = buf(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const env = Math.min(1, t / attack) * Math.exp(-t * decay);
    let v = 0;
    freqs.forEach((f, k) => { v += Math.sin(2 * Math.PI * f * t + k) * (1 / (k + 1.3)); });
    b[i] = v * env * gain;
  }
  return b;
}

function sweep(f0, f1, dur, gain, wave = 'sine') {
  const b = buf(dur);
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = f0 * Math.pow(f1 / f0, t / dur);
    ph += (2 * Math.PI * f) / SR;
    const s = wave === 'saw' ? ((ph / Math.PI) % 2) - 1 : Math.sin(ph);
    const env = Math.min(1, t / 0.01) * Math.pow(1 - t / dur, 1.5);
    b[i] = s * env * gain;
  }
  return b;
}

function noiseSweep(dur, gain, seed, rising = true) {
  const b = buf(dur);
  const r = rng(seed);
  let lp = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const k = rising ? 0.02 + 0.5 * (t / dur) : 0.5 - 0.45 * (t / dur);
    lp += k * (r() - lp);
    b[i] = lp * Math.sin(Math.PI * (t / dur)) * gain;
  }
  return b;
}

function add(dst, src, at, gain = 1) {
  const o = Math.floor(at * SR);
  for (let i = 0; i < src.length && o + i < dst.length; i++) if (o + i >= 0) dst[o + i] += src[i] * gain;
}

function concat(...parts) {
  const len = parts.reduce((s, [b, at]) => Math.max(s, Math.floor(at * SR) + b.length), 0);
  const out = new Float32Array(len);
  parts.forEach(([b, at, g]) => add(out, b, at, g ?? 1));
  return out;
}

// Taş sesi (2026-12-14): tahtaya konan ahşap taşın kısa, kuru "tok" sesi; alışta iki taşın çarpışması.
// Kanal sahibi çevrim içi satranç sitelerindeki gibi net ama alçak bir ses istedi; ses burada sentezlenir.
function woodClick(gain = 1, pitch = 1, seed = 1, sharp = 1) {
  const b = buf(0.14);
  const r = rng(seed);
  const modes = [[640, 1, 60], [1330, 0.55, 80], [2140, 0.42, 105], [3420, 0.22, 150]];
  let lp = 0;
  let hp = 0;
  let prev = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const n = r();
    lp += 0.55 * (n - lp);
    hp = 0.6 * (hp + lp - prev);
    prev = lp;
    let v = hp * Math.exp(-t * 700 * sharp) * 1.1; // değme anı
    modes.forEach(([f, a, d], k) => { v += a * Math.sin(2 * Math.PI * f * pitch * t + k) * Math.exp(-t * d * sharp); });
    v += 0.3 * Math.sin(2 * Math.PI * 150 * pitch * t) * Math.exp(-t * 75); // tahtanın gövdesi
    b[i] = gain * v * 0.5;
  }
  return b;
}

const coinClink = (p) => concat([tone([3150 * p, 4730 * p, 7210 * p], 0.35, 14, 0.09), 0], [tone([3390 * p, 5160 * p], 0.2, 22, 0.05), 0.09]);

const SFX = {
  move: () => woodClick(0.85, 1, 3),
  capture: () => concat([woodClick(1, 1.18, 5, 1.3), 0], [woodClick(0.6, 0.92, 9), 0.032]),
  check: () => concat([woodClick(0.9, 1.05, 3), 0], [tone([1318, 2637], 0.45, 10, 0.12), 0.02]),
  promote: () => concat([knock(0.8, 1, 4), 0], ...[1047, 1319, 1568, 2093].map((f, i) => [tone([f, f * 2], 0.6, 7, 0.16), 0.05 + i * 0.06])),
  brilliant: () => concat(...[784, 988, 1175, 1568, 1976].map((f, i) => [tone([f, f * 1.5], 0.9, 4.5, 0.15), i * 0.045]), [noiseSweep(0.5, 0.25, 7), 0]),
  good: () => concat([tone([880, 1320], 0.6, 7, 0.2), 0], [tone([1320, 1760], 0.6, 7, 0.14), 0.07]),
  dubious: () => tone([466, 349], 0.5, 6, 0.22),
  blunder: () => concat([sweep(260, 90, 0.6, 0.35, 'saw'), 0], [sweep(255, 88, 0.6, 0.3), 0.01]),
  impact: () => concat([sweep(110, 38, 0.9, 0.9), 0], [noiseSweep(0.35, 0.5, 11, false), 0]),
  tick: () => tone([2000, 3000], 0.06, 60, 0.25),
  whoosh: () => noiseSweep(0.35, 0.18, 21),
  rewind: () => {
    const b = buf(0.9);
    const r = rng(33);
    let lp = 0;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      lp += 0.3 * (r() - lp);
      const warble = Math.sin(2 * Math.PI * (600 + t * 1400) * t) * 0.25;
      b[i] = (lp * 0.5 + warble) * Math.sin(Math.PI * (t / 0.9)) * 0.35;
    }
    return b;
  },
  // altın sikke şıngırtısı: uyumsuz yüksek kısmi sesler, kısa sönüm
  coin1: () => coinClink(1),
  coin2: () => coinClink(1.12),
  coin3: () => coinClink(0.91),
  pop: () => sweep(400, 900, 0.12, 0.35),
  cheer: () => concat(...[523, 659, 784, 1047].map((f, i) => [tone([f, f * 2, f * 3], 0.7, 5, 0.12), i * 0.08])),
};

// Soft, slow ambient pad (Am - F - C - G) as an unobtrusive music bed.
function ambientPad(sec) {
  const b = buf(sec);
  const chords = [[220, 261.6, 329.6], [174.6, 220, 261.6], [130.8, 196, 261.6], [196, 246.9, 293.7]];
  const chordLen = 4;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const ci = Math.floor(t / chordLen) % chords.length;
    const local = (t % chordLen) / chordLen;
    const env = Math.sin(Math.PI * local) * 0.6 + 0.4;
    let v = 0;
    chords[ci].forEach((f, k) => {
      v += Math.sin(2 * Math.PI * f * t + k) * 0.5 + Math.sin(2 * Math.PI * f * 1.003 * t) * 0.35 + Math.sin(2 * Math.PI * (f / 2) * t) * 0.3;
    });
    const fade = Math.min(1, t / 1.5, (sec - t) / 1.5);
    b[i] = v * env * fade * 0.03;
  }
  return b;
}

function decodeAudio(file, filter) {
  const args = ['-v', 'error', '-i', file];
  if (filter) args.push('-af', filter);
  const raw = execFileSync('ffmpeg', [...args, '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 1 << 30 });
  return new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4);
}

function decodeStereo(file) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-f', 'f32le', '-ac', '2', '-ar', String(SR), '-'], { maxBuffer: 1 << 30 });
  const x = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4);
  const channel = (c) => Float32Array.from({ length: x.length / 2 }, (_, i) => x[2 * i + c]);
  return { left: channel(0), right: channel(1) };
}

// Sound events derived from the same rules the renderer uses.
function soundEvents(timeline, glyphs, moveDur) {
  const ev = [{ t: 0.05, name: 'whoosh', gain: 1 }];
  timeline.steps.forEach((s, i) => {
    if (i > 0) ev.push({ t: s.t0, name: 'whoosh', gain: 0.6 });
    if (s.transition) ev.push({ t: s.t0 + 0.05, name: 'rewind' });
    if (s.timer) for (let k = 0; k < s.timer; k++) ev.push({ t: s.t0 + 0.3 + k, name: 'tick' });
    s.moves.forEach((m) => {
      const land = m.at + moveDur;
      let name = m.captured ? 'capture' : 'move';
      if (m.check && !m.mate) name = 'check';
      if (m.promotion) name = 'promote';
      ev.push({ t: land - 0.02, name });
      if (m.mate) ev.push({ t: land, name: 'impact' });
      // olumlu tık yalnızca parlak ve harika hamlede (simge hamleden çıkar); simgesiz eski videolarda senaryo işareti
      const tick = m.iconClass !== undefined ? ICON_SFX[m.icon] : glyphs[m.glyph];
      if (tick) ev.push({ t: land + 0.08, name: tick });
    });
    const fxT = s.moves.length ? s.moves[s.moves.length - 1].at + moveDur : s.t0 + (s.transition ? 1 : 0.3);
    // olumsuz olayda ses yok (kanal sahibi, 2026-12-14): kırmızı afiş sessiz, olumlu afişte alkış
    if (s.banner && s.banner.color !== 'red') ev.push({ t: fxT + 0.15, name: 'cheer' });
    if (s.fx.includes('confetti')) ev.push({ t: fxT + 0.05, name: 'cheer', gain: 0.7 });
    if (s.cta) ev.push({ t: s.t0 + 1.5, name: 'pop' }, { t: s.t0 + 1.55, name: 'good' });
  });
  ev.push(...coinSounds(timeline.coins || []));
  return ev;
}

const ICON_SFX = { brilliant: 'brilliant', great: 'good' };

// taş sesleri sesin altında, alçak kalır (kanal sahibinin isteği)
const BOARD_SOUNDS = new Set(['move', 'capture', 'check', 'promote']);
const BOARD_GAIN = 0.6;

function mix(timeline, opts) {
  const total = buf(timeline.duration);
  const voice = buf(timeline.duration);
  let side = null; // müziğin sağ-sol farkı; konuşma ve efektler ortada kalır
  const cache = {};
  soundEvents(timeline, opts.glyphSfx, opts.moveDur).forEach((e) => {
    cache[e.name] = cache[e.name] || SFX[e.name]();
    add(total, cache[e.name], e.t, (e.gain ?? 1) * 0.55 * (BOARD_SOUNDS.has(e.name) ? BOARD_GAIN : 1));
  });
  let hasVoice = false;
  timeline.steps.forEach((s) => {
    if (!s.voFile) return;
    hasVoice = true;
    add(voice, decodeAudio(s.voFile, 'loudnorm=I=-15:TP=-1.5:LRA=11'), s.speechStart);
  });
  if (opts.music && opts.music !== 'none' && opts.music !== 'synth') {
    const bed = underscoreStereo(decodeStereo(opts.music), voice, { sr: SR, quiet: quietSpans(timeline.steps) });
    bed.mid.forEach((v, i) => { total[i] += v; });
    side = bed.side;
  } else if (opts.music !== 'none') {
    const music = ambientPad(timeline.duration);
    // duck music under the voice
    let env = 0;
    for (let i = 0; i < total.length; i++) {
      const target = Math.abs(voice[i]) > 0.02 ? 1 : 0;
      env += (target - env) * (target > env ? 0.002 : 0.00005);
      total[i] += (music[i % music.length] || 0) * (1 - 0.6 * env);
    }
  }
  for (let i = 0; i < total.length; i++) total[i] += voice[i];
  // soft limiter
  for (let i = 0; i < total.length; i++) total[i] = Math.tanh(total[i] * 1.1) * 0.92;
  return { samples: total, side, voice: hasVoice ? voice : null };
}

function mouthEnvelope(voice, fps) {
  const win = Math.floor(SR / fps);
  const values = [];
  for (let f = 0; f * win < voice.length; f++) {
    let s = 0;
    for (let i = f * win; i < Math.min(voice.length, (f + 1) * win); i++) s += voice[i] * voice[i];
    values.push(Math.sqrt(s / win));
  }
  const sorted = values.filter((v) => v > 0.005).sort((a, b) => a - b);
  const ref = sorted[Math.floor(sorted.length * 0.9)] || 1;
  return { fps, values: values.map((v) => Math.min(1, v / ref)).map((v) => (v < 0.12 ? 0 : v)) };
}

const toInt16 = (v) => (Math.max(-1, Math.min(1, v)) * 32767) | 0;

function writeWav(file, samples, side = null) {
  const data = Buffer.alloc(samples.length * 4);
  for (let i = 0; i < samples.length; i++) {
    const s = side ? side[i] : 0;
    data.writeInt16LE(toInt16(samples[i] + s), i * 4);
    data.writeInt16LE(toInt16(samples[i] - s), i * 4 + 2);
  }
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22);
  h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(file, Buffer.concat([h, data]));
}

module.exports = { mix, writeWav, mouthEnvelope, SFX, soundEvents };
