// Uzun video "sinema" kamerası (2026-12-15). Her an bir "çekim": hamle hamle zıplamaz, yaylı ve akıcı geçer.
// Çekim dili (referanstaki taş hizası çekimler ve hızlı süzülmeler, ChessLab'in kendi kurgusuyla):
//   genis   : anlatım sırasında tahtanın çevresinde yavaş dönen geniş çekim
//   diyagram: oklar ve işaretler varken yüksek, okunaklı açı
//   yan     : taş hizasında yandan takip (ön plandaki taşlar bulanık)
//   kovala  : hamle eden taşın arkasından, gittiği yöne bakan çekim
//   yuksek  : yukarıdan izleyen takip
//   alma    : almada kamera taş hizasına iner, alınan taş kameranın önünden fırlar (piyon piyonu alınca en çarpıcısı)
//   sah     : şah çekilen şaha dönük yakın çekim
//   mat     : şahın çevresinde alçak, yavaş dönüş
//   vinc    : bölüm başında yukarıdan inen çekim
// Geçiş hızı çekime göre değişir: bölüm ve yeni pozisyonda hızlı süzülme (hareket bulanıklığıyla), hamlede yumuşak.
import { clamp, prog, lerp, ease, sqXZ } from '../renderer3d/util.js';
import { parseFen } from '../renderer3d/util.js';
import { TLX, stepAt, landing, mateInfo, kingSquare } from './timeline.js';

export const KEYS = ['tx', 'ty', 'tz', 'dist', 'azim', 'elev', 'ap'];
const WIDE = { tx: 0, ty: 0, tz: 0.2, dist: 18.2, azim: 0, elev: 47, ap: 0.4 };
const D2R = Math.PI / 180;
const hash = (n) => { let x = (n + 1) * 2654435761 >>> 0; x ^= x >>> 13; return (x * 1274126177 >>> 0) / 4294967296; };
function centroid(sqs) {
  const p = sqs.map(sqXZ);
  return { x: p.reduce((a, q) => a + q.x, 0) / p.length, z: p.reduce((a, q) => a + q.z, 0) / p.length };
}
// azimut: 0 beyazın tarafı (+z). Okunaklılık için kamera tahtanın arka yarısına geçmez (±115°).
const azOf = (dx, dz) => Math.atan2(dx, dz) / D2R;
const clampAz = (a) => Math.max(-115, Math.min(115, ((a + 540) % 360) - 180));

