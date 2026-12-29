// Arka plan müziği (29 Aralık 2026, kanal sahibinin kararı: her videoda konuya uygun müzik).
// Parça `muzik/uret.py` ile üretilir ve `chess-shorts/muzik/<id>.ogg` olarak durur (README: muzik/README.md).
const fs = require('fs');
const path = require('path');

const MUSIC = {
  underVoiceDb: -13.5, // cümle aralarında müziğin konuşmaya göre düzeyi
  duck: 0.55, // konuşurken kalan oran (~5 dB daha kısık, toplam ~18 dB)
  attack: 0.08, // sn
  release: 0.5,
  minQuiet: 0.4, // sahne sonundaki bu kadar uzun duraklamada müzik susar
  quietFade: 0.12,
  loopFade: 2,
  fadeOut: 1.5,
};
const MUSIC_DIR = path.join(__dirname, '..', 'muzik');
const VOICE_ON = 0.02;

function musicFileFor(id, dir = MUSIC_DIR) {
  return ['.ogg', '.mp3', '.wav'].map((ext) => path.join(dir, id + ext)).find((f) => fs.existsSync(f)) || null;
}

// Dönüş ve doruktan önceki duraklamalar (sahnenin `pause` alanı). Son sahnenin duraklaması kapanıştır, müzik sürer.
function quietSpans(steps) {
  return steps.slice(0, -1)
    .filter((s) => (s.pause || 0) >= MUSIC.minQuiet)
    .map((s) => [s.t1 - s.pause, s.t1]);
}

// Kısa parçayı çapraz geçişle uzatır.
function extend(music, n, sr) {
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

function underscore(music, voice, { sr, quiet = [] }) {
  const n = voice.length;
  const bed = extend(music, n, sr);
  const level = voicedRms(voice, voice) || 0.1;
  const gain = (level * 10 ** (MUSIC.underVoiceDb / 20)) / (voicedRms(bed) || 1);
  const hold = Math.floor(0.25 * sr);
  const kUp = 1 - Math.exp(-1 / (MUSIC.attack * sr));
  const kDown = 1 - Math.exp(-1 / (MUSIC.release * sr));
  let env = 0;
  let last = -Infinity;
  return bed.map((v, i) => {
    if (Math.abs(voice[i]) > VOICE_ON) last = i;
    const target = i - last <= hold ? 1 : 0;
    env += (target - env) * (target > env ? kUp : kDown);
    const end = Math.min(1, (n - 1 - i) / (MUSIC.fadeOut * sr));
    return v * gain * (1 - (1 - MUSIC.duck) * env) * quietGain(i / sr, quiet) * end;
  });
}

module.exports = { underscore, quietSpans, musicFileFor, MUSIC };
