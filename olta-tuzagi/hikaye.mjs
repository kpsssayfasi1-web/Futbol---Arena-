// "Olta Tuzağı", stüdyo filmi: hamleler, kurgu ve kamera. Her şey zamanın saf fonksiyonudur.
// t = ekran zamanı, s = hikâye zamanı. İlk iki çekim hikâyenin sonundan gösterir, sonra "6 hamle önce"ye kesilir.
export const T = 19.9;
export const FEN = 'r1bqkb1r/pppp1ppp/2n2n2/1B2p3/4P3/5N2/PPPP1PPP/RNBQ1RK1 b kq - 5 4';
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const XZ = (sq) => ({ x: 3.5 - 'abcdefgh'.indexOf(sq[0]), z: +sq[1] - 4.5 }); // siyahın gözünden: h solda, 8. yatay önde

const mv = (no, san, from, to, launch, land, extra = {}) => ({ no, san, from, to, launch, land, amp: 0.5, ...extra });
export const MOVES = [
  mv(4, 'Ng4', 'f6', 'g4', 4.18, 4.86, { side: 'b', style: 'leap', amp: 0.8 }),
  mv(5, 'h3', 'h2', 'h3', 6.42, 6.7, { side: 'w', style: 'push' }),
  mv(5, 'h5', 'h7', 'h5', 6.84, 7.2, { side: 'b', style: 'push' }),
  mv(6, 'hxg4', 'h3', 'g4', 7.52, 7.95, { side: 'w', style: 'strike', takes: 'g4', amp: 1 }),
  mv(6, 'hxg4', 'h5', 'g4', 8.98, 9.42, { side: 'b', style: 'strike', takes: 'g4', amp: 0.85 }),
  mv(7, 'Ne1', 'f3', 'e1', 11.72, 12.18, { side: 'w', style: 'leap', amp: 0.45 }),
  mv(7, 'Qh4', 'd8', 'h4', 12.62, 13.45, { side: 'b', style: 'sweep', amp: 0.8 }),
  mv(8, 'f4', 'f2', 'f4', 14.08, 14.28, { side: 'w', style: 'push', fast: true, amp: 0.3 }),
  mv(8, 'g3', 'g4', 'g3', 14.4, 14.6, { side: 'b', style: 'push', fast: true, amp: 0.3 }),
  mv(9, 'Qh5', 'd1', 'h5', 14.7, 14.96, { side: 'w', style: 'sweep', fast: true, amp: 0.3 }),
  mv(9, 'Qxh5', 'h4', 'h5', 15.06, 15.26, { side: 'b', style: 'strike', takes: 'h5', fast: true, amp: 0.4 }),
  mv(10, 'Bxc6', 'b5', 'c6', 15.38, 15.58, { side: 'w', style: 'strike', takes: 'c6', fast: true, amp: 0.4 }),
  mv(10, 'Qh1#', 'h5', 'h1', 15.8, 16.4, { side: 'b', style: 'dive', amp: 1.25, mate: true }),
];
const M = (san, n = 0) => MOVES.filter((m) => m.san === san)[n];
export const CAPTURE = M('hxg4', 0), RECAPTURE = M('hxg4', 1), QH4 = M('Qh4'), MATE = MOVES[MOVES.length - 1];

export const KESME = { mat: 1.98, basa: 3.66 };
export function storyTime(t) {
  if (t < KESME.mat) return 7.62 + (t < 0.62 ? t : 0.62 + 0.5 * (1 - Math.exp(-(t - 0.62) / 0.5)));
  if (t < KESME.basa) return 15.92 + (t - KESME.mat) * 0.94;
  return t;
}
// kırıklar: vuruş gerçek hızda, savrulma ağır çekim
export const debrisAge = (m, s) => { const a = s - m.land; return a < 0.07 ? a : 0.07 + (a - 0.07) * (m.fast ? 0.9 : 0.42); };
export const HAT = { kale: 10.2, git: 10.7, son: 11.35 }; // h hattına düşen ışık
export const KALE_ISIK = 18.1, SAH_MAT = 19.0;

