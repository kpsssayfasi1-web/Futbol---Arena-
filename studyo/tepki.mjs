// Taşların tepkisi: oynanmayan taşlar da olan biteni gösterir. Her tepki tek bir ağır harekettir; taş titremez, kare kıpırdamaz.
// yaklas: saldıran ya da koruyan taş hedefine doğru eğilir. cekil: hedefteki taş saldırana döner ve geriye yaslanır. egil: şah başını eğer ve öyle kalır; tabanı tahtada düz durur, devrilmez.
// darbe: alınan taşın yakınındakiler ve matta köşedeki taşlar bir kez yaslanıp yerine oturur.
import { MOVES, TEPKI, XZ, clamp, smooth, gidis, pose, squareAt, perdeNo } from './hikaye.mjs';
const TABAN = { p: 0.25, r: 0.298, n: 0.298, b: 0.296, q: 0.318, k: 0.332 }; // taş bu yarıçaptaki kenarının üstünde devrilir gibi yatar
const EGIM = { yaklas: 0.15, cekil: 0.19, egil: 0.36 }, DON_EN_COK = 1.0, DARBE = { menzil: 2.4, guc: 0.17, mat: 0.24 };
const birim = (x, z) => { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
const vur = (s, a, kalk, dur, otur) => smooth(s, a, a + kalk) * (1 - smooth(s, a + kalk + dur, a + kalk + dur + otur)); // bir kez yatar, durur, oturur
const ACI_FARK = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const darbeler = MOVES.filter((m) => m.takes || m.mate).map((m) => { const A = XZ(m.from), B = XZ(m.to); return { at: m.mate ? m.land : gidis(m), B, yon: birim(B.x - A.x, B.z - A.z), guc: m.mate ? DARBE.mat : DARBE.guc, m }; });

// taşın kendi tepkileri: o sırada o karede duran taşa bağlanır
export const tepkileri = (p) => TEPKI.filter((q) => perdeNo(q.at) === p.perde && squareAt(p, q.at) === q.kare && !(p.gone && q.at >= gidis(p.gone)));
export function tepki(p, s, yaw0 = 0) { // {lx, lz: eğim (radyan, dünya yönünde), yaw, egil: [açı, x, z], taban}
  const q = pose(p, s), out = { lx: 0, lz: 0, yaw: 0, egil: null, taban: TABAN[p.type] }; if (q.air) return out;
  for (const k of (p.tepkiler ??= tepkileri(p))) {
    if (s <= k.at) continue; const A = XZ(k.kare), H = XZ(k.hedef), [dx, dz] = birim(H.x - A.x, H.z - A.z); if (k.tur === 'egil') { out.egil = [EGIM.egil * smooth(s, k.at, k.at + 1.1), dx, dz]; continue; }
    const yon = k.tur === 'cekil' ? -1 : 1, e = EGIM[k.tur] * yon * vur(s, k.at, 0.24, 0.22, 0.46); out.lx += dx * e; out.lz += dz * e;
    if (p.type === 'n' && k.don) out.yaw += clamp(ACI_FARK(Math.atan2(-dz, dx) - yaw0), -DON_EN_COK, DON_EN_COK) * smooth(s, k.at, k.at + 0.42) * (1 - smooth(s, k.don, k.don + 0.45)); // yalnız atın yüzü vardır
  }
  for (const d of darbeler) { if (d.m.perde !== p.perde) continue;
    const uz = Math.hypot(q.x - d.B.x, q.z - d.B.z); if (uz < 0.1 || uz > DARBE.menzil) continue; const at = d.at + 0.035 * (uz - 1); if (s <= at || s > at + 0.7) continue;
    if (p.moves.some((m) => m.launch < at + 0.6 && m.launch > d.at)) continue; // birazdan oynayacak taş yerinde durur
    const [rx, rz] = birim(q.x - d.B.x, q.z - d.B.z), [x, z] = birim(rx + 0.6 * d.yon[0], rz + 0.6 * d.yon[1]), e = d.guc * Math.exp(-(uz - 1) / 1.1) * vur(s, at, 0.09, 0.02, 0.5); out.lx += x * e; out.lz += z * e;
  }
  return out;
}
