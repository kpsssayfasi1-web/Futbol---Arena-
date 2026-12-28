// "Olta Tuzağı", stüdyo filmi (tam video): hamleler, kurgu ve kamera. Her şey zamanın saf fonksiyonudur.
// Bir sahne = bir anlatım cümlesi. Sahne içindeki bütün zamanlar sahnenin başına göredir; bir sahnenin süresi değişince sonrası kendiliğinden kayar.
// Kural: her hamle tek çekimde başlar ve biter; kalkış ve varış karesi kadrajda; hamlenin adı duvarda, amacı üstünde, taşların rolü yanlarında.
// t = ekran zamanı, s = hikâye zamanı. Kanca (ilk sahne) hikâyenin ilerisinden üç an gösterir; sonra s = t.
export const FEN = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const XZ = (sq) => ({ x: 3.5 - 'abcdefgh'.indexOf(sq[0]), z: +sq[1] - 4.5 }); // siyahın gözünden: h solda, 8. yatay önde

// --- setler: fon, açık kare, koyu kare, kenar, hamle karesi (altın; safran sette altın seçilmediği için turkuaz)
const ALTIN = '#f7bf4b';
export const SETLER = {
  kirmizi: ['#d2301d', '#e58f7a', '#a32a1a', '#6d0f09', ALTIN], bordo: ['#8a0f1c', '#c9716f', '#651520', '#2c0307', ALTIN],
  safran: ['#e39a1c', '#eec584', '#ad6a16', '#7d4606', '#10c4b4'], zumrut: ['#0c7758', '#86c4a8', '#1a6b50', '#03291f', ALTIN],
  kobalt: ['#1c45bd', '#8fa6ee', '#2443a0', '#07153f', ALTIN], mor: ['#5a2a9c', '#b39ae0', '#53329a', '#1c0a3a', ALTIN], gece: ['#232a44', '#8791b6', '#2a3354', '#070a14', ALTIN],
};
const HAT_KARE = ['h8', 'h7', 'h6', 'h5', 'h4', 'h3', 'h2', 'h1'];