const L = (at, file, from, len, words) => ({ at, src: [file, from, len], words });
export const LINES = [
  L(0.04, '01.mp3', 0, 3.5, [['Rakip', 0, 0.48], ['bedava', 0.48, 0.94], ['bir', 0.94, 1.14], ['at', 1.14, 1.28], ['alıyor,', 1.28, 1.82], ['onuncu', 2.0, 2.34], ['hamlede', 2.34, 2.76], ['mat', 2.76, 2.94], ['oluyor.', 2.94, 3.42]]),
  L(3.78, '04.mp3', 0, 2.92, [['Atın', 0, 0.44], ['öne', 0.44, 0.7], ['atlıyor.', 0.7, 1.1], ['Bu,', 1.4, 1.64], ['oltanın', 1.64, 2.12], ['ucundaki', 2.12, 2.64], ['yem.', 2.64, 2.84]]),
  L(7.06, '07.mp3', 0, 1.44, [['Rakip', 0, 0.5], ['yemi', 0.5, 0.72], ['yutuyor.', 0.72, 1.32]]),
  L(8.55, '08.mp3', 0, 3.5, [['Piyonunla', 0, 0.6], ['geri', 0.6, 0.84], ['alıyorsun', 0.84, 1.3], ['ve', 1.3, 1.66], ['kalenin', 1.66, 2.1], ['önü', 2.1, 2.5], ['bir', 2.5, 2.72], ['anda', 2.72, 2.9], ['açılıyor.', 2.9, 3.42]]),
  L(12.14, '10.mp3', 0, 1.86, [['Vezirin', 0, 0.7], ['açılan', 0.7, 1.06], ['hatta', 1.06, 1.28], ['iniyor.', 1.28, 1.76]]),
  L(14.72, '15.mp3', 1.78, 1.02, [['Artık', 0.08, 0.38], ['çok', 0.38, 0.58], ['geç.', 0.58, 0.84]]),
  L(16.6, '16.mp3', 1.46, 2.42, [['Arkasında', 0.06, 0.66], ['o', 0.66, 0.98], ['hiç', 0.98, 1.28], ['oynamayan', 1.28, 1.76], ['kale', 1.76, 2.02], ['var.', 2.02, 2.34]]),
  L(19.02, '16.mp3', 4.08, 0.84, [['Şah', 0.06, 0.36], ['mat.', 0.36, 0.68]]),
];

// --- setler: her bölüm tek renk. fon, açık kare, koyu kare, kenar
export const SETLER = {
  kirmizi: ['#d2301d', '#ee8f74', '#9c1a10', '#6d0f09'], bordo: ['#8a0f1c', '#c65b62', '#540811', '#2c0307'],
  safran: ['#e39a1c', '#f0c677', '#a8620f', '#7d4606'], zumrut: ['#0c7758', '#6dc1a4', '#064c39', '#03291f'],
  kobalt: ['#1c45bd', '#869ff0', '#0f2a80', '#07153f'], gece: ['#232a44', '#7b86ad', '#11162a', '#070a14'],
};
// çekim: başlangıç → bitiş [x, y, z, uzaklık, yön, yükseklik açısı]. yön 0 = siyahın arkası; isik = ana ışığın kameraya göre yönü
const C = (at, set, a, b, ek = {}) => ({ at, set, a, b, kay: 0.27, isik: 128, soz: null, ...ek });
export const CEKIM = [
  C(0, 'kirmizi', [-2.5, 0.55, -0.5, 6.6, 34, 9], [-2.5, 0.6, -0.5, 5.9, 44, 11], { soz: ['BEDAVA'] }),
  C(KESME.mat, 'bordo', [-3.0, 0.75, -3.4, 7.6, 20, 10], [-3.0, 0.75, -3.4, 6.7, 30, 9], { soz: ['10. HAMLE'] }),
  C(KESME.basa, 'safran', [-2.2, 0.75, 0.6, 8.8, -74, 11], [-2.4, 0.7, 0.0, 7.6, -62, 10], { soz: ['6 HAMLE ÖNCE'], izle: ['Ng4', 0.75, 0, 0] }),
  C(5.02, 'safran', [-2.55, 0.62, -0.5, 6.0, -48, 8], [-2.5, 0.62, -0.5, 5.2, -36, 9], { soz: ['YEM'], sozAt: 5.95 }),
  C(6.3, 'safran', [-2.6, 0.2, -0.5, 10.4, -24, 34], [-2.6, 0.2, -0.5, 9.6, -16, 32], { kay: 0.12 }),
  C(7.3, 'kirmizi', [-2.5, 0.6, -0.5, 6.9, 22, 10], [-2.5, 0.6, -0.5, 5.8, 32, 9], { soz: ['??'], sozAt: 7.95 }),
  C(8.5, 'zumrut', [-2.7, 0.5, -0.2, 7.6, -36, 13], [-2.6, 0.5, -0.3, 6.8, -24, 12]),
  C(9.95, 'zumrut', [-3.3, 0.7, 2.8, 8.4, 20, 14], [-3.15, 0.5, -0.2, 11.8, 8, 18], { kay: 0.2, soz: ['AÇIK HAT'], sozAt: 10.95 }),
  C(11.58, 'zumrut', [-1.2, 0.7, -3.0, 8.4, 24, 12], [-1.0, 0.7, -3.2, 7.6, 30, 11], { soz: ['?'], sozAt: 12.14 }),
  C(12.5, 'kobalt', [0.0, 0.75, 3.0, 7.4, -66, 12], [-3.2, 0.85, -0.5, 6.4, -34, 9], { soz: ['VEZİR'], izle: ['Qh4', 0.9, 0.25, -0.25] }),
  C(13.98, 'gece', [-1.05, 0, -0.1, 27.2, 0, 74], [-1.08, 0, -0.1, 25.6, -2, 71], { kay: 0.10, isik: 60 }),
  C(15.66, 'bordo', [-3.4, 0.9, -1.0, 9.0, -30, 12], [-3.1, 0.8, -3.4, 6.6, -20, 9], { soz: ['MAT'], sozAt: 16.4, hizli: 0.75 }),
  C(16.92, 'bordo', [-3.0, 0.7, -2.8, 9.0, -160, 14], [-3.25, 0.7, -2.4, 10.2, -170, 18], { kay: 0.24, soz: ['KALE'], sozAt: 18.05 }),
  C(SAH_MAT, 'bordo', [-2.75, 0.85, -3.5, 7.2, 34, 8], [-2.75, 0.85, -3.5, 6.5, 39, 8], { soz: ['ŞAH', 'MAT'] }),
];
export const cekimNo = (t) => { let k = 0; CEKIM.forEach((c, i) => { if (c.at <= t + 1e-9) k = i; }); return k; };
// her çekim hızlı girer, sonra ağır ağır süzülür
export function kamera(t, no = cekimNo(t)) {
  const c = CEKIM[no], bit = CEKIM[no + 1]?.at ?? T, sure = bit - c.at, u = clamp((t - c.at) / sure), git = (c.hizli || 0.55) * sure; let k = 0.62 * (1 - (1 - clamp((t - c.at) / git)) ** 3) + 0.38 * u;
  let [x, y, z, d, az, el] = c.a.map((v, i) => lerp(v, c.b[i], k));
  if (c.izle) { const [san, oran, dx, dz] = c.izle, m = MOVES.find((q) => q.san === san), p = pose(TASLAR.find((q) => q.moves.includes(m)), clamp(t, m.launch, m.land - 1e-4)); x = lerp(x, p.x + dx, oran); z = lerp(z, p.z + dz, oran); }
  return { x, y, z, d, az, el, kay: c.kay, isik: c.isik, set: c.set, no };
}

