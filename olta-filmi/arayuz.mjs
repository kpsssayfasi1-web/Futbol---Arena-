// 2B katman: tahtaya kakılan işaretler (oklar, kareler, koordinatlar) ve ekranın üstündeki altyazı, avantaj çubuğu, rozetler, son yazı.
import * as H from './hikaye.mjs';
const { clamp, smooth, smoother, lerp, XZ, FILES } = H, TAU = Math.PI * 2;
export const RENK = { sen: '#ffb52e', rakip: '#ff4d3d', koyu: '#0e1626', krem: '#fff6e6' };
const geri = (u) => { const c = 1.9; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2; };
const rgba = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;
const yuvar = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

// --- tahta yüzeyi (2048 px = 9,6 birim)
const S = 2048 / 9.6, P = (x, z) => [1024 + x * S, 1024 + z * S];
function yolKur(m) { // at için L, diğerleri düz
  const A = XZ(m.from), B = XZ(m.to), at = m.at; if (!at) return [A, B];
  const dx = B.x - A.x, dz = B.z - A.z, k = Math.abs(dx) > Math.abs(dz) ? { x: B.x, z: A.z } : { x: A.x, z: B.z }; return [A, k, B];
}
function parca(y, a, b) { // kırık çizginin a..b uzunluk aralığı
  const o = []; let l = 0; for (let i = 0; i < y.length - 1; i++) { const p = y[i], q = y[i + 1], d = Math.hypot(q.x - p.x, q.z - p.z), s = clamp((a - l) / d), e = clamp((b - l) / d); if (e > s) { if (!o.length) o.push({ x: lerp(p.x, q.x, s), z: lerp(p.z, q.z, s) }); o.push({ x: lerp(p.x, q.x, e), z: lerp(p.z, q.z, e) }); } l += d; } return o;
}
const boy = (y) => y.slice(1).reduce((s, q, i) => s + Math.hypot(q.x - y[i].x, q.z - y[i].z), 0);
function oku(c, y, u0, u1, renk, alfa, { kesik = 0, faz = 0, en = .15 } = {}) {
  const L = boy(y), bas = .42, a = bas + (L - bas - .10) * u0, b = bas + (L - bas - .10) * u1; if (b - a < .05 || alfa <= 0) return; const uc = Math.min(.42, b - a), p = parca(y, a, b - uc * .72); c.save(); c.globalAlpha = alfa; c.lineJoin = 'round'; c.lineCap = kesik ? 'round' : 'butt';
  const ciz = (r, w) => { if (p.length < 2) return; c.strokeStyle = r; c.lineWidth = w * S; c.beginPath(); p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...P(q.x, q.z))); c.stroke(); };
  const son = parca(y, Math.max(0, b - .02), b), t = son[son.length - 1], s0 = son[0], g = Math.atan2(t.z - s0.z, t.x - s0.x);
  const kafa = (r, e) => { c.save(); c.translate(...P(t.x, t.z)); c.rotate(g); c.fillStyle = r; c.beginPath(); const k = uc * S, w = .205 * S * (uc / .42); c.moveTo(e * 1.5, 0); c.lineTo(-k - e, -w - e); c.quadraticCurveTo(-k * .70, 0, -k - e, w + e); c.closePath(); c.fill(); c.restore(); };
  if (kesik) { c.setLineDash([.17 * S, .20 * S]); c.lineDashOffset = -faz * S; ciz('rgba(12,20,34,.55)', en + .05); ciz(renk, en); c.setLineDash([]); kafa('rgba(12,20,34,.55)', 5); kafa(renk, 0); }
  else { ciz('rgba(12,20,34,.55)', en + .055); kafa('rgba(12,20,34,.55)', 6); ciz(renk, en); kafa(renk, 0); ciz('rgba(255,255,255,.35)', .028); }
  c.restore();
}
function kose(c, x, z, renk, alfa, k, w = .05) { // karenin dört köşe ayracı
  const h = .445 * k, l = .17; c.save(); c.globalAlpha = alfa; c.strokeStyle = renk; c.lineWidth = w * S; c.lineCap = 'round'; c.lineJoin = 'round'; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.beginPath(); c.moveTo(...P(x + a * h, z + b * (h - l))); c.lineTo(...P(x + a * h, z + b * h)); c.lineTo(...P(x + a * (h - l), z + b * h)); c.stroke(); } c.restore();
}
function kare(c, x, z, renk, alfa, k = 1) { const r = .485 * k, [px, pz] = P(x - r, z - r); c.save(); c.globalAlpha = alfa; c.fillStyle = renk; c.beginPath(); c.roundRect(px, pz, 2 * r * S, 2 * r * S, .06 * S); c.fill(); c.restore(); }
export function tahtaCiz(cv, s) {
  const c = cv.getContext('2d'); c.clearRect(0, 0, 2048, 2048); c.fillStyle = '#f3e4c6'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 54px Poppins'; for (let i = 0; i < 8; i++) { const x = 3.5 - i, z = i - 3.5; for (const zz of [4.29, -4.29]) { c.globalAlpha = zz > 0 ? 1 - smooth(s, 60.5, 60.9) : 1; c.fillText(FILES[i], ...P(x, zz)); } c.globalAlpha = 1; for (const xx of [-4.29, 4.29]) c.fillText(String(i + 1), ...P(xx, z)); }
  H.MOVES.forEach((m, i) => { // son hamle: kalkış ayraçları, varış dolgusu; ok taşın önünde akar
    const n = H.MOVES[i + 1], bit = n ? n.launch - .42 : 99, k = 1 - smooth(s, bit, bit + .22), a = smooth(s, m.launch - .34, m.launch - .14); if (a * k <= 0) return; const A = XZ(m.from), B = XZ(m.to), r = RENK[m.kim], v = smooth(s, m.land - .10, m.land + .04);
    kare(c, A.x, A.z, r, .34 * a * k); kose(c, A.x, A.z, r, a * k, 1); const mat = m.san.endsWith('#');
    if (v < 1) kose(c, B.x, B.z, r, a * k * (1 - v), lerp(1.35, 1, smoother(s, m.launch - .34, m.launch)), .06); kare(c, B.x, B.z, r, (mat ? .95 : .82) * v * k, lerp(.8, 1, geri(clamp((s - m.land + .1) / .28))));
    const u = clamp((s - m.launch) / (m.land - m.launch)), cik = 1 - smooth(s, m.land + .25, m.land + .6); oku(c, yolKur({ ...m, at: m.san[0] === 'N' }), 0, smoother(s, m.launch - .30, m.launch + .10), r, .95 * a * cik * k, { en: .13 }); void u;
  });
  for (const [sq, kim, at, son, tur] of H.KARELER) { const k = smooth(s, at, at + .2) * (1 - smooth(s, son - .2, son)); if (k <= 0) continue; const q = XZ(sq), nb = .5 + .5 * Math.sin((s - at) * 6.2 - 1.5); if (tur === 'mat') { kare(c, q.x, q.z, '#e02a1f', k); kose(c, q.x, q.z, '#ffd9a0', k, 1); } else if (tur === 'kilit') { kare(c, q.x, q.z, RENK.sen, .72 * k); kose(c, q.x, q.z, '#fff0cf', k * .9, 1); } else { kare(c, q.x, q.z, RENK[kim], (.30 + .30 * nb) * k); kose(c, q.x, q.z, RENK[kim], k, lerp(1.12, 1, nb), .055); } }
  for (const o of H.OKLAR) { const k = smooth(s, o.at, o.at + .15) * (1 - smooth(s, o.son - .22, o.son)); if (k <= 0) continue; oku(c, yolKur(o), 0, smoother(s, o.at, o.at + .5), RENK[o.kim], k, { kesik: 1, faz: (s - o.at) * .9, en: .115 }); }
}

