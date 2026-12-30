// "Çoban avı"ndan 10 saniye: Vh5 iki taşla f7'ye saldırır, tek koruyan şahtır; g6 veziri kovalar. Üç stil de aynı veriyi kullanır.
const oku = async (ad) => (globalThis.window ? (await fetch(ad)).json() : JSON.parse((await import('node:fs')).readFileSync(new URL(ad, import.meta.url))));
export const ANLATIM = await oku('./anlatim.json'), BAS = 6.34, SON = 16.75, FPS = 30, T = SON - BAS;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
export const yumusak = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const XZ = (k) => ({ x: 'hgfedcba'.indexOf(k[0]) - 3.5, z: +k[1] - 4.5 }); // siyahın gözünden
export const FEN = 'rnbqkbnr/pppp1ppp/8/4p3/2B1P3/8/PPPP1PPP/RNBQK1NR b KQkq - 1 2';
export const HAMLELER = (await oku('./hamle.json')).filter((h) => h.kalk > BAS && h.kalk < SON);
// duvardaki dev söz: [an, söz, kimin anı]
export const DUVAR = [[BAS, 'ÇOBAN MATI', 'sakin'], [8.5, 'VEZİR h5', 'tehdit'], [12.35, 'MATA 1 HAMLE', 'tehdit'], [14.45, 'PİYON g6', 'cevap']];
// oklar: rengi "saldırı" ya da "koruma"
export const OKLAR = [[7.95, 8.4, 'koru', 'c6', 'e5'], [9.75, 14.3, 'sal', 'h5', 'f7'], [10.15, 14.3, 'sal', 'c4', 'f7'], [11.0, 14.3, 'koru', 'e8', 'f7'], [15.05, 99, 'sal', 'g6', 'h5'], [15.55, 99, 'koru', 'h7', 'g6']].map(([bas, son, tur, a, b]) => ({ bas, son, tur, a, b }));
export const ETIKETLER = [[9.8, 14.3, 'h5', 'SALDIRIYOR', 'sal'], [10.2, 14.3, 'c4', 'SALDIRIYOR', 'sal'], [11.05, 14.3, 'e8', 'TEK KORUYAN', 'koru'], [15.1, 99, 'h5', 'KAÇMALI', 'sal'], [15.6, 99, 'h7', 'KORUYOR', 'koru']];
// alttaki hesap: bir kareye kaç taş saldırıyor, kaç taş koruyor. [an, taş simgesi]
export const HESAP = [
  { bas: 7.95, son: 8.4, baslik: 'NEDEN AT c6?', cumle: 'e5 piyonunu koruyor' },
  { bas: 9.7, son: 14.3, baslik: 'f7 PİYONU', sal: [[9.8, 'wQ'], [10.2, 'wB']], koru: [[11.05, 'bK']] },
  { bas: 15.05, son: 99, baslik: 'NEDEN PİYON g6?', cumle: 'Vezire saldırıyor, h7 onu koruyor' },
];
export const ODAK = [[9.75, 14.3, ['h5', 'c4', 'f7', 'e8']], [15.05, 99, ['g6', 'h5', 'h7']]];
export const odak = (t) => ODAK.reduce((q, [a, b, k]) => { const g = Math.min(yumusak(t, a, a + 0.4), 1 - yumusak(t, b - 0.3, b)); return g > q[0] ? [g, k] : q; }, [0, []]);
export const RUH = [[0, 'smile'], [8.5, 'worried'], [12.3, 'shock'], [14.5, 'smug']];
export function taslarKur() {
  const liste = [], yer = {}; FEN.split(' ')[0].split('/').forEach((r, i) => { let f = 0; for (const c of r) { if (/\d/.test(c)) { f += +c; continue; } const k = 'abcdefgh'[f++] + (8 - i), p = { tur: c.toLowerCase(), renk: c === c.toLowerCase() ? 'b' : 'w', ev: k, hamle: [] }; liste.push(p); yer[k] = p; } });
  HAMLELER.forEach((h) => { const p = yer[h.a]; delete yer[h.a]; yer[h.b] = p; p.hamle.push(h); }); return liste;
}
export function durus(p, t) {
  let k = p.ev, h = null; p.hamle.forEach((m) => { if (t >= m.kalk) h = m; if (t >= m.in) k = m.b; }); const B = XZ(k), yer = { x: B.x, y: 0, z: B.z, egim: 0, gx: 0, gz: 1 }; if (!h || t >= h.in) return yer;
  const A = XZ(h.a), C = XZ(h.b), n = Math.hypot(C.x - A.x, C.z - A.z), u = (t - h.kalk) / (h.in - h.kalk), e = u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2, kalkis = yumusak(u, 0, 0.25) * (1 - yumusak(u, 0.72, 1));
  return { x: lerp(A.x, C.x, e), y: p.tur === 'n' ? 1.3 * Math.sin(Math.PI * u) ** 0.8 : 0.42 * kalkis, z: lerp(A.z, C.z, e), egim: 0.1 * Math.sin(2 * Math.PI * u), gx: (C.x - A.x) / n, gz: (C.z - A.z) / n };
}
export const sonHamle = (t) => HAMLELER.filter((h) => t >= h.kalk).at(-1) ?? null;
// kamera: tahtanın sekiz sırası da hep kadrajda; her stilin kendi açısı var ([an, yön, yükseklik])
const RAD = Math.PI / 180;
export function goz(p) { const a = p.az * RAD, e = p.el * RAD; return [p.x + p.d * Math.sin(a) * Math.cos(e), p.y + p.d * Math.sin(e), p.z + p.d * Math.cos(a) * Math.cos(e)]; }
export function izdusum(p, [x, y, z]) { const EN = Math.tan(p.gorus / 2 * RAD) * 1080 / 1920, a = p.az * RAD, e = p.el * RAD, X = x - p.x, Y = y - p.y, Z = z - p.z, sa = Math.sin(a), ca = Math.cos(a), se = Math.sin(e), ce = Math.cos(e), s = X * ca - Z * sa, g = X * sa * ce + Y * se + Z * ca * ce, u = -X * sa * se + Y * ce - Z * ca * se, w = p.d - g; return [s / (w * EN), u / (w * EN * 1920 / 1080)]; }
export function kamera(t, { yol, gorus, yarim = 4.2, y0 }) {
  const i = Math.max(0, yol.findLastIndex((k) => k[0] <= t)), a = yol[i], b = yol[Math.min(i + 1, yol.length - 1)], u = a === b ? 0 : yumusak(t, a[0], b[0]), p = { x: 0, y: 0, z: 0, gorus, az: lerp(a[1], b[1], u), el: lerp(a[2], b[2], u) }, KOSE = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => [x * yarim, 0, z * yarim]);
  let lo = 6, hi = 90; for (let k = 0; k < 26; k++) { const d = (lo + hi) / 2, xs = KOSE.map((q) => izdusum({ ...p, d }, q)[0]); if ((Math.max(...xs) - Math.min(...xs)) / 2 > 0.975) lo = d; else hi = d; } p.d = hi;
  const xs = KOSE.map((q) => izdusum(p, q)), dis = (f, i2) => (f(...xs.map((q) => q[i2]))), ox = (dis(Math.max, 0) + dis(Math.min, 0)) / 2, alt = dis(Math.min, 1); p.kx = -ox; p.ky = (1 - (2 * y0) / 1920) - alt; return p; // en alt köşe y0 pikseline oturur
}
export const ekranda = (p, x, y, z) => { const [a, b] = izdusum(p, [x, y, z]); return [540 + (a + p.kx) * 540, 960 - (b + p.ky) * 960]; };
