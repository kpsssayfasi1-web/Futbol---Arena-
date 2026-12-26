// ChessLab 3B kamera (v4, 2026-12-14): önce "referans videodaki gibi daha canlı" (v3), sonra "hareketi biraz düşür,
// orta olsun" isteği. v4: açılar ve yaklaşma v3'ün yaklaşık %60'ı, sahne başında sert kesme yok (kamera yumuşakça
// savrulur), sarsıntı hafif.
// Her hamle kendi çekimidir: kamera hamlenin olduğu bölgeye 5–6 kare genişliğinde yaklaşır, her hamlede farklı
// bir açıdan (sağdan, soldan, daha dik ya da daha yatık) bakar, taş giderken onu izler; inişte kısa bir sarsıntı
// verir, sonra hiç durmadan yavaşça yaklaşıp döner. Sahne geçişlerinde keskin kesme yapılır (whoosh sesiyle aynı an).
// Yol açılışta 120 Hz'de bir kez hesaplanır (kritik sönümlü yay); her kare t'nin saf fonksiyonu kalır.

const HZ = 120;
const OMEGA = 4.4; // orta hızda savrulma (~0,9 sn)
const FRAME_K = 0.2805; // 2·tan(fov/2)·(W/H): görünen genişlik = mesafe × FRAME_K
const V_K = 0.4986; // 2·tan(fov/2): görünen yükseklik = mesafe × V_K (yatayda çekim yüksekliğe göre kurulur)
export const BASE = { tx: 0, tz: -0.75, dist: 27, azim: 0, elev: 60 };
// yatay uzun video (2026-12-15): tahta ekranın sol üç çeyreğinde, yüksekliği doldurur; sağda ders paneli
const BASE_LANDSCAPE = { tx: 0, tz: -0.3, dist: 25, azim: 0, elev: 58 };
let LAND = false;
export function configureCamera(landscape) {
  LAND = !!landscape;
  if (LAND) Object.assign(BASE, BASE_LANDSCAPE);
}
// hamle çekiminin uzaklığı: dikeyde görünen genişlik, yatayda görünen yükseklik "width" kare olur
const shotDist = (width) => (LAND ? (width + 1.4) / V_K : width / FRAME_K);
const EDGE_FILE_X = 3; // kare: a ve h sütunlarının merkezi ±3,5
const EDGE_SHIFT = 0.75; // kare
const KEYS = Object.keys(BASE);
// hamle çekimlerinin açı sırası: art arda iki çekim aynı yerden bakmaz
const ANGLES = [-6, 5, -3, 7, -7, 4, -5, 6];
const ELEVS = [61, 63, 59, 64, 62, 60, 63, 59];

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
    const width = clamp(span * 0.5 + 5.6, 6.0, 7.6);
    const side = c.x > 0.8 ? 1 : c.x < -0.8 ? -1 : 0;
    const azim = clamp(ANGLES[idx % ANGLES.length] + side * 2, -9, 9);
    // inişten sonra: yavaş yaklaşma ve aynı yönde dönmeye devam
    const after = Math.max(0, t - landing(m));
    const drift = Math.min(after, 3);
    return {
      tx: clamp(c.x * 0.65, -1.6, 1.6),
      tz: clamp(c.z * 0.6 + 0.1, -2.1, 1.9),
      dist: shotDist(width) * (1 - 0.012 * drift),
      azim: azim + Math.sign(azim || 1) * 0.45 * drift,
      elev: ELEVS[idx % ELEVS.length] + 0.4 * drift,
    };
  }
  // hamlesi olmayan ya da ilk hamlesi gelmemiş sahne: tahtanın tamamına yakın, yavaşça dönen genel çekim
  function wideShot(t, st) {
    const k = clamp((t - st.t0) / Math.max(1, st.t1 - st.t0));
    const dir = st.index % 2 ? -1 : 1;
    return { ...BASE, dist: BASE.dist * (1.02 - 0.05 * k), azim: dir * lerp(-5, 5, k), elev: BASE.elev + 3 * k };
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
        pose.dist *= 1.1 - 0.04 * prog(t, st.t0, Math.max(0.5, m.at - 0.6 - st.t0));
      }
    } else {
      // hamlesiz sahne: önceki sahnenin son çekimi sürüyorsa onunla devam, yoksa genel çekim
      let last = -1;
      moves.forEach(({ m, st: s }, i) => { if (s.index === st.index - 1) last = i; });
      pose = last >= 0 && !st.transition ? moveShot(t, moves[last].m, last) : wideShot(t, st);
    }
    // yatay ders: yeni bölüm yukarıdan açılır, kamera vinç gibi alçalıp masaya eğilir (bölüm kartının arkasında)
    if (LAND && st.transition === 'chapter' && t < st.t0 + 0.9) pose = { ...pose, elev: 80, dist: pose.dist * 1.18, azim: pose.azim * 0.3 };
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
      // mat eden taş a ya da h sütunundaysa dikey kadraj ona kayar, taş ve simgesi kenarda kesilmez
      const by = sqXZ(mate.move.to).x;
      const edge = !LAND && Math.abs(by) > EDGE_FILE_X ? Math.sign(by) * EDGE_SHIFT : 0;
      pose = { tx: k.x * 0.25 + edge, tz: BASE.tz + k.z * 0.2, dist: BASE.dist * 1.04, azim: -2 - 5 * (1 - Math.exp(-s / 1.6)), elev: BASE.elev + 8 };
    }
    return pose;
  }

  // v4: sert kesme yok; kamera her yeni çekime yayla süzülür
  const cuts = [];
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
  const shakes = moves.filter(({ m }) => m.captured || m.check).map(({ m }) => ({ t: landing(m), amp: m.mate ? 0.9 : m.captured ? 0.5 : 0.4 }));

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
