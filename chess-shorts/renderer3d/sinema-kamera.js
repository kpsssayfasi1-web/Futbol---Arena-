// "kalite": 3 kamerası (demo): orta hareketli, yaylı; ama hamlenin iki karesi, şah çekilen şah ve anlatımın gösterdiği
// kareler her zaman yazı kartının altındaki güvenli alanda kalır. Matta şaha iner, sonra tahtanın tamamına çekilir.
import { REAL_SIZE } from './pieces.js';
import { HERO } from './sinema.js';

const HZ = 120, OMEGA = 4.2, TAN = Math.tan((28 * Math.PI) / 360), ASPECT = 1080 / 1920;
const KEYS = ['tx', 'ty', 'tz', 'dist', 'azim', 'elev'];
export const SAFE = { x0: 60, x1: 1020, y0: 395, y1: 1560 }; // px, 1080x1920
const ANGLES = [-7, 6, -4, 8, -8, 5], ELEVS = [57, 60, 56, 59, 61, 57];
const FULL = 33.5, NEAR = 29.5; // tahtanın tamamı; en yakın hamle çekimi
const rad = (d) => (d * Math.PI) / 180;

export function project(p, [x, y, z]) { // dünya → piksel
  const az = rad(p.azim), el = rad(p.elev), dx = x - p.tx, dy = y - p.ty, dz = z - p.tz, sa = Math.sin(az), ca = Math.cos(az), se = Math.sin(el), ce = Math.cos(el);
  const right = dx * ca - dz * sa, back = dx * sa * ce + dy * se + dz * ca * ce, up = -dx * sa * se + dy * ce - dz * ca * se, depth = p.dist - back;
  return [540 + (right / (depth * TAN * ASPECT)) * 540, 960 - (up / (depth * TAN)) * 960];
}
export function fit(pose, points) { // noktalar güvenli alana sığana kadar uzaklaşır, sonra kayar
  const p = { ...pose };
  for (let i = 0; i < 8; i++) {
    const q = points.map((v) => project(p, v)), xs = q.map((v) => v[0]), ys = q.map((v) => v[1]), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const grow = Math.max((x1 - x0) / (SAFE.x1 - SAFE.x0), (y1 - y0) / (SAFE.y1 - SAFE.y0)); if (grow > 1) p.dist = Math.min(38, p.dist * grow);
    const mx = x0 < SAFE.x0 ? x0 - SAFE.x0 : x1 > SAFE.x1 ? x1 - SAFE.x1 : 0, my = y0 < SAFE.y0 ? y0 - SAFE.y0 : y1 > SAFE.y1 ? y1 - SAFE.y1 : 0;
    if (!mx && !my && grow <= 1) break;
    p.tx += (mx / 540) * p.dist * TAN * ASPECT * 0.9; p.tz += ((my / 960) * p.dist * TAN * 0.9) / Math.sin(rad(p.elev));
  }
  return p;
}

export function makeCinePath({ TL, sqXZ, landing, mateInfo, stepAt, clamp, lerp, prog, ease, moveDur, parseFen }) {
  const moves = TL.steps.flatMap((st) => st.moves.map((m) => ({ m, st }))), top = (sq, map) => { const { x, z } = sqXZ(sq), h = map[sq] ? REAL_SIZE[map[sq].type].height : 0.2; return [[x - 0.6, 0, z + 0.5], [x + 0.6, 0, z + 0.5], [x + 0.35, h + 0.3, z]]; };
  const shown = (st, t) => [...(st.rings || []).map((r, i) => [Array.isArray(r) ? [r[0]] : [r.square || r], st.ringsAt ? st.ringsAt[i] : 0.3]), ...['arrows', 'beams', 'lanes'].flatMap((k) => (st[k] || []).map((a, i) => [[a[0], a[1]], (st[k + 'At'] || [])[i] ?? 0.3]))].filter(([, at]) => t > st.t0 + at - 0.5).flatMap(([s]) => s);
  function shot(t, i) {
    const { m } = moves[i], a = sqXZ(m.from), b = sqXZ(m.to), k = ease.inOut(prog(t, m.at - 0.2, moveDur + 0.3)), c = { x: lerp(a.x, b.x, k), z: lerp(a.z, b.z, k) }, drift = clamp(t - landing(m), 0, 3), sign = Math.sign(ANGLES[i % 6]);
    const st = stepAt(t), map = parseFen(t < m.at ? m.fenBefore : m.fen), squares = new Set([m.from, m.to, ...shown(st, t)]);
    if (m.check) squares.add(Object.keys(map).find((s) => map[s].type === 'k' && map[s].color !== m.color));
    const pose = { tx: clamp(c.x * 0.4, -1.1, 1.1), ty: 0, tz: clamp(c.z * 0.32, -1.2, 1.3), dist: NEAR * (1 - 0.012 * drift), azim: ANGLES[i % 6] + sign * 0.7 * drift, elev: ELEVS[i % 6] + 0.3 * drift };
    return fit(pose, [...squares].flatMap((s) => top(s, map)));
  }
  const corners = [[-4.3, 0, 4.5], [4.3, 0, 4.5], [-4.3, 1.2, -4], [4.3, 1.2, -4]];
  const wide = (o = {}) => fit({ tx: 0, ty: 0, tz: 0, dist: FULL, azim: -5, elev: 58, ...o }, corners);
  function target(t) {
    const mate = mateInfo(t);
    if (mate) {
      const s = t - mate.t, k = sqXZ(mate.king), q = sqXZ(mate.move.to);
      if (s > HERO.from && s < HERO.to) return { tx: lerp(k.x, q.x, 0.45), ty: 0.75, tz: lerp(k.z, q.z, 0.4), dist: 12.5 - 0.6 * s, azim: (k.x > 0 ? -26 : 26) + 5 * s, elev: 25 };
      if (s >= HERO.to) return { tx: 0, ty: 0, tz: 1.35, dist: 36.5 - 0.35 * (s - HERO.to), azim: -4 + 1.2 * (s - HERO.to), elev: 50 };
    }
    let cur = -1; moves.forEach(({ m }, i) => { if (m.at - 0.55 <= t) cur = i; });
    if (cur < 0) return wide({ azim: -6 + 1.5 * t }); // açılış: oyunun durduğu tahtanın tamamı
    return shot(t, cur);
  }
  const n = Math.ceil(TL.duration * HZ) + 2, samples = KEYS.map(() => new Float32Array(n)), cur = target(0), vel = Object.fromEntries(KEYS.map((k) => [k, 0]));
  for (let i = 0; i < n; i++) {
    const t = i / HZ, tg = target(t), mate = mateInfo(t), w = mate && t - mate.t < HERO.to ? OMEGA * 1.7 : OMEGA;
    KEYS.forEach((k, j) => { vel[k] += (w * w * (tg[k] - cur[k]) - 2 * w * vel[k]) / HZ; cur[k] += vel[k] / HZ; samples[j][i] = cur[k]; });
  }
  const shakes = moves.filter(({ m }) => m.captured || m.check).map(({ m }) => ({ t: landing(m), amp: m.mate ? 0.8 : 0.35 }));
  return (t) => {
    const x = clamp(t * HZ, 0, n - 1.001), i = Math.floor(x), f = x - i, p = Object.fromEntries(KEYS.map((k, j) => [k, lerp(samples[j][i], samples[j][i + 1], f)]));
    shakes.forEach((s) => { const a = t - s.t; if (a < 0 || a > 0.35) return; const d = s.amp * (1 - a / 0.35); p.azim += Math.sin(a * 55) * d; p.elev += Math.cos(a * 47) * d * 0.6; });
    return p;
  };
}
