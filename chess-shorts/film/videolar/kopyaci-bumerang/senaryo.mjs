// "Kopyacı geri döndü": Petrov Savunması'nda kopyacının tek hatası. Zamanlar kelimelere bağlıdır: ses yenilenince sahneler kendiliğinden oturur
import { KELIMELER as K } from './kelimeler.mjs';
export const FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', SEN = 'w';
export const SIMGE = { ad: 'bumerang', ses: 'metal', neden: 'fil b5, c6 üzerinden e4\'e geri dönüp veziri alıyor: filin kendisi bumerang' };
export const MUZIK = { hava: 'rekabet' }, ACILIS_RENGI = 'safran';
const k = (no, i) => K[no][i][1] + 0.04, s = (no, i) => K[no].at(i)[2] + 0.04, son = (no, ek) => +(s(no, -1) + ek).toFixed(3); // k: i. kelimenin başı, s: sonu
const H = 0.5, ARA = 0.92; // hamlenin süresi, iki hamle arası en az
// her hamlenin kalkışı: söylendiği kelime, ama önceki hamleden en az ARA sonra
const a1 = 0.1, a2 = a1 + H + ARA, a3 = a2 + H + ARA, a4 = a3 + H + ARA, S1 = Math.max(son('01', 0.3), a4 + H + ARA - 0.15);
const b1 = 0.15, b2 = Math.max(k('02', 2), b1 + H + ARA), S2 = Math.max(son('02', 0.25), b2 + H + 0.6);
const c1 = Math.max(0.35, k('03', 1) - 0.1), c2 = Math.max(k('03', 5), c1 + H + ARA), S3 = Math.max(son('03', 0.3), c2 + H + 0.65);
const d1 = k('04', 1) - 0.05, S4 = son('04', 0.3);
const e1 = Math.min(k('05', 5), 5.8 - (S4 - d1 - H)), e2 = Math.max(s('05', 6), e1 + H + ARA), S5 = Math.max(son('05', 0.3), e2 + H + 0.6);
const f1 = 0.35, f2 = Math.max(k('06', 3), f1 + H + ARA), S6 = Math.max(son('06', 0.25), f2 + H + 0.5);
const g1 = k('07', 4), g2 = Math.max(k('07', 8), g1 + H + ARA), S7 = Math.max(son('07', 0.25), g2 + H + 0.95);
const h1 = Math.max(s('08', 2) - 0.3, g2 + H + 1.35 - S7), S8 = son('08', 0.3);
const i1 = Math.min(k('09', 8), 5.9 - (S8 - h1 - H)), S9 = Math.max(son('09', 0.3), i1 + H + 0.75);
const S10 = Math.max(son('10', 0.3), 2.55);
const j1 = k('11', 3), S11 = Math.max(son('11', 0.25), j1 + H + 0.4);
const S12 = son('12', 0.35); // vurgudan önce kısa sessizlik
const l1 = Math.min(k('13', 4), 5.9 - S12 - (S11 - j1 - H)), S13 = Math.max(son('13', 0.35), l1 + H + 0.7);
const m1 = Math.min(k('14', 7), 5.9 - (S13 - l1 - H)), S14 = Math.max(son('14', 0.4), m1 + H + 0.8);
const n1 = k('15', 3), S15 = Math.max(son('15', 0.35), n1 + H + 0.7);
const S16 = Math.max(son('16', 1.0), 3.0);
export const SAHNE = [
  { sure: S1, ses: ['01'], mood: [[-9, 'smug'], [a2 + 0.3, 'shock'], [a4, 'worried']],
    hamle: [[1, 'e4', 'e2', 'e4', a1, a1 + H], [1, 'e5', 'e7', 'e5', a2, a2 + H], [2, 'Nf3', 'g1', 'f3', a3, a3 + H], [2, 'Nf6', 'g8', 'f6', a4, a4 + H]],
    soz: [[-1, a2 + H, 'KOPYACI'], [a2 + H, a4 - 0.05, 'AYNISI'], [a4 + 0.3, S1, 'YİNE AYNISI']] },
  { sure: S2, ses: ['02'], mood: [[0.2, 'excited'], [b2, 'shock'], [k('02', 6), 'smug']],
    hamle: [[3, 'Nxe5', 'f3', 'e5', b1, b1 + H, { takes: 'e5', ruzgar: 'd4' }], [3, 'Nxe4', 'f6', 'e4', b2, b2 + H, { takes: 'e4', ruzgar: 'd5' }]], soz: [[k('02', 6), S2, 'UTANMA YOK']] },
  { sure: S3, ses: ['03'], mood: [[0.2, 'smug'], [c2, 'neutral']], renk: ['mor', c1 + H - 0.1, 'e2'],
    hamle: [[4, 'Qe2', 'd1', 'e2', c1, c1 + H], [4, 'Qe7', 'd8', 'e7', c2, c2 + H]], isaret: [[c1 + H + 0.05, c2 + 0.1, 'tehdit', 'e4']] },
  { sure: S4, ses: ['04'], mood: [[0.2, 'excited'], [k('04', 3), 'smug']], renk: ['zumrut', d1 + H - 0.2],
    hamle: [[5, 'Qxe4', 'e2', 'e4', d1, d1 + H, { takes: 'e4', ruzgar: 'd3' }]], soz: [[k('04', 2), k('04', 5) - 0.05, 'KOPYALAYAMAZ'], [k('04', 5), S4, 'KORUMA']], isaret: [[k('04', 5), S4 + 0.3, 'koruma', 'e5']] },
  { sure: S5, ses: ['05'], mood: [[0.2, 'smile'], [e1, 'worried'], [e2, 'neutral']], hamle: [[5, 'd6', 'd7', 'd6', e1, e1 + H], [6, 'd4', 'd2', 'd4', e2, e2 + H]], soz: [[0.1, e2, 'KOPYA BİTTİ']] },
  { sure: S6, ses: ['06'], mood: [[0.2, 'neutral'], [f2, 'smile']], renk: ['kobalt', f2 + H - 0.2, 'e5'],
    hamle: [[6, 'dxe5', 'd6', 'e5', f1, f1 + H, { takes: 'e5', ruzgar: 'f5' }], [7, 'dxe5', 'd4', 'e5', f2, f2 + H, { takes: 'e5', ruzgar: 'f5' }]], soz: [[f2 + H, S6 + 0.05, '1 PİYON FAZLA']] },
  { sure: S7, ses: ['07'], mood: [[0.2, 'worried'], [g2, 'smug']],
    hamle: [[7, 'Nc6', 'b8', 'c6', g1, g1 + H], [8, 'Bb5', 'f1', 'b5', g2, g2 + H]], isaret: [[0.1, g1, 'tehdit', 'e5']], simge: [['b5', 0.05, 0.1, 1.5, g2 + H + 0.02, g2 + H + 0.44, g2 + H + 1.0, g2 + H + 1.32, 0.8]] },
  { sure: S8, ses: ['08'], mood: [[0.2, 'neutral'], [k('08', 4), 'worried']], hamle: [[8, 'Bd7', 'c8', 'd7', h1, h1 + H]], soz: [[k('08', 4), S8 + 0.1, 'TEHDİT']], isaret: [[k('08', 4), S8 + 0.9, 'tehdit', 'e5']] },
  { sure: S9, ses: ['09'], mood: [[0.2, 'neutral'], [k('09', 2), 'smug']], renk: ['mor', i1 + H - 0.1], hamle: [[9, 'Nc3', 'b1', 'c3', i1, i1 + H]], soz: [[0.1, k('09', 2) - 0.05, 'KORU?'], [k('09', 2), i1 + H - 0.02, 'BOŞ VER'], [i1 + H, S9, 'YEM']] },
  { sure: S10, ses: ['10'], mood: [[0.2, 'smile']], abone: [0.1, 0.9, 2.15], isaret: [[2.2, S10 + 0.2, 'tehdit', 'e5', 'b']] },
  { sure: S11, ses: ['11'], mood: [[0.1, 'excited'], [j1 + 0.3, 'shock']], renk: ['safran', j1 + H - 0.2], hamle: [[9, 'Qxe5', 'e7', 'e5', j1, j1 + H, { takes: 'e5', ruzgar: 'f5', ikon: 'sag' }]], soz: [[j1 + H, S11, 'HATA']] },
  { sure: S12, ses: ['12'], mood: [[0.2, 'neutral'], [k('12', 5), 'worried']], isaret: [[0.1, k('12', 5) - 0.05, 'tehdit', 'e4', 'b'], [k('12', 5), s('12', -1), 'tehdit', 'e5', 'w']], soz: [[0.1, k('12', 5) - 0.05, 'TAKAS MI?'], [k('12', 5), S12 - 0.05, 'ALMA']] },
  { sure: S13, ses: ['13'], mood: [[0.1, 'smug'], [l1 + 0.3, 'excited']], renk: ['kobalt', l1 + H - 0.2], hamle: [[10, 'Bxc6', 'b5', 'c6', l1, l1 + H, { takes: 'c6', ruzgar: 'b5', ikon: 'sol' }]], soz: [[l1 + H, S13 + 0.05, 'VEZİR ORTADA']], isaret: [[l1 + H + 0.1, S13 + 0.3, 'tehdit', 'e4', 'b']] },
  { sure: S14, ses: ['14'], mood: [[0.1, 'smug'], [m1, 'shock']], hamle: [[10, 'Qxe4+', 'e5', 'e4', m1, m1 + H, { takes: 'e4', ruzgar: 'f5' }]], soz: [[0.35, k('14', 5) - 0.05, 'KORUMA GİTTİ'], [k('14', 10) - 0.02, S14, 'ŞAH']] },
  { sure: S15, ses: ['15'], mood: [[0.1, 'smug'], [n1 + 0.3, 'excited']], renk: ['zumrut', n1 + H - 0.2], hamle: [[11, 'Bxe4', 'c6', 'e4', n1, n1 + H, { takes: 'e4', ruzgar: 'f5' }]], soz: [[n1 + H, S15 + 0.1, 'GERİ DÖNDÜ']] },
  { sure: S16, ses: ['16'], mood: [[0.1, 'smug'], [k('16', 5), 'smile']], soz: [[k('16', 3), 99, 'BUMERANG']], simge: [['e4', 0.05, 0.1, 1.5, 0.15, 0.75, 98, 99, 1.0]] },
];
const GENIS = [0, 0, 0, 38, -3, 47, 0.165], GENIS2 = [0, 0, 0, 37, 3, 47, 0.165];
const ORTA = [0.3, 0, -0.1, 25, -14, 38, 0.24], MERKEZ = [0.5, 0.5, -0.1, 14.2, -18, 23, 0.28];
export const YOL = [
  [0, 0, GENIS], [0, 0.4, [0, 0, 0, 37, -5, 47, 0.165]], [0, a2 - 0.2, [0.5, 0.4, -0.3, 15.5, -18, 26, 0.28]], [0, a2 + H + 0.25, [0.5, 0.45, -0.1, 15, -22, 24, 0.28]], [0, a3 - 0.05, [0.95, 0, 0, 27, -8, 44, 0.235]], [0, a4 + 0.2, [0.95, 0, -0.3, 26, -4, 42, 0.235]], [0, S1, [0.8, 0.2, -0.2, 20, 2, 34, 0.25]],
  [1, b1 + H + 0.3, [0.7, 0.45, 0, 15.2, 12, 25, 0.28]], [1, S2, [0.5, 0.45, 0, 14, 20, 23, 0.292]], [2, c1 + 0.15, [0, 0, 0, 34.5, 8, 45, 0.175]], [2, c1 + H + 0.3, [0, 0, 0, 36, 4, 46, 0.17]], [2, S3, [0, 0, 0, 36.5, 0, 47, 0.165]], [3, d1 - 0.2, [0, 0, 0, 36, -3, 46, 0.17]],
  [3, d1 + H + 0.5, [0.5, 0.5, 0, 14, -18, 23, 0.28]], [3, S4, [0.5, 0.5, -0.1, 13, -25, 21, 0.28]], [4, e1 - 0.1, [0.2, 0.1, -0.6, 22, -10, 36, 0.255]], [4, S5, [0.1, 0, 0, 26, -2, 42, 0.22]],
  [5, f1 + H, [0.2, 0.3, -0.1, 16.5, 8, 28, 0.27]], [5, f2 + H + 0.1, [0.3, 0.45, -0.2, 14, 16, 24, 0.3]], [5, S6, [0.3, 0.45, -0.3, 14, 18, 24, 0.3]], [6, g1 - 0.25, [-0.1, 0, 0, 36, 4, 46, 0.17]], [6, g2 + 0.1, [-0.1, 0, 0, 35, 0, 46, 0.17]],
  [6, g2 + H + 0.55, [-1.9, 0.9, -0.7, 14, -14, 20, 0.3]], [6, S7, [-1.9, 0.9, -0.7, 13.6, -17, 20, 0.3]], [7, h1 + 0.1, [-0.6, 0.4, -1.4, 18, -12, 32, 0.26]], [7, k('08', 4) + 0.5, [0.1, 0.4, -1.2, 15, 10, 26, 0.28]], [7, S8, [0.1, 0.4, -1.2, 14.6, 14, 26, 0.28]],
  [8, 0.75, [0, 0, 0, 36, 4, 46, 0.17]], [8, S9, [-0.2, 0, 0, 34, 2, 46, 0.175]], [9, 1.2, GENIS2], [9, S10, [0, 0, 0, 36, 0, 47, 0.17]], [10, 0.8, [0, 0, 0, 35.5, -2, 46, 0.17]],
  [10, j1, [0.3, 0.1, -0.4, 22, -8, 36, 0.255]], [10, j1 + H + 0.5, [0.5, 0.5, 0, 14, -18, 23, 0.302]], [11, k('12', 5), [0.5, 0.5, 0, 12.8, -26, 20, 0.28]], [11, S12 - 0.9, [0.45, 0.48, 0, 13.4, -24, 21, 0.28]],
  [12, l1 - 0.05, [-0.9, 0.2, -0.6, 21, -10, 33, 0.25]], [12, l1 + H + 0.45, [-1.3, 0.7, -1.2, 14, -6, 23, 0.29]], [12, S13, [-1.0, 0.6, -1.0, 14.6, 2, 24, 0.28]],
  [13, k('14', 2) + 0.25, [0, 0, 0, 36, 4, 46, 0.17]], [13, k('14', 5), [0, 0, 0, 35.5, 5, 46, 0.17]], [13, m1 + H + 0.3, [0.3, 0.4, 0, 15, 12, 26, 0.305]], [13, S14, [0.0, 0.3, -0.1, 17.5, 8, 30, 0.29]],
  [14, n1, [-0.3, 0.2, -0.5, 20, 0, 34, 0.255]], [14, n1 + H + 0.45, [0.4, 0.6, 0.1, 14, -12, 22, 0.29]], [15, 0.8, [0.5, 0.95, 0.3, 11.5, -19, 17, 0.31]], [15, S16, [0.5, 0.95, 0.3, 10.4, -10, 16, 0.31]],
];
