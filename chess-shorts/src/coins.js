// Altın sikke yağmuru (3B Shorts): sahneye "coins": { "at": sn, "count": n } yazılınca sikkeler tahtaya düşer ve kalır;
// "coinsOff": sn yazılan sahnede ya da yeni pozisyona geçişte (goto, fen) kaybolur.
// Yerler ve iniş anları burada hesaplanır; çizim (renderer3d/coins.js) ve ses (audio.js) aynı plandan okur.
const COIN = {
  count: 44,
  radius: 0.2,
  gap: 0.44, // iki sikkenin merkezleri arası
  clear: 0.62, // sikke merkezinin taşın merkezine uzaklığı
  spread: 1.5, // yağmurun süresi (sn)
  fall: 0.62, // bir sikkenin düşüş süresi
  offSpread: 0.6, // kaybolmanın yayıldığı süre
  half: 4.45, // çerçevenin üstü de dahil yarım tahta
};
const TRIES = 60;
const MIN_SOUND_GAP = 0.07;

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function occupied(fen, orientation) {
  const flip = orientation === 'black' ? -1 : 1;
  return fen.split(' ')[0].split('/').flatMap((row, i) => {
    let f = 0;
    return [...row].flatMap((ch) => {
      if (/\d/.test(ch)) { f += +ch; return []; }
      f += 1;
      return [{ x: (f - 1 - 3.5) * flip, z: (i - 3.5) * flip }];
    });
  });
}

const farFrom = (p, list, d) => list.every((q) => Math.hypot(p.x - q.x, p.z - q.z) >= d);

// sikkelerin tahtadan kalktığı an: ilk "coinsOff" ya da yeni pozisyonla açılan ilk sahne
function endTime(steps, from) {
  const next = steps.slice(from + 1).find((s) => s.transition || s.coinsOff != null);
  if (!next) return { t: Infinity, spread: 0 };
  return next.coinsOff != null ? { t: next.t0 + next.coinsOff, spread: COIN.offSpread } : { t: next.t0, spread: 0.2 };
}

function planStep(steps, i, orientation) {
  const step = steps[i];
  const r = rng(step.index * 101 + 17);
  const pieces = [step.fenStart, ...step.moves.map((m) => m.fen), step.fenEnd].flatMap((f) => occupied(f, orientation));
  const end = endTime(steps, i);
  const count = step.coins.count || COIN.count;
  const start = step.t0 + (step.coins.at || 0);
  const spots = [];
  for (let k = 0; k < count * TRIES && spots.length < count; k++) {
    const p = { x: (r() * 2 - 1) * COIN.half, z: (r() * 2 - 1) * COIN.half };
    if (farFrom(p, pieces, COIN.clear) && farFrom(p, spots, COIN.gap)) spots.push(p);
  }
  return spots.map((p, k) => {
    const t0 = start + (k / spots.length) * COIN.spread;
    return {
      ...p, t0, tLand: t0 + COIN.fall, tOff: end.t + r() * end.spread,
      yaw: r() * Math.PI * 2, axis: r() * Math.PI * 2, turns: 2 + Math.floor(r() * 3), slide: 0.15 + r() * 0.3,
    };
  });
}

function planCoins(steps, orientation) {
  return steps.flatMap((s, i) => (s.coins ? planStep(steps, i, orientation) : []));
}

// her iniş değil, seyreltilmiş şıngırtı: üst üste binen sesler gürültüye döner
function coinSounds(coins) {
  let last = -Infinity;
  return [...coins].sort((a, b) => a.tLand - b.tLand).flatMap((c, i) => {
    if (c.tLand - last < MIN_SOUND_GAP) return [];
    last = c.tLand;
    return [{ t: c.tLand, name: `coin${(i % 3) + 1}`, gain: 0.45 + 0.25 * ((i * 7) % 5) / 4 }];
  });
}

module.exports = { planCoins, coinSounds, COIN };
