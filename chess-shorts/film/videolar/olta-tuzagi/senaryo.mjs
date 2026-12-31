// "Olta Tuzağı": standardın referans videosu (31 Aralık 2026, kanal sahibinin onayı). Alanların anlamı: ../../README.md
export const FEN = 'r1bqkb1r/pppp1ppp/2n2n2/1B2p3/4P3/5N2/PPPP1PPP/RNBQ1RK1 b kq - 5 4', SEN = 'b'; // SEN: izleyicinin tarafı, kamera hep oradadır
export const SIMGE = { ad: 'olta iğnesi', ses: 'misina', neden: 'at yem, rakip onu yutuyor; iğne sonda şahın yanında' };
export const MUZIK = { hava: 'sinsi', ad: 'olta-tuzagi-film' }, ACILIS_RENGI = 'safran', KISALTMA = true; // KISALTMA: scripts/olta-tuzagi.json'daki oyunun kısa yolu (8.Fxc6)
export const SAHNE = [
  { sure: 3.25, mood: [[-9, 'smile'], [1.3, 'smug']],
    ses: ['04', 2.9, [['Atın', 0, 0.44], ['öne', 0.44, 0.7], ['atlıyor.', 0.7, 1.1], ['Bu,', 1.3, 1.64], ['oltanın', 1.64, 2.12], ['ucundaki', 2.12, 2.64], ['yem.', 2.64, 2.84]]],
    hamle: [[4, 'Ng4', 'f6', 'g4', 0.25, 0.95]], soz: [[-1, 1.25, 'OLTA TUZAĞI'], [1.32, 3.1, 'YEM']], simge: [['g4', 0.10, 0.46, 1.42, 1.15, 1.8, 2.85, 3.4, 1.0]] },
  { sure: 2.15, mood: [[0.2, 'worried']],
    ses: ['05', 1.76, [['Rakip', 0, 0.46], ['piyonuyla', 0.46, 0.94], ['atını', 0.94, 1.26], ['kovalıyor.', 1.26, 1.68]]],
    hamle: [[5, 'h3', 'h2', 'h3', 0.62, 1.12]], soz: [[1.12, 4.1, 'TEHDİT']], isaret: [[1.36, 3.5, 'tehdit', 'g4']] },
  { sure: 3.35, mood: [[0.2, 'smug'], [1.6, 'smile']],
    ses: ['06', 3.0, [['Atın', 0, 0.38], ['kaçmıyor.', 0.38, 1.0], ['Kenar', 1.18, 1.54], ['piyonun', 1.54, 1.82], ['ilerleyip', 1.82, 2.38], ['onu', 2.38, 2.58], ['koruyor.', 2.58, 2.9]]],
    hamle: [[5, 'h5', 'h7', 'h5', 1.45, 2.0, { ikon: 'ust' }]], soz: [[2.0, 3.6, 'KORUMA']], isaret: [[2.38, 3.6, 'koruma', 'g4']] },
  { sure: 2.6, mood: [[0.2, 'neutral'], [0.85, 'shock'], [1.6, 'smug']],
    ses: ['07', 1.42, [['Rakip', 0, 0.5], ['yemi', 0.5, 0.72], ['yutuyor.', 0.72, 1.32]]],
    hamle: [[6, 'hxg4', 'h3', 'g4', 0.42, 1.02, { takes: 'g4', ruzgar: 'e6', ikon: 'sol' }]], soz: [[0.95, 2.6, 'HATA']], renk: ['mor', 0.78], simge: [['g4', 0.10, 0.42, 1.2, 1.3, 1.8, 2.45, 2.9, 0.92]] },
  { sure: 4.0, mood: [[0.2, 'smile'], [1.8, 'excited']],
    ses: ['08', 3.48, [['Piyonunla', 0, 0.6], ['geri', 0.6, 0.84], ['alıyorsun', 0.84, 1.3], ['ve', 1.3, 1.66], ['kalenin', 1.66, 2.1], ['önü', 2.1, 2.5], ['bir', 2.5, 2.72], ['anda', 2.72, 2.9], ['açılıyor.', 2.9, 3.42]]],
    hamle: [[6, 'hxg4', 'h5', 'g4', 0.7, 1.3, { takes: 'g4', ruzgar: 'e6', ikon: 'sol' }]], soz: [[2.0, 4.1, 'AÇIK HAT']], renk: ['zumrut', 1.06], isik: ['h8', 2.0, 2.15, 3.2, 4.1], odak: [[2.0, 4.1, ['h8', 'h7', 'h6', 'h5', 'h4', 'h3', 'h2', 'h1', 'g1']]] },
  { sure: 4.6, mood: [[0.2, 'smug'], [2.9, 'shock'], [3.7, 'smug']],
    ses: ['09', 4.3, [['Şimdi', 0, 0.52], ['rakibin', 0.52, 0.94], ['atı', 0.94, 1.2], ['tehlikede.', 1.2, 1.68], ['Geri', 1.86, 2.24], ['çekiliyor', 2.24, 2.58], ['ve', 2.58, 3.02], ['ikinci', 3.02, 3.42], ['hatasını', 3.42, 3.92], ['yapıyor.', 3.92, 4.2]]],
    hamle: [[7, 'Ne1', 'f3', 'e1', 2.1, 2.8, { ikon: 'ust' }]], soz: [[0.55, 2.8, 'TEHDİT'], [2.95, 4.95, 'İKİNCİ HATA']], isaret: [[0.6, 2.05, 'tehdit', 'f3']] },
  { sure: 3.8, mood: [[0.2, 'excited'], [1.9, 'smug']],
    ses: ['10', 3.42, [['Vezirin', 0, 0.7], ['açılan', 0.7, 1.06], ['hatta', 1.06, 1.28], ['iniyor.', 1.28, 1.76], ['Tek', 1.86, 2.04], ['hamlede', 2.04, 2.54], ['mat', 2.54, 2.78], ['tehdidi', 2.78, 3.14], ['var.', 3.14, 3.32]]],
    hamle: [[7, 'Qh4', 'd8', 'h4', 0.45, 1.25]], soz: [[1.8, 4.1, 'MAT TEHDİDİ']], renk: ['kobalt', 1.25], isaret: [[1.9, 3.8, 'tehdit', 'h1', 'b']] },
  { sure: 3.2, mood: [[0.2, 'shock'], [1.8, 'smug']],
    ses: ['15', 2.82, [['Rakip', 0, 0.48], ['bir', 0.48, 0.68], ['atını', 0.68, 1.0], ['daha', 1.0, 1.18], ['alıyor.', 1.18, 1.6], ['Artık', 1.78, 2.16], ['çok', 2.16, 2.36], ['geç.', 2.36, 2.62]]],
    hamle: [[8, 'Bxc6', 'b5', 'c6', 0.5, 1.08, { takes: 'c6', ruzgar: 'f6' }]], soz: globalThis.process?.env?.ABONE || new URLSearchParams(globalThis.location?.search).get('abone') > 0 ? [] : [[1.78, 3.4, 'ÇOK GEÇ']], abone: [1.12, 1.95, 3.17] },
  { sure: 6.2, mood: [[0.2, 'excited'], [1.8, 'smug'], [4.0, 'excited']],
    ses: ['16', 4.92, [['Vezirin', 0, 0.52], ['köşeye', 0.52, 0.92], ['iniyor.', 0.92, 1.4], ['Arkasında', 1.48, 2.12], ['o', 2.12, 2.44], ['hiç', 2.44, 2.74], ['oynamayan', 2.74, 3.22], ['kale', 3.22, 3.48], ['var.', 3.48, 3.8], ['Şah', 4.08, 4.42], ['mat.', 4.42, 4.76]]],
    hamle: [[8, 'Qh1#', 'h4', 'h1', 0.4, 1.35, { ikon: 'ust' }]], soz: [[2.2, 3.95, 'KALE'], [4.08, 99, 'ŞAH MAT']], renk: ['bordo', 1.35],
    isaret: [[2.2, 4.0, 'koruma', 'h1'], [4.3, 99, 'kapali', 'g1']], simge: [['g1', 0.14, 0.52, 1.95, 4.1, 4.65, 98, 99, 1.12]] },
];