// --- taşlar
export function buildPieces(fen) {
  const list = []; fen.split(' ')[0].split('/').forEach((row, i) => { let f = 0; for (const c of row) { if (/\d/.test(c)) { f += +c; continue; } list.push({ id: list.length, type: c.toLowerCase(), color: c === c.toLowerCase() ? 'b' : 'w', home: 'abcdefgh'[f] + (8 - i), moves: [], gone: null }); f++; } });
  const at = {}; list.forEach((p) => { at[p.home] = p; });
  MOVES.forEach((m) => { if (m.takes) at[m.takes].gone = m; const p = at[m.from]; delete at[m.from]; at[m.to] = p; p.moves.push(m); });
  return list;
}
const HGT = { p: 0.9, r: 0.98, n: 1.12, b: 1.21, q: 1.48, k: 1.69 };
export const heightOf = (p) => HGT[p.type];
const io = (u, a) => { const k = u ** a; return k / (k + (1 - u) ** a); };
// taşın o andaki yeri, yüksekliği, eğimi. lean: gidiş yönüne eğim (radyan), sway: iniş sonrası sönümlü sallanma
export function pose(p, s) {
  let sq = p.home, m = null; for (const k of p.moves) { if (s >= k.launch) m = k; if (s >= k.land) sq = k.to; }
  const B = XZ(sq); let out = { x: B.x, y: 0, z: B.z, lean: 0, dx: 0, dz: 1, air: false, speed: 0 };
  if (m) {
    const A = XZ(m.from), C = XZ(m.to), dx = C.x - A.x, dz = C.z - A.z, len = Math.hypot(dx, dz), dur = m.land - m.launch; out.dx = dx / len; out.dz = dz / len;
    if (s < m.land) {
      const u = (s - m.launch) / dur; let e, y, lean;
      if (m.style === 'leap') { e = io(u, 1.45); y = 1.3 * (4 * e * (1 - e)) ** 0.85; lean = -0.42 * Math.sin(Math.PI * clamp(u * 1.7)) * (1 - u) + 0.34 * Math.sin(Math.PI * clamp((u - 0.35) / 0.65)); }
      else if (m.style === 'strike') { e = u < 0.42 ? 0.10 * smooth(u, 0, 0.42) : 0.10 + 0.90 * ((u - 0.42) / 0.58) ** 1.7; y = (m.fast ? 0.45 : 0.62) * smooth(u, 0, 0.42) * (1 - ((clamp((u - 0.42) / 0.58)) ** 2.6)); lean = -0.24 * smooth(u, 0, 0.42) * (1 - smooth(u, 0.45, 0.7)) + 0.30 * smooth(u, 0.45, 0.75) * (1 - smooth(u, 0.9, 1)); }
      else if (m.style === 'sweep') { e = io(u, 2.3); y = 0.17 * smooth(u, 0, 0.16) * (1 - smooth(u, 0.86, 1)); lean = 0.24 * Math.sin(Math.PI * u) * (1 - u) * 1.6 - 0.2 * Math.sin(Math.PI * clamp((u - 0.55) / 0.45)); }
      else if (m.style === 'dive') { e = u < 0.34 ? 0.02 * smooth(u, 0, 0.34) : 0.02 + 0.98 * io((u - 0.34) / 0.66, 1.7); y = 1.25 * smooth(u, 0, 0.4) * (1 - clamp((u - 0.5) / 0.5) ** 2.8); lean = -0.2 * smooth(u, 0, 0.34) * (1 - smooth(u, 0.38, 0.55)) + 0.34 * smooth(u, 0.42, 0.66) * (1 - smooth(u, 0.86, 1)); }
      else { e = io(u, 1.9); y = 0.16 * Math.sin(Math.PI * u) ** 0.8; lean = 0.13 * Math.sin(Math.PI * u) * (1 - 1.7 * u); }
      out = { ...out, x: A.x + dx * e, y, z: A.z + dz * e, lean, air: true };
    } else { const a = s - m.land; out.lean = 0.085 * m.amp * Math.exp(-a * 7.5) * Math.sin(a * 27); out.y = 0.03 * m.amp * Math.exp(-a * 11) * Math.abs(Math.sin(a * 24)); }
  }
  return out;
}