// --- rozet simgeleri: tek çizgi ailesi
function simge(c, ad, r) {
  c.lineWidth = r * .17; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); const k = r / 50, m = (x, y) => c.moveTo(x * k, y * k), l = (x, y) => c.lineTo(x * k, y * k), a = (x, y, q, b, e, t) => c.arc(x * k, y * k, q * k, b, e, t);
  if (ad === 'kanca') { a(6, -25, 5.5, 0, TAU); m(6, -19); l(6, 9); a(-7, 9, 13, 0, Math.PI); l(-20, 1); m(-20, 1); l(-10, 8); c.stroke(); }
  else if (ad === 'kalkan') { m(0, -27); c.quadraticCurveTo(12 * k, -18 * k, 23 * k, -18 * k); c.quadraticCurveTo(24 * k, 14 * k, 0, 27 * k); c.quadraticCurveTo(-24 * k, 14 * k, -23 * k, -18 * k); c.quadraticCurveTo(-12 * k, -18 * k, 0, -27 * k); m(-9, 0); l(-2, 8); l(11, -7); c.stroke(); }
  else if (ad === 'kapi') { m(2, -24); l(-20, -24); l(-20, 24); l(2, 24); m(-6, 0); l(24, 0); m(14, -11); l(25, 0); l(14, 11); c.stroke(); }
  else if (ad === 'kilit') { c.beginPath(); c.roundRect(-19 * k, -4 * k, 38 * k, 29 * k, 6 * k); c.fill(); c.beginPath(); a(0, -7, 12, Math.PI, 0); l(12, -3); m(-12, -7); l(-12, -3); c.stroke(); }
  else if (ad === '#') { c.beginPath(); m(-24, -14); l(-12, 2); l(0, -22); l(12, 2); l(24, -14); l(19, 17); l(-19, 17); c.closePath(); c.fill(); c.fillRect(-19 * k, 21 * k, 38 * k, 6 * k); }
  else { c.font = `800 ${r * 1.16}px Poppins`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ad, 0, r * .07); }
}
function rozet(c, x, y, r, ad, renk, u, v) { const k = geri(u) * (1 - v); if (k <= .01) return; c.save(); c.translate(x, y); c.scale(k, k); c.shadowColor = 'rgba(6,12,24,.45)'; c.shadowBlur = 22; c.shadowOffsetY = 8; c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.shadowColor = 'transparent'; const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, renk === RENK.sen ? '#ffc95a' : '#ff6a55'); g.addColorStop(1, renk === RENK.sen ? '#f39a12' : '#dc2f22'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * .885, 0, TAU); c.fill(); c.fillStyle = c.strokeStyle = renk === RENK.sen ? '#1b1406' : '#fff'; simge(c, ad, r); c.restore(); }
function minikTas(c, tur, x, y, h, koyu) { // hamle satırındaki küçük taş
  c.save(); c.translate(x, y); c.scale(h / 100, h / 100); c.fillStyle = koyu ? '#1a1f2e' : '#fff8ea'; c.strokeStyle = koyu ? '#ffb52e' : '#3b4658'; c.lineWidth = 8; c.lineJoin = 'round'; c.beginPath(); const p = { p: 'M-24 45 Q-26 34 -14 26 Q-6 10 -9 -6 L-15 -10 Q-10 -14 -9 -15 A18 18 0 1 1 9 -15 Q10 -14 15 -10 L9 -6 Q6 10 14 26 Q26 34 24 45 Z', n: 'M-26 45 Q-28 34 -20 28 Q-26 -10 -4 -36 L2 -48 L9 -34 Q28 -22 32 -4 Q30 8 20 6 Q12 2 4 6 Q14 18 18 28 Q26 34 26 45 Z', b: 'M-26 45 Q-28 34 -14 28 Q-8 14 -9 4 Q-22 -8 -14 -24 L-4 -40 A6 6 0 1 1 4 -40 L14 -24 Q22 -8 9 4 Q8 14 14 28 Q28 34 26 45 Z', r: 'M-28 45 L-28 34 L-17 28 L-15 -14 L-24 -22 L-24 -42 L-12 -42 L-12 -34 L-6 -34 L-6 -42 L6 -42 L6 -34 L12 -34 L12 -42 L24 -42 L24 -22 L15 -14 L17 28 L28 34 L28 45 Z', q: 'M-28 45 L-28 35 L-17 28 Q-14 6 -30 -30 L-16 -14 L-12 -40 L0 -18 L12 -40 L16 -14 L30 -30 Q14 6 17 28 L28 35 L28 45 Z', k: 'M-28 45 L-28 35 L-16 28 Q-14 10 -24 -14 Q-14 -26 -5 -20 L-5 -30 L-13 -30 L-13 -39 L-5 -39 L-5 -48 L5 -48 L5 -39 L13 -39 L13 -30 L5 -30 L5 -20 Q14 -26 24 -14 Q14 10 16 28 L28 35 L28 45 Z' }[tur]; const q = new Path2D(p); c.stroke(q); c.fill(q); c.restore();
}

