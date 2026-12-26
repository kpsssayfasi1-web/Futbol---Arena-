// "Canlı Tahta" demosu: Topalov – Shirov 1998, 47...Fh3'ten terke kadar 15 saniye. Son 0,8 sn her şey başa sarar (döngü).
export const T = 15, REWIND = 14.2;
export const FEN = '8/8/4kpp1/3p1b2/p6P/2B5/6P1/6K1 b - - 2 47';
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const XZ = (sq) => ({ x: 'abcdefgh'.indexOf(sq[0]) - 3.5, z: 4.5 - +sq[1] });

// ekran zamanı → hikâye zamanı: sonda hızla başa döner
export function storyTime(t) { return t < REWIND ? t : REWIND * (1 - smooth(t, REWIND, T - 0.03)); }

const mv = (san, from, to, launch, land, h, amp, extra = {}) => ({ san, from, to, launch, land, h, amp, ...extra });
export const MOVES = [
  mv('Bh3', 'f5', 'h3', 0.12, 1.35, 1.15, 0.17, { side: 'b', hero: true }),
  mv('gxh3', 'g2', 'h3', 3.12, 3.8, 1.25, 0.15, { side: 'w', takes: 'h3' }),
  mv('Kf5', 'e6', 'f5', 4.3, 4.92, 0.34, 0.12, { side: 'b' }),
  mv('Kf2', 'g1', 'f2', 5.95, 6.57, 0.34, 0.1, { side: 'w' }),
  mv('Ke4', 'f5', 'e4', 8.92, 9.66, 0.6, 0.21, { side: 'b', climax: true }),
  ...[['Bxf6', 'c3', 'f6', 'w', 'f6'], ['d4', 'd5', 'd4', 'b'], ['Be7', 'f6', 'e7', 'w'], ['Kd3', 'e4', 'd3', 'b'], ['Bc5', 'e7', 'c5', 'w'], ['Kc4', 'd3', 'c4', 'b'], ['Be7', 'c5', 'e7', 'w'], ['Kb3', 'c4', 'b3', 'b']]
    .map(([san, a, b, side, takes], i) => mv(san, a, b, 10.52 + i * 0.29, 10.76 + i * 0.29, 0.3, 0.055, { side, takes, fast: true })),
];
export const RESIGN = 13.75;

const L = (at, file, from, len, words) => ({ at, src: [file, from, len], words });
export const LINES = [
  L(0.1, '01.mp3', 0, 2.52, [['Shirov', 0, 0.48], ['son', 0.48, 0.86], ['filini', 0.86, 1.2], ['bedavaya', 1.2, 1.74], ['bırakıyor.', 1.74, 2.42]]),
  L(2.8, '09.mp3', 0, 1.36, [['Topalov', 0, 0.58], ['fili', 0.58, 0.88], ['alıyor.', 0.88, 1.32]]),
  L(5.2, '10.mp3', 0, 2.12, [['Beyaz', 0, 0.52], ['şah', 0.52, 0.7], ['bir', 0.7, 0.94], ['hamle', 0.94, 1.2], ['geride', 1.2, 1.58], ['kalıyor.', 1.58, 2.04]]),
  L(7.65, '10.mp3', 2.14, 2.58, [['Siyah', 0.06, 0.48], ['şah', 0.48, 0.76], ['açılan', 0.76, 1.26], ['yoldan', 1.26, 1.66], ["e4'e", 1.66, 2.18], ['giriyor.', 2.18, 2.5]]),
  L(10.4, '13.mp3', 0, 3.89, [['Tek', 0, 0.3], ['fil', 0.3, 0.6], ['iki', 0.6, 0.94], ['ayrı', 0.94, 1.24], ['piyonu', 1.24, 1.56], ['durduramıyor.', 1.56, 2.3], ['Topalov', 2.54, 3.0], ['oyunu', 3.0, 3.38], ['bırakıyor.', 3.38, 3.82]]),
];
export const MOODS = [[0, 'neutral'], [1.4, 'shock'], [2.9, 'worried'], [4.95, 'smile'], [6.7, 'think'], [9.7, 'excited'], [11.4, 'smile'], [13.8, 'excited'], [14.5, 'neutral']];

