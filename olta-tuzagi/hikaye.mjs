// "Olta Tuzağı", stüdyo filmi: hamleler, kurgu, kamera, işaret istekleri. Her şey zamanın saf fonksiyonudur.
// Bir sahne = bir anlatım cümlesi. Sahne içindeki zamanlar sahnenin başına göredir; bir sahnenin süresi değişince sonrası kendiliğinden kayar.
// Kural: hamleler hep aynı ana plandan, 64 kare görünürken oynanır; taş indikten sonra 0,6 sn hiçbir şey kıpırdamaz.
// t = ekran zamanı, s = hikâye zamanı. Kanca (ilk sahne) hikâyenin ilerisinden üç an gösterir; sonra s = t.
export const FEN = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2', FPS = 60, DURGUN = 0.6;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const lerp = (a, b, k) => a + (b - a) * k;
export const XZ = (sq) => ({ x: 3.5 - 'abcdefgh'.indexOf(sq[0]), z: +sq[1] - 4.5 }); // siyahın gözünden: h solda, 8. yatay önde
const kare = (t) => Math.round(t * FPS) / FPS; // hamleler tam karede başlar ve biter: konuş ile tok sesi aynı kareye düşer

// --- üç renk: hazırlık mavi, tuzak yeşil, mat koyu kırmızı. [fon, açık kare, koyu kare, kenar]
// görünüm denemesi (?g=): 0 ilk demo, a derin renk, b kum rengi açık kare
export const GOR = new URLSearchParams(globalThis.location?.search).get('g') || '0';
export const SETLER = GOR === 'a' ? { hazirlik: ['#17389c', '#6f88d6', '#1a3185', '#040b26'], tuzak: ['#0a5f47', '#5fa386', '#0f4d39', '#021812'], mat: ['#7a0c18', '#bd6660', '#560f19', '#1c0204'] }
  : GOR === 'b' ? { hazirlik: ['#17389c', '#cbbb9c', '#223f9e', '#040b26'], tuzak: ['#0a5f47', '#cbbb9c', '#11583f', '#021812'], mat: ['#7a0c18', '#cbbb9c', '#701420', '#1c0204'] } : { hazirlik: ['#1c45bd', '#8fa6ee', '#2443a0', '#07153f'], tuzak: ['#0c7758', '#86c4a8', '#1a6b50', '#03291f'], mat: ['#8a0f1c', '#c9716f', '#651520', '#2c0307'] };

