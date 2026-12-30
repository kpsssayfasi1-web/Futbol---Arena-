// Palet, işaret renkleri ve örnek kareler. Konumlar chess-shorts/scripts/kopyaci-rakip.json hamlelerinden gelir (konum.mjs).
import { KONUM, LEGAL } from './konum.mjs';
const ortak = { beyaz: '#f6efe1', siyah: '#17161a' };
// Ton merdiveni: siyah taş < koyu kare < açık kare < beyaz taş. Tahta hiç değişmez; havayı yalnız zemin taşır.
export const PALET = {
  gece: { sakin: { ...ortak, zemin: '#1d3a66', derin: '#0a1730', acik: '#d9cbb0', koyu: '#7f93a8', cerceve: '#16233d', sonAcik: '#fdf6e8', sonKoyu: '#b9c9d8' }, mat: { ...ortak, zemin: '#7a1c26', derin: '#2b080d', acik: '#d9cbb0', koyu: '#7f93a8', cerceve: '#16233d', sonAcik: '#fdf6e8', sonKoyu: '#b9c9d8' } },
  zumrut: { sakin: { ...ortak, zemin: '#14594a', derin: '#06251f', acik: '#dccfb4', koyu: '#7fa48c', cerceve: '#0d2f28', sonAcik: '#fdf6e8', sonKoyu: '#b8d3c1' }, mat: { ...ortak, zemin: '#7a1c26', derin: '#2b080d', acik: '#dccfb4', koyu: '#7fa48c', cerceve: '#0d2f28', sonAcik: '#fdf6e8', sonKoyu: '#b8d3c1' } },
};
export const ISARET = { tehdit: '#d6402f', koruma: '#2f6fd0', acik: '#fff3dc' };
const TAM = { kay: 0.03 };
export const KARELER = {
  kanca: { fen: KONUM[1], son: ['f3', 'f6'], yazi: ['Rakibin her hamleni', 'kopyalıyor.'], vurgu: 1, ruh: 'smug', kamera: TAM },
  donus: { fen: KONUM[9], son: ['g7', 'f6'], isaret: [{ tur: 'acik', hat: ['g3', 'g8'] }], yazi: ['ve şahının önü', 'açılıyor.'], vurgu: 1, ruh: 'excited', kamera: TAM },
  hamle: { fen: KONUM[10], son: ['d2', 'h6'], isaret: [{ tur: 'acik', ok: ['d2', 'h6'] }], yazi: ['Vezirin o boşluğa', 'dalıyor.'], vurgu: 1, ruh: 'smile', kamera: TAM },
  mat: { fen: KONUM[22], hava: 'mat', son: ['f6', 'g7'], isaret: [{ tur: 'koruma', ok: ['g1', 'g7'] }, { tur: 'tehdit', kare: 'h8' }], buyuk: 'ŞAH MAT', ruh: 'excited', kamera: TAM },
  yakin: { fen: KONUM[22], hava: 'mat', son: ['f6', 'g7'], isaret: [{ tur: 'tehdit', kare: 'h8' }], buyuk: 'ŞAH MAT', ruh: 'excited', kamera: { x: 2.35, y: 0.55, z: -3.1, el: 27, az: -24, d: 12.8, kay: 0.27, ap: 0.13 }, at: 0.25 },
  uzun: { olcu: [1920, 1080], fen: LEGAL, hava: 'sakin', son: ['c3', 'd5'], isaret: [{ tur: 'tehdit', kare: 'e7' }, { tur: 'tehdit', ok: ['d5', 'e7'] }], bolum: ['Légal tuzağı', 1, 8], yazi: ['Öteki atın geliyor.', 'Şah mat.'], vurgu: 1, ruh: 'excited', isikMerkez: [0.68, 0.5], kamera: { d: 29.5, kayX: -0.36, kay: -0.02 } },
};