// taşlar: konumdan ve hamlelerden kimlikli liste
export function buildPieces(fen) {
  const list = [];
  fen.split(' ')[0].split('/').forEach((row, r) => { let f = 0; for (const c of row) { if (/\d/.test(c)) f += +c; else { list.push({ id: list.length, type: c.toLowerCase(), color: c === c.toUpperCase() ? 'w' : 'b', home: 'abcdefgh'[f] + (8 - r), moves: [], gone: null }); f++; } } });
  const at = Object.fromEntries(list.map((p) => [p.home, p]));
  MOVES.forEach((m) => { if (m.takes) at[m.takes].gone = m; const p = at[m.from]; delete at[m.from]; at[m.to] = p; p.moves.push(m); });
  return list;
}

// tek taşın yeri: hazırlık, süzülüş, çarparak iniş, sallanıp oturma. lean: hareket yönünde eğilme (radyan)
export function pose(p, s) {
  const m = p.moves.filter((q) => q.launch <= s).pop();
  if (!m) return { ...XZ(p.home), y: 0, lean: 0, dx: 1, dz: 0, sq: p.home, air: 0 };
  const A = XZ(m.from), B = XZ(m.to), q = clamp((s - m.launch) / (m.land - m.launch)), len = Math.hypot(B.x - A.x, B.z - A.z), dx = (B.x - A.x) / len, dz = (B.z - A.z) / len;
  const [k0, k1, up, down] = m.hero ? [0.3, 0.97, 0.5, 0.7] : [0.08, 0.95, 0.42, 0.55];
  const k = smooth(q, k0, k1), y = m.h * smooth(q, 0, up) * (1 - clamp((q - down) / (1 - down)) ** 3);
  const v = (smooth(q + 0.02, k0, k1) - smooth(q - 0.02, k0, k1)) / 0.04, a = s - m.land;
  const lean = q < 1 ? 0.13 * v * Math.min(1, len / 2) * (m.fast ? 0.45 : 1) - 0.1 * Math.sin(Math.PI * clamp(q / (k0 + 0.12))) * (m.fast ? 0 : 1) : -0.075 * Math.exp(-a * 6.5) * Math.cos(a * 24) * (m.fast ? 0.4 : 1) * clamp(a / 0.02);
  return { x: A.x + (B.x - A.x) * k, z: A.z + (B.z - A.z) * k, y, lean, dx, dz, sq: q < 1 ? null : m.to, air: q < 1 ? 1 : 0, m, q };
}

export const COL = { b: [0.04, 0.30, 1.0], w: [1.0, 0.17, 0.05], gold: [1.0, 0.36, 0.035] };
const WAVE = 8.5; // dalganın hızı: kare/sn