// tahtanın dışına düşen yanı seç: ön planda taş kalabalığı olmasın (alma ve yan çekimler)
function outerSide(c, base, dist, elev) {
  const score = (az) => {
    const a = clampAz(az) * D2R;
    const r = dist * Math.cos(elev * D2R);
    return Math.max(Math.abs(c.x + r * Math.sin(a)), Math.abs(c.z + r * Math.cos(a))) - (Math.abs(az - clampAz(az)) > 1 ? 3 : 0);
  };
  return score(base + 90) >= score(base - 90) ? clampAz(base + 90) : clampAz(base - 90);
}
// kanal sahibi, 2026-12-15: iki referansın karması, gözü yormayan uzun video kamerası. Tahtanın tamamı çoğu an
// görünür (yüksek 3/4 açı); hamlede orta yakınlaşma, almada taş hizasına yakın (piyon piyonu alınca), şahta ve matta
// şaha dönük. Dönüşler yavaş, çekimler arası geçiş yumuşak.
function moveShot(m, idx, t) {
  const a = sqXZ(m.from);
  const b = sqXZ(m.to);
  const f = ease.inOut(prog(t, m.at, TLX.MOVE_DUR));
  const c = { x: lerp(a.x, b.x, 0.35 + 0.5 * f), z: lerp(a.z, b.z, 0.35 + 0.5 * f) };
  const after = Math.max(0, t - landing(m));
  const dir = azOf(b.x - a.x, b.z - a.z);
  const side = hash(idx * 7) < 0.5 ? -1 : 1;
  if (m.captured) {
    const az = outerSide(b, dir, 8.6, 20) * 0.75 + 8 * side;
    return { tx: lerp(a.x, b.x, 0.7) * 0.9, ty: 0.35, tz: lerp(a.z, b.z, 0.7) * 0.9, dist: 8.8 - 0.5 * ease.out(clamp(after / 1.5)), azim: clampAz(az) + 4 * clamp(after / 3), elev: 21 + 3 * clamp(after / 2), ap: 0.9, om: 2.2 };
  }
  if (m.check) {
    const k = sqXZ(kingSquare(parseFen(m.fen), m.color === 'w' ? 'b' : 'w') || m.to);
    const az = clampAz((azOf(k.x - b.x, k.z - b.z) + 180) * 0.5 + 18 * side);
    return { tx: lerp(b.x, k.x, 0.55) * 0.8, ty: 0.3, tz: lerp(b.z, k.z, 0.55) * 0.8, dist: 9.6 - 0.4 * clamp(after / 2), azim: az, elev: 32 + 2 * clamp(after / 3), ap: 0.9, om: 2.2 };
  }
  const kind = hash(idx) < 0.5 ? 'yan' : 'yuksek';
  if (kind === 'yan') {
    return { tx: c.x * 0.7, ty: 0.25, tz: c.z * 0.7, dist: 10.4 - 0.4 * clamp(after / 2), azim: clampAz(dir * 0.15 + 26 * side), elev: 34 + 2 * clamp(after / 2), ap: 0.8, om: 2.0 };
  }
  return { tx: c.x * 0.6, ty: 0.1, tz: c.z * 0.6, dist: 13, azim: clampAz(16 * side + dir * 0.1), elev: 48 + 3 * clamp(after / 3), ap: 0.7, om: 2.0 };
}

export function shotFor(t) {
  const { TL } = TLX;
  const st = stepAt(t);
  const age = t - st.t0;
  const span = Math.max(2, st.t1 - st.t0);
  const k = clamp(age / span);
  const dir = st.index % 2 ? -1 : 1;
  const marks = [...(st.arrows || []).flatMap((a) => [a[0], a[1]]), ...(st.highlights || []).map((h) => h[0]), ...(st.threat || [])];
  let pose;
  if (marks.length) {
    const c = centroid(marks);
    pose = { tx: c.x * 0.3, ty: 0, tz: c.z * 0.3 + 0.4, dist: 17 - 0.8 * k, azim: dir * lerp(-6, 6, k), elev: 58 + 3 * k, ap: 0.4, om: 1.8 };
  } else {
    pose = { ...WIDE, dist: WIDE.dist - 1.2 * k, azim: dir * lerp(-14, 14, k), elev: WIDE.elev + 3 * k, om: 1.6 };
  }
  // hamle: o hamlenin çekimi; inişten 2,6 sn sonra yeniden pozisyonu gösteren orta çekime açılır
  const started = st.moves.filter((m) => m.at - 0.55 <= t);
  if (started.length) {
    const m = started[started.length - 1];
    const idx = TL.steps.slice(0, st.index).reduce((a, s) => a + s.moves.length, 0) + started.length;
    const ms = moveShot(m, idx, t);
    const out = clamp((t - landing(m) - 2.2) / 1.0);
    const reveal = { tx: sqXZ(m.to).x * 0.25, ty: 0, tz: sqXZ(m.to).z * 0.25 + 0.3, dist: 16.4, azim: ms.azim * 0.4, elev: 46, ap: 0.5, om: 1.7 };
    pose = out > 0 && !m.mate ? { ...reveal } : ms;
  }
  if (st.focus) {
    const fa = st.t0 + (st.focus.at ?? 0.3);
    const fk = prog(t, fa, 0.2) * (1 - prog(t, fa + 0.7 + (st.focus.hold ?? 2), 0.2));
    if (fk > 0) {
      const c = centroid(st.focus.squares || [st.focus.square]);
      pose = { tx: c.x * 0.8, ty: 0.2, tz: c.z * 0.8, dist: 9.5, azim: pose.azim * 0.6, elev: 40, ap: 0.9, om: 2.2 };
    }
  }
  // bölüm başı ve yeni pozisyon: yukarıdan inen vinç; ilk an hızlı süzülme
  if (st.transition && age < 1.4) pose = { tx: 0, ty: 0, tz: 0, dist: 18, azim: dir * 12, elev: 72, ap: 0.3, om: 3.2 };
  // mat: şahın çevresinde alçak dönüş
  const mate = mateInfo(t);
  if (mate) {
    const s = t - mate.t;
    const kc = sqXZ(mate.king);
    pose = { tx: kc.x * 0.8, ty: 0.2, tz: kc.z * 0.8 + 0.3, dist: 12.4 + 0.25 * Math.min(s, 6), azim: clampAz(kc.x * 3 - 8 + 2.5 * s), elev: 44 + 1.2 * Math.min(s, 5), ap: 0.5, om: 1.8 };
  }
  return pose;
}

