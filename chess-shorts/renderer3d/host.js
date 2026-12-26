// Sunucu maskot (kanal sahibi, 2026-12-14): sağ üstte, Shorts'un arama/menü simgelerinin altında küçük bir kartta.
// Çizim kanalın 2B maskotudur (renderer/mascot.js; index.html klasik betik olarak yükler). Burada yalnızca durumu
// kurulur: anlatıcının sesiyle ağız oynar, hamle simgelerine tepki verir, hamle inince gözünü tahtaya çevirir.
import { clamp, prog, GOLD } from './util.js';

export const HOST = { x: 842, y: 118, size: 206 };
const DRAWN = 252; // mascot.js'nin çizim ölçüsü
const REACT = {
  brilliant: 'excited', great: 'excited', best: 'smile', excellent: 'smile', good: 'smile', book: 'smile',
  inaccuracy: 'think', mistake: 'worried', miss: 'worried', blunder: 'shock',
};

// zaman sırasıyla ruh hâli olayları: sahne başında senaryonun "mood"u, hamle inince simgeye tepki
export function hostMoods(TL, landing, you) {
  const ev = [];
  TL.steps.forEach((st) => {
    ev.push({ t: st.t0, mood: st.mood || 'neutral', pop: false });
    st.moves.forEach((m) => {
      let mood = REACT[m.icon];
      if (m.mate) mood = m.color === you ? 'excited' : 'shock';
      if (mood) ev.push({ t: landing(m) + 0.15, mood, pop: ['excited', 'shock'].includes(mood), look: true });
    });
  });
  return ev.sort((a, b) => a.t - b.t);
}

export function drawHost(ctx, TL, events, t) {
  const CS = window.CS;
  if (!CS || !CS.drawMascot) return;
  let i = -1;
  events.forEach((e, k) => { if (e.t <= t) i = k; });
  const cur = events[i] || { t: 0, mood: 'neutral' };
  const prev = events[i - 1] || cur;
  const st = TL.steps.find((s) => s.t0 <= t && t < s.t1) || TL.steps[TL.steps.length - 1];
  const speaking = t >= st.speechStart && t <= st.speechEnd;
  let env = null;
  if (TL.envelope) env = clamp((TL.envelope.values[Math.floor(t * TL.envelope.fps)] || 0) * 1.6);
  const age = t - cur.t;
  const state = {
    t,
    mood: cur.mood,
    prevMood: prev.mood,
    moodP: prog(t, cur.t, 0.3),
    speaking,
    envelope: env,
    look: cur.look && age < 1.2 ? [-5, 6] : null,
    pop: cur.pop && age < 0.5 ? Math.sin((age / 0.5) * Math.PI) : 0,
  };
  const enter = prog(t, 0.1, 0.4);
  if (enter <= 0) return;
  const s = (HOST.size / DRAWN) * (0.6 + 0.4 * enter);
  ctx.save();
  ctx.globalAlpha = enter;
  ctx.translate(HOST.x + HOST.size / 2, HOST.y + HOST.size / 2);
  ctx.scale(s, s);
  ctx.translate(-DRAWN / 2, -DRAWN / 2);
  CS.LAYOUT.mascot = { x: 0, y: 0, w: DRAWN, h: DRAWN };
  CS.drawMascot(ctx, state, 'CHESSLAB', GOLD);
  ctx.restore();
}