// --- sahneler
// ses: [dosya, süre, kelimeler, dosyada başlangıç]; parca: altyazı parçalarının kelime sayıları
// hamle: [no, san, kalkış, varış, başla, in, ek]; soz (başlık): [başla, bitiş, yazı, kim]; amac (küçük hap): [başla, bitiş, yazı, kim]
// isaret: [başla, bitiş, tür, kare, ek]. Yalnız ne sorulduğunu yazar; okların nereden çıktığını isaret.py konumdan hesaplar
// yakin: [başla, bitiş, x, z, uzaklık, yükseklik açısı, dikey yer]; igne: [kare, sağ, ön, y, başla, in, çekil, bit, ölçek]
const SAHNE = [
  { sure: 5.75, mood: [[-9, 'shock'], [1.9, 'excited'], [3.6, 'smug']], parca: [5, 4, 5],
    ses: ['01', 5.5, [['Rakip', 0, 0.48], ['bedava', 0.48, 0.94], ['bir', 0.94, 1.14], ['at', 1.14, 1.28], ['alıyor,', 1.28, 1.82], ['onuncu', 2.0, 2.34], ['hamlede', 2.34, 2.76], ['mat', 2.76, 2.94], ['oluyor.', 2.94, 3.42], ['Sebebi,', 3.6, 4.08], ['hiç', 4.34, 4.56], ['oynamadığın', 4.56, 5.0], ['bir', 5.0, 5.14], ['kale.', 5.14, 5.44]]],
    soz: [[-1, 1.9, 'BEDAVA AT'], [1.9, 3.5, '10. HAMLE: MAT'], [3.5, 5.75, 'BU KALE']] },
  { sure: 4.65, mood: [[0.1, 'neutral'], [2.2, 'smile']], parca: [4, 4, 2],
    ses: ['02', 4.05, [['Yemi', 0, 0.38], ['dördüncü', 0.38, 0.9], ['hamlede', 0.9, 1.32], ['atıyorsun.', 1.32, 1.84], ['Önce', 2.04, 2.42], ['iki', 2.42, 2.64], ['taraf', 2.64, 2.9], ['da', 2.9, 3.06], ['taşlarını', 3.06, 3.56], ['çıkarıyor.', 3.56, 4.0]]],
    hamle: [[2, 'Nf3', 'g1', 'f3', 0.3, 0.77], [2, 'Nc6', 'b8', 'c6', 1.38, 1.85], [3, 'Bb5', 'f1', 'b5', 2.46, 2.93], [3, 'Nf6', 'g8', 'f6', 3.54, 4.01]],
    soz: [[0, 1.38, 'AT f3', 'rakip'], [1.38, 2.46, 'AT c6', 'sen'], [2.46, 3.54, 'FİL b5', 'rakip'], [3.54, 4.65, 'AT f6', 'sen']] },
  { sure: 2.8, mood: [[0.2, 'neutral'], [1.4, 'smug']], parca: [3, 3],
    ses: ['03', 2.46, [['Rakip', 0.1, 0.4], ['rok', 0.4, 0.62], ['yapıyor,', 0.62, 1.06], ['şahı', 1.34, 1.64], ['güvende', 1.64, 1.96], ['görünüyor.', 1.96, 2.42]], 1.5],
    hamle: [[4, 'O-O', 'e1', 'g1', 0.36, 0.91, { rok: ['h1', 'f1'] }]], soz: [[0, 2.8, 'ROK', 'rakip']], amac: [[1.53, 2.8, 'AMAÇ: ŞAHI SAKLAMAK', 'rakip']] },
  { sure: 3.6, mood: [[0.1, 'neutral'], [1.4, 'smug']], parca: [3, 4],
    ses: ['04', 2.9, [['Atın', 0, 0.44], ['öne', 0.44, 0.7], ['atlıyor.', 0.7, 1.1], ['Bu,', 1.3, 1.64], ['oltanın', 1.64, 2.12], ['ucundaki', 2.12, 2.64], ['yem.', 2.64, 2.84]]],
    hamle: [[4, 'Ng4', 'f6', 'g4', 0.36, 0.91]], soz: [[0, 1.53, 'AT g4', 'sen'], [1.53, 3.6, 'YEM']], yakin: [[1.53, 3.03, 'g4']], igne: [['g4', 0.10, 0.42, 1.30, 1.78, 2.16, 2.6, 2.76, 1.0]] },
  { sure: 2.05, mood: [[0.2, 'worried']], parca: [4],
    ses: ['05', 1.76, [['Rakip', 0, 0.46], ['piyonuyla', 0.46, 0.94], ['atını', 0.94, 1.26], ['kovalıyor.', 1.26, 1.68]]],
    hamle: [[5, 'h3', 'h2', 'h3', 0.25, 0.72]], soz: [[0, 2.05, 'PİYON h3', 'rakip']], amac: [[1.32, 2.05, 'AMAÇ: ATI KOVMAK', 'rakip']], isaret: [[1.32, 3.2, 'tehdit', 'g4']] },
  { sure: 3.7, mood: [[0.2, 'smug'], [1.6, 'smile']], parca: [2, 5],
    ses: ['06', 3.0, [['Atın', 0, 0.38], ['kaçmıyor.', 0.38, 1.0], ['Kenar', 1.18, 1.54], ['piyonun', 1.54, 1.82], ['ilerleyip', 1.82, 2.38], ['onu', 2.38, 2.58], ['koruyor.', 2.58, 2.9]]],
    hamle: [[5, 'h5', 'h7', 'h5', 1.3, 1.77]], soz: [[1.1, 3.7, 'PİYON h5', 'sen']], amac: [[2.37, 3.7, 'AMAÇ: ATI KORUMAK', 'sen']], isaret: [[2.37, 3.68, 'koruma', 'g4']] },
  { sure: 3.85, mood: [[0.2, 'neutral'], [0.95, 'shock'], [1.7, 'smug']], parca: [3, 3, 3], renk: ['tuzak', 0, 0.4],
    ses: ['07', 3.6, [['Rakip', 0, 0.5], ['yemi', 0.5, 0.72], ['yutuyor.', 0.72, 1.32], ['Oysa', 1.46, 1.84], ['o', 1.84, 2.0], ['atı', 2.0, 2.26], ['orada', 2.26, 2.5], ['bırakması', 2.5, 2.98], ['gerekiyordu.', 2.98, 3.5]]],
    hamle: [[6, 'hxg4', 'h3', 'g4', 0.42, 0.95, { takes: 'g4', kir: true, temas: 0.12 }]], soz: [[0, 1.55, 'PİYON g4', 'rakip'], [1.55, 3.85, 'HATA ??', 'rakip']], amac: [[1.55, 3.85, 'NEDEN: HATTI AÇIYOR', 'rakip']],
    yakin: [[1.55, 3.05, 'g4']], igne: [['g4', 0.10, 0.42, 1.12, 1.82, 2.2, 2.64, 2.8, 1.0]] },
  { sure: 3.75, mood: [[0.2, 'smile'], [1.8, 'excited']], parca: [3, 3, 3],
    ses: ['08', 3.48, [['Piyonunla', 0, 0.6], ['geri', 0.6, 0.84], ['alıyorsun', 0.84, 1.3], ['ve', 1.3, 1.66], ['kalenin', 1.66, 2.1], ['önü', 2.1, 2.5], ['bir', 2.5, 2.72], ['anda', 2.72, 2.9], ['açılıyor.', 2.9, 3.42]]],
    hamle: [[6, 'hxg4', 'h5', 'g4', 0.35, 0.85, { takes: 'g4' }]], soz: [[0, 1.6, 'PİYON g4', 'sen'], [1.6, 3.75, 'AÇIK HAT']], isaret: [[1.68, 3.72, 'hat', 'h8']] },
  { sure: 4.6, mood: [[0.2, 'smug'], [2.6, 'shock'], [3.4, 'smug']], parca: [4, 2, 4],
    ses: ['09', 4.3, [['Şimdi', 0, 0.52], ['rakibin', 0.52, 0.94], ['atı', 0.94, 1.2], ['tehlikede.', 1.2, 1.68], ['Geri', 1.86, 2.24], ['çekiliyor', 2.24, 2.58], ['ve', 2.58, 3.02], ['ikinci', 3.02, 3.42], ['hatasını', 3.42, 3.92], ['yapıyor.', 3.92, 4.2]]],
    hamle: [[7, 'Ne1', 'f3', 'e1', 2.12, 2.64]], soz: [[0.05, 1.98, 'AT TEHLİKEDE'], [1.98, 3.24, 'AT e1', 'rakip'], [3.24, 4.6, '2. HATA ??', 'rakip']], amac: [[3.24, 4.6, 'NEDEN: h4 BOŞ KALDI', 'rakip']],
    isaret: [[0.25, 2.0, 'tehdit', 'f3'], [0.6, 2.0, 'koruma', 'f3']] },
  { sure: 3.65, mood: [[0.2, 'excited'], [1.9, 'smug']], parca: [4, 5],
    ses: ['10', 3.42, [['Vezirin', 0, 0.7], ['açılan', 0.7, 1.06], ['hatta', 1.06, 1.28], ['iniyor.', 1.28, 1.76], ['Tek', 1.86, 2.04], ['hamlede', 2.04, 2.54], ['mat', 2.54, 2.78], ['tehdidi', 2.78, 3.14], ['var.', 3.14, 3.32]]],
    hamle: [[7, 'Qh4', 'd8', 'h4', 0.45, 1.0]], soz: [[0, 1.84, 'VEZİR h4', 'sen'], [1.84, 3.65, 'MAT TEHDİDİ']], isaret: [[1.84, 3.95, 'tehdit', 'h1', 'b']] },
  { sure: 3.75, mood: [[0.2, 'worried']], parca: [4, 3, 3],
    ses: ['11', 3.5, [['Ama', 0, 0.32], ['rakip', 0.32, 0.62], ['piyonunu', 0.62, 1.1], ['sürüyor', 1.1, 1.58], ['ve', 1.58, 1.9], ['şahına', 1.9, 2.26], ['bir', 2.26, 2.52], ['kaçış', 2.52, 2.76], ['karesi', 2.76, 3.14], ['açıyor.', 3.14, 3.44]]],
    hamle: [[8, 'f4', 'f2', 'f4', 0.68, 1.15]], soz: [[0, 1.95, 'PİYON f4', 'rakip'], [1.95, 3.75, 'KAÇIŞ: f2']], amac: [[1.75, 1.95, 'AMAÇ: KAÇIŞ AÇMAK', 'rakip']], isaret: [[2.3, 5.75, 'kacis', 'g1', 'Qh1+']] },
  { sure: 4.45, mood: [[0.2, 'neutral'], [2.3, 'smug']], parca: [5, 3, 3],
    ses: ['12', 4.18, [['Şah', 0, 0.36], ['çekmek', 0.36, 0.74], ['için', 0.74, 0.94], ['acele', 0.94, 1.24], ['etmiyorsun.', 1.24, 1.88], ['Önce', 2.0, 2.38], ['küçük', 2.38, 2.7], ['piyonun', 2.7, 3.16], ['o', 3.16, 3.24], ['kareyi', 3.24, 3.6], ['kapatıyor.', 3.6, 4.08]]],
    hamle: [[8, 'g3', 'g4', 'g3', 2.15, 2.62]], soz: [[1.98, 3.24, 'PİYON g3', 'sen'], [3.24, 4.45, 'KAÇIŞ YOK']], isaret: [[3.24, 4.42, 'kapandi', 'g1', 'Qh1+']] },
  { sure: 3.75, mood: [[0.2, 'worried'], [2.0, 'shock']], parca: [4, 4],
    ses: ['13', 3.12, [['Rakip', 0, 0.46], ['son', 0.46, 0.74], ['çare', 0.74, 1.08], ['olarak', 1.08, 1.42], ['vezirini', 1.42, 1.94], ['hattın', 1.94, 2.34], ['ortasına', 2.34, 2.72], ['atıyor.', 2.72, 3.04]]],
    hamle: [[9, 'Qh5', 'd1', 'h5', 1.4, 1.95]], soz: [[0, 1.15, 'SON ÇARE'], [1.15, 3.75, 'VEZİR h5', 'rakip']], amac: [[2.55, 3.75, 'AMAÇ: HATTI KAPATMAK', 'rakip']], isaret: [[2.55, 3.72, 'hat', 'h8']] },
  { sure: 2.75, mood: [[0.2, 'excited']], parca: [3, 3],
    ses: ['14', 2.45, [['Vezirin', 0, 0.54], ['onu', 0.54, 0.74], ['alıyor.', 0.74, 1.28], ['Hat', 1.4, 1.6], ['yeniden', 1.6, 2.06], ['açık.', 2.06, 2.3]]],
    hamle: [[9, 'Qxh5', 'h4', 'h5', 0.42, 0.9, { takes: 'h5' }]], soz: [[0, 2.75, 'VEZİR h5', 'sen']], amac: [[1.5, 2.75, 'AMAÇ: HATTI AÇMAK', 'sen']], isaret: [[1.5, 2.72, 'hat', 'h5']] },
  { sure: 3.4, mood: [[0.2, 'shock'], [1.8, 'smug']], parca: [5, 3],
    ses: ['15', 2.82, [['Rakip', 0, 0.48], ['bir', 0.48, 0.68], ['atını', 0.68, 1.0], ['daha', 1.0, 1.18], ['alıyor.', 1.18, 1.6], ['Artık', 1.78, 2.16], ['çok', 2.16, 2.36], ['geç.', 2.36, 2.62]]],
    hamle: [[10, 'Bxc6', 'b5', 'c6', 0.45, 0.93, { takes: 'c6' }]], soz: [[0, 3.4, 'FİL c6', 'rakip']] },
  { sure: 6.3, mood: [[0.2, 'excited'], [1.6, 'smug'], [4.0, 'excited']], parca: [3, 3, 3, 2], renk: ['mat', -0.45, 0],
    ses: ['16', 4.92, [['Vezirin', 0, 0.52], ['köşeye', 0.52, 0.92], ['iniyor.', 0.92, 1.4], ['Arkasında', 1.48, 2.12], ['o', 2.12, 2.44], ['hiç', 2.44, 2.74], ['oynamayan', 2.74, 3.22], ['kale', 3.22, 3.48], ['var.', 3.48, 3.8], ['Şah', 4.08, 4.42], ['mat.', 4.42, 4.76]]],
    hamle: [[10, 'Qh1#', 'h5', 'h1', 0.36, 0.91, { mate: true }]], soz: [[0, 5.0, 'VEZİR h1', 'sen'], [5.0, 99, 'ŞAH MAT']],
    amac: [[1.55, 2.9, 'VEZİR KORUNUYOR, ŞAH ALAMAZ', 'sen'], [2.9, 5.0, 'KAÇIŞ KARELERİ g3 PİYONUNUN KONTROLÜNDE', 'sen']], isaret: [[1.55, 9, 'koruma', 'h1'], [2.9, 9, 'kapali', 'g1']],
    yakin: [[4.8, 99, 'g1']], igne: [['g1', 0.13, 0.50, 1.60, 4.9, 5.4, 98, 99, 1.05]], tepki: [[5.4, 'g1', 'h2', 'egil']] },
];
const BAS = SAHNE.reduce((q, c) => [...q, kare(q.at(-1) + c.sure)], [0]), topla = (ad, f) => SAHNE.flatMap((c, i) => (c[ad] || []).map((q, k) => f(q, BAS[i], i, k)));
export const T = BAS.at(-1), KANCA = BAS[1], SAHNE_BASI = BAS.slice(0, -1);
export const MOVES = topla('hamle', ([no, san, from, to, a, b, ek], t0) => ({ no, san, from, to, launch: kare(t0 + a), land: kare(t0 + b), amp: 0.5, side: from === 'e1' || /^(Nf3|Bb5|h3|Ne1|f4|Qh5|Bxc6)$/.test(san) || (san === 'hxg4' && from === 'h3') ? 'w' : 'b', ...ek }));
export const MATE = MOVES.at(-1), ALIS = MOVES.find((m) => m.takes);
export const LINES = SAHNE.map((c, i) => ({ at: BAS[i] + 0.04, src: [`${c.ses[0]}.mp3`, c.ses[3] ?? 0, c.ses[1]], words: c.ses[2], parca: c.parca }));
export const SOZLER = topla('soz', ([a, b, soz, kim = null], t0) => ({ at: a < 0 ? -1 : kare(t0 + a), son: b === 99 ? 99 : kare(t0 + b), soz, kim }));
export const AMAC = topla('amac', ([a, b, yazi, kim], t0) => ({ at: t0 + a, son: t0 + b, yazi, kim }));
export const TEPKI = topla('tepki', ([a, k, hedef, tur], t0) => ({ at: t0 + a, kare: k, hedef, tur }));
export const MOODS = topla('mood', ([a, m], t0) => [t0 + a, m]);
// işaret isteği: isaret.py bunu ve hamle listesini okur, isaretler.mjs dosyasını yazar. n: o ana kadar inen hamle sayısı
export const ISTEK = topla('isaret', ([a, b, tur, k, ek = null], t0) => ({ at: +(t0 + a).toFixed(3), son: +(t0 + b).toFixed(3), tur, kare: k, ek, n: MOVES.filter((m) => m.land <= t0 + a).length }));

