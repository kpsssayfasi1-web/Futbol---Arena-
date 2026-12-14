// ChessLab 3B kamera (v3, 2026-12-14): kanal sahibinin "referans videodaki gibi daha canlı" isteği.
// Her hamle kendi çekimidir: kamera hamlenin olduğu bölgeye 5–6 kare genişliğinde yaklaşır, her hamlede farklı
// bir açıdan (sağdan, soldan, daha dik ya da daha yatık) bakar, taş giderken onu izler; inişte kısa bir sarsıntı
// verir, sonra hiç durmadan yavaşça yaklaşıp döner. Sahne geçişlerinde keskin kesme yapılır (whoosh sesiyle aynı an).
// Yol açılışta 120 Hz'de bir kez hesaplanır (kritik sönümlü yay); her kare t'nin saf fonksiyonu kalır.

const HZ = 120;
const OMEGA = 6.2; // hızlı ama yumuşak savrulma (~0,6 sn)
const FRAME_K = 0.2805; // 2·tan(fov/2)·(W/H): görünen genişlik = mesafe × FRAME_K
export const BASE = { tx: 0, tz: -0.75, dist: 27, azim: 0, elev: 60 };
const KEYS = Object.keys(BASE);
// hamle çekimlerinin açı sırası: art arda iki çekim aynı yerden bakmaz
const ANGLES = [-10, 8, -5, 11, -12, 6, -8, 10];
const ELEVS = [61, 65, 58, 67, 62, 59, 66, 57];