let maskot, logo;
export async function yukle() {
  await Promise.all([['Poppins', '700', 'Poppins-Bold.ttf'], ['Poppins', '800', 'Poppins-ExtraBold.ttf'], ['Playfair', '900', 'playfair-display-latin-900-normal.woff2', 'U+0000-00FF, U+2000-206F'], ['Playfair', '900', 'playfair-display-latin-ext-900-normal.woff2', 'U+0100-02BA, U+1E00-1EFF']].map(async ([f, w, d, u]) => { const x = new FontFace(f, `url(yazi/${d})`, { weight: w, ...(u ? { unicodeRange: u } : {}) }); await x.load(); document.fonts.add(x); }));
  logo = new Image(); logo.src = 'yazi/logo.png'; await logo.decode(); maskot = window.CS;
}
// tek satırlık altyazı: sığdığı kadar kelime, söylenen kelime altın
function parcala(c, l) { const o = []; let p = [], w = 0; c.font = '800 50px Poppins'; const bos = 15; l.words.forEach((k, i) => { const g = c.measureText(k.w).width; if (p.length && (w + g > 560 || p.length >= 4 || /[.]$/.test(p[p.length - 1].w))) { o.push(p); p = []; w = 0; } p.push({ ...k, g }); w += g + bos; void i; }); if (p.length) o.push(p); return o; }
const onbellek = new Map();
function altyazi(c, t) {
  const i = H.LINES.findIndex((l, j) => t >= l.at - .08 && t < Math.min(l.at + l.sure + .22, H.LINES[j + 1]?.at - .08 || 99)); if (i < 0 || t > 59.8) return; const l = H.LINES[i], s = t - l.at; if (!onbellek.has(i)) onbellek.set(i, parcala(c, l)); const ps = onbellek.get(i); let n = 0; ps.forEach((p, j) => { if (s >= p[0].s - .07) n = j; }); const p = ps[n], u = clamp((s - p[0].s + .08) / .16), W = p.reduce((a, k) => a + k.g + 15, -15), x0 = 432 - W / 2, y = 236;
  c.save(); c.globalAlpha = Math.min(.8 + u, 1) * (1 - smooth(s, l.sure + .1, l.sure + .22)); c.translate(432, y); c.scale(lerp(.94, 1, geri(u)), lerp(.94, 1, geri(u))); c.translate(-432, -y); c.shadowColor = 'rgba(4,10,22,.42)'; c.shadowBlur = 34; c.shadowOffsetY = 12; c.fillStyle = 'rgba(12,20,36,.86)'; yuvar(c, x0 - 38, y - 48, W + 76, 96, 48); c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = 'rgba(255,214,140,.34)'; c.lineWidth = 2.5; c.stroke();
  c.font = '800 50px Poppins'; c.textBaseline = 'middle'; c.textAlign = 'left'; let x = x0; for (const k of p) { const simdi = s >= k.s - .04 && s < k.e + .05, soy = s >= k.s - .04, v = H.VURGU.test(k.w.replace(/[.,]/g, '')); c.fillStyle = simdi ? RENK.sen : soy ? (v ? '#ffd98c' : '#fff') : 'rgba(255,255,255,.42)'; c.fillText(k.w, x, y + 4); x += k.g + 15; } c.restore();
}
function maskotCiz(c, t, zarf) {
  let i = 0; H.RUH.forEach(([a], j) => { if (t >= a) i = j; }); const st = { mood: H.RUH[i][1], prevMood: H.RUH[Math.max(0, i - 1)][1], moodP: clamp((t - H.RUH[i][0]) / .28), t }, x = 936, y = 236, r = 96, f = maskot.mascotFace(st), z = zarf ? zarf[Math.floor(t * 60)] || 0 : 0, pop = Math.exp(-Math.max(0, t - H.RUH[i][0]) * 7) * .05;
  c.save(); c.translate(x, y); c.scale(1 + pop, 1 + pop); c.shadowColor = 'rgba(4,10,22,.45)'; c.shadowBlur = 34; c.shadowOffsetY = 12; c.fillStyle = '#ffd489'; c.beginPath(); c.arc(0, 0, r + 7, 0, TAU); c.fill(); c.shadowColor = 'transparent'; const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#2f5678'); g.addColorStop(1, '#13253c'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.clip(); c.scale(.80, .80); c.translate(-126, -134); const bob = Math.sin(t * 2.1) * 2 + Math.sin(t * 9) * z; maskot.drawBody(c, bob * .4); c.translate(126, 150 + bob); c.rotate(Math.sin(t * .9) * .03 + .03 * (f.smirk || 0)); c.translate(-126, -150); maskot.drawHead(c, f, z, st); c.restore();
}
function cubuk(c, s, t) { // avantaj çubuğu: altta sen (siyah), üstte rakip (beyaz)
  const d = H.degerlendir(s), x = 1014, y = 402, w = 26, h = 500, gor = smooth(t, .0, .3), b = h * d.dolu; c.save(); c.globalAlpha = gor * (1 - smooth(s, 59.3, 59.7)); if (s > 59.7) { c.restore(); return; } c.shadowColor = 'rgba(4,10,22,.4)'; c.shadowBlur = 20; c.fillStyle = '#10182a'; yuvar(c, x - 5, y - 5, w + 10, h + 10, 18); c.fill(); c.shadowColor = 'transparent'; yuvar(c, x, y, w, h, 13); c.save(); c.clip(); const g = c.createLinearGradient(0, y + b, 0, y + h); g.addColorStop(0, '#ffc552'); g.addColorStop(1, '#e98f10'); c.fillStyle = g; c.fillRect(x, y, w, h); c.fillStyle = '#fdf6e8'; c.fillRect(x, y, w, b); c.restore(); c.fillStyle = 'rgba(16,24,42,.35)'; c.fillRect(x, y + h / 2 - 1.5, w, 3);
  const mat = d.mat !== null, pop = 1 + .22 * Math.exp(-Math.max(0, d.yas) * 6); c.translate(x + w + 6, y + h + 52); c.font = `800 ${mat ? 42 : 34}px Poppins`; const tw = c.measureText(d.yazi).width; c.translate(-tw / 2 - 16, 0); c.scale(pop, pop); c.fillStyle = mat ? RENK.sen : 'rgba(12,20,36,.86)'; yuvar(c, -tw / 2 - 16, -32, tw + 32, 64, 32); c.fill(); c.fillStyle = mat ? '#1b1406' : '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(d.yazi, 0, 3); c.restore();
}
function hamleSatiri(c, s, t) { // altyazının altında: kim, hangi taş, hangi kare
  let i = -1; H.MOVES.forEach((m, j) => { if (s >= m.launch - .3) i = j; }); if (i < 0 || H.sariyor(t)) return; const m = H.MOVES[i], u = clamp((s - m.launch + .3) / .22), v = i === H.MOVES.length - 1 ? smooth(s, 58.6, 58.9) : 0; if (v >= 1) return; const y = 338, tur = { N: 'n', B: 'b', Q: 'q', O: 'k' }[m.san[0]] || 'p', ad = m.kim === 'sen' ? 'SEN' : 'RAKİP'; c.save(); c.globalAlpha = u * (1 - v); c.font = '800 24px Poppins'; c.letterSpacing = '3px'; const a = c.measureText(ad).width; c.letterSpacing = '0px'; c.font = '700 36px Poppins'; const b = c.measureText(m.ad).width, W = a + b + 116, x = 432 - W / 2 + (1 - geri(u)) * -30; c.shadowColor = 'rgba(4,10,22,.35)'; c.shadowBlur = 20; c.shadowOffsetY = 6; c.fillStyle = m.kim === 'sen' ? '#1a2234' : '#fff8ea'; yuvar(c, x, y - 33, W, 66, 33); c.fill(); c.shadowColor = 'transparent'; c.strokeStyle = RENK[m.kim]; c.lineWidth = 3.5; c.stroke(); minikTas(c, tur, x + 40, y - 1, 46, m.kim === 'sen'); c.textBaseline = 'middle'; c.textAlign = 'left'; c.font = '800 24px Poppins'; c.letterSpacing = '3px'; c.fillStyle = m.kim === 'sen' ? RENK.sen : '#d8382a'; c.fillText(ad, x + 72, y + 2); c.letterSpacing = '0px'; c.font = '700 36px Poppins'; c.fillStyle = m.kim === 'sen' ? '#fff' : '#1a2234'; c.fillText(m.ad, x + 72 + a + 14, y + 2); c.restore();
}
const buyuk = (c, m, x, y, px, dolgu, golge = .6) => { c.font = `900 ${px}px Playfair`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = `rgba(4,8,20,${golge})`; c.shadowBlur = px * .28; c.shadowOffsetY = px * .05; c.fillStyle = dolgu; c.fillText(m, x, y); c.shadowColor = 'transparent'; };
export function ustCiz(c, t, sahne, zarf) {
  const s = H.hikayeZamani(t), W = 1080, HH = 1920; c.clearRect(0, 0, W, HH);
  // yazı bölgesinin arkasında hafif karartma
  const g = c.createLinearGradient(0, 0, 0, 460); g.addColorStop(0, 'rgba(4,22,58,.34)'); g.addColorStop(1, 'rgba(4,22,58,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 460);
  if (!H.sariyor(t)) for (const r of H.ROZETLER) { const a = t < H.KES.sar || t >= H.KES.sabah ? 1 : 0; const u = clamp((s - r.at) / .26), v = smooth(s, r.son - .16, r.son); if (!a || u <= 0 || v >= 1) continue; const q = XZ(r.sq), kay = r.boy ? 0 : 0, [x, y] = sahne.ekran(q.x + kay, r.boy ? H.BOY[r.boy] + .10 : .02, q.z), [x2] = sahne.ekran(q.x + 1, .02, q.z), R = clamp(Math.abs(x2 - x) * .27, 34, 62); rozet(c, clamp(x + (r.boy ? R * .95 : 0), 110, 1010), y - (r.boy ? R * .55 : 0) + Math.sin(s * 3) * 2.5, R, r.simge, RENK[r.kim], u, v); }
  if (t > .02) cubuk(c, s, t); hamleSatiri(c, s, t); altyazi(c, t); maskotCiz(c, t, zarf);
  if (H.sariyor(t) || (t > H.KES.sar && t < 7.3)) { const u = smooth(t, 5.55, 5.8) * (1 - smooth(t, 7.0, 7.3)); c.save(); c.globalAlpha = u; buyuk(c, '10 hamle önce', W / 2, 1700, 100, '#fff6e2'); c.restore(); }
  if (s > 59.86) { const u = clamp((t - 59.88) / .34), k = lerp(1.7, 1, 1 - (1 - u) ** 4), ab = smooth(t, 61.0, 61.35); c.save(); c.globalAlpha = Math.min(1, u * 2.2); c.translate(W / 2, 520); c.scale(k, k); const al = c.createLinearGradient(0, -110, 0, 110); al.addColorStop(0, '#fff1c9'); al.addColorStop(.5, '#ffc24a'); al.addColorStop(1, '#e88b12'); buyuk(c, 'ŞAH MAT', 0, 0, 196, al, .75); c.restore();
    if (ab > 0) { c.save(); c.globalAlpha = ab; const y = 1560; c.translate(0, (1 - ab) * 24); const lw = 74, lh = lw * logo.height / logo.width; c.font = '800 58px Poppins'; const a = c.measureText('CHESS').width, b = c.measureText('LAB').width, x0 = W / 2 - (lw + 20 + a + b) / 2; c.shadowColor = 'rgba(4,8,20,.6)'; c.shadowBlur = 24; c.drawImage(logo, x0, y - lh / 2, lw, lh); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('CHESS', x0 + lw + 20, y + 4); c.fillStyle = RENK.sen; c.fillText('LAB', x0 + lw + 20 + a, y + 4); c.shadowBlur = 0; c.fillStyle = RENK.sen; yuvar(c, W / 2 - 130, y + 62, 260, 68, 34); c.fill(); c.fillStyle = '#1b1406'; c.font = '800 33px Poppins'; c.textAlign = 'center'; c.fillText('ABONE OL', W / 2, y + 99); c.restore(); } }
}
