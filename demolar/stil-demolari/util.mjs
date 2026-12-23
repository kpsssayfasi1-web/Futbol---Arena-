export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
export const seg = (a, b, t) => clamp((t - a) / (b - a)), ss = (a, b, t) => { const k = seg(a, b, t); return k * k * (3 - 2 * k); };
export const smoother = (k) => k * k * k * (k * (k * 6 - 15) + 10), outCubic = (k) => 1 - Math.pow(1 - k, 3), outBack = (k, s = 1.7) => 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2);
export const pulse = (t, a, b, i = 0.2, o = i) => ss(a, a + i, t) * (1 - ss(b - o, b, t));
export const rng = (s) => () => { s |= 0; s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
