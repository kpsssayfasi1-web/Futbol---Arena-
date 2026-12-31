// Filmin zamanı: senaryodaki (videolar/<ad>/senaryo.mjs) sahnelerden hamleler, sözler, renk, kamera. Her şey zamanın saf fonksiyonudur.
// Bir sahne = bir anlatım cümlesi. Sahne içindeki zamanlar sahnenin başına göredir; bir sahnenin süresi değişince sonrası kendiliğinden kayar.
// Kural: kamera hiç kesmez ve hep izleyicinin (SEN) tarafındadır. Hamle, iki karesi de görünürken oynanır; yakın plan yalnız vuruştan sonradır.
import { AD, videodan } from './video.mjs';
const S = await videodan('senaryo'), VO = `../vo/${S.VO ?? AD}`;
export const { FEN, SEN, SIMGE, MUZIK } = S, FPS = 60, FOV = 26;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const lerp = (a, b, k) => a + (b - a) * k;
const TERS = SEN === 'w' ? -1 : 1; // siyahın gözünden h solda, 8. yatay önde; beyazınkinden tersi
export const XZ = (sq) => ({ x: TERS * (3.5 - 'abcdefgh'.indexOf(sq[0])), z: TERS * (+sq[1] - 4.5) });
const kare = (t) => Math.round(t * FPS) / FPS; // vuruş ile tok sesi aynı kareye düşer

// --- renk = perde. [fon, açık kare, koyu kare, kenar, son hamlenin karesi (aynı rengin en açık tonu)]
export const SETLER = {
  safran: ['#e39a1c', '#f0cb8e', '#b46c14', '#7d4606', '#fff4d6'],
  zumrut: ['#0c7758', '#90ceb2', '#1a6b50', '#03291f', '#e2fbec'], kobalt: ['#1c45bd', '#98aef2', '#2443a0', '#07153f', '#e8eeff'], mor: ['#6a2ea8', '#c9aceb', '#582a92', '#220a42', '#f1e4ff'], bordo: ['#8a0f1c', '#d07f7a', '#651520', '#2c0307', '#ffdcd4'],
};
const { SAHNE, ACILIS_RENGI } = S;
const BAS = SAHNE.reduce((q, c) => [...q, kare(q.at(-1) + c.sure)], [0]), topla = (ad, f) => SAHNE.flatMap((c, i) => (c[ad] || []).map((q) => f(q, BAS[i])));
const TEMAS = 0.25; // alan taş, yerine oturmadan bu kadar önce alınana değer
export const T = BAS.at(-1), SAHNE_BASI = BAS.slice(0, -1);
export const MOVES = topla('hamle', ([no, san, from, to, a, b, ek], t0) => ({ no, san, from, to, launch: kare(t0 + a), land: kare(t0 + b), ...ek }));
MOVES.forEach((m, i) => { m.side = (FEN.split(' ')[1] === 'w') === (i % 2 === 0) ? 'w' : 'b'; m.mate = m.san.endsWith('#'); m.amp = m.mate ? 1.2 : m.takes ? 1 : 0.4; m.temas = m.takes ? TEMAS : 0; });
export const SON_HAMLE = MOVES.at(-1), MATE = SON_HAMLE.mate ? SON_HAMLE : null; // her film matla bitmez
// ses: [dosya, süre, kelimeler]. Süre ve kelimeler yazılmazsa kelime.cjs'nin yazdığı kelimeler.mjs kullanılır
const KELIMELER = SAHNE.some((c) => c.ses && !c.ses[2]) ? (await videodan('kelimeler')).KELIMELER : {};
export const LINES = SAHNE.map((c, i) => { if (!c.ses) return null; const words = c.ses[2] ?? KELIMELER[c.ses[0]]; if (!words) throw new Error(`sahne ${i + 1}: ${c.ses[0]} için kelime yok (kelime.cjs)`); return { at: BAS[i] + 0.04, src: [`${VO}/${c.ses[0]}.mp3`, 0, c.ses[1] ?? words.at(-1)[2] + 0.1], words }; }).filter(Boolean);
export const SOZLER = topla('soz', ([a, b, soz], t0) => ({ at: a < 0 ? -1 : t0 + a, son: b === 99 ? 99 : t0 + b, soz }));
export const MOODS = topla('mood', ([a, m], t0) => [t0 + a, m]);
export const HATLAR = SAHNE.flatMap((c, i) => (c.isik ? [{ at: BAS[i] + c.isik[1], git: BAS[i] + c.isik[2], son: BAS[i] + c.isik[3], bit: BAS[i] + c.isik[4], ...XZ(c.isik[0]) }] : []));
export const ODAK = topla('odak', ([a, b, k], t0) => ({ at: t0 + a, son: t0 + b, kare: k }));
export const SIMGELER = topla('simge', ([k, sag, on, y, a, b, c, d, olcek], t0) => ({ kare: k, sag, on, y, at: t0 + a, in_: t0 + b, cek: t0 + c, bit: t0 + d, olcek }));
// animasyonlu ABONE OL: bas, düğmeye basılan an
export const ABONE_STIL = +(globalThis.process?.env?.ABONE || new URLSearchParams(globalThis.location?.search).get('abone') || 0), ABONE = ABONE_STIL ? SAHNE.flatMap((c, i) => (c.abone ? [{ at: BAS[i] + c.abone[0], bas: kare(BAS[i] + c.abone[1]), bit: BAS[i] + c.abone[2] }] : [])) : [];
export const ISTEK = topla('isaret', ([a, b, tur, k, ek = null], t0) => ({ at: +(t0 + a).toFixed(3), son: +(t0 + b).toFixed(3), tur, kare: k, ek, n: MOVES.filter((m) => m.land <= t0 + a).length }));
// üstteki küçük hap: kim, hangi hamle
const TUR = { N: 'AT', Q: 'VEZİR', B: 'FİL', R: 'KALE', K: 'ŞAH' };
const hamleAdi = (m) => (m.san.startsWith('O-O-O') ? 'UZUN ROK' : m.san.startsWith('O-O') ? 'KISA ROK' : m.san.includes('=') ? `${m.to} ${TUR[m.san.split('=')[1][0]]} OLDU` : `${TUR[m.san[0]] ?? 'PİYON'} ${m.to}`);
export const HAMLE_AD = MOVES.map((m, i) => ({ at: i ? m.launch - 0.3 : -1, son: MOVES[i + 1] ? MOVES[i + 1].launch - 0.3 : 99, kim: m.side === SEN ? 'sen' : 'rakip', yazi: hamleAdi(m) }));

