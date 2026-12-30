// Arka plan müziği (29 Aralık 2026, kanal sahibinin kararı: her videoda konuya uygun müzik).
// Müziği `muzik/bestele.py` nota nota besteler; hazır kayıt kullanılmaz (kurallar: muzik/README.md).
const { execFileSync } = require('child_process');
const path = require('path');

const MUSIC = {
  underVoiceDb: -18, // cümle aralarında müziğin konuşmaya göre düzeyi
  duck: 0.5, // konuşurken kalan oran (~6 dB daha kısık, toplam ~24 dB; kanal sahibi, 30 Aralık 2026: en alt düzey)
  attack: 0.08, // sn
  release: 0.9, // cümle aralarında müzik kabarıp inmesin
  minQuiet: 0.4, // sahne sonundaki bu kadar uzun duraklamada müzik susar
  quietFade: 0.12,
  loopFade: 2,
  fadeOut: 1.5,
};
const COMPOSER = path.join(__dirname, '..', '..', 'muzik', 'bestele.py');
const MAX_HITS = 2; // dönüş ve doruk
const VOICE_ON = 0.02;

// Senaryodaki "muzik" havayı seçer; yoksa format belirler. Büyük vuruşlar son iki sessizliğin bittiği ana oturur.
function composerArgs(script, timeline, out) {
  const hits = quietSpans(timeline.steps).slice(-MAX_HITS).map(([, end]) => end.toFixed(3));
  return ['--ad', timeline.id, '--sure', timeline.duration.toFixed(3), '--anlar', hits.join(','),
    ...(script.muzik ? ['--ruh', script.muzik] : ['--format', script.subtitle || '']), '--cikti', out];
}

function composeMusic(script, timeline, out) {
  try {
    console.log(execFileSync('python3', [COMPOSER, ...composerArgs(script, timeline, out)], { encoding: 'utf8' }).trim());
  } catch (e) {
    throw new Error(`Arka plan müziği bestelenemedi (numpy kurulu mu? pip install numpy): ${e.stderr || e.message}`);
  }
  return out;
}

// Dönüş ve doruktan önceki duraklamalar (sahnenin `pause` alanı). Son sahnenin duraklaması kapanıştır, müzik sürer.
function quietSpans(steps) {
  return steps.slice(0, -1)
    .filter((s) => (s.pause || 0) >= MUSIC.minQuiet)
    .map((s) => [s.t1 - s.pause, s.t1]);
}

// Kısa parçayı çapraz geçişle uzatır.
function extend(music, n, sr) {
  if (music.length >= n - sr * 0.1) return Float32Array.from({ length: n }, (_, i) => music[i] || 0);
  const out = new Float32Array(n);
  const fade = Math.min(Math.floor(MUSIC.loopFade * sr), Math.floor(music.length / 3));
  const hop = music.length - fade;
  for (let start = 0, k = 0; start < n; start += hop, k++) {
    for (let i = 0; i < music.length && start + i < n; i++) {
      const up = k > 0 && i < fade ? Math.sqrt(i / fade) : 1;
      const down = i >= hop && start + hop < n ? Math.sqrt((music.length - i) / fade) : 1;
      out[start + i] += music[i] * up * down;
    }
  }
  return out;
}

function voicedRms(x, voice) {
  let sum = 0;
  let count = 0;
  for (let i = 0; i < x.length; i++) {
    if (voice && Math.abs(voice[i]) <= VOICE_ON) continue;
    sum += x[i] * x[i];
    count += 1;
  }
  return Math.sqrt(sum / Math.max(1, count));
}

function quietGain(t, spans) {
  return spans.reduce((g, [a, b]) => {
    const down = Math.min(1, Math.max(0, (a - t) / MUSIC.quietFade));
    const up = Math.min(1, Math.max(0, (t - b) / MUSIC.quietFade));
    return Math.min(g, Math.max(down, up));
  }, 1);
}

// Müziğin her örneği için ses düzeyi: konuşmada kısılır, sessiz aralıkta susar, sonda söner.
function bedGain(bed, voice, { sr, quiet = [] }) {
  const n = voice.length;
  const level = voicedRms(voice, voice) || 0.1;
  const gain = (level * 10 ** (MUSIC.underVoiceDb / 20)) / (voicedRms(bed) || 1);
  const hold = Math.floor(0.25 * sr);
  const kUp = 1 - Math.exp(-1 / (MUSIC.attack * sr));
  const kDown = 1 - Math.exp(-1 / (MUSIC.release * sr));
  let env = 0;
  let last = -Infinity;
  return Float32Array.from({ length: n }, (_, i) => {
    if (Math.abs(voice[i]) > VOICE_ON) last = i;
    const target = i - last <= hold ? 1 : 0;
    env += (target - env) * (target > env ? kUp : kDown);
    const end = Math.min(1, (n - 1 - i) / (MUSIC.fadeOut * sr));
    return gain * (1 - (1 - MUSIC.duck) * env) * quietGain(i / sr, quiet) * end;
  });
}

function underscore(music, voice, opts) {
  const bed = extend(music, voice.length, opts.sr);
  const gain = bedGain(bed, voice, opts);
  return bed.map((v, i) => v * gain[i]);
}

// Stereo: orta (iki kanalın ortalaması) ve yan (iki kanalın farkı) aynı düzeyle kısılır.
function underscoreStereo({ left, right }, voice, opts) {
  const mid = extend(left.map((v, i) => (v + right[i]) / 2), voice.length, opts.sr);
  const side = extend(left.map((v, i) => (v - right[i]) / 2), voice.length, opts.sr);
  const gain = bedGain(mid, voice, opts);
  return { mid: mid.map((v, i) => v * gain[i]), side: side.map((v, i) => v * gain[i]) };
}

module.exports = { underscore, underscoreStereo, quietSpans, composerArgs, composeMusic, MUSIC };
