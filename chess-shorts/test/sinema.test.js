// "kalite": 3 (demo): kamera hamleyi yazı kartının altında tutar, alınan taşlar masada doğru sayıda dizilir, kısa cümle bölünmez.
const test = require('node:test');
const assert = require('node:assert');

test('kamera, uzak köşeler dahil verilen noktaları güvenli alana sığdırır', async () => {
  const { fit, project, SAFE } = await import('../renderer3d/sinema-kamera.js');
  const pose = { tx: 1, ty: 0, tz: 1, dist: 29.5, azim: 8, elev: 57 };
  for (const points of [[[-3.5, 0, 3.5], [3.5, 1.9, -3.5]], [[2.5, 0, 3.5], [2.5, 1.8, -3.5]], [[-3.5, 1, 3.5]]]) {
    const p = fit(pose, points);
    for (const v of points) {
      const [x, y] = project(p, v);
      assert.ok(x > SAFE.x0 - 12 && x < SAFE.x1 + 12 && y > SAFE.y0 - 12 && y < SAFE.y1 + 12, `taşan nokta ${v}: ${x.toFixed(0)}, ${y.toFixed(0)}`);
    }
  }
});

test('alınan taş önce uçar, sonra masadaki sırada kalır', async () => {
  const { trayPieces, FLIGHT } = await import('../renderer3d/sinema.js');
  const move = { from: 'h6', to: 'f6', color: 'w', captured: 'p', flags: 'c', at: 1 };
  const steps = [{ index: 0, fenStart: 'r5qk/ppp2p1p/3p1p1Q/8/4Pp2/3P4/PPP2P1P/R6K w - - 0 20', moves: [move] }];
  const at = (t) => trayPieces({ steps }, () => steps[0], null, 0.56, 'w', t).filter((p) => p.color === 'b');
  const once = at(0).length;
  assert.strictEqual(at(1).length, once);
  const flying = at(1 + 0.56 * FLIGHT.from + 0.1);
  assert.strictEqual(flying.length, once + 1);
  assert.strictEqual(flying.at(-1).from, 'f6');
  assert.ok(flying.at(-1).flight > 0);
  assert.strictEqual(at(4).at(-1).flight, null);
});

test('kısa cümle altyazıda bölünmez; kapalıyken eski bölme aynı kalır', async () => {
  const { subtitleChunks, setSubtitleArea, setWholeSentences } = await import('../renderer3d/overlay.js');
  setSubtitleArea(true, null);
  const words = 'Hadi, bunu da kopyala!'.split(' ').map((text, i) => ({ text, start: i * 0.4, end: i * 0.4 + 0.35, sentence: 0 }));
  const measure = (s) => s.length * 34;
  const before = subtitleChunks(words, measure).length;
  setWholeSentences(true);
  const whole = subtitleChunks(words, measure).length;
  setWholeSentences(false);
  assert.strictEqual(whole, 1);
  assert.ok(before > 1);
});
