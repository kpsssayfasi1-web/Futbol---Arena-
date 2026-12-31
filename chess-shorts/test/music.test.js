// Arka plan müziği: konuşmanın altında kalır, dönüş ve doruktan önce susar, kısa parça video boyunca sürer.
const test = require('node:test');
const assert = require('node:assert');
const { underscore, underscoreStereo, quietSpans, composerArgs, MUSIC } = require('../src/music');

const SR = 1000;
const tone = (sec, amp) => Float32Array.from({ length: sec * SR }, (_, i) => amp * Math.sin(i * 0.7));
const db = (x, a, b) => {
  let s = 0;
  for (let i = a * SR; i < b * SR; i++) s += x[Math.floor(i)] ** 2;
  return 10 * Math.log10(s / ((b - a) * SR) + 1e-12);
};

test('müzik konuşurken konuşmanın yaklaşık 24 dB altındadır', () => {
  const voice = tone(20, 0.5);
  const bed = underscore(tone(20, 0.9), voice, { sr: SR });
  const gap = db(bed, 5, 15) - db(voice, 5, 15);
  assert.ok(gap < -22 && gap > -27, `fark ${gap.toFixed(1)} dB`);
});

test('konuşma yokken müzik yükselir', () => {
  const voice = tone(20, 0.5).map((v, i) => (i > 10 * SR ? 0 : v));
  const bed = underscore(tone(20, 0.9), voice, { sr: SR });
  assert.ok(db(bed, 13, 17) > db(bed, 4, 8) + 3);
});

test('sessiz aralıkta müzik susar, sonra geri gelir', () => {
  const bed = underscore(tone(20, 0.9), tone(20, 0.5), { sr: SR, quiet: [[10, 10.5]] });
  assert.ok(db(bed, 10.05, 10.45) < -80);
  assert.ok(db(bed, 11, 13) > -40);
});

test('kısa parça video boyunca boşluksuz sürer, sonda söner', () => {
  const bed = underscore(tone(8, 0.9), tone(30, 0.5), { sr: SR });
  for (let t = 1; t < 27; t++) assert.ok(db(bed, t, t + 1) > -45, `${t}. saniyede müzik yok`);
  assert.ok(Math.abs(bed[bed.length - 1]) < 1e-3);
});

test('stereo müzikte sağ sol dengesi korunur, orta kanal tek kanallı düzeyle aynıdır', () => {
  const voice = tone(20, 0.5);
  const left = tone(20, 0.9);
  const right = left.map((v) => v * 0.5);
  const { mid, side } = underscoreStereo({ left, right }, voice, { sr: SR });
  const mono = underscore(left.map((v, i) => (v + right[i]) / 2), voice, { sr: SR });
  assert.deepStrictEqual(mid, mono);
  const i = 5003;
  assert.ok(Math.abs((mid[i] - side[i]) / (mid[i] + side[i]) - 0.5) < 1e-4);
});

test('girdi dizileri değişmez', () => {
  const music = tone(5, 0.9);
  const copy = Float32Array.from(music);
  underscore(music, tone(6, 0.5), { sr: SR });
  assert.deepStrictEqual(music, copy);
});

test('sessiz aralık sahnenin sonundaki duraklamadır', () => {
  const steps = [{ t1: 4, pause: 0 }, { t1: 9, pause: 0.5 }, { t1: 12, pause: 0.2 }, { t1: 15, pause: 1 }];
  assert.deepStrictEqual(quietSpans(steps), [[8.5, 9]], 'kısa duraklama ve son sahne sayılmaz');
  assert.ok(MUSIC.minQuiet > 0.2);
});

test('besteciye format ya da senaryodaki hava ve son iki an verilir', () => {
  const steps = [{ t1: 5, pause: 0.5 }, { t1: 9, pause: 0.5 }, { t1: 14, pause: 1 }, { t1: 18, pause: 0 }];
  const timeline = { id: 'x', duration: 20, steps };
  const auto = composerArgs({ subtitle: 'Açılış Tuzağı' }, timeline, 'm.wav');
  assert.deepStrictEqual(auto, ['--ad', 'x', '--sure', '20.000', '--anlar', '9.000,14.000', '--format', 'Açılış Tuzağı', '--cikti', 'm.wav']);
  assert.ok(composerArgs({ subtitle: 'Açılış Tuzağı', muzik: 'zafer' }, timeline, 'm.wav').join(' ').includes('--ruh zafer'));
});
