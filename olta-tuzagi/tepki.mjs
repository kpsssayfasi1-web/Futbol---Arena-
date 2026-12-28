// Taşın tepkisi: yalnız matta şah başını eğer ve öyle kalır; tabanı tahtada düz durur, devrilmez. Başka hiçbir taş oynamadan kıpırdamaz.
import { TEPKI, XZ, smooth, squareAt } from './hikaye.mjs';
const EGIM = 0.36, SURE = 0.8;
export const tepkileri = (p) => TEPKI.filter((q) => squareAt(p, q.at) === q.kare && !p.gone);
export function tepki(p, s) { // [açı, x, z] ya da null
  const k = (p.tepkiler ??= tepkileri(p)).find((q) => s > q.at); if (!k) return null; const A = XZ(k.kare), H = XZ(k.hedef), l = Math.hypot(H.x - A.x, H.z - A.z); return [EGIM * smooth(s, k.at, k.at + SURE), (H.x - A.x) / l, (H.z - A.z) / l];
}
