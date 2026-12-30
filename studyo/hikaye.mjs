// Veri ve saf fonksiyonlar: hamleler, nedenler, kamera yolu. Dikey (Shorts) ve yatay (uzun video) aynı veriyi, ayrı kamerayı kullanır.
const oku = async (ad) => (globalThis.window ? (await fetch(ad)).json() : JSON.parse((await import('node:fs')).readFileSync(new URL(ad, import.meta.url))));
export const ANLATIM = await oku('./anlatim.json'), FPS = 60, T = 16.9, PERDE = 5.95, DIZIL = 0.95; // PERDE: taşlar başlangıç yerlerine süzülür (DIZIL sn), kamera kesmez
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
export const yumusak = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const XZ = (k) => ({ x: 'hgfedcba'.indexOf(k[0]) - 3.5, z: +k[1] - 4.5 }); // siyahın gözünden
export const PERDELER = [{ bas: -9, fen: 'r2qk2r/ppp2p1p/6p1/3Ppb2/1Q1n4/3P4/PPP2PPP/RNB1K1NR b KQkq - 0 10' }, { bas: PERDE, fen: 'rnbqkbnr/pppp1ppp/8/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR b KQkq - 1 2' }];
const SURE = { 'Nxc2+': [0.1, 0.78], Nc6: [7.3, 7.96], Qh5: [8.42, 9.16], g6: [14.4, 14.92] }; // [kalkış, iniş]
export const HAMLELER = (await oku('./hamle.json')).filter((h) => SURE[h.san] && h.kalk < T).map((h) => ({ ...h, kalk: SURE[h.san][0], in: SURE[h.san][1] }));
// stüdyonun rengi: [fon, açık kare, koyu kare, kenar, son hamle karesi]. Yeşil: senin anın, mavi: sakin oyun, safran: tehlike. Kırmızı ve mavi yalnız oklarda kalır.
export const SETLER = { zumrut: ['#0c7758', '#8fcdb1', '#176a4f', '#03291f', '#d9f7e8'], kobalt: ['#1c45bd', '#93aaf0', '#2443a0', '#07153f', '#dfe8ff'], safran: ['#e39a1c', '#f3d29a', '#b4701a', '#7d4606', '#fff3d6'] };
export const RENKLER = [[-9, 'zumrut'], [PERDE, 'kobalt'], [9.1, 'safran'], [14.9, 'zumrut']];
export const renkGecisi = (t) => { const i = RENKLER.findLastIndex((r) => r[0] <= t), [a, ad] = RENKLER[i]; return [RENKLER[Math.max(0, i - 1)][1], ad, i ? yumusak(t, a, a + (a === PERDE ? 0.6 : 0.3)) : 1]; };
export const TEPKI = [[1.6, 'e1', 'c2', 'cekil'], [2.8, 'b4', 'c2', 'cekil'], [9.75, 'h5', 'f7', 'yaklas'], [10.15, 'c4', 'f7', 'yaklas'], [11.0, 'e8', 'f7', 'yaklas'], [15.2, 'h5', 'g6', 'cekil'], [15.65, 'h7', 'g6', 'yaklas']].map(([at, kare, hedef, tur]) => ({ at, kare, hedef, tur }));
export const OKLAR = [[1.55, 5.75, 'sal', 'c2', 'e1'], [2.76, 5.75, 'sal', 'c2', 'b4'], [9.75, 14.2, 'sal', 'h5', 'f7'], [10.15, 14.2, 'sal', 'c4', 'f7'], [11.0, 14.2, 'koru', 'e8', 'f7'], [15.15, 99, 'sal', 'g6', 'h5'], [15.6, 99, 'koru', 'h7', 'g6']].map(([bas, son, tur, a, b]) => ({ bas, son, tur, a, b }));
export const ETIKETLER = [[1.6, 5.75, 'e1', 'ŞAH', 'sal'], [2.8, 5.75, 'b4', 'VEZİR DÜŞÜYOR', 'sal'], [9.85, 14.2, 'h5', 'SALDIRIYOR', 'sal'], [10.25, 14.2, 'c4', 'SALDIRIYOR', 'sal'], [11.1, 14.2, 'e8', 'TEK KORUYAN', 'koru'], [15.2, 99, 'h5', 'KAÇMALI', 'sal'], [15.65, 99, 'h7', 'KORUYOR', 'koru']];
export const HESAP = [
  { bas: 2.1, son: 5.8, baslik: 'NEDEN AT c2?', satir: [[2.2, 'sal', 'Şaha saldırıyor'], [2.76, 'sal', 'Vezire de saldırıyor']] },
  { bas: 9.7, son: 14.2, baslik: 'f7 PİYONU', sal: [[9.85, 'wQ'], [10.25, 'wB']], koru: [[11.1, 'bK']] },
  { bas: 15.1, son: 99, baslik: 'NEDEN PİYON g6?', satir: [[15.15, 'sal', 'Vezire saldırıyor'], [15.6, 'koru', 'h7 piyonu onu koruyor']] },
];
export const ODAK = [[1.5, 5.8, ['c2', 'e1', 'b4']], [9.75, 14.2, ['h5', 'c4', 'f7', 'e8']], [15.1, 99, ['g6', 'h5', 'h7']]];
export const odak = (t) => ODAK.reduce((q, [a, b, k]) => { const g = Math.min(yumusak(t, a, a + 0.5), 1 - yumusak(t, b - 0.4, b)); return g > q[0] ? [g, k] : q; }, [0, []]);
export const RUH = [[0, 'smug'], [4.1, 'smile'], [6.3, 'neutral'], [9.4, 'worried'], [12.3, 'shock'], [14.5, 'smug']];
export const BOLUM = [[0, 'KANCA'], [PERDE, 'ÇOBAN MATI']];

