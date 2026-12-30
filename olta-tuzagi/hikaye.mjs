// "Olta Tuzağı", stüdyo filmi (30 saniyelik görünüm demosu): hamleler, kurgu, kamera, işaret istekleri. Her şey zamanın saf fonksiyonudur.
// Bir sahne = bir anlatım cümlesi. Sahne içindeki zamanlar sahnenin başına göredir; bir sahnenin süresi değişince sonrası kendiliğinden kayar.
// Kural: kamera hiç kesmez ve hep siyahın tarafındadır. Hamle, iki karesi de görünürken oynanır; yakın plan yalnız vuruştan sonradır.
import { STIL } from './stil.mjs';
export const FEN = 'r1bqkb1r/pppp1ppp/2n2n2/1B2p3/4P3/5N2/PPPP1PPP/RNBQ1RK1 b kq - 5 4', FPS = 60, FOV = 26;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const XZ = (sq) => ({ x: 3.5 - 'abcdefgh'.indexOf(sq[0]), z: +sq[1] - 4.5 }); // siyahın gözünden: h solda, 8. yatay önde
const kare = (t) => Math.round(t * FPS) / FPS; // vuruş ile tok sesi aynı kareye düşer

// --- renk = perde. [fon, açık kare, koyu kare, kenar, son hamlenin karesi (aynı rengin en açık tonu)]
export const SETLER = {
  safran: ['#e39a1c', '#f0cb8e', '#b46c14', '#7d4606', '#fff4d6'], kirmizi: ['#d2301d', '#ea9a86', '#a32a1a', '#6d0f09', '#ffe4d8'],
  zumrut: ['#0c7758', '#90ceb2', '#1a6b50', '#03291f', '#e2fbec'], kobalt: ['#1c45bd', '#98aef2', '#2443a0', '#07153f', '#e8eeff'], bordo: ['#8a0f1c', '#d07f7a', '#651520', '#2c0307', '#ffdcd4'],
};
// --- sahneler
// ses: [dosya, süre, kelimeler]; hamle: [no, san, kalkış, varış, başla, in, ek]; soz (duvar): [başla, bitiş, yazı]; igne: [kare, sağ, ön, y, başla, in, çekil, bit, ölçek]
// isaret: [başla, bitiş, tür, kare, ek] yalnız soruyu yazar, okların yerini isaret.py konumdan hesaplar; isik: h hattı [başla, git, son, bitiş, ilk z]
// hamle eki ikon: 'sol' | 'sag' | 'ust' → taşın o yanında değer ikonu durur; hangi ikon olduğunu deger.py (Stockfish) söyler
// odak: [başla, bitiş, kareler] öbür kareler hafif kararır; renk: [yeni renk, başla] renk, o anda oynanan taşın indiği yerden yayılır
const SAHNE = [
  { sure: 3.25, mood: [[-9, 'smile'], [1.3, 'smug']],
    ses: ['04', 2.9, [['Atın', 0, 0.44], ['öne', 0.44, 0.7], ['atlıyor.', 0.7, 1.1], ['Bu,', 1.3, 1.64], ['oltanın', 1.64, 2.12], ['ucundaki', 2.12, 2.64], ['yem.', 2.64, 2.84]]],
    hamle: [[4, 'Ng4', 'f6', 'g4', 0.25, 0.95]], soz: [[-1, 1.25, 'OLTA TUZAĞI'], [1.32, 3.1, 'YEM']], igne: [['g4', 0.10, 0.46, 1.42, 1.15, 1.8, 2.85, 3.4, 1.0]] },
  { sure: 2.15, mood: [[0.2, 'worried']],
    ses: ['05', 1.76, [['Rakip', 0, 0.46], ['piyonuyla', 0.46, 0.94], ['atını', 0.94, 1.26], ['kovalıyor.', 1.26, 1.68]]],
    hamle: [[5, 'h3', 'h2', 'h3', 0.62, 1.12]], soz: [[1.12, 4.1, 'TEHDİT']], isaret: [[1.36, 3.5, 'tehdit', 'g4']], tepki: [[1.72, 'g4', 'h3', 'cekil']] },
  { sure: 3.35, mood: [[0.2, 'smug'], [1.6, 'smile']],
    ses: ['06', 3.0, [['Atın', 0, 0.38], ['kaçmıyor.', 0.38, 1.0], ['Kenar', 1.18, 1.54], ['piyonun', 1.54, 1.82], ['ilerleyip', 1.82, 2.38], ['onu', 2.38, 2.58], ['koruyor.', 2.58, 2.9]]],
    hamle: [[5, 'h5', 'h7', 'h5', 1.45, 2.0, { ikon: 'sol' }]], soz: [[2.0, 3.6, 'KORUMA']], isaret: [[2.38, 3.6, 'koruma', 'g4']], tepki: [[2.4, 'h5', 'g4', 'yaklas']] },
  { sure: 2.6, mood: [[0.2, 'neutral'], [0.85, 'shock'], [1.6, 'smug']],
    ses: ['07', 1.42, [['Rakip', 0, 0.5], ['yemi', 0.5, 0.72], ['yutuyor.', 0.72, 1.32]]],
    hamle: [[6, 'hxg4', 'h3', 'g4', 0.42, 1.02, { takes: 'g4', ikon: 'sol' }]], soz: [[0.95, 2.6, 'HATA']], renk: ['kirmizi', 0.86], igne: [['g4', 0.10, 0.42, 1.2, 1.3, 1.8, 2.45, 2.9, 0.92]] },
  { sure: 4.0, mood: [[0.2, 'smile'], [1.8, 'excited']],
    ses: ['08', 3.48, [['Piyonunla', 0, 0.6], ['geri', 0.6, 0.84], ['alıyorsun', 0.84, 1.3], ['ve', 1.3, 1.66], ['kalenin', 1.66, 2.1], ['önü', 2.1, 2.5], ['bir', 2.5, 2.72], ['anda', 2.72, 2.9], ['açılıyor.', 2.9, 3.42]]],
    hamle: [[6, 'hxg4', 'h5', 'g4', 0.7, 1.3, { takes: 'g4', carp: true, ikon: 'sol' }]], soz: [[2.0, 4.1, 'AÇIK HAT']], renk: ['zumrut', 1.14], isik: [2.0, 2.15, 3.2, 4.1, 3.6], odak: [[2.0, 4.1, ['h8', 'h7', 'h6', 'h5', 'h4', 'h3', 'h2', 'h1', 'g1']]] },
  { sure: 4.6, mood: [[0.2, 'smug'], [2.9, 'shock'], [3.7, 'smug']],
    ses: ['09', 4.3, [['Şimdi', 0, 0.52], ['rakibin', 0.52, 0.94], ['atı', 0.94, 1.2], ['tehlikede.', 1.2, 1.68], ['Geri', 1.86, 2.24], ['çekiliyor', 2.24, 2.58], ['ve', 2.58, 3.02], ['ikinci', 3.02, 3.42], ['hatasını', 3.42, 3.92], ['yapıyor.', 3.92, 4.2]]],
    hamle: [[7, 'Ne1', 'f3', 'e1', 2.1, 2.8, { ikon: 'ust' }]], soz: [[0.55, 2.8, 'TEHDİT'], [2.95, 4.95, 'İKİNCİ HATA']], isaret: [[0.6, 2.05, 'tehdit', 'f3']], tepki: [[0.95, 'f3', 'g4', 'cekil']] },
  { sure: 3.8, mood: [[0.2, 'excited'], [1.9, 'smug']],
    ses: ['10', 3.42, [['Vezirin', 0, 0.7], ['açılan', 0.7, 1.06], ['hatta', 1.06, 1.28], ['iniyor.', 1.28, 1.76], ['Tek', 1.86, 2.04], ['hamlede', 2.04, 2.54], ['mat', 2.54, 2.78], ['tehdidi', 2.78, 3.14], ['var.', 3.14, 3.32]]],
    hamle: [[7, 'Qh4', 'd8', 'h4', 0.45, 1.25]], soz: [[1.8, 4.1, 'MAT TEHDİDİ']], renk: ['kobalt', 1.25], isaret: [[1.9, 3.8, 'tehdit', 'h1', 'b']] },
  { sure: 3.2, mood: [[0.2, 'shock'], [1.8, 'smug']],
    ses: ['15', 2.82, [['Rakip', 0, 0.48], ['bir', 0.48, 0.68], ['atını', 0.68, 1.0], ['daha', 1.0, 1.18], ['alıyor.', 1.18, 1.6], ['Artık', 1.78, 2.16], ['çok', 2.16, 2.36], ['geç.', 2.36, 2.62]]],
    hamle: [[8, 'Bxc6', 'b5', 'c6', 0.5, 1.08, { takes: 'c6', dilim: [[-2.6, 0.2], [2.7, 0.1], [0.9, -2.6]] }]], soz: [[1.78, 3.4, 'ÇOK GEÇ']] },
  { sure: 6.2, mood: [[0.2, 'excited'], [1.8, 'smug'], [4.0, 'excited']],
    ses: ['16', 4.92, [['Vezirin', 0, 0.52], ['köşeye', 0.52, 0.92], ['iniyor.', 0.92, 1.4], ['Arkasında', 1.48, 2.12], ['o', 2.12, 2.44], ['hiç', 2.44, 2.74], ['oynamayan', 2.74, 3.22], ['kale', 3.22, 3.48], ['var.', 3.48, 3.8], ['Şah', 4.08, 4.42], ['mat.', 4.42, 4.76]]],
    hamle: [[8, 'Qh1#', 'h4', 'h1', 0.4, 1.35, { mate: true, ikon: 'ust' }]], soz: [[2.2, 3.95, 'KALE'], [4.08, 99, 'ŞAH MAT']], renk: ['bordo', 1.35],
    isaret: [[2.2, 4.0, 'koruma', 'h1'], [4.3, 99, 'kapali', 'g1']], igne: [['g1', 0.14, 0.52, 1.95, 4.1, 4.65, 98, 99, 1.12]] },
];
const BAS = SAHNE.reduce((q, c) => [...q, kare(q.at(-1) + c.sure)], [0]), topla = (ad, f) => SAHNE.flatMap((c, i) => (c[ad] || []).map((q) => f(q, BAS[i])));
const TEMAS = 0.16; // alan taş, yerine oturmadan bu kadar önce alınana değer
export const T = BAS.at(-1), SAHNE_BASI = BAS.slice(0, -1);
export const MOVES = topla('hamle', ([no, san, from, to, a, b, ek], t0) => ({ no, san, from, to, launch: kare(t0 + a), land: kare(t0 + b), side: /^(h3|Ne1|Bxc6)$/.test(san) || (san === 'hxg4' && from === 'h3') ? 'w' : 'b', ...ek }));
MOVES.forEach((m) => { m.amp = m.mate ? 1.2 : m.takes ? 1 : 0.4; m.temas = m.takes ? TEMAS : 0; });
export const MATE = MOVES.at(-1);
export const LINES = SAHNE.map((c, i) => ({ at: BAS[i] + 0.04, src: [`${c.ses[0]}.mp3`, 0, c.ses[1]], words: c.ses[2] }));
export const SOZLER = topla('soz', ([a, b, soz], t0) => ({ at: a < 0 ? -1 : t0 + a, son: b === 99 ? 99 : t0 + b, soz }));
export const TEPKI = topla('tepki', ([a, k, hedef, tur], t0) => ({ at: t0 + a, kare: k, hedef, tur, don: null }));
export const MOODS = topla('mood', ([a, m], t0) => [t0 + a, m]);
export const HATLAR = SAHNE.flatMap((c, i) => (c.isik ? [{ at: BAS[i] + c.isik[0], git: BAS[i] + c.isik[1], son: BAS[i] + c.isik[2], bit: BAS[i] + c.isik[3], z: c.isik[4] }] : []));
export const ODAK = topla('odak', ([a, b, k], t0) => ({ at: t0 + a, son: t0 + b, kare: k }));
export const IGNELER = topla('igne', ([k, sag, on, y, a, b, c, d, olcek], t0) => ({ kare: k, sag, on, y, at: t0 + a, in_: t0 + b, cek: t0 + c, bit: t0 + d, olcek }));
export const ISTEK = topla('isaret', ([a, b, tur, k, ek = null], t0) => ({ at: +(t0 + a).toFixed(3), son: +(t0 + b).toFixed(3), tur, kare: k, ek, n: MOVES.filter((m) => m.land <= t0 + a).length }));
// üstteki küçük hap: kim, hangi hamle
const TUR = { N: 'AT', Q: 'VEZİR', B: 'FİL', R: 'KALE', K: 'ŞAH' };
export const HAMLE_AD = MOVES.map((m, i) => ({ at: i ? m.launch - 0.3 : -1, son: MOVES[i + 1] ? MOVES[i + 1].launch - 0.3 : 99, kim: m.side === 'b' ? 'sen' : 'rakip', yazi: `${TUR[m.san[0]] ?? 'PİYON'} ${m.to}` }));

