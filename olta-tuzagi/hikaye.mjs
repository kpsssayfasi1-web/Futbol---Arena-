// "Olta Tuzağı", stüdyo filmi: hamleler, kurgu ve kamera. Her şey zamanın saf fonksiyonudur.
// Kural: açılış kancasından sonra tek çekim. Kamera hep siyahın arkasında, hamleler tek tek, her hamlenin adı duvarda.
// t = ekran zamanı, s = hikâye zamanı. Kanca, hikâyenin ilerisinden iki an gösterir.
export const T = 20;
export const FEN = 'r1bqkb1r/pppp1ppp/2n2n2/1B2p3/4P3/5N2/PPPP1PPP/RNBQ1RK1 b kq - 5 4';
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const XZ = (sq) => ({ x: 3.5 - 'abcdefgh'.indexOf(sq[0]), z: +sq[1] - 4.5 }); // siyahın gözünden: h solda, 8. yatay önde

const mv = (no, san, from, to, launch, land, extra = {}) => ({ no, san, from, to, launch, land, amp: 0.5, ...extra });
export const MOVES = [
  mv(4, 'Ng4', 'f6', 'g4', 4.42, 5.08, { side: 'b', style: 'leap', amp: 0.8 }),
  mv(5, 'h3', 'h2', 'h3', 7.36, 7.8, { side: 'w', style: 'push' }),
  mv(5, 'h5', 'h7', 'h5', 9.0, 9.5, { side: 'b', style: 'push' }),
  mv(6, 'hxg4', 'h3', 'g4', 10.95, 11.4, { side: 'w', style: 'strike', takes: 'g4', amp: 1 }),
  mv(6, 'hxg4', 'h5', 'g4', 12.6, 13.08, { side: 'b', style: 'strike', takes: 'g4', amp: 0.85 }),
  mv(7, 'Ne1', 'f3', 'e1', 17.0, 17.56, { side: 'w', style: 'leap', amp: 0.45 }),
  mv(7, 'Qh4', 'd8', 'h4', 18.3, 19.0, { side: 'b', style: 'sweep', amp: 0.8 }),
  // demonun bittiği yerden sonrası: yalnızca kancadaki mat konumunu kurar
  mv(8, 'f4', 'f2', 'f4', 30, 30.4, { side: 'w', style: 'push' }),
  mv(8, 'g3', 'g4', 'g3', 31, 31.4, { side: 'b', style: 'push' }),
  mv(9, 'Qh5', 'd1', 'h5', 32, 32.5, { side: 'w', style: 'sweep' }),
  mv(9, 'Qxh5', 'h4', 'h5', 33, 33.4, { side: 'b', style: 'strike', takes: 'h5' }),
  mv(10, 'Bxc6', 'b5', 'c6', 34, 34.4, { side: 'w', style: 'strike', takes: 'c6' }),
  mv(10, 'Qh1#', 'h5', 'h1', 35.4, 36.0, { side: 'b', style: 'dive', amp: 1.25, mate: true }),
];
export const MATE = MOVES[MOVES.length - 1];

export const KESME = { mat: 1.9, basa: 3.5 };
export function storyTime(t) {
  if (t < KESME.mat) return 11.07 + (t < 0.62 ? t : 0.62 + 0.5 * (1 - Math.exp(-(t - 0.62) / 0.5)));
  if (t < KESME.basa) return 35.5 + (t - KESME.mat) * 0.94;
  return t;
}
// kırıklar: kancada ağır çekim; hikâyede hemen dağılır ki tahta okunur kalsın
export const debrisAge = (m, s, agir) => { const a = s - m.land; return a < 0.07 ? a : 0.07 + (a - 0.07) * (agir ? 0.42 : 1.0); };
export const HAT = { kale: 13.75, git: 14.2, son: 15.1 }; // h hattına düşen ışık

