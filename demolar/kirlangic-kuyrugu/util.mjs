export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (a, b, x) => clamp((x - a) / (b - a));
export const ss = (a, b, x) => { const t = seg(a, b, x); return t * t * (3 - 2 * t); };
export const smoother = (t) => t * t * t * (t * (6 * t - 15) + 10);
export const outCubic = (t) => 1 - Math.pow(1 - t, 3);
export const outExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const outBack = (t, s = 1.6) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
export const pulse = (t, a, b, f = 0.25, g = f) => ss(a, a + f, t) * (1 - ss(b - g, b, t)); // a'da girer, b'de çıkmış olur
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// kare adı -> dünya (x: a..h, z: 1. yatay +3,5 ... 8. yatay -3,5)
export const sq = (s) => [s.charCodeAt(0) - 97 - 3.5, 3.5 - (s.charCodeAt(1) - 49)];
