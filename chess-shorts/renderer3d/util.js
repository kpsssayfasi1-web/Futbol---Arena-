// ChessLab 3B: ortak yardımcılar ve renkler (scene.js, marks.js, overlay.js)

// tuval ölçüsü: dikey Shorts 1080x1920; yatay uzun video (2026-12-15) 1920x1080, init'te setCanvasSize ile
export let W = 1080;
export let H = 1920;
export const isLandscape = () => W > H;
export function setCanvasSize(w, h) { W = w; H = h; }

export const INK = '#1d1f24';
export const MUSTARD = '#e0a92e';
export const NAVY = '#16213a';
export const GOLD = '#f4c04e';
export const DANGER = '#e0443e';
export const SIDE = { you: '#2a8be0', opp: '#f06a45' }; // looks.json'da tahtaya göre değişebilir ("you", "opp")
export const ARROW = { red: DANGER, green: '#3b8f5a', blue: '#3f6fb0', yellow: MUSTARD };


export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const prog = (t, start, dur) => clamp((t - start) / dur);
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = {
  inOut: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  out: (p) => 1 - Math.pow(1 - p, 3),
  outBack: (p, s = 1.7) => 1 + (s + 1) * Math.pow(p - 1, 3) + s * Math.pow(p - 1, 2),
};
export const upperTr = (s) => s.toLocaleUpperCase('tr-TR');
export const lowerTr = (s) => s.toLocaleLowerCase('tr-TR');
let ORIENT = 'white';
export function setOrient(o) { ORIENT = o || 'white'; }
export const orient = () => ORIENT;
export function sqXZ(sq) {
  const x = sq.charCodeAt(0) - 97 - 3.5;
  const z = 3.5 - (+sq[1] - 1);
  return ORIENT === 'white' ? { x, z } : { x: -x, z: -z };
}
export function parseFen(fen) {
  const map = {};
  fen.split(' ')[0].split('/').forEach((row, i) => {
    let f = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) { f += +ch; continue; }
      map[String.fromCharCode(97 + f) + (8 - i)] = { type: ch.toLowerCase(), color: ch === ch.toUpperCase() ? 'w' : 'b' };
      f++;
    }
  });
  return map;
}
export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