// --- kamera. Ana plan: bütün tahta, dikçe ve hiç kıpırdamadan. Yakın plana tahtadan içeri süzülerek girilir, aynı yoldan çıkılır.
export const FOV = 26, KENAR = 4.35, EN = 0.95; // KENAR: tahta bloğunun yarı eni; EN: tahtanın ekran genişliğindeki payı
const EL = 65, RAD = Math.PI / 180, YARI_EN = Math.tan(FOV / 2 * RAD) * 1080 / 1920;
export const ANA = { x: 0, y: 0, z: 0, d: KENAR / (YARI_EN * EN) + KENAR * Math.cos(EL * RAD), az: 0, el: EL, kay: 0.015 };
const YAKIN_KARE = { g4: { x: -2.85, y: 0, z: -0.7, d: 18.5, az: 0, el: 54, kay: 0.26, gir: 0.4 }, g1: { x: -2.2, y: 0.5, z: -3.2, d: 13.5, az: 0, el: 40, kay: 0.12, gir: 0.5 } }; // gir: süzülme süresi
export const YAKIN = topla('yakin', ([a, b, k], t0) => ({ at: t0 + a, son: b === 99 ? 999 : t0 + b, ...YAKIN_KARE[k] }));
const suz = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); }; // yumuşak kalkış ve duruş
export const yakinlik = (t) => YAKIN.reduce((q, y) => Math.max(q, suz(t, y.at, y.at + y.gir) * (1 - suz(t, y.son - y.gir, y.son))), 0);
// kancanın üç çekimi: [başla, renk, [x, y, z, uzaklık, yön, yükseklik açısı] başta ve sonda, taş kameraya bundan yakınsa çizilmez]
const KANCA_CEKIM = [[0, 'mat', [-2.4, 0.5, -0.5, 9.2, 24, 16], [-2.45, 0.55, -0.5, 7.9, 34, 15], 5], [1.9, 'mat', [-3.0, 0.75, -3.2, 8.6, 14, 13], [-3.0, 0.75, -3.3, 7.2, 24, 12], 2.5], [3.5, 'mat', [-3.2, 0.6, 2.9, 8.2, 24, 13], [-3.1, 0.55, 1.6, 10.4, 14, 16], 2.5]];
export const CEKIM = [...KANCA_CEKIM.map(([at, set, a, b, yakin], i) => ({ at, son: KANCA_CEKIM[i + 1]?.[0] ?? KANCA, set, a, b, yakin, kanca: true })), { at: KANCA, son: T, yakin: 2.5, kanca: false }];
export const cekimNo = (t) => { let k = 0; CEKIM.forEach((c, i) => { if (c.at <= t + 1e-9) k = i; }); return k; };
export function kamera(t, no = cekimNo(t)) { // isik: ana ışığın hedefi ve yönü; ana planda ve yakın planda sabittir, gölgeler kaymaz
  const c = CEKIM[no]; if (c.kanca) { const u = smooth(t, c.at, c.son), [x, y, z, d, az, el] = c.a.map((v, i) => lerp(v, c.b[i], u)); return { x, y, z, d, az, el, kay: 0.27, isik: { x, z, az }, no }; }
  const y = YAKIN.find((q) => t >= q.at && t < q.son), k = yakinlik(t), p = { ...ANA }; if (y && k > 0) { ['x', 'y', 'z', 'az', 'el', 'kay'].forEach((q) => { p[q] = lerp(ANA[q], y[q], k); }); p.d = ANA.d * (y.d / ANA.d) ** k; } return { ...p, isik: { x: 0, z: 0, az: 0 }, no };
}
export const anaPlan = (t) => !CEKIM[cekimNo(t)].kanca && yakinlik(t) < 1e-6;
// olta iğnesi: iner, bekler, kamera geri çekilirken yukarı kalkar
export const IGNELER = [{ kanca: true, kare: 'g1', sag: 0.13, on: 0.50, y: 1.60, at: 2.86, in_: 3.2, cek: 98, bit: 99, olcek: 1.05, son: 3.5 }, ...topla('igne', ([k, sag, on, y, a, b, c, d, olcek], t0) => ({ kare: k, sag, on, y, at: t0 + a, in_: t0 + b, cek: t0 + c, bit: t0 + d, olcek, son: t0 + d }))];
// renk: hiçbir taş ve kamera oynamazken kısa bir geçişle değişir. [önceki, yeni, 0..1]
export const RENKLER = SAHNE.flatMap((c, i) => (c.renk ? [{ set: c.renk[0], at: BAS[i] + c.renk[1], son: BAS[i] + c.renk[2] }] : []));
export function renk(t) { const c = CEKIM[cekimNo(t)]; if (c.kanca) return [c.set, c.set, 1]; let q = ['hazirlik', 'hazirlik', 1]; RENKLER.forEach((r) => { if (t >= r.at) q = [q[1], r.set, smooth(t, r.at, r.son)]; }); return q[2] >= 1 ? [q[1], q[1], 1] : q; }

