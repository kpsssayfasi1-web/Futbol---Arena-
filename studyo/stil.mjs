// Seçenek görünümleri (?stil=ahsap|porselen|mercan|metal). Hepsinde fon düz ve aydınlık, dikkat tahtada.
// set: [fon, açık kare, koyu kare, fon kenarı, son hamle karesi]; w/b: taşlar; bilezik: taşların halkası; ui: kart, yazı, vurgu
const KOYU = { kart: 'rgba(28,22,18,0.90)', yazi: '#fbf3e4', vurgu: '#f2c063', ters: false }, ACIK = (yazi, vurgu) => ({ kart: 'rgba(255,253,249,0.94)', yazi, vurgu, ters: true });
export const STILLER = {
  ahsap: { set: ['#d9c3a0', '#cf9a5c', '#6f3c1f', '#a98a62', '#fff0c4'], damar: true, w: { color: '#f8dcab', roughness: 0.34, envMapIntensity: 0.55 }, b: { color: '#2c160d', roughness: 0.3, envMapIntensity: 0.7 }, bilezik: [0.80, 0.58, 0.28], ui: KOYU },
  porselen: { set: ['#cfdae6', '#dfe6ee', '#5f82ac', '#93a8c0', '#ffe7b0'], w: { color: '#fbfaf6', roughness: 0.16, envMapIntensity: 0.6 }, b: { color: '#0c1c46', roughness: 0.14, envMapIntensity: 1.0 }, bilezik: [0.90, 0.68, 0.34], ui: ACIK('#10204a', '#c2560c') },
  mercan: { set: ['#f0c3ab', '#f3d8c2', '#cf5a40', '#cf8a70', '#fff6e0'], w: { color: '#fff4e4', roughness: 0.3, envMapIntensity: 0.5 }, b: { color: '#3d0a1c', roughness: 0.16, envMapIntensity: 1.0 }, bilezik: [0.92, 0.70, 0.40], ui: ACIK('#3d0a1c', '#c8321a') },
  metal: { set: ['#c9c5bd', '#e9e4da', '#8a857c', '#938d83', '#ffe9b4'], w: { color: '#e2a63a', roughness: 0.2, metalness: 1, envMapIntensity: 1.25 }, b: { color: '#23262c', roughness: 0.24, metalness: 0.85, envMapIntensity: 1.5 }, bilezik: [0.95, 0.93, 0.90], ui: KOYU },
};
export const STIL = STILLER[new URLSearchParams(globalThis.location?.search ?? '').get('stil')] ?? null;