// --- sahneler. ses: [dosya, süre, kelimeler, dosyada başlangıç]; hamle: [no, san, kalkış, varış, başla, in, ek]; soz: [başla, bitiş, yazı, kim]; odak: [başla, bitiş, kareler]
// cekim: [başla, set, yol, ek]; yol: [zaman 0..1, x, y, z, uzaklık, yön, yükseklik açısı]; yön 0 = siyahın arkası, eksi = h hattı tarafı
// isik: h hattına düşen ışık [başla, git, son, bitiş, ilk z]; igne: [çekim sırası, kare, sağ, ön, y, başla, in, ölçek]
const SAHNE = [
  { sure: 5.75, mood: [[-9, 'shock'], [1.9, 'excited'], [3.6, 'smug']],
    ses: ['01', 5.5, [['Rakip', 0, 0.48], ['bedava', 0.48, 0.94], ['bir', 0.94, 1.14], ['at', 1.14, 1.28], ['alıyor,', 1.28, 1.82], ['onuncu', 2.0, 2.34], ['hamlede', 2.34, 2.76], ['mat', 2.76, 2.94], ['oluyor.', 2.94, 3.42], ['Sebebi,', 3.6, 4.08], ['hiç', 4.34, 4.56], ['oynamadığın', 4.56, 5.0], ['bir', 5.0, 5.14], ['kale.', 5.14, 5.44]]],
    soz: [[-1, 1.9, 'BEDAVA AT'], [1.9, 3.5, '10. HAMLE: MAT'], [3.5, 5.75, 'BU KALE']], isik: [3.55, 3.9, 4.9, 5.75, 3.6], odak: [[3.6, 5.95, [...HAT_KARE, 'g1']]],
    cekim: [[0, 'kirmizi', [[0, -2.4, 0.5, -0.5, 9.2, 24, 16], [1, -2.45, 0.55, -0.5, 7.9, 34, 15]], { yakin: 5 }], [1.9, 'bordo', [[0, -3.0, 0.75, -3.2, 8.6, 14, 13], [1, -3.0, 0.75, -3.3, 7.2, 24, 12]]],
      [3.5, 'zumrut', [[0, -3.2, 0.6, 2.9, 8.2, 24, 13], [1, -3.1, 0.55, 1.6, 10.4, 14, 16]]]],
    igne: [[1, 'g1', 0.13, 0.50, 1.60, 2.86, 3.2, 1.05]] },
  { sure: 4.65, mood: [[0.1, 'neutral'], [2.2, 'smile']],
    ses: ['02', 4.05, [['Yemi', 0, 0.38], ['dördüncü', 0.38, 0.9], ['hamlede', 0.9, 1.32], ['atıyorsun.', 1.32, 1.84], ['Önce', 2.04, 2.42], ['iki', 2.42, 2.64], ['taraf', 2.64, 2.9], ['da', 2.9, 3.06], ['taşlarını', 3.06, 3.56], ['çıkarıyor.', 3.56, 4.0]]],
    hamle: [[2, 'Nf3', 'g1', 'f3', 0.35, 0.80, { style: 'leap', amp: 0.45 }], [2, 'Nc6', 'b8', 'c6', 1.45, 1.90, { style: 'leap', amp: 0.45 }], [3, 'Bb5', 'f1', 'b5', 2.55, 2.99, { style: 'kay', amp: 0.45 }], [3, 'Nf6', 'g8', 'f6', 3.67, 4.12, { style: 'leap', amp: 0.45 }]],
    soz: [[0, 1.16, 'AT f3', 'rakip'], [1.16, 2.26, 'AT c6', 'sen'], [2.26, 3.38, 'FİL b5', 'rakip'], [3.38, 4.65, 'AT f6', 'sen']],
    cekim: [[0, 'kobalt', 'A']] },
  { sure: 2.8, mood: [[0.2, 'neutral'], [1.4, 'smug']],
    ses: ['03', 2.46, [['Rakip', 0.1, 0.4], ['rok', 0.4, 0.62], ['yapıyor,', 0.62, 1.06], ['şahı', 1.34, 1.64], ['güvende', 1.64, 1.96], ['görünüyor.', 1.96, 2.42]], 1.5],
    hamle: [[4, 'O-O', 'e1', 'g1', 0.42, 1.0, { style: 'sweep', amp: 0.6, rok: ['h1', 'f1', 0.12, 0.2] }]],
    soz: [[0, 1.45, 'ROK', 'rakip'], [1.45, 2.8, 'ŞAH GÜVENDE']], odak: [[1.45, 2.85, ['g1', 'f1', 'f2', 'g2', 'h2', 'h1']]],
    amac: [[1.04, 2.8, 'AMAÇ: ŞAHI SAKLAMAK', 'rakip']], cekim: [[0, 'kobalt', 'A']] },
  { sure: 3.6, mood: [[0.1, 'neutral'], [1.4, 'smug']],
    ses: ['04', 2.9, [['Atın', 0, 0.44], ['öne', 0.44, 0.7], ['atlıyor.', 0.7, 1.1], ['Bu,', 1.3, 1.64], ['oltanın', 1.64, 2.12], ['ucundaki', 2.12, 2.64], ['yem.', 2.64, 2.84]]],
    hamle: [[4, 'Ng4', 'f6', 'g4', 0.36, 1.10, { style: 'leap', amp: 0.8 }]], soz: [[0, 2.42, 'AT g4', 'sen'], [2.42, 3.6, 'YEM']],
    amac: [[1.12, 2.42, 'AMAÇ: YEM BIRAKMAK', 'sen']], cekim: [[0, 'safran', 'A'], [2.42, 'safran', [[0, -2.55, 0.62, -0.5, 6.5, -24, 10], [1, -2.5, 0.62, -0.5, 5.7, -16, 10]]]], igne: [[1, 'g4', 0.10, 0.42, 1.30, 2.42, 2.8, 0.92]] },
  { sure: 2.05, mood: [[0.2, 'worried']],
    ses: ['05', 1.76, [['Rakip', 0, 0.46], ['piyonuyla', 0.46, 0.94], ['atını', 0.94, 1.26], ['kovalıyor.', 1.26, 1.68]]],
    hamle: [[5, 'h3', 'h2', 'h3', 0.4, 0.86, { style: 'push' }]], soz: [[0, 2.05, 'PİYON h3', 'rakip']], odak: [[1.02, 2.05, ['h3', 'g4']]], amac: [[1.0, 2.05, 'AMAÇ: ATI KOVMAK', 'rakip']], etiket: [[1.02, 2.05, 'h3', 'SALDIRIYOR', 'ust', 'rakip', 'g4'], [1.14, 2.05, 'g4', 'KORUMASIZ', 'sag', 'sen']], tepki: [[0.98, 'h3', 'g4', 'yaklas'], [1.1, 'g4', 'h3', 'cekil', 4.4]], cekim: [[0, 'safran', 'B']] },
  { sure: 3.35, mood: [[0.2, 'smug'], [1.6, 'smile']],
    ses: ['06', 3.0, [['Atın', 0, 0.38], ['kaçmıyor.', 0.38, 1.0], ['Kenar', 1.18, 1.54], ['piyonun', 1.54, 1.82], ['ilerleyip', 1.82, 2.38], ['onu', 2.38, 2.58], ['koruyor.', 2.58, 2.9]]],
    hamle: [[5, 'h5', 'h7', 'h5', 1.52, 2.16, { style: 'push' }]], soz: [[1.0, 3.35, 'PİYON h5', 'sen']], odak: [[0, 1.42, ['h3', 'g4']], [2.22, 3.35, ['h5', 'g4']]],
    amac: [[2.2, 3.35, 'AMAÇ: ATI KORUMAK', 'sen']], etiket: [[0, 1.42, 'h3', 'SALDIRIYOR', 'ust', 'rakip', 'g4'], [0, 1.42, 'g4', 'KORUMASIZ', 'sag', 'sen'], [2.22, 3.35, 'h5', 'KORUYOR', 'ust', 'sen', 'g4']], tepki: [[2.3, 'h5', 'g4', 'yaklas']], cekim: [[0, 'safran', 'B']] },
  { sure: 3.85, mood: [[0.2, 'neutral'], [0.95, 'shock'], [1.7, 'smug']],
    ses: ['07', 3.6, [['Rakip', 0, 0.5], ['yemi', 0.5, 0.72], ['yutuyor.', 0.72, 1.32], ['Oysa', 1.46, 1.84], ['o', 1.84, 2.0], ['atı', 2.0, 2.26], ['orada', 2.26, 2.5], ['bırakması', 2.5, 2.98], ['gerekiyordu.', 2.98, 3.5]]],
    hamle: [[6, 'hxg4', 'h3', 'g4', 0.42, 0.98, { style: 'omuz', takes: 'g4', amp: 1, temas: 0.17 }]], soz: [[0, 0.98, 'PİYON g4', 'rakip'], [0.98, 3.85, 'HATA ??', 'rakip']],
    amac: [[1.1, 3.85, 'NEDEN: HATTI AÇIYOR', 'rakip']], cekim: [[0, 'kirmizi', 'B'], [1.75, 'kirmizi', [[0, -2.55, 0.62, -0.5, 6.6, -22, 11], [1, -2.55, 0.62, -0.5, 5.8, -14, 11]]]], igne: [[1, 'g4', 0.10, 0.42, 1.12, 1.78, 2.3, 0.86]] },
  { sure: 3.75, mood: [[0.2, 'smile'], [1.8, 'excited']],
    ses: ['08', 3.48, [['Piyonunla', 0, 0.6], ['geri', 0.6, 0.84], ['alıyorsun', 0.84, 1.3], ['ve', 1.3, 1.66], ['kalenin', 1.66, 2.1], ['önü', 2.1, 2.5], ['bir', 2.5, 2.72], ['anda', 2.72, 2.9], ['açılıyor.', 2.9, 3.42]]],
    hamle: [[6, 'hxg4', 'h5', 'g4', 0.42, 1.0, { style: 'omuz', takes: 'g4', amp: 0.85, temas: 0.17 }]], soz: [[0, 1.55, 'PİYON g4', 'sen'], [1.65, 3.75, 'AÇIK HAT']], isik: [1.6, 2.0, 2.95, 3.75, 3.6], odak: [[1.7, 3.95, [...HAT_KARE, 'g1']]],
    amac: [[1.06, 1.62, 'AMAÇ: HATTI AÇMAK', 'sen']], etiket: [[2.0, 3.75, 'h8', 'ÖNÜ AÇILDI', 'sag', 'sen']], cekim: [[0, 'zumrut', 'C']] },
  { sure: 4.6, mood: [[0.2, 'smug'], [2.6, 'shock'], [3.4, 'smug']],
    ses: ['09', 4.3, [['Şimdi', 0, 0.52], ['rakibin', 0.52, 0.94], ['atı', 0.94, 1.2], ['tehlikede.', 1.2, 1.68], ['Geri', 1.86, 2.24], ['çekiliyor', 2.24, 2.58], ['ve', 2.58, 3.02], ['ikinci', 3.02, 3.42], ['hatasını', 3.42, 3.92], ['yapıyor.', 3.92, 4.2]]],
    hamle: [[7, 'Ne1', 'f3', 'e1', 2.2, 2.88, { style: 'leap', amp: 0.45 }]], soz: [[1.85, 3.25, 'AT e1', 'rakip'], [3.25, 4.6, '2. HATA ??', 'rakip']], odak: [[0.3, 1.9, ['g4', 'f3']], [3.35, 4.6, ['h4', 'e1']]],
    etiket: [[0.3, 1.9, 'g4', 'SALDIRIYOR', 'ust', 'sen', 'f3'], [0.42, 1.9, 'f3', 'TEHLİKEDE', 'sag', 'rakip'], [3.4, 4.6, 'h4', 'KORUMASIZ', 'kare', 'rakip']], amac: [[2.92, 3.25, 'AMAÇ: ATI KURTARMAK', 'rakip'], [3.25, 4.6, 'NEDEN: h4 BOŞ KALDI', 'rakip']], tepki: [[0.3, 'g4', 'f3', 'yaklas'], [0.42, 'f3', 'g4', 'cekil', 1.65]], cekim: [[0, 'zumrut', 'C']] },
  { sure: 3.65, mood: [[0.2, 'excited'], [1.9, 'smug']],
    ses: ['10', 3.42, [['Vezirin', 0, 0.7], ['açılan', 0.7, 1.06], ['hatta', 1.06, 1.28], ['iniyor.', 1.28, 1.76], ['Tek', 1.86, 2.04], ['hamlede', 2.04, 2.54], ['mat', 2.54, 2.78], ['tehdidi', 2.78, 3.14], ['var.', 3.14, 3.32]]],
    hamle: [[7, 'Qh4', 'd8', 'h4', 0.45, 1.26, { style: 'vals', amp: 0.8 }]], soz: [[0, 1.82, 'VEZİR h4', 'sen'], [1.82, 3.65, 'MAT TEHDİDİ']], isik: [1.85, 1.95, 2.4, 3.65, -0.5], odak: [[1.85, 3.85, ['h4', 'h3', 'h2', 'h1', 'g1']]],
    amac: [[1.3, 1.82, 'AMAÇ: MAT TEHDİDİ', 'sen']], tepki: [[2.05, 'g1', 'h4', 'cekil']], cekim: [[0, 'kobalt', 'C'], [1.82, 'kobalt', [[0, -3.0, 0.75, -1.6, 8.8, -23, 13], [1, -3.0, 0.75, -2.0, 7.6, -14, 13]]]] },
  { sure: 3.75, mood: [[0.2, 'worried']],
    ses: ['11', 3.5, [['Ama', 0, 0.32], ['rakip', 0.32, 0.62], ['piyonunu', 0.62, 1.1], ['sürüyor', 1.1, 1.58], ['ve', 1.58, 1.9], ['şahına', 1.9, 2.26], ['bir', 2.26, 2.52], ['kaçış', 2.52, 2.76], ['karesi', 2.76, 3.14], ['açıyor.', 3.14, 3.44]]],
    hamle: [[8, 'f4', 'f2', 'f4', 0.68, 1.26, { style: 'push' }]], soz: [[0, 1.85, 'PİYON f4', 'rakip'], [1.85, 3.75, 'KAÇIŞ: f2']], odak: [[1.9, 3.75, ['g1', 'f2']]],
    amac: [[1.3, 3.75, 'AMAÇ: KAÇIŞ AÇMAK', 'rakip']], etiket: [[2.0, 3.75, 'f2', 'KAÇIŞ KARESİ', 'kare', 'rakip']], cekim: [[0, 'mor', 'D']] },
  { sure: 4.45, mood: [[0.2, 'neutral'], [2.3, 'smug']],
    ses: ['12', 4.18, [['Şah', 0, 0.36], ['çekmek', 0.36, 0.74], ['için', 0.74, 0.94], ['acele', 0.94, 1.24], ['etmiyorsun.', 1.24, 1.88], ['Önce', 2.0, 2.38], ['küçük', 2.38, 2.7], ['piyonun', 2.7, 3.16], ['o', 3.16, 3.24], ['kareyi', 3.24, 3.6], ['kapatıyor.', 3.6, 4.08]]],
    hamle: [[8, 'g3', 'g4', 'g3', 2.4, 3.02, { style: 'push' }]], soz: [[1.98, 3.4, 'PİYON g3', 'sen'], [3.4, 4.45, 'KAÇIŞ YOK']], odak: [[3.4, 4.65, ['g3', 'f2', 'h2', 'g1']]],
    amac: [[3.06, 4.45, 'AMAÇ: KAÇIŞI KAPATMAK', 'sen']], etiket: [[0.2, 2.2, 'f2', 'KAÇIŞ KARESİ', 'kare', 'rakip'], [3.4, 4.45, 'g3', 'f2 KAPALI', 'ust', 'sen', 'f2']], tepki: [[3.42, 'g3', 'f2', 'yaklas']], cekim: [[0, 'mor', 'D']] },
  { sure: 3.35, mood: [[0.2, 'worried'], [2.0, 'shock']],
    ses: ['13', 3.12, [['Rakip', 0, 0.46], ['son', 0.46, 0.74], ['çare', 0.74, 1.08], ['olarak', 1.08, 1.42], ['vezirini', 1.42, 1.94], ['hattın', 1.94, 2.34], ['ortasına', 2.34, 2.72], ['atıyor.', 2.72, 3.04]]],
    hamle: [[9, 'Qh5', 'd1', 'h5', 1.4, 2.16, { style: 'vals', amp: 0.7 }]], soz: [[0, 1.15, 'SON ÇARE'], [1.15, 3.35, 'VEZİR h5', 'rakip']], amac: [[2.2, 3.35, 'AMAÇ: HATTI KAPATMAK', 'rakip']], etiket: [[2.3, 3.35, 'h5', 'KORUMASIZ', 'sag', 'rakip']], tepki: [[2.34, 'h4', 'h5', 'yaklas'], [2.46, 'h5', 'h4', 'cekil']], cekim: [[0, 'safran', 'D']] },
  { sure: 2.75, mood: [[0.2, 'excited']],
    ses: ['14', 2.45, [['Vezirin', 0, 0.54], ['onu', 0.54, 0.74], ['alıyor.', 0.74, 1.28], ['Hat', 1.4, 1.6], ['yeniden', 1.6, 2.06], ['açık.', 2.06, 2.3]]],
    hamle: [[9, 'Qxh5', 'h4', 'h5', 0.42, 1.04, { style: 'bic', takes: 'h5', amp: 0.9, temas: 0.16, dilim: [[0.3, 3.0], [1.9, 0.7], [2.2, -0.2]] }]], soz: [[0, 2.75, 'VEZİR h5', 'sen']], isik: [1.42, 1.5, 2.1, 2.75, 0.5], odak: [[1.45, 2.95, ['h5', 'h4', 'h3', 'h2', 'h1', 'g1']]],
    amac: [[1.12, 2.75, 'AMAÇ: HATTI AÇMAK', 'sen']], cekim: [[0, 'zumrut', 'D']] },
  { sure: 3.4, mood: [[0.2, 'shock'], [1.8, 'smug']],
    ses: ['15', 2.82, [['Rakip', 0, 0.48], ['bir', 0.48, 0.68], ['atını', 0.68, 1.0], ['daha', 1.0, 1.18], ['alıyor.', 1.18, 1.6], ['Artık', 1.78, 2.16], ['çok', 2.16, 2.36], ['geç.', 2.36, 2.62]]],
    hamle: [[10, 'Bxc6', 'b5', 'c6', 0.45, 1.04, { style: 'kesme', takes: 'c6', amp: 0.8, temas: 0.12, dilim: [[-1.8, 0.1], [2.1, -0.1]] }]], soz: [[0, 1.72, 'FİL c6', 'rakip']], odak: [[1.75, 3.3, ['h5', 'h4', 'h3', 'h2', 'h1', 'g1']]],
    amac: [[1.1, 1.72, 'AMAÇ: BİR AT DAHA', 'rakip']], cekim: [[0, 'gece', 'D'], [1.72, 'gece', [[0, -3.0, 0.8, -0.6, 9.4, -22, 12], [1, -3.0, 0.8, -1.0, 8.2, -14, 12]]]] },
  { sure: 6.3, mood: [[0.2, 'excited'], [1.6, 'smug'], [4.0, 'excited']],
    ses: ['16', 4.92, [['Vezirin', 0, 0.52], ['köşeye', 0.52, 0.92], ['iniyor.', 0.92, 1.4], ['Arkasında', 1.48, 2.12], ['o', 2.12, 2.44], ['hiç', 2.44, 2.74], ['oynamayan', 2.74, 3.22], ['kale', 3.22, 3.48], ['var.', 3.48, 3.8], ['Şah', 4.08, 4.42], ['mat.', 4.42, 4.76]]],
    hamle: [[10, 'Qh1#', 'h5', 'h1', 0.36, 1.36, { style: 'dive', amp: 1.25, mate: true }]], soz: [[0, 1.6, 'VEZİR h1', 'sen'], [2.3, 4.02, 'KALE'], [4.02, 99, 'ŞAH MAT']], isik: [1.66, 1.78, 2.5, 4.02, 3.6],
    etiket: [[2.0, 4.02, 'h8', 'VEZİRİ KORUYOR', 'sag', 'sen', 'h1'], [3.0, 4.02, 'g3', 'f2 KAPALI', 'sag', 'sen', 'f2']], odak: [[1.7, 4.02, ['h8', 'h7', 'h6', 'h5', 'h4', 'h3', 'h2', 'h1', 'g1', 'g3', 'f2']]], tepki: [[1.98, 'h8', 'h1', 'yaklas'], [3.0, 'g3', 'f2', 'yaklas'], [4.62, 'g1', 'h2', 'egil']], kapali: [[2.62, 4.02, 'h2'], [3.0, 4.02, 'f2']], cekim: [[0, 'bordo', 'E'], [4.02, 'bordo', [[0, -2.75, 0.85, -3.5, 7.6, 32, 10], [1, -2.75, 0.85, -3.5, 6.6, 39, 9]]]],
    igne: [[1, 'g1', 0.13, 0.50, 1.60, 4.05, 4.5, 1.05]] },
];
// ana iskelet: hamleler hep aynı yönden, geniş plandan izlenir; kamera kesmeden yaklaşır ve uzaklaşır, renk değişse de akış sürer.
// anahtar: [sahne sırası, sahne içi zaman, x, z, uzaklık, yön, yükseklik açısı, dikey kaydırma]
const IZLER = {
  A: [[1, 0, 0, 0.1, 35.4, -6, 56, 0.215], [2, 0.75, 0, 0.1, 33.8, -3, 56, 0.215], [2, 1.7, -1.3, -1.0, 25, -5, 51, 0.27], [2, 2.2, -1.3, -1.0, 24.6, -6, 51, 0.27], [3, 0.55, 0, 0.1, 34, -5, 56, 0.215], [3, 2.42, 0, 0.1, 33, -3, 56, 0.215]],
  B: [[4, 0, -1.75, 0.3, 24.4, -9, 51, 0.28], [6, 0.3, -1.75, 0.35, 22.6, -5, 50, 0.275], [6, 1.75, -2.2, 0.1, 17.4, -9, 43, 0.28]],
  C: [[7, 0, -1.75, 0.3, 22.8, -7, 50, 0.29], [7, 1.1, -1.8, 0.2, 21.4, -6, 49, 0.28], [7, 2.55, 0, 0.1, 34, -4, 56, 0.215], [7, 3.25, 0, 0.1, 33.6, -3, 56, 0.215], [8, 0.9, -1.4, -0.9, 25, -5, 51, 0.27], [8, 3.3, -1.4, -0.9, 23.6, -2, 51, 0.27], [9, 0.42, 0, 0.1, 34, -3, 56, 0.215], [9, 1.82, 0, 0.1, 33, -1, 56, 0.215]],
  D: [[10, 0, -1.6, -0.7, 25, -7, 51, 0.27], [11, 1.9, -1.6, -0.7, 22.8, -2, 51, 0.27], [11, 4.2, -1.7, -0.7, 21.6, -4, 50, 0.27], [12, 1.2, 0, 0.1, 34, -4, 56, 0.215], [12, 2.45, 0, 0.1, 33.4, -3, 56, 0.215], [13, 0.48, -2.3, 0, 20.4, -9, 45, 0.31], [13, 2.1, -2.2, 0, 19.2, -5, 44, 0.32], [14, 0.32, 1.7, 0.6, 20.8, 2, 45, 0.3], [14, 1.72, 1.8, 0.7, 19, 7, 44, 0.31]],
  E: [[15, 0, -1.75, -0.1, 25.6, -7, 52, 0.27], [15, 1.35, -1.75, -0.1, 24.6, -5, 52, 0.27], [15, 2.4, 0, 0.1, 34, -4, 56, 0.215], [15, 4.02, 0, 0.1, 33, -2, 56, 0.215]],
};
const BAS = SAHNE.reduce((q, c) => [...q, +(q.at(-1) + c.sure).toFixed(3)], [0]), topla = (ad, f) => SAHNE.flatMap((c, i) => (c[ad] || []).map((q, k) => f(q, BAS[i], i, k)));
export const T = BAS.at(-1), KANCA = BAS[1], SAHNE_BASI = BAS.slice(0, -1);
export const MOVES = topla('hamle', ([no, san, from, to, a, b, ek], t0) => ({ no, san, from, to, launch: t0 + a, land: t0 + b, amp: 0.5, side: from === 'e1' || /^(Nf3|Bb5|h3|Ne1|f4|Qh5|Bxc6)$/.test(san) || (san === 'hxg4' && from === 'h3') ? 'w' : 'b', ...ek }));
export const MATE = MOVES.at(-1), ALIS = MOVES.find((m) => m.takes);
export const LINES = SAHNE.map((c, i) => ({ at: BAS[i] + 0.04, src: [`${c.ses[0]}.mp3`, c.ses[3] ?? 0, c.ses[1]], words: c.ses[2] }));
export const SOZLER = topla('soz', ([a, b, soz, kim = null], t0) => ({ at: a < 0 ? -1 : t0 + a, son: b === 99 ? 99 : t0 + b, soz, kim }));
export const ODAK = topla('odak', ([a, b, kare], t0) => ({ at: t0 + a, son: t0 + b, kare }));
// amaç: taş inince "kim oynuyor" hapının yerine geçer. etiket: [başla, bitiş, kare, yazı, yer, kim, hedef kare]; hedefli etiketler testte satranç kurallarıyla denetlenir
export const AMAC = topla('amac', ([a, b, yazi, kim], t0) => ({ at: t0 + a, son: t0 + b, yazi, kim }));
export const ETIKET = topla('etiket', ([a, b, kare, yazi, yer, kim, hedef = null], t0) => ({ at: t0 + a, son: t0 + b, kare, yazi, yer, kim, hedef }));
// tepki: [başla, kare, hedef kare, tür, dönüşün bitişi]; kapali: şahın kaçamadığı kare o andan sonra kararır. İkisini de test satranç kurallarıyla denetler
export const TEPKI = topla('tepki', ([a, kare, hedef, tur, b = null], t0) => ({ at: t0 + a, kare, hedef, tur, don: b === null ? null : t0 + b }));
export const KAPALI = topla('kapali', ([a, b, kare], t0) => ({ at: t0 + a, son: t0 + b, kare }));
export const MOODS = topla('mood', ([a, m], t0) => [t0 + a, m]);
export const HATLAR = SAHNE.flatMap((c, i) => (c.isik ? [{ at: BAS[i] + c.isik[0], git: BAS[i] + c.isik[1], son: BAS[i] + c.isik[2], bit: BAS[i] + c.isik[3], z: c.isik[4] }] : []));
const IZ = Object.fromEntries(Object.entries(IZLER).map(([ad, k]) => [ad, k.map(([i, a, x, z, d, az, el, kay]) => [BAS[i] + a, x, 0.2, z, d, az, el, kay])]));
export const CEKIM = SAHNE.flatMap((c, i) => c.cekim.map(([a, set, yol, ek = {}], k) => {
  const bit = c.cekim[k + 1]?.[0] ?? c.sure, iz = typeof yol === 'string' ? yol : null;
  return { at: BAS[i] + a, son: BAS[i] + bit, set, iz, sahne: i, yol: iz ? IZ[iz] : yol.map(([u, ...q]) => [BAS[i] + a + u * (bit - a), ...q, 0.27]), isik: 128, isikEl: 0.72, ...ek };
}));
export const IGNELER = SAHNE.flatMap((c, i) => (c.igne || []).map(([k, kare, sag, on, y, a, b, olcek]) => ({ cekim: CEKIM.findIndex((q) => q.sahne === i) + k, kare, sag, on, y, at: BAS[i] + a, var_: BAS[i] + b, olcek })));