// --- renk: yeni renk, vuruşun olduğu kareden daire biçiminde yayılır
export const YAYIL = 0.5;
export const RENKLER = [{ set: 'safran', at: -9, kare: 'e4' }, ...SAHNE.flatMap((c, i) => (c.renk ? [{ set: c.renk[0], at: BAS[i] + c.renk[1], kare: c.hamle[0][3] }] : []))];
export function renk(t) { const i = RENKLER.findLastIndex((r) => t >= r.at), r = RENKLER[i], o = RENKLER[i - 1], u = clamp((t - r.at) / YAYIL); return o && u < 1 ? { once: o.set, yeni: r.set, g: u ** 1.6, kare: r.kare } : { once: r.set, yeni: r.set, g: 1, kare: r.kare }; }

// --- kamera: tek, kesintisiz yol. [x, y, z, uzaklık, yön, yükseklik açısı, dikey kaydırma]
const GENIS = [0, 0, 0, 38, -3, 47, 0.165], GENIS2 = [-0.1, 0, 0, 36.6, 2, 47, 0.165]; // 64 kare
const KANAT = [-1.7, 0, 0.35, 26.8, -8, 48, 0.262], KANAT2 = [-1.75, 0, 0.3, 25.4, -5, 48, 0.268]; // şah kanadı: h hattı baştan sona
const HAT = [-2.75, 0.2, 0.25, 22.5, -34, 27, 0.25], HAT2 = [-2.75, 0.2, 0.2, 21.4, -29, 27, 0.25]; // kale önde, şah ucunda
const YOL = [
  [0, 0, GENIS], [0, 0.95, [-0.4, 0, 0, 35.4, -4, 46, 0.17]], [0, 1.85, [-2.55, 0.85, -0.5, 10, -24, 13, 0.3]], [0, 2.8, [-2.5, 0.85, -0.5, 9.4, -17, 13, 0.32]],
  [1, 0.5, KANAT], [2, 1.4, [-1.72, 0, 0.33, 26, -6.5, 48, 0.265]], [3, 0.4, KANAT2], [3, 1.3, [-2.5, 0.85, -0.5, 11.8, -20, 20, 0.3]], [3, 2.3, [-2.5, 0.85, -0.5, 10.8, -14, 19, 0.3]],
  [4, 0.6, [-1.75, 0, 0.3, 25.6, -4, 48, 0.25]], [4, 1.35, [-1.75, 0, 0.3, 25, -2, 48, 0.25]], [4, 2.35, HAT], [4, 3.8, HAT2],
  [5, 0.75, GENIS2], [5, 4.3, [0, 0, 0, 36, -2, 47, 0.165]], [6, 1.25, [-0.2, 0, 0, 35.2, -4, 46, 0.17]], [6, 2.15, [-2.75, 0.7, -1.7, 12.2, -21, 17, 0.27]], [6, 3.45, [-2.75, 0.7, -1.8, 11, -14, 17, 0.27]],
  [7, 0.56, [0, 0, 0, 36.6, -2, 47, 0.165]], [7, 1.7, [0, 0, 0, 36.2, 0, 46, 0.165]], [7, 2.4, [-0.1, 0, 0, 35.8, 0, 46, 0.165]], [8, 0.42, [-2.2, 0.2, -1.0, 21, -10, 36, 0.25]], [8, 1.35, [-2.6, 0.5, -2.6, 13.8, -20, 21, 0.28]], [8, 1.7, [-2.6, 0.5, -2.6, 13.5, -21, 21, 0.28]],
  [8, 2.5, HAT], [8, 3.85, HAT2], [8, 4.7, [-2.85, 1.0, -3.4, 10.4, -20, 12, 0.31]], [8, 6.2, [-2.85, 1.0, -3.4, 9.5, -14, 11, 0.32]],
].map(([i, a, p]) => [BAS[i] + a, ...p.map((v, k) => (k === 3 ? Math.log(v) : v))]);
export const CEKIM = [{ at: 0, son: T, yakin: 0, sahne: -1 }], cekimNo = () => 0;
function egri(yol, t, j) { // durmadan akan yumuşak eğri (monoton Hermite: hedefi aşıp geri dönmez)
  const n = yol.length, u = clamp(t, yol[0][0], yol[n - 1][0]); let i = 0; while (i < n - 2 && u > yol[i + 1][0]) i++;
  const es = (k) => (yol[k + 1][j] - yol[k][j]) / (yol[k + 1][0] - yol[k][0]), tg = (k) => { if (k <= 0) return es(0) * 0.5; if (k >= n - 1) return es(n - 2) * 0.5; const a = es(k - 1), b = es(k); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  const h = yol[i + 1][0] - yol[i][0], x = (u - yol[i][0]) / h, x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * yol[i][j] + (x3 - 2 * x2 + x) * h * tg(i) + (3 * x2 - 2 * x3) * yol[i + 1][j] + (x3 - x2) * h * tg(i + 1);
}
const vurus = (t) => MOVES.reduce((k, m) => { const a = (t - (m.mate ? m.land : m.land - m.temas)) / 0.075; return (m.takes || m.mate) && a > 0 && a < 16 ? k + (a / 2) ** 2 * Math.exp(2 - a) : k; }, 0); // alışta ve matta kamera bir kez hafifçe yaklaşıp döner; sarsılmaz
export function kamera(t) { const [x, y, z, ld, az, el, kay] = [1, 2, 3, 4, 5, 6, 7].map((j) => egri(YOL, t, j)); return { x, y, z, d: Math.exp(ld) * (1 - 0.022 * vurus(t)), az, el, kay }; }

export const storyTime = (t) => t;
export const gidis = (m) => m.land - (m.temas ?? 0);
const CATLAK = 0.09;
export const debrisAge = (m, s) => { const a = s - gidis(m); if (a < 0 || m.dilim) return a < 0.06 ? a : 0.06 + (a - 0.06) * 0.9; return a < CATLAK ? a * 0.3 : a < CATLAK + 0.07 ? CATLAK * 0.3 + a - CATLAK : CATLAK * 0.3 + 0.07 + (a - CATLAK - 0.07) * 0.5; }; // taş önce çatlar ve bir an öyle durur, sonra patlar; savrulma ağır çekim

// --- taşlar
export function buildPieces(fen) {
  const list = []; fen.split(' ')[0].split('/').forEach((row, i) => { let f = 0; for (const c of row) { if (/\d/.test(c)) { f += +c; continue; } list.push({ id: list.length, type: c.toLowerCase(), color: c === c.toLowerCase() ? 'b' : 'w', home: 'abcdefgh'[f] + (8 - i), moves: [], gone: null }); f++; } });
  const at = {}; list.forEach((p) => { at[p.home] = p; });
  MOVES.forEach((m) => { if (m.takes) at[m.takes].gone = m; const p = at[m.from]; delete at[m.from]; at[m.to] = p; p.moves.push(m); m.kurban = m.takes ? 1 : 0; }); return list;
}
export const OLCEK = { p: 1.2, r: 1.14, n: 1.16, b: 1.12, q: 1.12, k: 1.12 }; // taşlar kareleri doldurur, telefonda uzaktan seçilir
const HGT = { p: 0.8, r: 0.98, n: 1.12, b: 1.36, q: 1.48, k: 1.69 };
export const heightOf = (p) => HGT[p.type] * OLCEK[p.type];
export const squareAt = (p, s) => p.moves.reduce((q, m) => (s >= m.land ? m.to : q), p.home);
// hareket: taş önce arka kenarının üstünde yatıp kopar, havada ağırlığıyla salınır, ön kenarı değer ve düz oturur. Her taşın karakteri ayrıdır (HAREKET)
export const TABAN = { p: 0.25, r: 0.298, n: 0.298, b: 0.296, q: 0.318, k: 0.332 }; // taban kenarının yarıçapı
const akis = (v) => { v = clamp(v); return v * v * v * (v * (6 * v - 15) + 10); }, ivme = (v) => (v <= 0 || v >= 1 ? 0 : (60 * v - 180 * v * v + 120 * v * v * v) / 5.7735); // 0..1..0..-1..0
// yol: yatay gidişin başı ve sonu; yuk: yükseklik; kalk: yükselişin bittiği, in: alçalışın başladığı an (hepsi sürenin payı); egim: salınım; otur: son yatıklık
const HAREKET = {
  p: { yol: [0.1, 0.9], yuk: 0.32, kalk: 0.3, in: 0.68, egim: 0.24, otur: 0.15 }, // piyon: kısa, sert itiş
  b: { yol: [0.08, 0.92], yuk: 0.16, kalk: 0.2, in: 0.8, egim: 0.34, otur: 0.1 }, // fil: alçaktan keser geçer
  q: { yol: [0.08, 0.9], yuk: 0.85, kalk: 0.38, in: 0.6, egim: 0.3, otur: 0.13, tur: 0.5 }, // vezir: yüksekten, kendi ekseninde yarım dönerek süzülür
  r: { yol: [0.1, 0.92], yuk: 0.12, kalk: 0.2, in: 0.8, egim: 0.12, otur: 0.08 }, k: { yol: [0.1, 0.9], yuk: 0.2, kalk: 0.26, in: 0.7, egim: 0.1, otur: 0.08 },
  n: { yol: [0.06, 0.92], yuk: 1.45, egim: 0.34, otur: 0.12 }, // at: şahlanır, atlar, burnu önde iner
  alis: { yol: [0.06, 0.96], yuk: 0.95, kalk: 0.46, in: 0.6, egim: 0.34, otur: 0.1 }, // alış: kalkar, bir an durur, alınanın üstüne çakılır
  bas: { yol: [0.04, 0.7], yuk: 1.75, kalk: 0.5, in: 0.74, egim: 0.2, otur: 0 }, // alınanın üstüne çıkar, basar
  carp: { yol: [0.05, 0.97], yuk: 0.2, kalk: 0.24, in: 0.8, egim: 0.42, otur: 0.12 }, // çarpış: alçaktan hızlanıp omuz atar
  mat: { yol: [0.05, 0.66], yuk: 1.4, kalk: 0.5, in: 0.82, egim: 0.28, otur: 0.07, tur: 0.5 }, // mat: karenin üstünde asılı kalır, iner
};
const oturus = (u) => smooth(u, 0.62, 0.86) * (1 - clamp((u - 0.88) / 0.12) ** 2);
const yuzCevir = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function pose(p, s) {
  const m = p.moves.find((k) => s >= k.launch && s < k.land), B = XZ(squareAt(p, s)), out = { x: B.x, y: 0, z: B.z, lean: 0, dx: 0, dz: 1, yaw: p.type === 'q' ? 2 * Math.PI * p.moves.reduce((k, q) => k + (s >= q.land ? HAREKET[q.mate ? 'mat' : 'q'].tur : 0), 0) : 0, air: false }; if (!m) return out;
  const A = XZ(m.from), C = XZ(m.to), len = Math.hypot(C.x - A.x, C.z - A.z), dx = (C.x - A.x) / len, dz = (C.z - A.z) / len, u = (s - m.launch) / (m.land - m.launch);
  const at = p.type === 'n' && !m.takes, h = m.mate ? HAREKET.mat : m.takes && STIL.alis === 3 ? HAREKET.bas : m.takes && p.type !== 'b' ? HAREKET.carp : m.carp ? HAREKET.carp : m.takes && p.type !== 'b' ? HAREKET.alis : HAREKET[p.type], v = clamp((u - h.yol[0]) / (h.yol[1] - h.yol[0])), e = akis(v);
  const y = at ? h.yuk * Math.sin(Math.PI * clamp(0.9 * e + 0.1 * u)) ** 0.85 : h.yuk * akis(u / h.kalk) * (1 - clamp((u - h.in) / (0.97 - h.in)) ** 2.2);
  const lean = (at ? -h.egim * Math.cos(Math.PI * v) * Math.sin(Math.PI * v) ** 0.6 : h.egim * clamp(0.55 + 0.15 * len, 0.6, 1.1) * ivme(v)) - h.otur * oturus(u);
  const yaw = at ? clamp(yuzCevir(Math.atan2(-dz, dx) - (p.yaw ?? 0)), -0.75, 0.75) * Math.sin(Math.PI * smooth(u, 0.05, 0.95)) : out.yaw + 2 * Math.PI * (h.tur ?? 0) * smooth(u, 0.02, 0.96); // at, atlarken gittiği yöne döner
  return { ...out, x: A.x + dx * len * e, y: Math.max(y, TABAN[p.type] * OLCEK[p.type] * Math.sin(Math.abs(lean)), 0), z: A.z + dz * len * e, lean, dx, dz, yaw, air: true };
}

// --- kareler (renkleri boya.mjs)
export const SQUARES = Array.from({ length: 64 }, (_, i) => 'hgfedcba'[i % 8] + (Math.floor(i / 8) + 1));
export const odaktaMi = (sq, t) => ODAK.some((o) => odakGucu(o, t) > 0 && o.kare.includes(sq));
const odakGucu = (o, t) => smooth(t, o.at, o.at + 0.3) * (1 - smooth(t, o.son - 0.3, o.son));
export const kis = (t) => Math.max(0, ...ODAK.map((o) => odakGucu(o, t)));
const hatBul = (t) => HATLAR.find((h) => t >= h.at && t < h.bit);
export function hat(t) { const h = hatBul(t); return h ? [lerp(h.z, -4.2, smooth(t, h.git, h.son)), smooth(t, h.git - 0.05, h.git + 0.1) * (1 - smooth(t, h.bit - 0.3, h.bit)), 0] : [3.6, 0, 0]; }
export function kaleIsigi(t) { const h = hatBul(t); return h ? smooth(t, h.at, h.at + 0.15) * (1 - smooth(t, h.bit - 0.3, h.bit)) : 0; }
export const moveNo = (s) => MOVES.filter((m) => s >= m.launch).length;
