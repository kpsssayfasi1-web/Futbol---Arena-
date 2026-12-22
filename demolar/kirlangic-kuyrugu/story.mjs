// Hikâye: hamleler, zamanlar, kamera. Bütün anlar seslendirmenin gerçek kelime zamanlarına oturur (saniye).
import { clamp, lerp, seg, ss, smoother, outCubic, pulse, sq } from './util.mjs';
export const FEN = 'q2rkr2/pp2b1pp/8/3P4/8/7Q/PPP2PPP/4R1K1 w - - 0 1';
export const FPS = 30, DUR = 30.5;
// seslendirme parçaları: [assets/vo dosyası, başlangıç anı, dosyada kullanılan süre]
export const VO = [['01', 0.15, 3.80], ['02', 4.15, 2.30], ['05', 7.20, 2.66], ['06', 10.00, 3.78], ['07', 14.60, 3.90], ['08', 18.65, 4.36], ['09', 23.20, 4.96]];
export const LINE_WRONG = ['Qe6', 'Rd7'], LINE_MAIN = ['Rxe7+', 'Kxe7', 'Qe6#'];
// asıl yol iki kez oynanır: açılışta hızlı (FLASH), sonunda ağır çekimle (MAIN)
export const FLASH = { rk0: 0.04, hit: 0.60, rk1: 0.80, check: 0.78, k0: 1.12, k1: 1.82, q0: 2.46, q1: 3.41, slow: 0 };
export const MAIN = { rk0: 16.62, hit: 17.32, rk1: 17.58, check: 17.76, k0: 19.52, k1: 20.52, q0: 23.62, q1: 24.76, slow: 1 };
export const T = {
  ...MAIN, rwA0: 6.42, rwA1: 7.12, q1a: 7.62, q1b: 8.74, r1a: 10.86, r1b: 11.72, esc0: 12.50, esc1: 13.04, esc2: 13.58, rw0: 13.86, rw1: 14.58,
  try1: 25.70, bump1: 26.02, try2: 26.34, bump2: 26.66, try3: 27.00, out0: 5.40, out1: 6.05, pay0: 27.02, pay1: 27.75, lift: 27.95, liftEnd: 29.35, rwB0: 28.95, rwB1: 29.75, logo0: 28.05, logo1: 30.05,
};
const START = []; FEN.split(' ')[0].split('/').forEach((row, r) => { let x = 0; for (const c of row) { if (/\d/.test(c)) x += +c; else { START.push({ id: 'abcdefgh'[x] + (8 - r), k: c.toLowerCase(), w: c !== c.toLowerCase() }); x++; } } });
export const PIECES = START;
const IMG = [0.85, 0.62, 0.42, 0.28, 0.17, 0.09];
// gerçek taş olmayan görüntüler: hız izi (vezir, kale) ve hayalet şah
export const EXTRA = [{ id: 'gk', k: 'k', w: false }], IMAGES = IMG.flatMap((_, i) => [{ id: `iq${i}`, k: 'q' }, { id: `ir${i}`, k: 'r' }]);
export const GOLD = [1.0, 0.37, 0.045], RED = [1.0, 0.10, 0.05], ICE = [0.25, 0.66, 1.0];
const dir = (a, b) => { const [x0, z0] = sq(a), [x1, z1] = sq(b), L = Math.hypot(x1 - x0, z1 - z0); return [(x1 - x0) / L, (z1 - z0) / L, L]; };
const rattle = (d, k, w = 36, f = 7.5) => (d > 0 ? k * Math.sin(d * w) * Math.exp(-d * f) : 0);
// taş hamlesi: gerilme (hafif geri çekilip kalkar), yay çizerek uçuş, sert iniş, tahtada kısa titreme
const hop = (p, a, b, t0, t1, t, { lift = 0.5, lean = 0.13, antic = 0.17, back = 0.10, shake = 0.05 } = {}) => {
  if (t < t0) return; const [x0, z0] = sq(a), [ux, uz, D] = dir(a, b), u = seg(t0, t1, t); let s, h, l;
  if (u < antic) { const q = u / antic, e = Math.sin(Math.PI * q * 0.5); s = -back * Math.sin(Math.PI * q); h = 0.20 * lift * e * e; l = -lean * 0.9 * Math.sin(Math.PI * q * 0.75); }
  else { const q = (u - antic) / (1 - antic), e = q < 0.5 ? 2.2974 * Math.pow(q, 2.2) : 1 - 2.2974 * Math.pow(1 - q, 2.2); s = D * e; h = lift * (0.20 * Math.pow(1 - q, 2) + Math.pow(Math.sin(Math.PI * Math.pow(q, 1.12)), 0.85)); if (q >= 1) h = 0; l = lerp(-lean * 0.64, 0, ss(0, 0.2, q)) + lean * 1.5 * Math.sin(Math.PI * clamp((q - 0.08) / 0.92)) * Math.cos(Math.PI * 0.9 * q); }
  const r = rattle(t - t1, shake); p.x = x0 + ux * s; p.z = z0 + uz * s; p.y = Math.max(0, h); p.rx = l * uz - r * ux * 0.6; p.rz = -l * ux - r;
  if (u >= 1) { [p.x, p.z] = sq(b); p.y = 0; }
};
// kalenin hücumu: tahtada kayarak hızlanır, file çarpar, kareye oturur
const charge = (p, E, t) => { if (t < E.rk0) return; const u = seg(E.rk0, E.hit, t), zc = sq('e7')[1] + 0.70, z0 = 3.5; if (t < E.hit) { const q = u < 0.16 ? 0.12 * Math.sin(Math.PI * u / 0.16) : 0, e = Math.pow(seg(0.10, 1, u), 2.15); p.z = lerp(z0, zc, e) + q; p.y = 0.07 * Math.sin(Math.PI * u); p.rx = 0.10 * Math.sin(Math.PI * clamp(u / 0.25)) - 0.17 * Math.sin(Math.PI * seg(0.18, 1, u)); } else { const v = outCubic(seg(E.hit, E.rk1, t)); p.z = lerp(zc, sq('e7')[1], v); p.y = 0; p.rx = 0.12 * Math.sin(Math.PI * v) * (1 - v); p.rz = rattle(t - E.hit, 0.03); } };
// inen taşın sarsıntısı: çevredeki taşlar uzaklığa göre sırayla zıplar
const jolt = (L, s, t0, k, t, skip) => { const [x, z] = sq(s); if (t < t0 || t > t0 + 0.75) return; for (const p of L) { if (p.id === skip || p.y > 0 || p.a < 1) continue; const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d < 0.2 || d > 6.5) continue; const u = seg(0, 0.24, t - t0 - d * 0.038), g = k * Math.exp(-d * 0.42); p.y += g * Math.sin(Math.PI * u) * (u < 1 ? 1 : 0); const r = rattle(t - t0 - d * 0.038, g * 0.75, 34, 8); p.rx += r * dz / d; p.rz -= r * dx / d; } };
// devrilen fil: gerçek çarpışma hesabı; asıl anlatımda ağır çekim
export const flyTime = (E, t) => { const d = t - E.hit; if (d <= 0) return 0; if (!E.slow) return d * 1.05; const a = 0.10, s = 0.40, h = 1.25; if (d < a) return d; if (d < a + h) return a + (d - a) * s; return a + h * s + (d - a - h) * 0.95; };
function flyBishop(tau, onHit) {
  let [x, z] = sq('e7'), y = 0, vx = 4.7, vy = 3.9, vz = -1.35, spin = 0, w = 5.2; const g = 9.4, dt = 1 / 240, n = Math.floor(tau / dt + 1e-6);
  for (let i = 0; i <= n; i++) { const h = i === n ? tau - n * dt : dt; vy -= g * h; x += vx * h; y += vy * h; z += vz * h; spin += w * h; const fl = Math.abs(x) < 4.6 && Math.abs(z) < 4.6 ? 0 : Math.hypot(x, z) < 7.2 ? -0.35 : -16, lying = spin > 1.2 ? 0.16 : 0; if (y < fl + lying && vy < 0) { if (onHit && vy < -0.7) onHit(i * dt, Math.min(1, -vy / 4)); y = fl + lying; vy *= -0.34; vx *= 0.80; vz *= 0.8; w = Math.min(w, 3.2) * 0.9; } }
  return { x, y, z, spin };
}
// filin tahtaya ve masaya çarpma anları (ses.py aynı listeyi kullanır)
export const bounces = (E) => { const r = []; flyBishop(2.6, (tau, g) => { let a = E.hit, b = E.hit + 6; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (flyTime(E, m) < tau) a = m; else b = m; } r.push([a, g]); }); return r; };
const QOPT = { lift: 0.95, lean: 0.17, back: 0.20, antic: 0.20, shake: 0.045 }, KOPT = { lift: 0.92, lean: 0.12, back: 0.08, antic: 0.20, shake: 0.05 };
// taşın bir an önceki hâlleri; inişte söner ki varış karesinin önü açık kalsın
const images = (L, tag, f, t, a, b) => { if (t < a || t > b + 0.25) return; const now = {}; f(now, t); IMG.forEach((al, i) => { const g = { id: `i${tag}${i}`, k: tag, y: 0, rx: 0, rz: 0, dis: 0, holo: 1, a: al, ghost: 1, img: 1 }; f(g, t - 0.036 * (i + 1)); if (g.x === undefined) return; const d = Math.hypot(g.x - now.x, g.z - now.z); g.a *= ss(0.15, 0.55, d) * (1 - ss(0.66, 0.86, seg(a, b, t))); if (g.a > 0.02) L.push(g); }); };
function mainLine(L, E, t) {
  const P = (id) => L.find((p) => p.id === id), R = P('e1'), B = P('e7'), K = P('e8'), Qn = P('h3');
  charge(R, E, t); if (t >= E.hit) { const f = flyBishop(flyTime(E, t)); B.x = f.x; B.y = f.y; B.z = f.z; B.tumble = f.spin; B.axis = [-0.32, 0.12, -0.94]; B.a = B.y < -6 ? 0 : 1; }
  if (t > E.check && t < E.k0) K.rz = rattle(t - E.check, 0.045, 34, 5);
  if (t >= E.k0) { hop(K, 'e8', 'e7', E.k0, E.k1, t, KOPT); const m = E.k0 + (E.k1 - E.k0) * 0.42; R.dis = ss(m - 0.10, E.k1 + 0.06, t); if (R.dis >= 1) R.a = 0; }
  if (t >= E.q0) hop(Qn, 'h3', 'e6', E.q0, E.q1, t, QOPT);
  jolt(L, 'e7', E.hit, 0.20, t, 'e1'); jolt(L, 'e7', E.k1, 0.10, t, 'e8'); jolt(L, 'e6', E.q1, 0.17, t, 'h3');
  if (t > E.q1) { const r = rattle(t - E.q1, 0.075, 34, 5.5); K.rx -= r * 0.8; K.rz += r * 0.5; }
  images(L, 'q', (o, u) => hop(o, 'h3', 'e6', E.q0, E.q1, u, QOPT), t, E.q0, E.q1); images(L, 'r', (o, u) => { if (u >= E.rk0) { o.x = sq('e1')[0]; charge(o, E, u); } }, t, E.rk0, E.rk1);
}
function wrongLine(L, t) {
  const P = (id) => L.find((p) => p.id === id); hop(P('h3'), 'h3', 'e6', T.q1a, T.q1b, t, { ...QOPT, lift: 0.85 }); hop(P('d8'), 'd8', 'd7', T.r1a, T.r1b, t, { lift: 0.42, lean: 0.10, back: 0.07, antic: 0.24 });
  jolt(L, 'e6', T.q1b, 0.09, t, 'h3'); jolt(L, 'd7', T.r1b, 0.10, t, 'd8'); images(L, 'q', (o, u) => hop(o, 'h3', 'e6', T.q1a, T.q1b, u, { ...QOPT, lift: 0.85 }), t, T.q1a, T.q1b);
  // hayalet şah: açılan yoldan kaçışını gösterir (hamle değil, gösterim)
  if (t > T.esc0 - 0.15 && t < T.rw0 + 0.1) { const g = { id: 'gk', k: 'k', x: sq('e8')[0], y: 0, z: sq('e8')[1], rx: 0, rz: 0, dis: 0, holo: 1, col: ICE, ghost: 1, a: 0.85 * pulse(t, T.esc0 - 0.12, T.rw0 + 0.08, 0.2, 0.14) }; const o = { lift: 0.55, lean: 0.12, back: 0.05, antic: 0.14 }; hop(g, 'e8', 'd8', T.esc0, T.esc1, t, o); if (t >= T.esc1) hop(g, 'd8', 'c7', T.esc1, T.esc2, t, o); L.push(g); }
}
// mat anlatımı: hayalet şah iki geri kareyi dener, kendi kalelerine çarpıp döner
function tries(L, t) {
  if (t < T.try1 || t > T.try3) return; const [kx, kz] = sq('e7'), two = t >= T.try2, a = two ? T.try2 : T.try1, m = two ? T.bump2 : T.bump1, b = two ? T.try3 : T.try2, sx = two ? 1 : -1;
  const u = t < m ? Math.pow(seg(a, m, t), 1.7) : 1 - smoother(seg(m, b, t)), s = 0.68 * u / Math.SQRT2, tilt = t < m ? 0.16 * u : rattle(t - m, 0.16, 24, 9);
  L.push({ id: 'gk', k: 'k', x: kx + sx * s, y: 0.10 * Math.sin(Math.PI * u), z: kz - s, rx: -tilt * 0.7, rz: -tilt * 0.7 * sx, dis: 0, holo: 1, col: RED, ghost: 1, a: 0.9 * ss(0.03, 0.28, u) });
  for (const [id, c, q] of [['d8', T.bump1, -1], ['f8', T.bump2, 1]]) { const d = t - c; if (d > 0) { const p = L.find((z) => z.id === id), r = 0.11 * Math.exp(-d * 7) * Math.cos(d * 26) * ss(0, 0.05, d); p.rx -= r * 0.7; p.rz -= r * 0.7 * q; } }
}
const rewind = (t, a, b, from, to) => lerp(from, to, smoother(seg(a, b, t)));
export function pieces(t) {
  const L = START.map((s) => ({ ...s, x: sq(s.id)[0], z: sq(s.id)[1], y: 0, rx: 0, rz: 0, a: 1, holo: 0, dis: 0 }));
  if (t < T.rwA1) mainLine(L, FLASH, t < T.rwA0 ? t : rewind(t, T.rwA0, T.rwA1, 3.75, 0));
  else if (t < T.rw1) wrongLine(L, t < T.rw0 ? t : rewind(t, T.rw0, T.rw1, 12.0, 7.6));
  else if (t < T.rwB1) { mainLine(L, MAIN, mainTime(t)); tries(L, t); }
  return L.filter((p) => p.a > 0.004);
}
// geri sarmada közler de aynı zamanı izler
const mainTime = (t) => (t < T.rwB0 ? t : rewind(t, T.rwB0, T.rwB1, 25.4, 16.6));
export const embers = (t) => (t < T.rwA1 ? [FLASH, t < T.rwA0 ? t : rewind(t, T.rwA0, T.rwA1, 3.75, 0)] : t > MAIN.k0 && t < T.rwB1 ? [MAIN, mainTime(t)] : null);
// iniş tozu ve kıvılcım: [kare, an, güç, kıvılcım mı]
export const BURSTS = [['e7', FLASH.hit, 1.25, 1], ['e7', FLASH.k1, 0.9, 0], ['e6', FLASH.q1, 1.2, 0], ['e6', T.q1b, 0.9, 0], ['d7', T.r1b, 0.8, 0], ['e7', MAIN.hit, 1.5, 1], ['e7', MAIN.k1, 1.0, 0], ['e6', MAIN.q1, 1.5, 1], ['d8', T.bump1, 0.7, 1], ['f8', T.bump2, 0.7, 1]];
// --- parlayan kareler: [kare, renk, baş, son, güç]
const GLOW = [
  ['e7', GOLD, 0.0, 1.0, .9], ['e8', RED, .76, 1.7, 1.1], ['e7', RED, 1.75, 2.5, .5], ['e6', GOLD, 2.5, 4.4, .9], ['e7', RED, 3.41, 4.9, 1.3], ['d8', RED, 3.45, 4.5, .5], ['f8', RED, 3.5, 4.5, .5],
  ['d8', GOLD, 4.95, 6.6, 1.2], ['f8', GOLD, 5.15, 6.6, 1.2], ['e7', GOLD, 4.8, 6.6, .8],
  ['h3', GOLD, 7.35, 8.6, .8], ['e6', GOLD, 7.75, 13.9, .75], ['d8', GOLD, 8.95, 9.75, .5], ['f8', GOLD, 8.95, 9.75, .5], ['d8', GOLD, 10.45, 11.4, .8], ['d7', RED, 11.6, 13.6, .7], ['d8', ICE, 12.35, 13.95, 1.3], ['c7', ICE, 12.95, 13.95, 1.1],
  ['e1', GOLD, 15.45, 17.2, 1], ['e7', GOLD, 16.1, 19.0, .9], ['e8', RED, 17.74, 19.9, 1.15], ['e7', RED, 18.95, 19.7, .5], ['e7', RED, 20.5, 21.7, .55], ['d8', GOLD, 21.72, 23.6, 1.1], ['f8', GOLD, 21.9, 23.6, 1.1],
  ['h3', GOLD, 23.2, 24.4, .8], ['e6', GOLD, 23.7, 29.0, .9], ['e7', RED, 24.76, 29.0, 1.3], ['d7', RED, 25.05, 26.0, .42], ['f7', RED, 25.12, 26.0, .42], ['d6', RED, 25.18, 26.0, .42], ['f6', RED, 25.24, 26.0, .42],
  ['d8', RED, 25.98, 26.75, 1.2], ['f8', RED, 26.62, 27.3, 1.2], ['d8', GOLD, 27.0, 29.0, 1.2], ['f8', GOLD, 27.2, 29.0, 1.2],
];
export function glow(t) { const M = {}; for (const [s, c, a, b, k] of GLOW) { const v = pulse(t, a, b, 0.16, 0.35) * k * (1 + 0.7 * Math.exp(-Math.max(0, t - a - 0.1) * 5)); if (v > 0.003) { const m = M[s] || (M[s] = [0, 0, 0]); c.forEach((x, i) => { m[i] += x * v; }); } } return M; }
// --- tahta üstü ışık çizgileri: [nereden, nereye, renk, çizim başı, çizim sonu, sönüş, genişlik, ok ucu]
export const RAYS = [
  ['e7', 'e8', RED, .78, .92, 1.5, 0.11, 0], ['h3', 'e6', GOLD, 2.12, 2.5, 3.5, 0.085, 1], ['e6', 'e7', RED, 3.41, 3.55, 4.6, 0.11, 0], ['d5', 'e6', GOLD, 3.62, 3.9, 4.7, 0.085, 0],
  ['h3', 'e6', GOLD, 7.32, 7.75, 8.85, 0.085, 1], ['d8', 'd7', ICE, 10.5, 10.85, 11.8, 0.10, 1], ['e8', 'd8', ICE, 12.32, 12.6, 13.9, 0.10, 0], ['d8', 'c7', ICE, 12.85, 13.15, 13.9, 0.10, 1],
  ['e1', 'e7', GOLD, 15.75, 16.5, 17.35, 0.085, 1], ['e7', 'e8', RED, 17.74, 17.92, 19.6, 0.11, 0], ['h3', 'e6', GOLD, 23.2, 23.7, 24.9, 0.085, 1], ['e6', 'e7', RED, 24.76, 24.92, 27.4, 0.11, 0], ['d5', 'e6', GOLD, 25.0, 25.3, 27.4, 0.085, 0],
];
export const TAILS = [[4.95, 5.45, 6.6], [21.74, 22.3, 23.5]];
// --- yerde kalan hız izi: [nereden, nereye, baş, son, genişlik]
export const STREAKS = [['e1', 'e7', FLASH.rk0, FLASH.hit, .42], ['h3', 'e6', FLASH.q0, FLASH.q1, .42], ['h3', 'e6', T.q1a, T.q1b, .36], ['e1', 'e7', MAIN.rk0, MAIN.hit, .46], ['h3', 'e6', MAIN.q0, MAIN.q1, .46]];
export const RINGS = [['e7', GOLD, FLASH.hit, 1.3], ['e8', RED, FLASH.check, 1.0], ['e7', RED, FLASH.k1, 1.0], ['e6', GOLD, FLASH.q1, 1.2], ['e7', RED, FLASH.q1 + .1, 1.8], ['d8', GOLD, 5.0, .9], ['f8', GOLD, 5.2, .9], ['e6', GOLD, T.q1b, 1.1], ['d7', RED, T.r1b, .9], ['d8', ICE, T.esc1, .9], ['c7', ICE, T.esc2, .9],
  ['e7', GOLD, MAIN.hit, 1.5], ['e8', RED, MAIN.check, 1.3], ['e7', RED, MAIN.k1, 1.1], ['e6', GOLD, MAIN.q1, 1.4], ['e7', RED, MAIN.q1 + .12, 2.0], ['d8', RED, T.bump1, .9], ['f8', RED, T.bump2, .9], ['d8', GOLD, 27.02, .9], ['f8', GOLD, 27.22, .9]];