const L = (at, file, from, len, words) => ({ at, src: [file, from, len], words });
export const LINES = [
  L(0.04, '01.mp3', 0, 3.44, [['Rakip', 0, 0.48], ['bedava', 0.48, 0.94], ['bir', 0.94, 1.14], ['at', 1.14, 1.28], ['alıyor,', 1.28, 1.82], ['onuncu', 2.0, 2.34], ['hamlede', 2.34, 2.76], ['mat', 2.76, 2.94], ['oluyor.', 2.94, 3.42]]),
  L(4.0, '04.mp3', 0, 2.88, [['Atın', 0, 0.44], ['öne', 0.44, 0.7], ['atlıyor.', 0.7, 1.1], ['Bu,', 1.4, 1.64], ['oltanın', 1.64, 2.12], ['ucundaki', 2.12, 2.64], ['yem.', 2.64, 2.84]]),
  L(6.96, '05.mp3', 0, 1.74, [['Rakip', 0, 0.46], ['piyonuyla', 0.46, 0.94], ['atını', 0.94, 1.26], ['kovalıyor.', 1.26, 1.68]]),
  L(8.78, '06.mp3', 1.2, 1.8, [['Kenar', 0.08, 0.34], ['piyonun', 0.34, 0.62], ['ilerleyip', 0.62, 1.18], ['onu', 1.18, 1.38], ['koruyor.', 1.38, 1.7]]),
  L(10.68, '07.mp3', 0, 1.4, [['Rakip', 0, 0.5], ['yemi', 0.5, 0.72], ['yutuyor.', 0.72, 1.32]]),
  L(12.24, '08.mp3', 0, 3.46, [['Piyonunla', 0, 0.6], ['geri', 0.6, 0.84], ['alıyorsun', 0.84, 1.3], ['ve', 1.3, 1.66], ['kalenin', 1.66, 2.1], ['önü', 2.1, 2.5], ['bir', 2.5, 2.72], ['anda', 2.72, 2.9], ['açılıyor.', 2.9, 3.42]]),
  L(15.74, '09.mp3', 0.5, 2.1, [['Rakibin', 0.02, 0.44], ['atı', 0.44, 0.7], ['tehlikede.', 0.7, 1.18], ['Geri', 1.42, 1.74], ['çekiliyor.', 1.74, 2.08]]),
  L(17.96, '10.mp3', 0, 1.82, [['Vezirin', 0, 0.7], ['açılan', 0.7, 1.06], ['hatta', 1.06, 1.28], ['iniyor.', 1.28, 1.76]]),
];

// duvardaki söz: hamlenin adı. kim: hamleyi oynayan taraf
const S = (at, son, soz, kim = null) => ({ at, son, soz, kim });
export const SOZLER = [
  S(-1, 1.9, 'BEDAVA AT'), S(1.9, 3.5, '10. HAMLE: MAT'), S(3.5, 4.3, '6 HAMLE ÖNCE'),
  S(4.3, 6.42, 'AT g4', 'sen'), S(6.42, 7.1, 'YEM'), S(7.1, 8.74, 'PİYON h3', 'rakip'), S(8.74, 10.62, 'PİYON h5', 'sen'),
  S(10.62, 11.42, 'PİYON g4', 'rakip'), S(11.42, 12.24, 'HATA ??', 'rakip'), S(12.24, 14.2, 'PİYON g4', 'sen'), S(14.2, 15.74, 'AÇIK HAT'), S(15.74, 16.72, 'AT TEHLİKEDE'),
  S(16.72, 17.92, 'AT e1', 'rakip'), S(17.92, 19.3, 'VEZİR h4', 'sen'), S(19.3, 99, 'MAT TEHDİDİ'),
];
// fikir anlatılırken yalnızca ilgili kareler aydınlık kalır
export const ODAK = [
  { at: 5.6, son: 6.95, kare: ['g4'] }, { at: 7.95, son: 8.75, kare: ['h3', 'g4'] }, { at: 9.65, son: 10.6, kare: ['h5', 'g4'] },
  { at: 13.9, son: 15.68, kare: ['h8', 'h7', 'h6', 'h5', 'h4', 'h3', 'h2', 'h1', 'g1'] }, { at: 15.84, son: 16.75, kare: ['g4', 'f3'] }, { at: 19.15, son: 25, kare: ['h4', 'h3', 'h2', 'h1', 'g1'] },
];
export const TITRE = [{ kare: 'g4', at: 7.95, son: 8.7 }, { kare: 'f3', at: 15.95, son: 16.7 }, { kare: 'g1', at: 19.2, son: 20.2 }]; // tehdit altındaki taş ürperir