export function storyTime(t) {
  if (t < 1.9) return ALIS.land - 0.33 + (t < 0.62 ? t : 0.62 + 0.5 * (1 - Math.exp(-(t - 0.62) / 0.5)));
  if (t < 3.5) return MATE.launch + 0.1 + (t - 1.9) * 0.94;
  return t < KANCA ? MATE.land + 2.7 : t; // duran an: hiçbir taşın tepkisi sürmüyor
}
// kırıklar: vuruş gerçek hızda, savrulma ağır çekim; sonraki çekime taşmaz
// temas: vuran taş yerine oturmadan, iki gövde değdiği anda alınan taş gider
export const gidis = (m) => m.land - (m.temas ?? 0);
export const debrisAge = (m, s, agir) => { const a = s - gidis(m); return a < 0.07 ? a : 0.07 + (a - 0.07) * (agir ? 0.42 : 0.62); };
export const cekimNo = (t) => { let k = 0; CEKIM.forEach((c, i) => { if (c.at <= t + 1e-9) k = i; }); return k; };
// anahtar kareler arasında durmadan akan yumuşak eğri (monoton Hermite: hedefi aşıp geri dönmez)
function egri(yol, t, j) {
  const n = yol.length, u = clamp(t, yol[0][0], yol[n - 1][0]); let i = 0; while (i < n - 2 && u > yol[i + 1][0]) i++;
  const es = (k) => (yol[k + 1][j] - yol[k][j]) / (yol[k + 1][0] - yol[k][0]), tg = (k) => { if (k <= 0) return es(0) * 0.5; if (k >= n - 1) return es(n - 2) * 0.5; const a = es(k - 1), b = es(k); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  const h = yol[i + 1][0] - yol[i][0], x = (u - yol[i][0]) / h, x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * yol[i][j] + (x3 - 2 * x2 + x) * h * tg(i) + (3 * x2 - 2 * x3) * yol[i + 1][j] + (x3 - x2) * h * tg(i + 1);
}
export function kamera(t, no = cekimNo(t)) {
  const c = CEKIM[no], [x, y, z, d, az, el, kay] = [1, 2, 3, 4, 5, 6, 7].map((j) => egri(c.yol, t, j)); return { x, y, z, d, az, el, kay, isik: c.isik, isikEl: c.isikEl, set: c.set, no };
}

// --- taşlar
export function buildPieces(fen) {
  const list = []; fen.split(' ')[0].split('/').forEach((row, i) => { let f = 0; for (const c of row) { if (/\d/.test(c)) { f += +c; continue; } list.push({ id: list.length, type: c.toLowerCase(), color: c === c.toLowerCase() ? 'b' : 'w', home: 'abcdefgh'[f] + (8 - i), moves: [], gone: null }); f++; } });
  const at = {}; list.forEach((p) => { at[p.home] = p; });
  const oyna = (m, from, to) => { const p = at[from]; delete at[from]; at[to] = p; p.moves.push(m); };
  MOVES.forEach((m) => { if (m.takes) at[m.takes].gone = m; oyna(m, m.from, m.to); if (m.rok) { const [from, to, a, b] = m.rok; oyna({ ...m, from, to, launch: m.launch + a, land: m.land + b, style: 'asir', rok: null }, from, to); } });
  return list;
}
const HGT = { p: 0.8, r: 0.98, n: 1.12, b: 1.36, q: 1.48, k: 1.69 };
export const heightOf = (p) => HGT[p.type];
const io = (u, a) => { const k = u ** a; return k / (k + (1 - u) ** a); };
// taşın o andaki yeri, yüksekliği, eğimi. lean: gidiş yönüne eğim (radyan); taş indiği an kıpırtısız durur
export const squareAt = (p, s) => p.moves.reduce((q, m) => (s >= m.land ? m.to : q), p.home);
export function pose(p, s) {
  let sq = p.home, m = null; for (const k of p.moves) { if (s >= k.launch) m = k; if (s >= k.land) sq = k.to; }
  const B = XZ(sq); let out = { x: B.x, y: 0, z: B.z, lean: 0, dx: 0, dz: 1, air: false, yaw: 0 };
  if (m) {
    const A = XZ(m.from), C = XZ(m.to), dx = C.x - A.x, dz = C.z - A.z, len = Math.hypot(dx, dz), dur = m.land - m.launch; out.dx = dx / len; out.dz = dz / len;
    if (s < m.land) {
      const u = (s - m.launch) / dur, kalk = smooth(u, 0, 0.26), inis = 1 - clamp((u - 0.74) / 0.26) ** 2.2; let e, y, lean, yaw = 0, yan = 0, don = 0; // her taş önce tahtadan kalkar, sonra yol alır, ağırlığıyla iner
      if (m.style === 'leap') { e = io(clamp((u - 0.08) / 0.92), 1.5); y = 1.75 * (4 * e * (1 - e)) ** 0.8; lean = -0.36 * Math.sin(Math.PI * clamp(u * 1.6)) * (1 - u) + 0.4 * Math.sin(Math.PI * clamp((u - 0.35) / 0.65)); yaw = 0.55 * Math.sin(Math.PI * smooth(u, 0.1, 1)); } // at: geriye yaslanır, yüksekten atlar
      else if (m.style === 'omuz') { const v = clamp((u - 0.42) / 0.58); e = -0.09 * smooth(u, 0.04, 0.38) * (1 - smooth(u, 0.42, 0.56)) + v ** 1.35 * (1.55 - 0.55 * v); y = 0.2 * smooth(u, 0, 0.3) * (1 - smooth(u, 0.6, 1)); lean = -0.24 * smooth(u, 0.02, 0.36) * (1 - smooth(u, 0.4, 0.55)) + 0.5 * smooth(u, 0.44, 0.64) * (1 - smooth(u, 0.72, 1)); } // piyon: geri çekilir, çaprazdan omuz atar
      else if (m.style === 'bic') { const v = clamp((u - 0.36) / 0.64); e = -0.14 * smooth(u, 0, 0.36) * (1 - smooth(u, 0.36, 0.6)) + io(v, 1.7); y = 0.62 * smooth(u, 0, 0.36) * (1 - smooth(u, 0.6, 1)); yan = -0.4 * smooth(u, 0.05, 0.42) * (1 - smooth(u, 0.5, 0.95)); lean = 0.34 * smooth(u, 0.05, 0.4) * (1 - smooth(u, 0.7, 1)); don = -0.6 - 2 * Math.PI * smooth(u, 0.3, 0.95); yaw = 4 * Math.PI * smooth(u, 0.1, 0.98); } // vezir: yandan savrulup dönerek biçer; gövdesi dönüşle birlikte yatar
      else if (m.style === 'kesme') { const v = clamp((u - 0.34) / 0.66); e = -0.10 * smooth(u, 0, 0.32) * (1 - smooth(u, 0.34, 0.5)) + v ** 1.5 * (1.5 - 0.5 * v); y = 0.13 * smooth(u, 0, 0.2) * (1 - smooth(u, 0.8, 1)); lean = -0.2 * smooth(u, 0, 0.3) * (1 - smooth(u, 0.34, 0.48)) + 0.62 * smooth(u, 0.38, 0.6) * (1 - smooth(u, 0.7, 1)); yaw = 0.7 * Math.sin(Math.PI * smooth(u, 0, 1)); } // fil: tahtayı yalayarak çaprazdan kayar ve keser
      else if (m.style === 'vals') { e = io(clamp((u - 0.12) / 0.8), 2); y = 0.62 * kalk * inis; lean = 0.2 * Math.sin(Math.PI * smooth(u, 0.12, 0.92)) * (1 - 1.4 * smooth(u, 0.3, 0.9)); yaw = 2 * Math.PI * smooth(u, 0.06, 0.94); } // vezir: kendi ekseninde bir tam dönüşle süzülür
      else if (m.style === 'kay') { e = io(clamp((u - 0.1) / 0.86), 2.4); y = 0.3 * kalk * inis; lean = 0.42 * Math.sin(Math.PI * smooth(u, 0.05, 0.75)) * (1 - 1.5 * smooth(u, 0.35, 0.95)); yaw = 0.7 * Math.sin(Math.PI * smooth(u, 0, 1)); } // fil: çapraza yatarak kayar
      else if (m.style === 'asir') { e = io(clamp((u - 0.1) / 0.8), 1.7); y = 2.05 * Math.sin(Math.PI * smooth(u, 0.02, 1)) ** 0.9; lean = 0.1 * Math.sin(2 * Math.PI * u); } // rokta kale şahın üstünden aşar
      else if (m.style === 'sweep') { e = io(clamp((u - 0.12) / 0.8), 2); y = 0.42 * kalk * inis; lean = 0.12 * Math.sin(Math.PI * u) * (1 - 1.6 * u); }
      else if (m.style === 'dive') { const in_ = clamp((u - 0.8) / 0.2); e = 0.94 * smooth(u, 0.08, 0.56) + 0.06 * smooth(u, 0.5, 0.8); y = (1.62 * smooth(u, 0, 0.44) + 0.16 * smooth(u, 0.44, 0.8)) * (1 - in_ ** 2.2); lean = 0.26 * smooth(u, 0.08, 0.28) * (1 - smooth(u, 0.36, 0.6)) - 0.12 * smooth(u, 0.5, 0.74) * (1 - smooth(u, 0.8, 0.95)); yaw = 2 * Math.PI * smooth(u, 0, 0.62); } // mat: köşenin üstüne yükselir, bir an asılı kalır, sonra sertçe iner
      else { e = io(clamp((u - 0.16) / 0.68), 1.8); y = 0.46 * kalk * inis; lean = 0.16 * Math.sin(Math.PI * smooth(u, 0.12, 0.88)) * (1 - 1.6 * smooth(u, 0.2, 0.9)); } // piyon: kalkar, ilerler, tok diye basar
      const nx = out.dz, nz = -out.dx, c = Math.cos(don), n = Math.sin(don); // yan: yolun dışına savrulma; don: eğimin yönü taşla birlikte döner
      out = { ...out, x: A.x + dx * e + nx * yan, y, z: A.z + dz * e + nz * yan, dx: out.dx * c + nx * n, dz: out.dz * c + nz * n, lean, yaw, air: true };
    }
  }
  return out;
}

// --- kare vurgusu: kalkış ve varış altın rengi. Hedef kare, taş inmeden önce ince çerçeveyle belli olur. Kareler kıpırdamaz.
export const SQUARES = Array.from({ length: 64 }, (_, i) => 'hgfedcba'[i % 8] + (Math.floor(i / 8) + 1));
export function squares(s, t = s) { // {sq: [altın 0..1, odak 0..1, çerçeve 0..1, kapalı 0..1]}
  const out = Object.fromEntries(SQUARES.map((q) => [q, [0, 0, 0, 0]]));
  MOVES.forEach((m, i) => { const n = MOVES[i + 1], son = n ? n.launch - 0.32 : 999, k = 1 - smooth(s, son, son + 0.12); if (k <= 0) return; const a = smooth(s, m.launch - 0.28, m.launch - 0.16) * k, c = smooth(s, m.launch - 0.14, m.launch - 0.02) * (1 - smooth(s, m.land, m.land + 0.1)), b = smooth(s, m.land - 0.04, m.land + 0.04) * k; out[m.from][0] = Math.max(out[m.from][0], 0.8 * a); out[m.to][0] = Math.max(out[m.to][0], b); out[m.to][2] = Math.max(out[m.to][2], c); });
  ODAK.forEach((o) => { if (odakGucu(o, t) > 0) o.kare.forEach((q) => { out[q][1] = 1; }); }); KAPALI.forEach((k) => { if (t >= k.at && t < k.son) out[k.kare][3] = smooth(t, k.at, k.at + 0.22); }); return out;
}
const odakGucu = (o, t) => (cekimNo(t) === cekimNo(o.at) ? smooth(t, o.at, o.at + 0.25) * (1 - smooth(t, o.son - 0.2, o.son)) : 0); // odak kendi çekiminden taşmaz
export const kis = (t) => Math.max(0, ...ODAK.map((o) => odakGucu(o, t))); // odak dışının kararması
const hatBul = (t) => HATLAR.find((h) => t >= h.at && t < h.bit);
export function hat(t) { const h = hatBul(t); return h ? [lerp(h.z, -4.2, smooth(t, h.git, h.son)), smooth(t, h.git - 0.05, h.git + 0.1), 0] : [3.6, 0, 0]; } // [ön uç z, güç, yön]
export function kaleIsigi(t) { const h = hatBul(t); return h && h.z > 3 ? smooth(t, h.at, h.at + 0.15) : 0; }
export const moveNo = (s) => { let n = 1; MOVES.forEach((m) => { if (s >= m.launch) n = m.no; }); return n; };
// renk: kamera kesmeden sürüyorsa stüdyo ışığı kısa bir geçişle değişir; kesmede anında. [önceki set, yeni set, 0..1]
export function renkGecisi(t, no) { const c = CEKIM[no], o = CEKIM[no - 1]; if (!o || !c.iz || o.iz !== c.iz || o.set === c.set) return [c.set, c.set, 1]; return [o.set, c.set, smooth(t, c.at, c.at + 0.3)]; }