// --- kuş: konum, yön (baş), yalpa, çırpma, saydamlık
const bez = (P, u) => { const n = P.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, g = (k) => P[clamp(k, 0, n)]; const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f)); };
const F2 = [[-7.5, 9, -11], [-3.6, 5.6, -9.0], [-0.4, 3.6, -6.6], [0.5, 2.75, -3.9], [0.5, 2.5, -1.95], [0.5, 2.45, -1.62]];
const F3 = [[0.5, 0.5, -1.62], [0.5, 1.5, -1.45], [0.7, 3.8, -0.6], [0.95, 8.2, 0.7], [0.4, 14.6, 1.75]];
export function bird(t) {
  const fly = (P, a, b, x, e) => { const u = e(seg(a, b, x)), p = bez(P, u), q = bez(P, Math.min(1, u + 0.012)), o = bez(P, Math.max(0, u - 0.03)), l = bez(P, Math.max(0, u - 0.012)); const d = q.map((v, i) => v - l[i]), d0 = p.map((v, i) => v - o[i]); return { p, d, bank: clamp((Math.atan2(d[0], d[2]) - Math.atan2(d0[0], d0[2])) * 5, -0.9, 0.9) }; };
  const s = 12.35 + (t - 3.80) * 1.15; // adın söylendiği an: kuş süzülüp desene oturur, kuyruğu iki kaleye denk gelir
  if (s > 12.35 && s < 14.95) { const f = fly(F2, 12.35, 14.20, s, (x) => 1 - Math.pow(1 - x, 2.0)), g = ss(13.1, 13.6, s), c = Math.sin((s - 12.35) * 12); return { ...f, d: s > 13.8 ? [0, -0.0001, 1] : f.d, bank: f.bank * (1 - g), a: 1 - ss(14.45, 14.95, s), s: 1.62, holo: ss(14.2, 14.6, s), flap: lerp(0.15 + 0.5 * c, 0.05, g), bend: -0.1, fork: lerp(0.6, 1, g) }; }
  if (t > T.lift && t < T.liftEnd) { const u = seg(T.lift, T.liftEnd, t), f = fly(F3, T.lift, T.liftEnd, t, (x) => Math.pow(x, 1.75)), c = Math.sin((t - T.lift) * 12.5); return { ...f, d: u < 0.25 ? [0, 0.4 * u, 1] : [f.d[0] * 0.4, f.d[1] * 0.55, f.d[2] + 0.12], bank: 0.25 * Math.sin(u * 5) * u, a: ss(T.lift, T.lift + 0.4, t), s: 2.0, holo: 1 - ss(T.lift + 0.15, T.lift + 0.75, t), flap: 0.10 + 0.70 * c * ss(T.lift, T.lift + 0.35, t), bend: -0.4 * Math.cos((t - T.lift) * 12.5), fork: 1 - 0.3 * u }; }
  return null;
}
export const outlineState = (t) => { if (t < 10) return { p: smoother(seg(T.out0, T.out1, t)), a: 1 - ss(6.45, 6.8, t), k: 1.1 }; return { p: smoother(seg(T.pay0, T.pay1, t)), a: 1 - ss(T.lift + 0.1, T.lift + 0.8, t), k: 1.35 }; };
// --- kamera: [t, konum, hedef, dikey açı, odak noktası, mercek yarıçapı]. Her hamlede çıkış ve varış karesi birlikte görünür (test.mjs denetler)
const C0 = [[2.05, 5.7, 9.9], [0.50, 0.40, -0.75], 43, [0.5, 0.7, 1.8], 0.055];
const K = [
  [-0.4, ...C0], [0.0, ...C0],
  [0.24, [2.10, 5.5, 9.5], [0.50, 0.40, -0.85], 43, [0.5, 0.7, 0.8], 0.055],
  [0.66, [2.35, 4.1, 4.2], [0.62, 0.55, -2.25], 44, [0.5, 0.7, -2.6], 0.050],
  [1.20, [1.75, 7.6, 7.4], [0.50, 0.40, -1.90], 42, [0.5, 0.6, -2.6], 0.070],
  [1.95, [0.70, 14.6, 17.4], [0.00, 0.50, -1.00], 41, [0.2, 0.4, -1.5], 0.080],
  [2.50, [0.95, 13.6, 16.0], [0.20, 0.45, -0.95], 41, [0.8, 0.5, -1.0], 0.080],
  [2.96, [1.85, 9.0, 9.9], [0.98, 0.45, -1.05], 42, [1.2, 0.8, -0.8], 0.070],
  [3.42, [2.45, 6.1, 5.9], [0.66, 0.55, -1.95], 44, [0.5, 0.8, -1.9], 0.060],
  [4.00, [2.35, 4.9, 3.50], [0.55, 0.50, -2.25], 45, [0.5, 0.8, -2.2], 0.055],
  [5.05, [0.70, 13.4, 2.4], [0.50, 0.10, -2.05], 38, [0.5, 0.8, -2.4], 0.090],
  [6.35, [0.50, 13.0, 1.8], [0.50, 0.10, -2.10], 38, [0.5, 0.5, -2.4], 0.090],
  [7.20, [2.10, 10.2, 10.6], [1.70, 0.10, -0.55], 42, [2.4, 0.5, 0.3], 0.090],
  [7.75, [2.50, 9.2, 9.9], [1.80, 0.20, -0.45], 42, [2.6, 0.7, 0.5], 0.085],
  [8.35, [2.00, 8.3, 8.6], [1.35, 0.30, -0.95], 42, [1.4, 0.8, -0.6], 0.075],
  [8.86, [1.10, 6.9, 6.2], [0.70, 0.40, -1.75], 42, [0.5, 0.7, -1.6], 0.070],
  [9.70, [-0.4, 6.9, 5.2], [0.40, 0.35, -2.15], 42, [0.4, 0.7, -2.2], 0.070],
  [10.8, [-3.2, 6.2, 3.1], [0.05, 0.35, -2.75], 42, [-0.2, 0.6, -3.0], 0.070],
  [12.1, [-3.3, 6.9, 3.0], [-0.30, 0.30, -2.75], 42, [-0.4, 0.6, -2.9], 0.075],
  [13.75, [-2.5, 7.8, 3.6], [-0.50, 0.25, -2.75], 42, [-0.8, 0.5, -3.0], 0.080],
  [14.8, [1.60, 6.3, 10.6], [0.50, 0.45, -0.75], 42, [0.5, 0.6, 2.4], 0.080],
  [16.3, [1.75, 5.5, 10.0], [0.50, 0.40, -0.70], 42, [0.5, 0.7, 2.6], 0.070],
  [16.86, [1.60, 5.0, 9.0], [0.50, 0.45, -1.00], 42, [0.5, 0.7, 1.6], 0.065],
  [17.34, [0.35, 3.7, 4.6], [0.55, 0.65, -2.15], 45, [0.5, 0.8, -2.2], 0.050],
  [17.95, [-1.60, 2.9, 2.2], [0.72, 0.82, -2.55], 47, [0.6, 0.8, -2.5], 0.045],
  [18.7, [-2.55, 2.75, 1.35], [0.85, 0.90, -2.65], 47, [0.5, 0.9, -2.9], 0.045],
  [20.5, [-1.70, 3.5, 2.35], [0.45, 0.75, -2.75], 45, [0.5, 0.9, -2.6], 0.052],
  [22.3, [0.65, 6.2, 3.9], [0.50, 0.40, -2.60], 43, [0.5, 0.7, -2.8], 0.070],
  [23.6, [2.70, 7.9, 8.6], [1.65, 0.45, -0.50], 43, [2.6, 0.8, 0.6], 0.080],
  [24.2, [3.10, 6.2, 6.6], [1.35, 0.55, -0.95], 44, [1.8, 1.0, -0.4], 0.065],
  [24.80, [2.75, 2.7, 1.80], [0.56, 0.80, -2.10], 46, [0.5, 0.9, -2.0], 0.048],
  [25.45, [2.20, 4.2, 2.10], [0.55, 0.60, -2.45], 46, [0.5, 0.9, -2.5], 0.055],
  [26.7, [0.75, 6.8, 2.70], [0.50, 0.30, -2.65], 43, [0.5, 0.7, -2.9], 0.070],
  [27.9, [0.50, 13.6, 1.90], [0.50, 0.10, -1.95], 38, [0.5, 0.5, -2.5], 0.090],
  [29.15, [0.60, 13.9, 2.60], [0.50, 0.10, -1.75], 38, [0.5, 0.5, -2.2], 0.090],
  [DUR, ...C0], [DUR + 0.4, ...C0],
];
const flat = K.map((k) => [...k[1], ...k[2], k[3], ...k[4], k[5]]), KT = K.map((k) => k[0]);
// monoton kübik (Fritsch–Carlson): sıçrama ve taşma yok
const SL = flat[0].map((_, c) => { const n = KT.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((flat[i + 1][c] - flat[i][c]) / (KT[i + 1] - KT[i])); m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] <= 0) m[i] = 0; else { const a = KT[i] - KT[i - 1], b = KT[i + 1] - KT[i]; m[i] = 3 * (a + b) / ((2 * b + a) / d[i - 1] + (b + 2 * a) / d[i]); } } return m; });
export const SHAKES = [[FLASH.hit, 0.050], [FLASH.k1, 0.018], [FLASH.q1, 0.045], [T.q1b, 0.014], [T.r1b, 0.014], [MAIN.hit, 0.060], [MAIN.k1, 0.020], [MAIN.q1, 0.050], [T.bump1, 0.012], [T.bump2, 0.012]];
export function camera(t) {
  let i = 0; while (i < KT.length - 2 && t > KT[i + 1]) i++; const h = KT[i + 1] - KT[i], u = clamp((t - KT[i]) / h), u2 = u * u, u3 = u2 * u; const v = flat[0].map((_, c) => (2 * u3 - 3 * u2 + 1) * flat[i][c] + (u3 - 2 * u2 + u) * h * SL[c][i] + (-2 * u3 + 3 * u2) * flat[i + 1][c] + (u3 - u2) * h * SL[c][i + 1]);
  let sx = 0, sy = 0; for (const [a, k] of SHAKES) if (t > a) { const d = t - a, e = k * Math.exp(-d * 7); sx += e * Math.sin(d * 61); sy += e * Math.cos(d * 53); }
  return { pos: [v[0] + sx, v[1] + sy, v[2]], tgt: [v[3] + sx * 0.4, v[4] + sy * 0.4, v[5]], fov: v[6], focus: v.slice(7, 10), ap: v[10] };
}
// --- renk ve ışık ruh hâli
const flashAt = (t, a, k, f) => (t >= a ? k * Math.exp(-(t - a) * f) : 0);
export const mood = (t) => { const rw = (a, b) => pulse(t, a, b, 0.10, 0.14); return {
  cool: ss(T.q1b, T.q1b + 0.7, t) * (1 - ss(T.rw1 - 0.35, T.rw1 + 0.15, t)), rewind: Math.max(rw(T.rwA0, T.rwA1), rw(T.rw0, T.rw1), rw(T.rwB0, T.rwB1)),
  spot: 1 - 0.30 * pulse(t, 4.3, 6.6, 0.5, 0.5) - 0.36 * pulse(t, 23.3, 24.8, 0.6, 0.12) - 0.22 * pulse(t, 25.0, 28.6, 0.6, 0.6),
  flash: flashAt(t, FLASH.hit, .45, 9) + flashAt(t, FLASH.q1, .5, 7) + flashAt(t, MAIN.hit, .5, 9) + flashAt(t, MAIN.q1, .6, 7),
  bg: 1.25, sharp: 0, dim: 1 - 0.13 * pulse(t, T.logo0, T.logo1, 0.4, 0.35), ex: 1.18,
}; };
// noktasal renkli ışıklar: [x,y,z, r,g,b]
export function lamps(t) { const o = []; const add = (s, y, c, k) => { if (k > 0.004) { const [x, z] = sq(s); o.push([x, y, z, c[0] * k, c[1] * k, c[2] * k]); } };
  for (const E of [FLASH, MAIN]) { const e = E.slow ? T.rwB0 : 4.9; add('e8', 0.12, RED, 1.4 * pulse(t, E.check, E.k0 + 0.3)); add('e7', 0.2, GOLD, 5 * pulse(t, E.k0 + 0.25, E.k1 + 0.8, 0.2, 0.6)); add('e7', 0.12, RED, 1.6 * pulse(t, E.q1, e)); add('e6', 0.10, GOLD, 0.8 * pulse(t, E.q0 + 0.1, e)); }
  add('d8', 0.10, ICE, 1.4 * pulse(t, 12.35, 13.9)); add('c7', 0.10, ICE, 1.0 * pulse(t, 12.95, 13.9)); add('d8', 0.1, RED, 2.2 * pulse(t, T.bump1 - .04, T.bump1 + .7, .05, .5)); add('f8', 0.1, RED, 2.2 * pulse(t, T.bump2 - .04, T.bump2 + .6, .05, .4));
  for (const [a, b] of [[5.0, 6.5], [21.8, 23.4], [27.05, 28.9]]) for (const s of ['d8', 'f8']) add(s, 0.10, GOLD, 0.8 * pulse(t, a, b));
  if (t > T.lift && t < T.liftEnd) { const b = bird(t), k = ss(T.lift + 0.2, T.lift + 0.7, t); if (b) for (const q of [-1, 1]) o.push([b.p[0] + q * 1.3, b.p[1] + 1.7, b.p[2] + 0.5, 4.4 * k, 3.3 * k, 1.7 * k]); } // kuşun üstünü aydınlatır
  return o.sort((a, b) => b[3] + b[4] + b[5] - a[3] - a[4] - a[5]).slice(0, 4); }