export function makeCameraPath(ctx) {
  const { TL, sqXZ, landing, mateInfo, stepAt, clamp, lerp, prog, ease, moveDur } = ctx;
  const centroid = (sqs) => {
    const p = sqs.map(sqXZ);
    return { x: p.reduce((a, q) => a + q.x, 0) / p.length, z: p.reduce((a, q) => a + q.z, 0) / p.length };
  };
  const moves = TL.steps.flatMap((st) => st.moves.map((m) => ({ m, st })));
  const mix = (a, b, k) => Object.fromEntries(KEYS.map((n) => [n, lerp(a[n], b[n], k)]));

  // hamle çekimi: bölgeye yakın, açı sıradan ve hamlenin tarafına göre; taş giderken onu izler
  function moveShot(t, m, idx) {
    const a = sqXZ(m.from);
    const b = sqXZ(m.to);
    const follow = 0.3 + 0.55 * ease.inOut(prog(t, m.at, moveDur));
    const c = { x: lerp(a.x, b.x, follow), z: lerp(a.z, b.z, follow) };
    const span = Math.hypot(b.x - a.x, b.z - a.z);
    const width = clamp(span * 0.5 + 5.0, 5.4, 6.9);
    const side = c.x > 0.8 ? 1 : c.x < -0.8 ? -1 : 0;
    const azim = clamp(ANGLES[idx % ANGLES.length] + side * 3, -14, 14);
    // inişten sonra: yavaş yaklaşma ve aynı yönde dönmeye devam
    const after = Math.max(0, t - landing(m));
    const drift = Math.min(after, 3);
    return {
      tx: clamp(c.x * 0.75, -1.9, 1.9),
      tz: clamp(c.z * 0.7 + 0.1, -2.4, 2.2),
      dist: (width / FRAME_K) * (1 - 0.025 * drift),
      azim: azim + Math.sign(azim || 1) * 0.9 * drift,
      elev: ELEVS[idx % ELEVS.length] + 0.8 * drift,
    };
  }
  // hamlesi olmayan ya da ilk hamlesi gelmemiş sahne: tahtanın tamamına yakın, yavaşça dönen genel çekim
  function wideShot(t, st) {
    const k = clamp((t - st.t0) / Math.max(1, st.t1 - st.t0));
    const dir = st.index % 2 ? -1 : 1;
    return { ...BASE, dist: BASE.dist * (1.02 - 0.08 * k), azim: dir * lerp(-9, 9, k), elev: BASE.elev + 4 * k };
  }
  function focusShot(f) {
    const c = centroid(f.squares || [f.square]);
    return { tx: c.x * 0.85, tz: c.z * 0.85 + 0.2, dist: BASE.dist / Math.min((f.zoom ?? 1.4) * 1.1, 1.9), azim: clamp(c.x * 3, -14, 14), elev: BASE.elev + 4 };
  }

  function target(t) {
    const st = stepAt(t);
    const here = [];
    moves.forEach(({ st: s }, i) => { if (s === st) here.push(i); });
    let pose;
    if (here.length) {
      const started = here.filter((i) => moves[i].m.at - 0.6 <= t);
      if (started.length) pose = moveShot(t, moves[started[started.length - 1]].m, started[started.length - 1]);
      else {
        // ilk hamleden önce: aynı bölge, başka bir açıdan ve biraz geniş; hamle başlayınca kamera savrulur
        const i = here[0];
        const m = moves[i].m;
        pose = moveShot(m.at - 0.6, m, i + 3);
        pose.dist *= 1.15 - 0.05 * prog(t, st.t0, Math.max(0.5, m.at - 0.6 - st.t0));
      }
    } else {
      // hamlesiz sahne: önceki sahnenin son çekimi sürüyorsa onunla devam, yoksa genel çekim
      let last = -1;
      moves.forEach(({ m, st: s }, i) => { if (s.index === st.index - 1) last = i; });
      pose = last >= 0 && !st.transition ? moveShot(t, moves[last].m, last) : wideShot(t, st);
    }
    const f = st.focus;
    if (f) {
      const at = st.t0 + (f.at ?? 0.3);
      const w = prog(t, at, 0.15) * (1 - prog(t, at + 0.7 + (f.hold ?? 2), 0.15));
      if (w > 0) pose = mix(pose, focusShot(f), w);
    }
    const mate = mateInfo(t);
    if (mate) {
      const s = t - mate.t;
      const k = mate.king ? sqXZ(mate.king) : { x: 0, z: 0 };
      pose = { tx: k.x * 0.25, tz: BASE.tz + k.z * 0.2, dist: BASE.dist * 1.04, azim: -3 - 8 * (1 - Math.exp(-s / 1.4)), elev: BASE.elev + 8 };
    }
    return pose;
  }

  // keskin kesmeler: sahne başında (geri sarma ve dalış hariç) kamera yeni çekime atlar
  const cuts = TL.steps.filter((st) => st.index > 0 && !st.transition).map((st) => st.t0);
  const n = Math.ceil(TL.duration * HZ) + 2;
  const samples = KEYS.map(() => new Float32Array(n));
  const cur = { ...target(0) };
  const vel = Object.fromEntries(KEYS.map((k) => [k, 0]));
  const dt = 1 / HZ;
  let ci = 0;
  for (let i = 0; i < n; i++) {
    const t = i * dt;
    const tg = target(t);
    if (ci < cuts.length && t >= cuts[ci]) {
      KEYS.forEach((k) => { cur[k] = tg[k]; vel[k] = 0; });
      ci++;
    }
    KEYS.forEach((k, j) => {
      vel[k] += (OMEGA * OMEGA * (tg[k] - cur[k]) - 2 * OMEGA * vel[k]) * dt;
      cur[k] += vel[k] * dt;
      samples[j][i] = cur[k];
    });
  }
  // inişte kısa sarsıntı (yalnızca alışta, şahta ve matta)
  const shakes = moves.filter(({ m }) => m.captured || m.check).map(({ m }) => ({ t: landing(m), amp: m.mate ? 1.6 : m.captured ? 0.9 : 0.7 }));

  return function pathPose(t) {
    const x = clamp(t * HZ, 0, n - 1.001);
    const i = Math.floor(x);
    const f = x - i;
    const p = Object.fromEntries(KEYS.map((k, j) => [k, samples[j][i] + (samples[j][i + 1] - samples[j][i]) * f]));
    shakes.forEach((s) => {
      const a = t - s.t;
      if (a < 0 || a > 0.35) return;
      const d = s.amp * (1 - a / 0.35);
      p.azim += Math.sin(a * 55) * d;
      p.elev += Math.cos(a * 47) * d * 0.6;
      p.dist *= 1 - 0.012 * d * Math.sin(a * 30);
    });
    return p;
  };
}