// --- renk: yeni renk, vuruşun olduğu kareden daire biçiminde yayılır
export const YAYIL = 0.5;
export const RENKLER = [{ set: ACILIS_RENGI, at: -9, kare: 'e4' }, ...SAHNE.flatMap((c, i) => (c.renk ? [{ set: c.renk[0], at: BAS[i] + c.renk[1], kare: c.renk[2] ?? c.hamle[0][3] }] : []))];
export function renk(t) { const i = RENKLER.findLastIndex((r) => t >= r.at), r = RENKLER[i], o = RENKLER[i - 1], u = clamp((t - r.at) / YAYIL); return o && u < 1 ? { once: o.set, yeni: r.set, g: u ** 1.6, kare: r.kare } : { once: r.set, yeni: r.set, g: 1, kare: r.kare }; }

// --- kamera: tek, kesintisiz yol. [x, y, z, uzaklık, yön, yükseklik açısı, dikey kaydırma]
const YOL = S.YOL.map(([i, a, p]) => [BAS[i] + a, ...p.map((v, k) => (k === 3 ? Math.log(v) : v))]);
export const CEKIM = [{ at: 0, son: T, yakin: 0, sahne: -1 }], cekimNo = () => 0;
function egri(yol, t, j) { // durmadan akan yumuşak eğri (monoton Hermite: hedefi aşıp geri dönmez)
  const n = yol.length, u = clamp(t, yol[0][0], yol[n - 1][0]); let i = 0; while (i < n - 2 && u > yol[i + 1][0]) i++;
  const es = (k) => (yol[k + 1][j] - yol[k][j]) / (yol[k + 1][0] - yol[k][0]), tg = (k) => { if (k <= 0) return es(0) * 0.5; if (k >= n - 1) return es(n - 2) * 0.5; const a = es(k - 1), b = es(k); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  const h = yol[i + 1][0] - yol[i][0], x = (u - yol[i][0]) / h, x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * yol[i][j] + (x3 - 2 * x2 + x) * h * tg(i) + (3 * x2 - 2 * x3) * yol[i + 1][j] + (x3 - x2) * h * tg(i + 1);
}
const vurus = (t) => MOVES.reduce((k, m) => { const a = (t - (m.mate ? m.land : m.land - m.temas)) / 0.075; return (m.takes || m.mate) && a > 0 && a < 16 ? k + (a / 2) ** 2 * Math.exp(2 - a) : k; }, 0); // alışta ve matta kamera bir kez hafifçe yaklaşıp döner; sarsılmaz
export function kamera(t) { const [x, y, z, ld, az, el, kay] = [1, 2, 3, 4, 5, 6, 7].map((j) => egri(YOL, t, j)); return { x, y, z, d: Math.exp(ld) * (1 - 0.022 * vurus(t)), az, el, kay }; }

export const gidis = (m) => m.land - (m.temas ?? 0);

// --- taşlar
const ROK_PAYI = 0.3; // rokta kale, şahtan bu kadar sonra iner
export function buildPieces(fen) {
  const list = []; fen.split(' ')[0].split('/').forEach((row, i) => { let f = 0; for (const c of row) { if (/\d/.test(c)) { f += +c; continue; } list.push({ id: list.length, type: c.toLowerCase(), color: c === c.toLowerCase() ? 'b' : 'w', home: 'abcdefgh'[f] + (8 - i), moves: [], gone: null, terfi: null, gel: null }); f++; } });
  const at = {}; list.forEach((p) => { at[p.home] = p; });
  const oyna = (m) => { const p = at[m.from]; delete at[m.from]; at[m.to] = p; p.moves.push(m); return p; };
  MOVES.forEach((m) => {
    if (m.takes) { at[m.takes].gone = m; delete at[m.takes]; } const p = oyna(m);
    if (m.san.startsWith('O-O')) { const y = m.to[1], uzun = m.san.startsWith('O-O-O'), orta = (m.launch + m.land) / 2; oyna({ ...m, from: (uzun ? 'a' : 'h') + y, to: (uzun ? 'd' : 'f') + y, launch: orta, land: m.land + ROK_PAYI, rok: true }); } // kale, şahın üstünden atlar
    if (m.san.includes('=')) { p.terfi = m; at[m.to] = { id: list.length, type: m.san.split('=')[1][0].toLowerCase(), color: p.color, home: m.to, moves: [], gone: null, terfi: null, gel: m }; list.push(at[m.to]); } // piyon iner inmez yerinde yeni taş belirir
  }); return list;
}
export const tahtada = (p, s) => !(p.gone && s >= gidis(p.gone)) && !(p.terfi && s >= p.terfi.land) && !(p.gel && s < p.gel.land);
export const taskarede = (liste, sq, s) => liste.find((p) => tahtada(p, s) && squareAt(p, s) === sq);
export const OLCEK = { p: 1.2, r: 1.14, n: 1.16, b: 1.12, q: 1.12, k: 1.12 }; // taşlar kareleri doldurur, telefonda uzaktan seçilir
const HGT = { p: 0.8, r: 0.98, n: 1.12, b: 1.36, q: 1.48, k: 1.69 };
export const heightOf = (p) => HGT[p.type] * OLCEK[p.type];
export const squareAt = (p, s) => p.moves.reduce((q, m) => (s >= m.land ? m.to : q), p.home);
// hareket: taş her zaman dimdik durur; eğilmez, gerilmez. Karakterini yolu ve hızı verir (HAREKET). Duran taşlar (hedef, koruyan, komşu) kıpırdamaz
const akis = (v) => { v = clamp(v); return v * v * v * (v * (6 * v - 15) + 10); };
// yol: yatay gidişin başı ve sonu; yuk: yükseklik; kalk: yükselişin bittiği, in: alçalışın başladığı an (hepsi sürenin payı); tur: kendi ekseninde dönüş
const HAREKET = {
  p: { yol: [0.08, 0.9], yuk: 0.3, kalk: 0.34, in: 0.64 }, b: { yol: [0.06, 0.92], yuk: 0.22, kalk: 0.24, in: 0.74 },
  q: { yol: [0.06, 0.9], yuk: 0.85, kalk: 0.38, in: 0.6, tur: 0.5 }, // vezir: yüksekten, yarım dönerek süzülür
  r: { yol: [0.08, 0.92], yuk: 0.16, kalk: 0.24, in: 0.76 }, k: { yol: [0.1, 0.9], yuk: 0.2, kalk: 0.26, in: 0.7 }, n: { yol: [0.06, 0.92], yuk: 1.45 }, // at: atlar
  alis: { yol: [0.03, 1.0], yuk: 0.24, kalk: 0.24, in: 0.74 }, // alış: alçaktan, alınanın içinden geçer gibi gelir
  rok: { yol: [0.24, 0.76], yuk: 2.3, kalk: 0.42, in: 0.58 }, // rokta kale, şahın üstünden atlar
  mat: { yol: [0.05, 0.66], yuk: 1.4, kalk: 0.5, in: 0.82, tur: 0.5 }, // mat: karenin üstünde asılı kalır, iner
};
const yuzCevir = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function pose(p, s) {
  const m = p.moves.find((k) => s >= k.launch && s < k.land), B = XZ(squareAt(p, s)), out = { x: B.x, y: 0, z: B.z, yaw: p.type === 'q' ? 2 * Math.PI * p.moves.reduce((k, q) => k + (s >= q.land && !q.takes ? HAREKET[q.mate ? 'mat' : 'q'].tur : 0), 0) : 0, air: false }; if (!m) return out;
  const A = XZ(m.from), C = XZ(m.to), dx = C.x - A.x, dz = C.z - A.z, u = (s - m.launch) / (m.land - m.launch), at = p.type === 'n' && !m.takes, h = HAREKET[m.rok ? 'rok' : m.mate && !m.takes ? 'mat' : m.takes ? 'alis' : p.type], e = akis((u - h.yol[0]) / (h.yol[1] - h.yol[0]));
  const y = at ? h.yuk * Math.sin(Math.PI * clamp(0.9 * e + 0.1 * u)) ** 0.85 : h.yuk * akis(u / h.kalk) * (1 - clamp((u - h.in) / (0.97 - h.in)) ** 2.2);
  const yaw = at ? clamp(yuzCevir(Math.atan2(-dz, dx) - (p.yaw ?? 0)), -0.75, 0.75) * Math.sin(Math.PI * smooth(u, 0.05, 0.95)) : out.yaw + 2 * Math.PI * (h.tur ?? 0) * smooth(u, 0.02, 0.96); // at, atlarken gittiği yöne döner
  return { ...out, x: A.x + dx * e, y: Math.max(y, 0), z: A.z + dz * e, yaw, air: true };
}

// --- kareler (renkleri boya.mjs)
export const SQUARES = Array.from({ length: 64 }, (_, i) => (SEN === 'w' ? 'abcdefgh' : 'hgfedcba')[i % 8] + (SEN === 'w' ? 8 - Math.floor(i / 8) : Math.floor(i / 8) + 1));
export const odaktaMi = (sq, t) => ODAK.some((o) => odakGucu(o, t) > 0 && o.kare.includes(sq));
const odakGucu = (o, t) => smooth(t, o.at, o.at + 0.3) * (1 - smooth(t, o.son - 0.3, o.son));
export const kis = (t) => Math.max(0, ...ODAK.map((o) => odakGucu(o, t)));
const hatBul = (t) => HATLAR.find((h) => t >= h.at && t < h.bit);
export function hat(t) { const h = hatBul(t); return h ? [lerp(h.z + 0.1, -4.2, smooth(t, h.git, h.son)), smooth(t, h.git - 0.05, h.git + 0.1) * (1 - smooth(t, h.bit - 0.3, h.bit)), h.x] : [3.6, 0, 0]; }
export function hatTasi(t) { const h = hatBul(t); return h ? [h.x, h.z, smooth(t, h.at, h.at + 0.15) * (1 - smooth(t, h.bit - 0.3, h.bit))] : [0, 0, 0]; } // hattı tutan taşın ışığı
export const moveNo = (s) => MOVES.filter((m) => s >= m.launch).length;
