// Uzun video çizicisi: zaman çizelgesinden (src/build.js) bir andaki tahta durumu. Her şey t'nin saf fonksiyonu.
import { parseFen } from '../renderer3d/util.js';

export const TLX = { TL: null, MOVE_DUR: 0.56 };
export function setTimeline(tl) {
  TLX.TL = tl;
  TLX.MOVE_DUR = tl.meta.moveDur || 0.56;
}
export function stepAt(t) {
  const { TL } = TLX;
  let s = TL.steps[0];
  for (const st of TL.steps) if (st.t0 <= t + 1e-6) s = st;
  return s;
}
export const landing = (m) => m.at + TLX.MOVE_DUR;
export function kingSquare(map, color) {
  return Object.keys(map).find((s) => map[s].type === 'k' && map[s].color === color);
}
// mat anı: yeni pozisyon ya da yan yola dönüş gelene kadar geçerli (her bölümün kendi matı var)
export function mateInfo(t) {
  const { TL } = TLX;
  let found = null;
  TL.steps.forEach((st, k) => {
    st.moves.forEach((m) => {
      if (!m.mate || t < landing(m)) return;
      const next = TL.steps.find((s, j) => j > k && s.transition);
      if (next && t >= next.t0) return;
      found = { t: landing(m), king: kingSquare(parseFen(m.fen), m.color === 'w' ? 'b' : 'w'), move: m };
    });
  });
  return found;
}
export function rookCastle(m) {
  if (!/[kq]/.test(m.flags)) return null;
  const r = m.color === 'w' ? '1' : '8';
  return m.flags.includes('k') ? { from: 'h' + r, to: 'f' + r } : { from: 'a' + r, to: 'd' + r };
}
export const captureSquare = (m) => (m.flags.includes('e') ? m.to[0] + m.from[1] : m.to);
export function boardAt(t) {
  const { TL, MOVE_DUR } = TLX;
  const st = stepAt(t);
  let map = parseFen(st.fenStart);
  let anim = null;
  let last = null;
  const tumbling = [];
  for (const m of st.moves) {
    if (t >= landing(m)) {
      map = parseFen(m.fen);
      last = m;
      if (m.captured && t < landing(m) + 0.75) tumbling.push({ m, pc: parseFen(m.fenBefore)[captureSquare(m)] });
      continue;
    }
    if (t >= m.at) { anim = { m, p: (t - m.at) / MOVE_DUR }; map = parseFen(m.fenBefore); }
    break;
  }
  if (!last && !anim) {
    const i = TL.steps.indexOf(st);
    for (let k = i - 1; k >= 0 && !last; k--) if (TL.steps[k].moves.length) last = TL.steps[k].moves[TL.steps[k].moves.length - 1];
    if (last && last.fen.split(' ')[0] !== st.fenStart.split(' ')[0]) last = null;
  }
  return { st, map, anim, last, tumbling };
}
// bölüm sınırları (ilerleme göstergeleri için)
export function chapterSpans(TL) {
  const spans = TL.chapters.map(() => ({ t0: Infinity, t1: -Infinity }));
  TL.steps.forEach((s) => {
    if (!s.chapter || s.chapter.name == null) return;
    const sp = spans[s.chapter.index];
    if (!sp) return;
    sp.t0 = Math.min(sp.t0, s.t0);
    sp.t1 = Math.max(sp.t1, s.t1);
  });
  return spans;
}
// o ana kadarki değerlendirme (beyazın gözünden): son inen hamlenin değeri, yoksa sahnenin başı
export function evalAt(t) {
  const st = stepAt(t);
  let ev = st.evalStart;
  let mated = null;
  st.moves.forEach((m) => { if (t >= landing(m)) { if (m.eval) ev = m.eval; mated = m.mate ? m.color : null; } });
  if (mated) return mated === 'w' ? 10 : -10; // mat olmuş pozisyonda motor "mat 0" der: kazanan, son hamleyi yapan
  if (!ev) return 0;
  if (ev.mate != null) return ev.mate > 0 ? 10 : ev.mate < 0 ? -10 : 0;
  return Math.max(-10, Math.min(10, (ev.cp || 0) / 100));
}

// kazanma çubuğu için: şu anki pozisyonda kaç hamlede mat var (beyaz için +, siyah için -), mat olduysa kazanan
export function mateAt(t) {
  const st = stepAt(t);
  let ev = st.evalStart;
  let mated = null;
  st.moves.forEach((m) => { if (t >= landing(m)) { if (m.eval) ev = m.eval; mated = m.mate ? m.color : null; } });
  const mi = mateInfo(t);
  if (mi) mated = mi.move.color;
  return { mate: ev && ev.mate != null ? ev.mate : null, mated };
}