// --- kamera: [sahne, saniye, [x, y, z, uzaklık, yön, yükseklik açısı, dikey kaydırma]]
const GENIS = [0, 0, 0, 38, -3, 47, 0.165], GENIS2 = [-0.1, 0, 0, 36.6, 2, 47, 0.165]; // 64 kare
const KANAT = [-1.7, 0, 0.35, 26.8, -8, 48, 0.262], KANAT2 = [-1.75, 0, 0.3, 25.4, -5, 48, 0.268]; // şah kanadı: h hattı baştan sona
const HAT = [-2.75, 0.2, 0.25, 22.5, -34, 27, 0.25], HAT2 = [-2.75, 0.2, 0.2, 21.4, -29, 27, 0.25]; // kale önde, şah ucunda
export const YOL = [
  [0, 0, GENIS], [0, 0.95, [-0.4, 0, 0, 35.4, -4, 46, 0.17]], [0, 1.85, [-2.55, 0.85, -0.5, 10, -24, 13, 0.3]], [0, 2.8, [-2.5, 0.85, -0.5, 9.4, -17, 13, 0.32]],
  [1, 0.5, KANAT], [2, 1.4, [-1.72, 0, 0.33, 26, -6.5, 48, 0.265]], [3, 0.4, KANAT2], [3, 1.3, [-2.5, 0.85, -0.5, 11.8, -20, 20, 0.3]], [3, 2.3, [-2.5, 0.85, -0.5, 10.8, -14, 19, 0.3]],
  [4, 0.6, [-1.75, 0, 0.3, 25.6, -4, 48, 0.25]], [4, 1.35, [-1.75, 0, 0.3, 25, -2, 48, 0.25]], [4, 2.35, HAT], [4, 3.8, HAT2],
  [5, 0.75, GENIS2], [5, 4.3, [0, 0, 0, 36, -2, 47, 0.165]], [6, 1.25, [-0.2, 0, 0, 35.2, -4, 46, 0.17]], [6, 2.15, [-2.75, 0.7, -1.7, 12.2, -21, 17, 0.27]], [6, 3.45, [-2.75, 0.7, -1.8, 11, -14, 17, 0.27]],
  [7, 0.56, [0, 0, 0, 36.6, -2, 47, 0.165]], [7, 1.7, [0, 0, 0, 36.2, 0, 46, 0.165]], [7, 2.4, [-0.1, 0, 0, 35.8, 0, 46, 0.165]], [8, 0.42, [-2.2, 0.2, -1.0, 21, -10, 36, 0.25]], [8, 1.35, [-2.6, 0.5, -2.6, 13.8, -20, 21, 0.28]], [8, 1.7, [-2.6, 0.5, -2.6, 13.5, -21, 21, 0.28]],
  [8, 2.5, HAT], [8, 3.85, HAT2], [8, 4.7, [-2.85, 1.0, -3.4, 10.4, -20, 12, 0.31]], [8, 6.2, [-2.85, 1.0, -3.4, 9.5, -14, 11, 0.32]],
];
