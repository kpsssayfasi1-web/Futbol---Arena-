// ChessLab 3B kamera (v2, 2026-12-14): kanal sahibinin "kamera daha da gelişsin" isteği.
// Her an için bir hedef çekim tanımlanır (dinlenme, hamle takibi, yaklaşma, mat); kamera bu hedefe kritik sönümlü
// bir yayla gider. Yol açılışta 120 Hz'de bir kez hesaplanır, böylece her kare t'nin saf fonksiyonu kalır
// (paralel çizen sayfalar aynı kamerayı görür).
//   dinlenme: tahta ekranı doldurur, sahne boyunca yavaş itme (dolly) ve yana kayma
//   hamle:    hamleden 0,6 sn önce kaynak-hedef arasına çerçevelenir, taş giderken onu izler, inişten sonra bırakır
//   yaklaşma: senaryodaki "focus"
//   mat:      geri çekilir, tahtanın tamamı görünür, yavaşça döner

const HZ = 120;
const OMEGA = 4.4; // yay sertliği: ~0,9 sn'de oturur
const FRAME_K = 0.2805; // 2·tan(fov/2)·(W/H): görünen genişlik = mesafe × FRAME_K
export const BASE = { tx: 0, tz: -0.75, dist: 27, azim: 0, elev: 60 };
const KEYS = Object.keys(BASE);

export function makeCameraPath(ctx) {
  const { TL, sqXZ, landing, mateInfo, stepAt, clamp, lerp, prog, ease, moveDur } = ctx;
  const centroid = (sqs) => {
    const p = sqs.map(sqXZ);
    return { x: p.reduce((a, q) => a + q.x, 0) / p.length, z: p.reduce((a, q) => a + q.z, 0) / p.length };
  };
  const moves = TL.steps.flatMap((st) => st.moves.map((m, k) => ({ m, st, k })));

  function restPose(t, st) {
    const span = Math.max(0.5, st.t1 - st.t0);
    const k = clamp((t - st.t0) / span);
    const dir = st.index % 2 ? -1 : 1;
    return { ...BASE, dist: BASE.dist * (1 - 0.045 * k), azim: dir * lerp(-2.5, 2.5, k), elev: BASE.elev + 1.5 * k };
  }
  function moveShot(t, m, idx) {
    const a = sqXZ(m.from);
    const b = sqXZ(m.to);
    const follow = 0.25 + 0.5 * ease.inOut(prog(t, m.at, moveDur));
    const c = { x: lerp(a.x, b.x, follow), z: lerp(a.z, b.z, follow) };
    const span = Math.hypot(b.x - a.x, b.z - a.z);
    const width = clamp(span * 0.55 + 5.6, 5.8, 7.3);
    const side = idx % 2 ? -1 : 1;
    return {
      tx: clamp(c.x * 0.5, -1.1, 1.1),
      tz: clamp(BASE.tz + (c.z - BASE.tz) * 0.5, -2.2, 1.4),
      dist: width / FRAME_K,
      azim: clamp(c.x * 1.1, -4, 4) + side * 1.5,
      elev: BASE.elev + 3,
    };
  }
  function focusShot(st, f) {
    const c = centroid(f.squares || [f.square]);
    return { tx: c.x * 0.8, tz: c.z - 0.4, dist: BASE.dist / Math.min(f.zoom ?? 1.4, 1.6), azim: clamp(c.x * 2.5, -12, 12), elev: BASE.elev + 2 };
  }
  const mix = (a, b, k) => Object.fromEntries(KEYS.map((n) => [n, lerp(a[n], b[n], k)]));

  function target(t) {
    const st = stepAt(t);
    let pose = restPose(t, st);
    // hamle takibi: hamleden 0,6 sn önce başlar, inişten 0,8 sn sonra dinlenmeye döner
    moves.forEach(({ m }, i) => {
      const w = prog(t, m.at - 0.6, 0.25) * (1 - prog(t, landing(m) + 0.8, 0.3));
      if (w > 0) pose = mix(pose, moveShot(t, m, i), w);
    });
    const f = st.focus;
    if (f) {
      const at = st.t0 + (f.at ?? 0.3);
      const w = prog(t, at, 0.2) * (1 - prog(t, at + 0.7 + (f.hold ?? 2), 0.2));
      if (w > 0) pose = mix(pose, focusShot(st, f), w);
    }
    const mate = mateInfo(t);
    if (mate) {
      const s = t - mate.t;
      pose = { tx: 0, tz: BASE.tz, dist: BASE.dist * 1.06, azim: -2 - 5 * (1 - Math.exp(-s / 1.5)), elev: BASE.elev + 6 };
    }
    return pose;
  }

  // kritik sönümlü yay, sabit adımla (yarı kapalı Euler)
  const n = Math.ceil(TL.duration * HZ) + 2;
  const samples = KEYS.map(() => new Float32Array(n));
  const cur = { ...target(0) };
  const vel = Object.fromEntries(KEYS.map((k) => [k, 0]));
  const dt = 1 / HZ;
  for (let i = 0; i < n; i++) {
    const tg = target(i * dt);
    KEYS.forEach((k, j) => {
      vel[k] += (OMEGA * OMEGA * (tg[k] - cur[k]) - 2 * OMEGA * vel[k]) * dt;
      cur[k] += vel[k] * dt;
      samples[j][i] = cur[k];
    });
  }

  return function pathPose(t) {
    const x = clamp(t * HZ, 0, n - 1.001);
    const i = Math.floor(x);
    const f = x - i;
    return Object.fromEntries(KEYS.map((k, j) => [k, samples[j][i] + (samples[j][i + 1] - samples[j][i]) * f]));
  };
}