// yay yolu: 60 Hz'de önceden hesaplanır (her kare t'nin saf fonksiyonu; paralel çizimde de aynı sonuç)
let PATH = null;
const HZ = 60;
export function buildPath() {
  const { TL } = TLX;
  const n = Math.ceil(TL.duration * HZ) + 2;
  const samples = KEYS.map(() => new Float32Array(n));
  const cur = { ...shotFor(0) };
  const vel = Object.fromEntries(KEYS.map((k) => [k, 0]));
  const dt = 1 / HZ;
  for (let i = 0; i < n; i++) {
    const tg = shotFor(i * dt);
    const OM = tg.om || 2.4;
    KEYS.forEach((k, j) => {
      vel[k] += (OM * OM * (tg[k] - cur[k]) - 2 * OM * vel[k]) * dt;
      cur[k] += vel[k] * dt;
      samples[j][i] = cur[k];
    });
  }
  PATH = { n, samples };
}
// sarsıntı: almada, şahta ve matta kısa titreme
function shake(t) {
  const { TL } = TLX;
  let a = 0;
  TL.steps.forEach((st) => st.moves.forEach((m) => {
    const s = t - landing(m) + 0.08;
    if (s < 0 || s > 0.5) return;
    const amp = m.mate ? 0.1 : m.captured ? 0.05 : m.check ? 0.05 : 0;
    a = Math.max(a, amp * (1 - s / 0.5));
  }));
  return a;
}
export function poseAt(t) {
  const x = clamp(t * HZ, 0, PATH.n - 1.001);
  const i = Math.floor(x);
  const f = x - i;
  const p = Object.fromEntries(KEYS.map((k, j) => [k, PATH.samples[j][i] + (PATH.samples[j][i + 1] - PATH.samples[j][i]) * f]));
  // el kamerası gibi çok hafif nefes
  p.azim += 0.5 * Math.sin(t * 0.37) + 0.15 * Math.sin(t * 1.13);
  p.elev += 0.35 * Math.sin(t * 0.29 + 1.3);
  const s = shake(t);
  if (s) { p.azim += s * 9 * Math.sin(t * 61); p.elev += s * 6 * Math.sin(t * 47 + 1); }
  return p;
}
export function placeCamera(camera, p) {
  const az = p.azim * D2R;
  const el = p.elev * D2R;
  const x = p.tx + p.dist * Math.sin(az) * Math.cos(el);
  const z = p.tz + p.dist * Math.cos(az) * Math.cos(el);
  let y = p.ty + p.dist * Math.sin(el);
  // kamera tahtanın üstündeyse taşların içine girmez: en uzun taşın (şah) üstünde kalır
  const over = clamp((4.6 - Math.max(Math.abs(x), Math.abs(z))) / 0.8);
  y = Math.max(y, lerp(y, 2.05, over));
  camera.position.set(x, y, z);
  camera.lookAt(p.tx, p.ty, p.tz);
  camera.updateMatrixWorld();
}
