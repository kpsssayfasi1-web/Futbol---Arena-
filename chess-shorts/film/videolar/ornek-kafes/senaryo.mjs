// Motor örneği (yayınlanmaz, sessizdir): beyazın tarafından oynanan bir oyun ve olta dışında bir görsel işaret. Yeni video buradan ya da olta-tuzagi'ndan kopyalanarak başlar
export const FEN = 'r3r2k/pp4pp/1qb2n2/2p3N1/2Q2B2/2P5/PP3PPP/3R2K1 b - - 0 18', SEN = 'w', MOTOR_ORNEGI = true;
export const SIMGE = { ad: 'kafes', ses: 'metal', neden: 'şah kendi taşlarının arasında kapalı kalıyor' };
export const MUZIK = { hava: 'gerilim' }, ACILIS_RENGI = 'kobalt';
export const SAHNE = [
  { sure: 4.6, mood: [[-9, 'smile'], [1.2, 'smug']], hamle: [[18, 'Ne4', 'f6', 'e4', 0.4, 1.05]], soz: [[-1, 1.3, 'BOĞULMUŞ MAT'], [1.4, 4.4, 'KAFES']], simge: [['h8', 0, 0, 2.2, 1.5, 2.3, 3.7, 4.3, 1]] },
  { sure: 4.0, mood: [[0.2, 'excited']], hamle: [[19, 'Nf7+', 'g5', 'f7', 0.5, 1.15], [19, 'Kg8', 'h8', 'g8', 2.4, 2.95]], renk: ['mor', 1.15], soz: [[1.2, 3.8, 'ŞAH']], isaret: [[1.35, 2.35, 'tehdit', 'h8', 'w']] },
  { sure: 4.0, mood: [[0.2, 'excited']], hamle: [[20, 'Nh6+', 'f7', 'h6', 0.5, 1.15], [20, 'Kh8', 'g8', 'h8', 2.6, 3.1]], renk: ['safran', 1.15], soz: [[1.2, 3.8, 'ÇİFTE ŞAH']], isaret: [[1.35, 2.55, 'tehdit', 'g8', 'w']] },
  { sure: 5.1, mood: [[0.2, 'smug'], [1.4, 'shock'], [3.5, 'smile']], hamle: [[21, 'Qg8+', 'c4', 'g8', 0.5, 1.3, { ikon: 'sol' }], [21, 'Rxg8', 'e8', 'g8', 2.75, 3.4, { takes: 'g8', ruzgar: 'e6' }]], renk: ['zumrut', 1.3], soz: [[1.4, 3.35, 'FEDA']], abone: [3.45, 4.25, 5.55] },
  { sure: 4.6, mood: [[0.2, 'excited']], hamle: [[22, 'Nf7#', 'h6', 'f7', 0.5, 1.4, { ikon: 'ust' }]], renk: ['bordo', 1.4], soz: [[2.2, 99, 'ŞAH MAT']], simge: [['h8', 0, 0, 2.2, 2.1, 2.7, 98, 99, 1]] },
];
const GENIS = [0, 0, 0, 37.6, 3, 47, 0.165], KANAT = [1.72, 0, -0.35, 26.4, 7, 48, 0.23];
export const YOL = [
  [0, 0, GENIS], [0, 1.1, [0.2, 0, 0, 36, 2, 47, 0.165]], [0, 2.3, [2.5, 0.7, -2.2, 14, 20, 24, 0.27]], [0, 3.6, [2.5, 0.7, -2.2, 13.2, 15, 24, 0.27]], [1, 0.45, KANAT], [2, 1.2, [1.72, 0, -0.35, 25.6, 5, 48, 0.23]],
  [3, 0.3, [0.1, 0, 0, 36.4, 3, 47, 0.165]], [3, 4.6, [0.2, 0, 0, 35.6, 1, 47, 0.165]], [4, 0.45, KANAT], [4, 1.5, [1.8, 0.3, -1.2, 21, 10, 38, 0.25]], [4, 2.8, [2.6, 0.8, -2.6, 13, 20, 22, 0.29]], [4, 4.6, [2.6, 0.8, -2.6, 11.8, 14, 21, 0.3]],
];
