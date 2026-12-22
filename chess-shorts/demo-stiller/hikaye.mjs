// "Geçerken Alarak Mat" hikâyesi: üç stil de aynı zaman çizelgesini kullanır. Her şey t'nin saf fonksiyonudur.
import { clamp, lerp, ss, seg, ease, sq } from '../demo-sinema/util.mjs';
export const FEN = '4nrn1/pp1p1kbp/2p3p1/4P3/7Q/2P5/PP3PPP/3B2K1', DUR = 23.2;
// olay anları (saniye)
export const T = {
  hd0: 0.95, hd1: 1.65, hx0: 2.45, hx1: 3.1, hmat: 3.47, hr0: 4.4, hr1: 5.25, // kanca: sonu göster, geri sar
  b0: 5.35, b1: 6.2, sah: 6.6, p1: 7.35, d0: 9.75, d1: 10.5, p2: 11.88, yan: 13.2, p3: 14.95, // fil şahı, tek yasal hamle, yan yana
  e0: 15.5, e1: 16.3, ac: 17.06, sah2: 18.4, kac: 18.95, mat: 19.94, son: 20.95, logo: 21.5, // geçerken alma, kapı açılır, mat
};
const hop = (a, b, k, h) => { const p = sq(a), q = sq(b), m = ss(0, 1, k); return [lerp(p[0], q[0], m), h * 4 * k * (1 - k), lerp(p[1], q[1], m)]; };
const slide = (a, b, k, h = 0.05) => hop(a, b, ease(k), 0).map((v, i) => (i === 1 ? h * Math.sin(Math.PI * k) : v));
// bir dalın olay zamanı: r0'a kadar düz akar, r0-r1 arasında başa sarar
const rew = (t, a, r0, r1) => (t < r0 ? t : lerp(r0, a, ease(seg(r0, r1, t))));
export const BEAM = ['b3', 'c4', 'd5', 'e6', 'f7'];
export function state(t) {
  const s = { t, B: slide('d1', 'd1', 0), pd: hop('d7', 'd7', 0, 0), pe: hop('e5', 'e5', 0, 0), dT: -1, beam: 0, stop: 1, geri: 0, mat: -1, kanca: t < T.hr1 };
  if (s.kanca) {
    const e = rew(t, 0.2, T.hr0, T.hr1 - 0.3); s.geri = t > T.hr0 ? 1 : 0;
    s.B = slide('b3', 'd1', seg(T.hr1 - 0.45, T.hr1, t)); s.pd = slide('d7', 'd5', seg(T.hd0, T.hd1, e)); s.pe = hop('e5', 'd6', seg(T.hx0, T.hx1, e), 0.45); s.dT = e - (T.hx1 - 0.12);
    s.beam = 1 - seg(T.hr1 - 0.5, T.hr1 - 0.35, t); s.stop = e < T.hd1 - 0.25 ? 1 : s.dT < 0 ? 0.5 : lerp(0.5, 1, ss(T.hmat - 0.22, T.hmat, e)); s.mat = e > T.hmat ? e - T.hmat : -1;
  } else {
    s.B = slide('d1', 'b3', seg(T.b0, T.b1, t)); s.beam = ss(T.sah - 0.12, T.sah + 0.16, t); s.pd = slide('d7', 'd5', seg(T.d0, T.d1, t)); s.stop = t < T.d1 - 0.3 ? 1 : 0.5;
    s.pe = hop('e5', 'd6', seg(T.e0, T.e1, t), 0.45); s.dT = t - (T.e1 - 0.12); if (t >= T.ac) s.stop = lerp(0.5, 1, ss(T.sah2 - 0.35, T.sah2, t));
    if (t > T.mat) s.mat = t - T.mat;
  }
  s.dead = s.dT >= 0; s.hit = s.beam * (s.stop > 0.97 ? 1 : 0); // ışın şaha değiyor mu
  return s;
}
export const beamPt = (k) => { const a = sq('b3'), b = sq('f7'); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; };
// kare işaretleri: [kare, güç, tür]
export function marks(t) {
  const L = [], on = (q, a, z, k) => { const v = ss(a, a + 0.14, t) * (1 - ss(z, z + 0.25, t)); if (v > 0.01) L.push([q, v, k]); };
  on('f7', -1, T.hd1 - 0.2, 'sah'); on('d5', T.hd1 - 0.1, T.hx1, 'kapi'); on('f7', T.hmat, T.hr0, 'sah');
  on('b3', T.b1 - 0.1, T.p1, 'iyi'); on('f7', T.sah, T.d1 - 0.2, 'sah'); on('d5', T.d1 - 0.1, T.e1, 'kapi'); on('e5', T.yan, T.e0 + 0.3, 'iyi'); on('d6', T.e1 - 0.1, DUR + 1, 'iyi');
  on('f7', T.sah2, DUR + 1, 'sah'); on('e6', T.kac, DUR + 1, 'tut'); on('e7', T.kac + 0.25, DUR + 1, 'tut'); on('f6', T.kac + 0.5, DUR + 1, 'tut');
  return L;
}
