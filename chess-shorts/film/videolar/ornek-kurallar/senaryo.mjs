// Motor sınaması (yayınlanmaz): rok, geçerken alma, terfi; mat yok. test/kurallar.test.mjs okur
export const FEN = '4k3/P2p4/8/4P3/8/8/5PPP/4K2R b K - 0 1', SEN = 'w', MOTOR_ORNEGI = true;
export const SIMGE = { ad: 'yok (sınama)', ses: 'metal', neden: 'sınama' }, MUZIK = { hava: 'gerilim' }, ACILIS_RENGI = 'mor';
export const SAHNE = [
  { sure: 3.2, mood: [[-9, 'smile']], hamle: [[1, 'd5', 'd7', 'd5', 0.3, 0.8], [2, 'exd6', 'e5', 'd6', 1.8, 2.3, { takes: 'd5', ruzgar: 'c4' }]], soz: [[-1, 3, 'GEÇERKEN']] },
  { sure: 3.2, mood: [[0.2, 'smile']], hamle: [[2, 'Kf7', 'e8', 'f7', 0.2, 0.7], [3, 'O-O', 'e1', 'g1', 1.7, 2.3]], renk: ['kobalt', 2.3], soz: [[0.5, 3, 'ROK']] },
  { sure: 4.2, mood: [[0.2, 'smile']], hamle: [[3, 'Kf6', 'f7', 'f6', 0.2, 0.7], [4, 'a8=Q', 'a7', 'a8', 1.7, 2.2]], renk: ['zumrut', 2.2], soz: [[2.3, 4, 'VEZİR']] },
];
export const YOL = [[0, 0, [0, 0, 0, 38, 3, 47, 0.165]], [2, 4.2, [0, 0, 0, 37, 0, 47, 0.165]]];