// --- taşlar
export const perdeNo = (t) => (t >= PERDE ? 1 : 0);
export const MOVES = HAMLELER.map((h) => ({ from: h.a, to: h.b, san: h.san, launch: h.kalk, land: h.in, takes: h.san.includes('x') ? h.b : null, temas: h.san.includes('x') ? 0.07 : 0, amp: h.san.includes('x') ? 1 : 0.6, perde: perdeNo(h.kalk) }));
const HGT = { p: 0.8, r: 0.98, n: 1.12, b: 1.36, q: 1.48, k: 1.69 };
export const heightOf = (p) => HGT[p.type];
export const gidis = (m) => m.land - m.temas; // iki gövde değdiği anda alınan taş kırılır
export const debrisAge = (m, s) => { const a = s - gidis(m); return a < 0.06 ? a : 0.06 + (a - 0.06) * 0.62; };
function diz(perde) {
  const liste = [], yer = {}; PERDELER[perde].fen.split(' ')[0].split('/').forEach((r, i) => { let f = 0; for (const c of r) { if (/\d/.test(c)) { f += +c; continue; } const k = 'abcdefgh'[f++] + (8 - i), p = { type: c.toLowerCase(), color: c === c.toLowerCase() ? 'b' : 'w', home: k, moves: [], perde, gone: null, dizil: null }; liste.push(p); yer[k] = p; } });
  MOVES.filter((m) => m.perde === perde).forEach((m) => { const p = yer[m.from]; if (yer[m.to]) yer[m.to].gone = m; delete yer[m.from]; yer[m.to] = p; p.moves.push(m); }); return liste;
}
// başa dönüş: eski tahtadaki her taş yeni yerine süzülür; tahtada karşılığı olmayan taş tahtanın içinden yükselir
export function taslarKur(perde) {
  const liste = diz(perde); if (!perde) return liste; const eski = diz(0).filter((p) => !p.gone).map((p) => ({ p, k: squareAt(p, PERDE) })), ciftler = [];
  liste.forEach((p) => eski.forEach((e) => { if (e.p.type === p.type && e.p.color === p.color) { const A = XZ(e.k), B = XZ(p.home); ciftler.push({ p, e, d: Math.hypot(A.x - B.x, A.z - B.z) }); } })); ciftler.sort((a, b) => a.d - b.d).forEach(({ p, e, d }) => { if (p.dizil || e.alindi) return; e.alindi = true; p.dizil = { from: e.k, d }; }); liste.forEach((p) => { p.dizil ??= { from: null }; }); return liste;
}
export const squareAt = (p, s) => p.moves.reduce((q, m) => (s >= m.land ? m.to : q), p.home);
// Taş, başından tutulup taşınır: el en kısa yoldan yumuşakça hızlanıp yavaşlar, taban geriden gelir (sarkaç), inişte dikleşip ağırlığıyla oturur
const yol = (u) => u * u * u * (10 - 15 * u + 6 * u * u), ivme = (u) => (60 * u - 180 * u * u + 120 * u * u * u) / 5.77;
function tasi(p, A, C, u, yuksek, egim) {
  const L = Math.hypot(C.x - A.x, C.z - A.z) || 1, dx = (C.x - A.x) / L, dz = (C.z - A.z) / L, at = p.type === 'n', v = clamp((u - 0.1) / 0.84) ** 0.88, e = yol(v), kalk = yumusak(u, 0, 0.3), inis = 1 - clamp((u - 0.7) / 0.3) ** 2.6, y = at ? yuksek * Math.sin(Math.PI * clamp(u * 0.5 / 0.46 * (u < 0.46 ? 1 : 0) + (u >= 0.46 ? 0.5 + 0.5 * ((u - 0.46) / 0.54) ** 1.35 : 0))) ** 0.85 : yuksek * kalk * inis;
  const lean = egim * ivme(clamp(v - 0.05)) * yumusak(u, 0.04, 0.2) * (1 - yumusak(u, 0.84, 0.985)), h = heightOf(p) * 0.85;
  return { x: A.x + dx * L * e - dx * Math.sin(lean) * h, y: y + h * (1 - Math.cos(lean)), z: A.z + dz * L * e - dz * Math.sin(lean) * h, lean, dx, dz, yaw: 0, air: true };
}
export function pose(p, s) {
  const dur = (k) => ({ ...XZ(k), y: 0, lean: 0, dx: 0, dz: 1, yaw: 0, air: false });
  if (p.dizil && s < PERDE + DIZIL) { const B = XZ(p.home), t0 = PERDE + 0.05 * Math.abs(B.x) * 0.6, u = clamp((s - t0) / (DIZIL - 0.12)); if (!p.dizil.from) { const e = 1 - (1 - u) ** 3; return { ...dur(p.home), y: -(heightOf(p) + 0.03) * (1 - e), air: u < 1 }; } if (p.dizil.from === p.home || u >= 1) return dur(p.home); return tasi(p, XZ(p.dizil.from), B, u, p.type === 'n' ? 1.0 : 0.5 + 0.12 * p.dizil.d, 0.26); }
  const m = p.moves.findLast((k) => s >= k.launch); if (!m || s >= m.land) return dur(squareAt(p, s)); const A = XZ(m.from), C = XZ(m.to), L = Math.hypot(C.x - A.x, C.z - A.z);
  return tasi(p, A, C, (s - m.launch) / (m.land - m.launch), p.type === 'n' ? 1.35 : 0.3 + 0.045 * L, 0.24 + 0.03 * Math.min(L, 5));
}
export const SQUARES = Array.from({ length: 64 }, (_, i) => 'hgfedcba'[i % 8] + (Math.floor(i / 8) + 1));
export function kareler(t) { // {kare: [son hamle 0..1, odak 0..1, çerçeve, kapalı]}
  const out = Object.fromEntries(SQUARES.map((q) => [q, [0, 0, 0, 0]])), m = MOVES.findLast((h) => h.perde === perdeNo(t) && t >= h.launch); if (m) { out[m.from][0] = 0.42 * yumusak(t, m.launch, m.launch + 0.15); out[m.to][0] = 0.8 * yumusak(t, m.land - 0.08, m.land + 0.06); }
  const sil = t < PERDE ? 1 - yumusak(t, PERDE - 0.25, PERDE) : 1; Object.values(out).forEach((v) => { v[0] *= sil; }); odak(t)[1].forEach((k) => { out[k][1] = 1; }); return out;
}