// --- setler: fon, açık kare, koyu kare, kenar
export const SETLER = {
  kirmizi: ['#c92c1b', '#e2998a', '#a83422', '#5e0d08'], bordo: ['#8a0f1c', '#cb8583', '#7e2530', '#2c0307'],
  zumrut: ['#0b5c46', '#9cc4ab', '#2f7d61', '#03241b'],
};
const C = (at, set, yol, ek = {}) => ({ at, set, yol, kay: 0.29, isik: 128, isikEl: 0.72, ...ek });
// yol: [zaman, x, y, z, uzaklık, yön, yükseklik açısı]; yön 0 = siyahın arkası
export const CEKIM = [
  C(0, 'kirmizi', [[0, -2.2, 0.4, -0.5, 14.5, 10, 30], [1.9, -2.3, 0.45, -0.5, 12.6, 15, 28]]),
  C(KESME.mat, 'bordo', [[1.9, -2.5, 0.5, -2.6, 14.5, 6, 28], [3.5, -2.6, 0.5, -2.6, 12.4, 11, 26]]),
  C(KESME.basa, 'zumrut', [
    [3.5, 0, 0, 0, 37.5, -3, 53], [4.4, 0, 0, 0, 37, -2, 53], [5.2, -0.4, 0, 0, 35, -1, 52], [6.2, -1.3, 0, 0, 29.4, 0, 51], [7.0, -1.3, 0, 0, 29, 1, 51],
    [7.9, -1.3, 0, 0, 29.4, 1.5, 51], [9.0, -1.3, 0, 0, 29.8, 2, 51], [10.6, -1.3, 0, 0, 29, 2.5, 51], [11.5, -1.4, 0, 0.1, 28.9, 3, 50.5], [12.5, -1.4, 0, 0.1, 29, 3, 50.5],
    [13.2, -1.3, 0, 0, 29, 2, 51], [14.2, -0.9, 0, 0, 32, 0, 52], [15.6, -0.8, 0, 0, 31.5, -1, 52], [16.9, -0.7, 0, 0, 31, -2, 52], [18.2, -0.6, 0, 0, 32, -2, 52], [19.1, -0.8, 0, 0, 31.5, -1, 52], [20, -0.9, 0, 0, 30.4, 0, 52]], { kay: 0.17, isikEl: 0.95 }),
];
export const cekimNo = (t) => { let k = 0; CEKIM.forEach((c, i) => { if (c.at <= t + 1e-9) k = i; }); return k; };
// anahtar kareler arasında durmadan akan yumuşak eğri (monoton Hermite: hedefi aşıp geri dönmez)
function egri(yol, t, j) {
  const n = yol.length, u = clamp(t, yol[0][0], yol[n - 1][0]); let i = 0; while (i < n - 2 && u > yol[i + 1][0]) i++;
  const es = (k) => (yol[k + 1][j] - yol[k][j]) / (yol[k + 1][0] - yol[k][0]), tg = (k) => { if (k <= 0) return es(0) * 0.5; if (k >= n - 1) return es(n - 2) * 0.5; const a = es(k - 1), b = es(k); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  const h = yol[i + 1][0] - yol[i][0], x = (u - yol[i][0]) / h, x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * yol[i][j] + (x3 - 2 * x2 + x) * h * tg(i) + (3 * x2 - 2 * x3) * yol[i + 1][j] + (x3 - x2) * h * tg(i + 1);
}
export function kamera(t, no = cekimNo(t)) {
  const c = CEKIM[no], [x, y, z, d, az, el] = [1, 2, 3, 4, 5, 6].map((j) => egri(c.yol, t, j)); return { x, y, z, d, az, el, kay: c.kay, isik: c.isik, isikEl: c.isikEl, set: c.set, no };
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
  if (!out.air) TITRE.forEach((q) => { if (q.kare !== sq || s < q.at || s > q.son) return; const k = Math.sin(Math.PI * clamp((s - q.at) / (q.son - q.at))) ** 0.6; out.x += 0.034 * k * Math.sin((s - q.at) * 62); out.lean += 0.022 * k * Math.sin((s - q.at) * 62 + 0.8); });
  return out;
}

// --- kare vurgusu: kalkış ve varış altın rengi. Hedef kare, taş inmeden önce ince çerçeveyle belli olur. Kareler kıpırdamaz.
export const SQUARES = Array.from({ length: 64 }, (_, i) => 'hgfedcba'[i % 8] + (Math.floor(i / 8) + 1));
export function squares(s) { // {sq: [altın 0..1, odak 0..1, çerçeve 0..1]}
  const out = Object.fromEntries(SQUARES.map((q) => [q, [0, 0, 0]]));
  MOVES.forEach((m, i) => { const n = MOVES[i + 1], son = n ? n.launch - 0.32 : 99, k = 1 - smooth(s, son, son + 0.12); if (k <= 0) return; const a = smooth(s, m.launch - 0.28, m.launch - 0.16) * k, c = smooth(s, m.launch - 0.14, m.launch - 0.02) * (1 - smooth(s, m.land, m.land + 0.1)), b = smooth(s, m.land - 0.04, m.land + 0.04) * k; out[m.from][0] = Math.max(out[m.from][0], 0.55 * a); out[m.to][0] = Math.max(out[m.to][0], b); out[m.to][2] = Math.max(out[m.to][2], c); });
  ODAK.forEach((o) => { const k = odakGucu(o, s); if (k > 0) o.kare.forEach((q) => { out[q][1] = 1; }); }); return out;
}
const odakGucu = (o, s) => smooth(s, o.at, o.at + 0.25) * (1 - smooth(s, o.son - 0.2, o.son));
export const kis = (s) => Math.max(0, ...ODAK.map((o) => odakGucu(o, s))); // odak dışının kararması
export function hat(s) { const k = smooth(s, HAT.git - 0.05, HAT.git + 0.1) * (s < 25 ? 1 - 0.6 * smooth(s, 15.6, 15.9) + 0.6 * smooth(s, 19.15, 19.35) : 0); return [lerp(3.6, -4.2, smooth(s, HAT.git, HAT.son)), k, 0]; } // [ön uç z, güç, yön]
export const moveNo = (s) => { let n = 4; MOVES.forEach((m) => { if (s >= m.launch) n = m.no; }); return n; };
export const MOODS = [[-9, 'shock'], [1.9, 'excited'], [3.6, 'neutral'], [5.6, 'smug'], [7.1, 'worried'], [8.9, 'smile'], [11.4, 'shock'], [12.4, 'smile'], [14.2, 'excited'], [16.0, 'smug'], [18.2, 'excited']];
