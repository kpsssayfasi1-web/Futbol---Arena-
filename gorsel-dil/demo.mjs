// Demo: "Kopyacı rakip"in son bölümü (sahne 17–22). Zamanlar saniye.
import { HAMLELER } from './konum.mjs';
import { KARELER } from './kareler.mjs';
export const FPS = 60, SURE = 19.2, PALET_ADI = 'gece';
export const TAM = KARELER.mat.kamera, YAKIN = KARELER.yakin.kamera;
export const HAMLE_SURESI = 0.5;

// Sesi olan her hamle: başlangıç anı ve konum listesindeki sırası (son beş hamle)
const ILK = HAMLELER.length - 5;
const BASLANGIC = [0.7, 7.3, 9.1, 11.0, 13.6];
export const HAMLE = BASLANGIC.map((t, i) => ({ t, ...HAMLELER[ILK + i], onceki: HAMLELER[ILK + i - 1] }));
export const MAT = BASLANGIC[4] + HAMLE_SURESI;

// Duran görüntüler: konum = kaçıncı hamleden sonra (0: ilk hamleden önce)
export const DURUS = {
  a0: { konum: 0 }, a1: { konum: 1 },
  a1hat: { konum: 1, isaret: [{ tur: 'acik', hat: ['g2', 'g8'] }] },
  a1yol: { konum: 1, isaret: [{ tur: 'acik', ok: ['a8', 'g8'], dur: 0.62 }] },
  a1tikali: { konum: 1, isaret: [{ tur: 'acik', ok: ['a8', 'g8'], dur: 0.62 }, { tur: 'tehdit', kare: 'g8' }] },
  a2: { konum: 2 }, a3: { konum: 3 },
  a3sah: { konum: 3, isaret: [{ tur: 'tehdit', ok: ['f6', 'h8'] }, { tur: 'tehdit', kare: 'h8' }] },
  a4: { konum: 4 }, a5: { konum: 5 },
  a5mat: { konum: 5, hava: 'mat', isaret: [{ tur: 'koruma', ok: ['g1', 'g7'] }, { tur: 'tehdit', kare: 'h8' }] },
  a5son: { konum: 5, hava: 'mat', isaret: [{ tur: 'tehdit', kare: 'h8' }] },
};
// Duruşlar arası geçiş. sil: ok, ucundan başlayıp ilerleyerek açılır
export const GECIS = [
  { t: 1.9, sure: 0.35, ne: 'a1hat' },
  { t: 3.9, sure: 0.25, ne: 'a1' },
  { t: 4.15, sure: 0.4, ne: 'a1yol', sil: ['a8', 'g8'] },
  { t: 5.35, sure: 0.2, ne: 'a1tikali' },
  { t: 6.95, sure: 0.25, ne: 'a1' },
  { t: 9.75, sure: 0.25, ne: 'a3sah' },
  { t: 10.7, sure: 0.25, ne: 'a3' },
  { t: MAT + 0.02, sure: 0.4, ne: 'a5mat' },
  { t: 15.2, sure: 0.25, ne: 'a5son' },
];
export const SUZULME = { t: 15.5, sure: 0.8 };

export const YAZI = [
  { t: 0.3, son: 1.75, soz: 'Son kaleni getir.', vurgu: 'kaleni' },
  { t: 1.95, son: 3.8, soz: 'Hadi, bunu da kopyala!', vurgu: 'kopyala!' },
  { t: 4.05, son: 5.0, soz: 'Kopyalayamıyor,', vurgu: 'Kopyalayamıyor,' },
  { t: 5.0, son: 6.9, soz: 'yolda kendi veziri var.', vurgu: 'veziri' },
  { t: 7.15, son: 8.7, soz: 'Veziri kaçıyor.', vurgu: 'kaçıyor.' },
  { t: 8.9, son: 10.6, soz: 'Piyon artık senin.', vurgu: 'senin.' },
  { t: 10.85, son: 12.1, soz: 'Araya giriyor,', vurgu: 'giriyor,' },
  { t: 12.2, son: 13.5, soz: 'onu da alıyorsun.', vurgu: 'alıyorsun.' },
  { t: MAT + 0.12, son: 16.4, buyuk: 'ŞAH MAT' },
  { t: 16.5, son: 17.65, soz: 'Bunun kopyası yok.', vurgu: 'yok.' },
  { t: 17.75, son: SURE + 1, soz: 'CHESSLAB · ABONE OL', vurgu: 'CHESSLAB', birden: true },
];
export const RUH = [[0, 'smug'], [4.0, 'smile'], [7.2, 'smug'], [9.6, 'excited'], [11.0, 'think'], [13.0, 'smug'], [MAT, 'excited']];
