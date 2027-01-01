// "Ne mat ne pes": Steinitz – von Bardeleben, Hastings 1895. Zamanlar kelimelere bağlıdır: ses yenilenince sahneler kendiliğinden oturur
import { KELIMELER as K } from './kelimeler.mjs';
export const FEN = 'r1r5/pp1qnk1p/4Npp1/3p4/6Q1/8/PP3PPP/2R1R1K1 w - - 0 21', SEN = 'w';
export const SIMGE = { ad: 'silindir şapka', ses: 'metal', neden: 'rakibin şapkası: ilk kez karşına oturunca görünür, sonda yukarı çekilip gider' };
export const MUZIK = null, ACILIS_RENGI = 'safran'; // müzik yok: kanal sahibinin isteği (1 Ocak 2027)
const k = (no, i) => K[no][i][1] + 0.04, s = (no, i) => K[no].at(i)[2] + 0.04, son = (no, ek) => +(s(no, -1) + ek).toFixed(3); // k: i. kelimenin başı, s: sonu
// kaçış hamlelerinin başlangıcı: şahtan en az 0,95 sn sonra
const sahKac8 = Math.max(k('08', 5) + 0.65 + 1.3, s('08', -1) - 0.35), sahKac9 = Math.max(k('09', 8) + 1.0, s('09', -1) + 0.1);
const SURE = { '02': son('02', 0.25), '03': son('03', 0.3), '12': son('12', 0.3) };
export const SAHNE = [
  { sure: son('01', 0.35), ses: ['01'], mood: [[-9, 'neutral'], [1.0, 'smug'], [k('01', 6), 'shock']],
    hamle: [[21, 'Ng5+', 'e6', 'g5', 0.2, 0.85], [21, 'Ke8', 'f7', 'e8', k('01', 6), k('01', 6) + 0.6]],
    soz: [[-1, k('01', 3) - 0.05, 'MAT YOK'], [k('01', 3), k('01', 6) + 0.1, 'PES YOK'], [k('01', 8), 99, 'NASIL BİTTİ?']].map((q, i) => (i === 2 ? [q[0], son('01', 0.3), q[2]] : q)), isaret: [[1.0, k('01', 6), 'tehdit', 'd7']] },
  { sure: SURE['02'], ses: ['02'], mood: [[0.2, 'excited'], [k('02', 3), 'worried']],
    hamle: [[22, 'Rxe7+', 'e1', 'e7', 0.3, 0.98, { takes: 'e7', ruzgar: 'e5', ikon: 'sag' }]], renk: ['mor', 0.73], soz: [[k('02', 4), SURE['02'] - 0.02, 'YEM']], isaret: [[k('02', 6), SURE['02'] + 0.1, 'tehdit', 'e7']] },
  { sure: SURE['03'], ses: ['03'], mood: [[0.2, 'smug']],
    soz: [[0.15, k('03', 4) - 0.05, 'VEZİR GİDER'], [k('03', 4), SURE['03'], 'KALE GİDER']], isaret: [[0.2, k('03', 4) - 0.05, 'tehdit', 'd7'], [k('03', 4), SURE['03'], 'tehdit', 'c8']] },
  { sure: Math.max(son('04', 0.3), k('04', 4) + 1.1), ses: ['04'], mood: [[0.2, 'neutral'], [k('04', 4), 'smile']], hamle: [[22, 'Kf8', 'e8', 'f8', k('04', 4) - 0.1, k('04', 4) + 0.45]] },
  { sure: son('05', 0.35), ses: ['05'], mood: [[0.2, 'smile'], [k('05', 4), 'neutral']], renk: ['zumrut', 0.05, 'f8'], soz: [[0.1, k('05', 3) - 0.1, 'HASTINGS 1895'], [k('05', 4), son('05', 0.1), 'RAKİP']],
    simge: [['f8', 0, 0, 2.06, k('05', 3), k('05', 3) + 0.65, son('05', -0.2), son('05', 0.3), 1]] },
  { sure: Math.max(son('06', 0.45), s('06', 3) + 2.4), ses: ['06'], mood: [[0.2, 'excited'], [k('06', 4), 'smug']], soz: [[0.1, s('06', 3) + 0.05, 'BEDAVA VEZİR']], isaret: [[0.3, s('06', 3) + 0.2, 'tehdit', 'd7', 'w']], abone: [s('06', 3) + 0.15, s('06', 3) + 0.95, s('06', 3) + 2.2] },
  { sure: son('07', 0.35), ses: ['07'], mood: [[0.1, 'shock'], [k('07', 8), 'worried']], renk: ['kobalt', 0.05, 'd7'], soz: [[0.1, k('07', 2), 'DOKUNMA'], [k('07', 8), son('07', 0.25), 'MAT OLURSUN']],
    isaret: [[k('07', 3), son('07', 0.1), 'tehdit', 'c1']], odak: [[k('07', 3), son('07', 0.2), ['c8', 'c7', 'c6', 'c5', 'c4', 'c3', 'c2', 'c1', 'd1', 'e1', 'f1', 'g1']]] },
  { sure: sahKac8 + 1.4, ses: ['08'], mood: [[0.2, 'smug'], [k('08', 8), 'excited']], hamle: [[23, 'Rf7+', 'e7', 'f7', k('08', 5), k('08', 5) + 0.6, { ikon: 'sag' }], [23, 'Kg8', 'f8', 'g8', sahKac8, sahKac8 + 0.55]],
    soz: [[0.2, k('08', 5), 'ŞAH, ŞAH, ŞAH'], [k('08', 8), sahKac8 + 0.8, 'YİNE YEM']], isaret: [[k('08', 5) + 0.7, sahKac8, 'tehdit', 'f7']] },
  { sure: sahKac9 + 1.15, ses: ['09'], mood: [[0.2, 'excited'], [k('09', 5), 'smug']], hamle: [[24, 'Rg7+', 'f7', 'g7', 0.1, 0.7, { ikon: 'sol' }], [24, 'Kh8', 'g8', 'h8', sahKac9, sahKac9 + 0.55]],
    soz: [[k('09', 3), k('09', 6) - 0.05, 'BURNUNUN DİBİ'], [k('09', 6), sahKac9 + 0.6, 'VEZİR GİDER']], isaret: [[k('09', 6), sahKac9, 'tehdit', 'd7', 'w']] },
  { sure: son('10', 0.35), ses: ['10'], mood: [[0.2, 'excited'], [k('10', 4), 'smug']], hamle: [[25, 'Rxh7+', 'g7', 'h7', 0.35, 1.0, { takes: 'h7', ruzgar: 'h5' }]], renk: ['safran', 0.75],
    soz: [[k('10', 4), son('10', 0.25), '4 KEZ YEM']], odak: [[k('10', 4), son('10', 0.1), ['e7', 'f7', 'g7', 'h7']]] },
  { sure: son('11', 0.5), ses: ['11'], mood: [[0.2, 'smug']], soz: [[0.1, son('11', 0.3), 'ÇARE YOK']], isaret: [[0.15, son('11', 0.3), 'tehdit', 'h8', 'w']] },
  { sure: SURE['12'], ses: ['12'], mood: [[0.2, 'shock'], [k('12', 5), 'neutral']], renk: ['mor', 0.05, 'h8'], soz: [[k('12', 3), k('12', 5) - 0.05, 'KALKTI'], [k('12', 5), SURE['12'] - 0.05, 'SÜRE BİTTİ']],
    simge: [['h8', 0, 0, 2.06, 0.2, 0.9, SURE['12'] + k('13', 4) + 0.15, SURE['12'] + k('13', 6) + 0.25, 1]] },
  { sure: son('13', 0.9), ses: ['13'], mood: [[0.1, 'neutral'], [k('13', 4), 'smile']], soz: [[0.05, k('13', 2) - 0.02, 'NE MAT'], [k('13', 2), k('13', 4) - 0.05, 'NE PES'], [k('13', 5), 99, 'GİTTİ']] },
];
const GENIS = [0.1, 0, 0, 42.4, 24, 58, 0.15], GENIS2 = [0.1, 0, 0, 41.8, 21, 58, 0.15], KANAT = [1.1, 0, -0.3, 33.6, 23, 58, 0.212]; // yandan ve yüksekten: g5'teki at, g4'teki vezirin arkasında kalmaz
const SAPKA = [0.9, 0.9, -2.6, 13.6, 14, 20, 0.3], SON = [2.3, 0.95, -2.6, 13.8, -18, 20, 0.3];
export const YOL = [
  [0, 0, GENIS], [0, 2.6, [0.1, 0, 0, 42, 22, 58, 0.15]], [1, 0.9, [0.1, 0, 0, 41.6, 24, 58, 0.155]], [1, SURE['02'], [0.3, 0, -0.5, 36.6, 24, 57, 0.175]], [2, SURE['03'], [0, 0, -0.3, 38.4, 21, 57, 0.165]],
  [3, k('04', 4), [0.2, 0, -0.5, 36, 23, 56, 0.175]], [4, 0.3, [0.3, 0.1, -0.7, 33.4, 22, 54, 0.185]], [4, k('05', 3) + 0.65, SAPKA], [4, son('05', -0.1), [0.9, 0.9, -2.6, 12.8, 9, 20, 0.3]],
  [5, 0.9, GENIS], [5, 3.4, GENIS2], [6, 1.2, [0.1, 0, 0, 41.4, 20, 57, 0.15]], [6, son('07', 0.3), [0.1, 0, 0, 41, 18, 56, 0.15]],
  [7, k('08', 5) - 0.1, [0.9, 0, -0.3, 35, 21, 58, 0.202]], [7, sahKac8 + 0.5, KANAT], [8, 0.7, [1.1, 0, -0.3, 33.2, 22, 58, 0.217]], [8, k('09', 6), [0.8, 0, -0.35, 34.8, 20, 57, 0.207]], [8, sahKac9, [1, 0, -0.3, 34, 22, 58, 0.212]],
  [9, 0.35, KANAT], [9, 1.1, [1.1, 0, -0.3, 33, 24, 57, 0.217]], [9, k('10', 6), [0.1, 0, 0, 41, 21, 57, 0.155]], [9, son('10', 0.3), [0.1, 0, 0, 40.4, 18, 57, 0.155]],
  [11, 1.0, SON], [11, SURE['12'], [2.3, 0.97, -2.6, 13, -14, 20, 0.3]], [12, k('13', 5), [2.3, 0.97, -2.6, 13, -11, 20, 0.3]], [12, son('13', 0.9), [2.2, 0.8, -2.4, 15, -9, 22, 0.29]],
];