export function storyTime(t) {
  if (t < 1.9) return ALIS.land - 0.33 + (t < 0.62 ? t : 0.62 + 0.5 * (1 - Math.exp(-(t - 0.62) / 0.5)));
  if (t < 3.5) return MATE.launch + 0.1 + (t - 1.9) * 0.94;
  return t < KANCA ? MATE.land + 0.7 : t;
}
// alınan taş: gidis anında gider. kir: parçalanır (yalnız 6.hxg4). Öbürleri alan taş inerken sessizce silinir
export const KIRIK_OMUR = 0.6, SILME = 0.2;
export const gidis = (m) => m.land - (m.temas ?? 0);
export const silinme = (m, s) => (m.kir ? +(s >= gidis(m)) : clamp((s - (m.land - SILME)) / SILME));
export const debrisAge = (m, s, agir) => { const a = s - gidis(m); return a < 0.07 ? a : 0.07 + (a - 0.07) * (agir ? 0.42 : 0.62); }; // vuruş gerçek hızda, savrulma ağır çekim

// --- taşlar
export function buildPieces(fen) {
  const list = []; fen.split(' ')[0].split('/').forEach((row, i) => { let f = 0; for (const c of row) { if (/\d/.test(c)) { f += +c; continue; } list.push({ id: list.length, type: c.toLowerCase(), color: c === c.toLowerCase() ? 'b' : 'w', home: 'abcdefgh'[f] + (8 - i), moves: [], gone: null }); f++; } });
  const at = {}; list.forEach((p) => { at[p.home] = p; });
  const oyna = (m, from, to) => { const p = at[from]; delete at[from]; at[to] = p; p.moves.push(m); };
  MOVES.forEach((m) => { if (m.takes) at[m.takes].gone = m; oyna(m, m.from, m.to); if (m.rok) { const [from, to] = m.rok; oyna({ ...m, from, to, asir: true, rok: null }, from, to); } });
  return list;
}
const HGT = { p: 0.8, r: 0.98, n: 1.12, b: 1.36, q: 1.48, k: 1.69 };
export const heightOf = (p) => HGT[p.type];
const io = (u, a) => { const k = u ** a; return k / (k + (1 - u) ** a); };
export const squareAt = (p, s) => p.moves.reduce((q, m) => (s >= m.land ? m.to : q), p.home);
// hamle: önce çıkış karesi açılır (KARE_AC), sonra taş kalkar, gider, konar; konunca OTUR süresince ön kenarından tabanına oturur
export const KARE_AC = 0.1, OTUR = 0.08, EGIK = 0.075, TABAN = { p: 0.25, r: 0.298, n: 0.298, b: 0.296, q: 0.318, k: 0.332 };
export function pose(p, s) { // lean: gidiş yönüne eğim (radyan)
  let sq = p.home, m = null; for (const k of p.moves) { if (s >= k.launch) m = k; if (s >= k.land) sq = k.to; }
  const B = XZ(sq), out = { x: B.x, y: 0, z: B.z, lean: 0, dx: 0, dz: 1, air: false }; if (!m || s >= m.land + OTUR) return out;
  const A = XZ(m.from), C = XZ(m.to), dx = C.x - A.x, dz = C.z - A.z, len = Math.hypot(dx, dz); out.dx = dx / len; out.dz = dz / len;
  if (s >= m.land) { out.lean = EGIK * (1 - (s - m.land) / OTUR) ** 2; out.y = TABAN[p.type] * Math.sin(out.lean); return out; }
  const v = clamp((s - m.launch - KARE_AC) / (m.land - m.launch - KARE_AC)); if (v <= 0) return out;
  const kalk = smooth(v, 0, 0.22), inis = 1 - clamp((v - 0.8) / 0.2) ** 2, son = smooth(v, 0.75, 1); let e, y, lean;
  if (p.type === 'n' || m.asir) { e = io(v, 1.45); y = (m.asir ? 1.7 : 1.35) * (4 * e * (1 - e)) ** 0.85; lean = m.asir ? 0 : -0.2 * Math.sin(Math.PI * clamp(v * 1.5)) * (1 - v); } // at: yay çizerek atlar
  else if (p.type === 'p') { e = io(v, 1.7); y = 0.2 * kalk * inis; lean = 0.07 * kalk * (1 - son); } // piyon: kısa ve alçak
  else { e = io(v, 1.9); y = 0.07 * kalk * inis; lean = 0.05 * kalk * (1 - son); } // fil, kale, vezir, şah: tahtaya yakın kayar
  lean += EGIK * son; return { ...out, x: A.x + dx * e, z: A.z + dz * e, y: y + TABAN[p.type] * Math.sin(Math.abs(lean)), lean, air: true };
}

// --- son hamle: çıkış ve varış karesi kendi renginin açık tonuna döner, sonraki hamleye kadar kalır
export const SQUARES = Array.from({ length: 64 }, (_, i) => 'hgfedcba'[i % 8] + (Math.floor(i / 8) + 1));
export function squares(s) { // {kare: 0..1}
  const out = Object.fromEntries(SQUARES.map((q) => [q, 0]));
  MOVES.forEach((m, i) => { const son = MOVES[i + 1]?.launch ?? 999, k = 1 - smooth(s, son, son + KARE_AC); if (k <= 0) return; out[m.from] = Math.max(out[m.from], k * smooth(s, m.launch, m.launch + KARE_AC)); out[m.to] = Math.max(out[m.to], k * smooth(s, m.land - 0.2, m.land - 0.05)); });
  return out;
}
export const moveNo = (s) => { let n = 1; MOVES.forEach((m) => { if (s >= m.launch) n = m.no; }); return n; };