// --- kamera. Anahtar: [an, 'tahta', yön, yükseklik] tahtanın tamamını kadraja oturtur; [an, x, y, z, uzaklık, yön, yükseklik, dikey kaydırma, diyafram] serbest çekim
const RAD = Math.PI / 180;
export const KADRAJ = {
  dikey: { W: 1080, H: 1920, gorus: 28, kutu: [30, 372, 1050, 1384], yol: [
    [0, 1.0, 0.7, -1.0, 9.2, -34, 15, -0.12, 1], [0.8, 1.35, 0.6, -2.1, 8.8, -25, 21, -0.1, 1], [2.5, 'tahta', -8, 50], [5.8, 'tahta', 3, 53],
    [7.35, 1.3, 0.6, 1.1, 13, 24, 27, -0.1, 0.7], [9.35, 'tahta', 9, 50], [12.2, 'tahta', 2, 54], [14.2, 'tahta', -4, 54], [17, 'tahta', -11, 50]] },
  yatay: { W: 1920, H: 1080, gorus: 24, kutu: [540, 150, 1590, 1056], yol: [
    [0, 0.8, 0.7, -1.0, 11, -36, 13, -0.2, 1], [0.8, 1.2, 0.6, -2.0, 10.4, -27, 19, -0.16, 1], [2.5, 'tahta', -10, 45], [5.8, 'tahta', 3, 49],
    [7.35, 1.0, 0.6, 1.0, 15.5, 27, 24, -0.12, 0.7], [9.35, 'tahta', 11, 45], [12.2, 'tahta', 3, 49], [14.2, 'tahta', -4, 49], [17, 'tahta', -12, 45]] },
};
export function izdusum(K, p, x, y, z) { const EN = Math.tan(K.gorus / 2 * RAD), a = p.az * RAD, e = p.el * RAD, X = x - p.x, Y = y - p.y, Z = z - p.z, sa = Math.sin(a), ca = Math.cos(a), se = Math.sin(e), ce = Math.cos(e), s = X * ca - Z * sa, g = X * sa * ce + Y * se + Z * ca * ce, u = -X * sa * se + Y * ce - Z * ca * se, w = p.d - g; return [K.W / 2 + ((s / (w * EN)) * (K.H / K.W) + (p.kx ?? 0)) * K.W / 2, K.H / 2 - (u / (w * EN) + p.kay) * K.H / 2]; }
const SINIR = [-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [[a * 4.35, 0, b * 4.35], [a * 3.5, 1.0, b * 3.5]])).concat([[0.5, 1.72, -3.5]]);
function oturt(K, az, el) { const [x0, y0, x1, y1] = K.kutu; let lo = 8, hi = 70, kutu; const olc = (d) => { const q = SINIR.map((n) => izdusum(K, { x: 0, y: 0, z: 0, d, az, el, kay: 0 }, ...n)), X = q.map((n) => n[0]), Y = q.map((n) => n[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; }; for (let i = 0; i < 30; i++) { const d = (lo + hi) / 2; kutu = olc(d); if (kutu[2] - kutu[0] > x1 - x0 || kutu[3] - kutu[1] > y1 - y0) lo = d; else hi = d; } kutu = olc(hi); return [0, 0, 0, hi, az, el, ((kutu[1] + kutu[3]) / 2 - (y0 + y1) / 2) * 2 / K.H, 0, ((x0 + x1) / 2 - (kutu[0] + kutu[2]) / 2) * 2 / K.W]; }
const YOL = Object.fromEntries(Object.entries(KADRAJ).map(([ad, K]) => [ad, K.yol.map(([t, ...q]) => [t, ...(q[0] === 'tahta' ? oturt(K, q[1], q[2]) : [...q, 0])].map((v, j) => (j === 4 ? Math.log(v) : v)))]));
function egri(yol, t, j) { // monoton Hermite: hedefi aşmaz, durmadan akar
  const n = yol.length, u = clamp(t, yol[0][0], yol[n - 1][0]); let i = 0; while (i < n - 2 && u > yol[i + 1][0]) i++;
  const es = (k) => (yol[k + 1][j] - yol[k][j]) / (yol[k + 1][0] - yol[k][0]), tg = (k) => { if (k <= 0) return es(0) * 0.6; if (k >= n - 1) return es(n - 2) * 0.6; const a = es(k - 1), b = es(k); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  const h = yol[i + 1][0] - yol[i][0], x = (u - yol[i][0]) / h, x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * yol[i][j] + (x3 - 2 * x2 + x) * h * tg(i) + (3 * x2 - 2 * x3) * yol[i + 1][j] + (x3 - x2) * h * tg(i + 1);
}
export function kamera(ad, t) { const yol = YOL[ad], [x, y, z, ld, az, el, kay, ap, kx] = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((j) => egri(yol, t, j)); return { x, y, z, d: Math.exp(ld), az, el, kay, ap, kx }; }
export function goz(p) { const a = p.az * RAD, e = p.el * RAD; return [p.x + p.d * Math.sin(a) * Math.cos(e), p.y + p.d * Math.sin(e), p.z + p.d * Math.cos(a) * Math.cos(e)]; }
export const smooth = yumusak;