// karelerin hâli: yükseklik, renk, dolgu yarıçapı, kenar parıltısı
export function tiles(s) {
  const out = [];
  for (let zi = 0; zi < 8; zi++) for (let xi = 0; xi < 8; xi++) {
    const x = xi - 3.5, z = zi - 3.5, sq = 'abcdefgh'[xi] + (8 - zi);
    let y = 0, rim = 0; const rc = [0, 0, 0]; const parts = [];
    MOVES.forEach((m, i) => {
      const next = MOVES[i + 1], after = MOVES[i + 2];
      const B = XZ(m.to), A = XZ(m.from), age = s - m.land;
      if (age > -0.05 && age < 2.2) {
        const d = Math.hypot(x - B.x, z - B.z), u = age - d / WAVE, fall = Math.exp(-d * 0.3);
        if (u > 0) y -= m.amp * fall * Math.exp(-u * 5) * Math.sin(u * 15);
        const f = Math.exp(-((u / 0.075) ** 2)) * Math.exp(-d * (m.climax ? 0.13 : 0.3)) * (m.fast ? 0.16 : 1); rim += f; COL[m.climax ? 'gold' : m.side].forEach((c, j) => { rc[j] += c * f; });
      }
      const fadeT = m.fast ? (next ? next.land : 99) : after ? Math.min(after.land, i === 4 ? 99 : 10.5) : 99, hold = 1 - smooth(s, fadeT, fadeT + (m.fast ? 0.16 : 0.4));
      if (sq === m.from && s > m.launch - 0.3) { // ışık taşın altından boşalır
        const on = smooth(s, m.launch - (m.fast ? 0.05 : 0.28), m.launch + 0.1); y -= m.fast ? 0 : 0.045 * on * (1 - smooth(s, m.launch, m.launch + 0.3));
        parts.push({ c: COL[m.side], k: on * (0.42 + 0.9 * Math.exp(-Math.max(0, s - m.launch) * 3.2)) * hold, r: 0.9 * on });
      }
      if (sq === m.to && age > 0) {
        parts.forEach((p) => { p.k *= Math.exp(-age * 16); }); // yeni gelen taş karenin rengini devralır, renkler karışmaz
        const lead = m.climax ? COL.gold : COL[m.side];
        parts.push({ c: lead, k: (0.8 + 2.2 * Math.exp(-age * 4.5)) * hold, r: 1.05 * (1 - Math.exp(-age * (m.fast ? 14 : 6.5))) }); y += 0.035 * smooth(age, 0.25, 0.6) * hold;
        if (m.climax) y += 0.16 * smooth(age, 0.22, 0.75) * (1 - smooth(s, 10.4, 10.7));
      }
      // havadaki taşın altından geçtiği kareler
      const len = Math.hypot(B.x - A.x, B.z - A.z), pr = ((x - A.x) * (B.x - A.x) + (z - A.z) * (B.z - A.z)) / (len * len);
      if (len > 1.9 && pr > 0.05 && pr < 0.95 && Math.hypot(A.x + (B.x - A.x) * pr - x, A.z + (B.z - A.z) * pr - z) < 0.3) {
        const q0 = m.hero ? 0.3 + 0.67 * pr : 0.08 + 0.87 * pr, tc = m.launch + (m.land - m.launch) * q0, a = s - tc + 0.1;
        if (a > 0) parts.push({ c: COL[m.side], k: 0.85 * Math.min(1, a / 0.1) * Math.exp(-Math.max(0, a - 0.1) * 1.5), r: 0.9 });
      }
    });
    // hedef e4: şah yola çıkmadan altın çerçeve nabzı
    if (sq === 'e4') { const k = smooth(s, 7.95, 8.35) * (1 - smooth(s, 9.6, 9.7)); parts.push({ c: COL.gold, k: k * (0.75 + 0.2 * Math.sin(s * 9)), r: 0.34 + 0.05 * Math.sin(s * 9), frame: 1 }); }
    // iki serbest piyon
    if (sq === 'a4' || sq === 'd4') { const k = smooth(s, sq === 'a4' ? 11.35 : 11.65, sq === 'a4' ? 11.6 : 11.9); parts.push({ c: COL.gold, k: 1.25 * k, r: 0.95 * k }); y += 0.09 * k; }
    // terk: beyaz şahın karesi çöker, çevresi söner
    if (sq === 'f2') y -= 0.17 * smooth(s, RESIGN, RESIGN + 0.3);
    let k = 0, r = 0, best = 0, frame = 0; const c = [0, 0, 0];
    parts.forEach((p) => { k = Math.max(k, p.k); p.c.forEach((v, j) => { c[j] += v * p.k * p.k; }); if (p.k > best) { best = p.k; r = p.r; frame = p.frame || 0; } });
    const w = parts.reduce((a, p) => a + p.k * p.k, 0) || 1;
    out.push({ sq, x, z, y, c: c.map((v) => v / w), k, r, frame, rim, rc: rc.map((v) => v / (rim || 1)) });
  }
  return out;
}
export const tileAt = (list, x, z) => list[clamp(Math.round(z + 3.5), 0, 7) * 8 + clamp(Math.round(x + 3.5), 0, 7)];

const SHOTS = [
  [0, { x: 2.35, y: 0.55, z: 1.1, d: 12.6, az: 27, el: 23, ap: 0.11 }],
  [0.95, { x: 2.85, y: 0.35, z: 1.75, d: 11.6, az: 31, el: 25, ap: 0.12 }],
  [2.55, { x: 2.75, y: 0.45, z: 1.9, d: 11.8, az: 14, el: 27, ap: 0.12 }],
  [4.02, { x: 1.35, y: 0.2, z: -0.3, d: 15.5, az: -4, el: 38, ap: 0.09 }],
  [5.35, { x: 1.35, y: 0.1, z: 1.0, d: 18, az: 9, el: 44, ap: 0.07 }],
  [7.35, { x: 0.95, y: 0.25, z: 0.45, d: 14.6, az: -12, el: 34, ap: 0.1 }],
  [8.8, { x: 0.65, y: 0.6, z: 0.5, d: 11.6, az: -27, el: 23, ap: 0.12 }],
  [10.25, { x: -0.1, y: 0, z: -0.05, d: 28.5, az: -6, el: 56, ap: 0.04 }],
  [12.75, { x: -0.45, y: 0.1, z: 1.2, d: 23, az: 6, el: 43, ap: 0.06 }],
  [14.2, { x: 2.35, y: 0.55, z: 1.1, d: 12.6, az: 27, el: 23, ap: 0.11 }],
];
export function shot(t) { let s = SHOTS[0][1]; for (const [at, p] of SHOTS) if (at <= t) s = p; return s; }