const TASLAR = buildPieces(FEN);

// --- kare vurgusu: taşın tersi tonda; beyaz taşın altı koyu, siyah taşın altı açık. Kareler kıpırdamaz.
export const SQUARES = Array.from({ length: 64 }, (_, i) => 'hgfedcba'[i % 8] + (Math.floor(i / 8) + 1));
export function squares(s) { // {sq: [ton -1..1, çarpı]}
  const out = Object.fromEntries(SQUARES.map((q) => [q, [0, 0]]));
  MOVES.forEach((m, i) => { const n = MOVES[i + 1], son = n ? n.launch : 99, yon = m.side === 'b' ? 1 : -1, k = 1 - smooth(s, son, son + 0.15); if (k <= 0) return; const a = smooth(s, m.launch, m.launch + 0.1) * k, b = smooth(s, m.land - 0.03, m.land + 0.05) * k; if (a > 0) out[m.from][0] = 0.42 * yon * a; if (b > 0) out[m.to][0] = yon * b; });
  ['f2', 'h2'].forEach((q, i) => { out[q][1] = smooth(s, MATE.land + 0.25 + i * 0.1, MATE.land + 0.4 + i * 0.1); }); return out;
}
// h hattındaki ışık şeridi: [ön uç z, güç, yön]
export function hat(s) { const k = smooth(s, HAT.git - 0.05, HAT.git + 0.1) * (1 - smooth(s, 14.0, 14.1)); if (k > 0) return [lerp(3.6, -4.2, smooth(s, HAT.git, HAT.son)), k, 0]; const m = smooth(s, 17.4, 17.6); return [lerp(-4.2, 4.2, smooth(s, 17.4, KALE_ISIK + 0.1)), m, 1]; }
export const moveNo = (s) => { let n = 4; MOVES.forEach((m) => { if (s >= m.launch) n = m.no; }); return n; };
export const MOODS = [[-9, 'shock'], [1.98, 'excited'], [3.7, 'neutral'], [5.1, 'smug'], [7.1, 'smile'], [8.0, 'shock'], [8.6, 'smile'], [10.7, 'excited'], [12.2, 'smug'], [14.7, 'smug'], [16.45, 'excited'], [17.2, 'smile'], [19.0, 'excited']];
