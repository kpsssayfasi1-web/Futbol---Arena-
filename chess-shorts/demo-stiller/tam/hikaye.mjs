// "Geçerken Alarak Mat" hikâyesi: üç stil de aynı zaman çizelgesini kullanır. Her şey t'nin saf fonksiyonudur.
import { clamp, lerp, ss, seg, ease, sq } from '../demo-sinema/util.mjs';
import { S } from './altyazi.mjs';
export { S };
export const FEN = '4nrn1/pp1p1kbp/2p3p1/4P3/7Q/2P5/PP3PPP/3B2K1', DUR = 51.6;
// olay anları
export const T = {
  hd0: 1.0, hd1: 1.7, hx0: 2.55, hx1: 3.2, hmat: 3.55, hr0: 4.62, hr1: 5.95,                                // kanca: sonu göster, geri sar
  rin: S[1] - 0.25, rd0: S[1] + 0.35, rd1: S[1] + 1.35, rx0: S[1] + 3.6, rx1: S[1] + 4.35, rad: S[2] + 0.4, rhak: S[2] + 2.42, rout: S[3] - 0.45, // kural
  kilit: S[3] + 2.55, q0: S[4] + 0.75, q1: S[4] + 1.6, qf6: S[4] + 1.92, qe7: S[4] + 2.26,
  b0: S[5] + 0.1, b1: S[5] + 1.0, sah: S[5] + 1.36, d0: S[6] + 2.35, d1: S[6] + 3.1,
  a0: S[7] + 1.1, a1: S[7] + 1.8, c0: S[7] + 3.85, c1: S[7] + 4.5, ar0: S[7] + 4.95, ar1: S[8] + 0.25,       // ya alsa? dalı ve dönüşü
  yan: S[8] + 1.2, e0: S[9] + 0.55, e1: S[9] + 1.35, ac: S[9] + 1.96, sah2: S[9] + 3.3, e7: S[9] + 5.4, mat: S[9] + 7.12, logo: 49.7,
};
const hop = (a, b, k, h) => { const p = sq(a), q = sq(b), m = ss(0, 1, k); return [lerp(p[0], q[0], m), h * 4 * k * (1 - k), lerp(p[1], q[1], m)]; };
const slide = (a, b, k, h = 0.05) => hop(a, b, ease(k), 0).map((v, i) => (i === 1 ? h * Math.sin(Math.PI * k) : v));
// bir dalın olay zamanı: r0'a kadar düz akar, r0-r1 arasında başa sarar
const rew = (t, a, r0, r1) => (t < r0 ? t : lerp(r0, a, ease(seg(r0, r1, t))));
export const BEAM = ['b3', 'c4', 'd5', 'e6', 'f7'];
export function state(t) {
  const s = { t, B: slide('d1', 'd1', 0), pd: null, pe: null, pc: [...hop('c6', 'c6', 0, 0)], dT: -1, BT: -1, beam: 0, stop: 1, rule: 0, dal: 0, geri: 0, faz: 'ana', e: t };
  s.pd = hop('d7', 'd7', 0, 0); s.pe = hop('e5', 'e5', 0, 0);
  if (t < T.rin) { // kanca
    const e = (s.e = rew(t, 0.2, T.hr0, T.hr1 - 0.35)); s.faz = 'kanca'; s.geri = t > T.hr0 && t < T.hr1 ? 1 : 0;
    s.B = slide('b3', 'd1', seg(T.hr1 - 0.5, T.hr1, t)); s.pd = slide('d7', 'd5', seg(T.hd0, T.hd1, e)); s.pe = hop('e5', 'd6', seg(T.hx0, T.hx1, e), 0.45); s.dT = e - (T.hx1 - 0.12);
    s.beam = t > T.hr1 - 0.5 ? 1 - seg(T.hr1 - 0.55, T.hr1 - 0.4, t) : 1; s.stop = e < T.hd1 - 0.25 ? 1 : s.dT < 0 ? 0.5 : lerp(0.5, 1, ss(T.hmat - 0.22, T.hmat, e)); s.mat = e > T.hmat ? e - T.hmat : -1;
  } else if (t < T.rout) { // kural: yalnız iki piyon
    s.faz = 'kural'; s.rule = ss(T.rin, T.rin + 0.35, t); s.pd = slide('d7', 'd5', seg(T.rd0, T.rd1, t)); s.pe = hop('e5', 'd6', seg(T.rx0, T.rx1, t), 0.45); s.dT = t - (T.rx1 - 0.12);
  } else {
    s.rule = 0; if (t < T.rout + 0.4) s.donus = 1 - (t - T.rout) / 0.4;
    s.B = slide('d1', 'b3', seg(T.b0, T.b1, t)); s.beam = ss(T.sah - 0.12, T.sah + 0.16, t); s.pd = slide('d7', 'd5', seg(T.d0, T.d1, t)); s.stop = t < T.d1 - 0.3 ? 1 : 0.5;
    if (t > S[7] - 0.1 && t < T.ar1) { const e = (s.e = rew(t, S[7], T.ar0, T.ar1)); s.faz = 'dal'; s.geri = t > T.ar0 ? 1 : 0; s.dal = ss(S[7] - 0.1, S[7] + 0.3, t) * (1 - ss(T.ar1 - 0.35, T.ar1, t)); if (e > T.a0) { s.B = slide('b3', 'd5', seg(T.a0, T.a1, e)); s.dT = e - (T.a1 - 0.12); s.beam = 0; } s.pc = hop('c6', 'd5', seg(T.c0, T.c1, e), 0.45); s.BT = e - (T.c1 - 0.12); }
    if (t >= T.e0 - 0.01) { s.pe = hop('e5', 'd6', seg(T.e0, T.e1, t), 0.45); s.dT = t - (T.e1 - 0.12); s.stop = t < T.ac ? 0.5 : lerp(0.5, 1, ss(T.sah2 - 0.3, T.sah2, t)); }
    s.mat = t > T.mat ? t - T.mat : -1;
  }
  s.dead = { d: s.dT >= 0, B: s.BT >= 0 };
  s.hit = s.beam * (s.stop > 0.97 ? 1 : 0); // ışın şaha değiyor mu
  return s;
}
export const beamPt = (k) => { const a = sq('b3'), b = sq('f7'); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; };
// kare işaretleri: [kare, güç, tür]
export function marks(t) {
  const L = [], on = (q, a, z, k) => { const v = ss(a, a + 0.14, t) * (1 - ss(z, z + 0.25, t)); if (v > 0.01) L.push([q, v, k]); };
  ['e8', 'f8', 'g8', 'g7', 'g6'].forEach((q, i) => on(q, T.kilit + i * 0.28, S[4] - 0.1, 'kilit'));
  on('f6', T.qf6, S[5], 'tut'); on('e7', T.qe7, S[5], 'tut'); on('b3', T.b1 - 0.1, S[7] - 0.2, 'iyi'); on('d5', T.d1 - 0.1, S[7] + 0.9, 'kapi'); on('d5', T.yan - 0.3, T.e1, 'kapi'); on('e5', T.yan + 0.25, T.e0 + 0.3, 'iyi');
  on('d6', T.rx1 - 0.1, T.rout, 'iyi'); on('d6', T.e1 - 0.1, DUR, 'iyi'); on('e7', T.e7, DUR, 'tut'); on('f6', T.e7 + 0.75, DUR, 'tut'); on('e6', T.sah2 + 0.35, DUR, 'tut'); on('f7', T.sah2, DUR, 'sah');
  on('f7', -1, T.hd1 - 0.2, 'sah'); on('f7', T.hmat, T.hr0, 'sah'); on('f7', T.sah, T.d1 - 0.2, 'sah'); on('d5', T.hd1 - 0.1, T.hx1, 'kapi');
  return L;
}
