// Altın sikkelerin düşüşü: Rapier ile gerçek çarpışma benzetimi. Çıktı: her kare için konum + dönüş (Float32) ve çarpma anları (ses için).
import RAPIER from '../gercek-cekim/node_modules/@dimforge/rapier3d-compat/dist/rapier.mjs'; import fs from 'fs'; import { BASE, sq } from './story.mjs'; import { rng } from '../gercek-cekim/util.mjs';
await RAPIER.init();
export const HZ = 60, SEC = 9, N = 110, G = 30, RAD = 0.27, HT = 0.042;
const w = new RAPIER.World({ x: 0, y: -G, z: 0 }), SUB = 4; w.timestep = 1 / (HZ * SUB); const r = rng(20);
const fix = (d, x, y, z, res = 0.32) => w.createCollider(d.setTranslation(x, y, z).setRestitution(res).setFriction(0.35));
fix(RAPIER.ColliderDesc.cuboid(4.3, 0.3, 4.3), 0, -0.3, 0); fix(RAPIER.ColliderDesc.cuboid(40, 0.3, 40), 0, -1.35, 0, 0.2);
// taşların kaba gövdesi: üst üste silindirler [yarıçap, alt, üst]
const BODY = { p: [[.36, 0, .2], [.24, .2, .85]], r: [[.38, 0, .22], [.31, .22, .98]], n: [[.38, 0, .22], [.30, .22, 1.1]], b: [[.36, 0, .2], [.25, .2, 1.1]], q: [[.40, 0, .24], [.27, .24, 1.42]], k: [[.40, 0, .24], [.28, .24, 1.35], [.13, 1.35, 1.66]] };
for (const p of BASE.map((p) => p.id === 'qc3' ? { ...p, at: 'g3' } : p)) { const [x, z] = sq(p.at); for (const [a, b, c] of BODY[p.type]) fix(RAPIER.ColliderDesc.cylinder((c - b) / 2, a), x, (b + c) / 2, z, 0.25); }
const coins = [], ev = new RAPIER.EventQueue(true), byH = new Map();
for (let i = 0; i < N; i++) {
  const first = i < 26, t0 = first ? r() * 0.22 : 0.15 + 2.5 * Math.pow(r(), 0.85), cx = i % 3 ? 1.7 : 0.4, cz = i % 3 ? 1.2 : 0.2;
  const x = cx + (r() + r() - 1) * 4.2, z = cz + (r() + r() - 1) * 4.0, y = first ? 2.6 + r() * 5 : 7 + r() * 2;
  const q = new RAPIER.Quaternion(r() - .5, r() - .5, r() - .5, r() - .5), l = Math.hypot(q.x, q.y, q.z, q.w); for (const k of 'xyzw') q[k] /= l;
  coins.push({ t0, x, y, z, q, v: [(r() - .5) * 1.4, -4 - r() * 3, (r() - .5) * 1.4], av: [(r() - .5) * 22, (r() - .5) * 10, (r() - .5) * 22], b: null });
}
const F = HZ * SEC, buf = new Float32Array(F * N * 7), hits = [];
for (let f = 0; f < F; f++) {
  coins.forEach((c, i) => { const o = (f * N + i) * 7; if (c.b) { const p = c.b.translation(), q = c.b.rotation(); buf.set([p.x, p.y, p.z, q.x, q.y, q.z, q.w], o); } else buf.set([c.x, 60, c.z, c.q.x, c.q.y, c.q.z, c.q.w], o); });
  for (let s = 0; s < SUB; s++) {
    const t = (f + s / SUB) / HZ;
    for (const [i, c] of coins.entries()) if (!c.b && t >= c.t0) { c.b = w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(c.x, c.y, c.z).setRotation(c.q).setLinvel(...c.v).setAngvel({ x: c.av[0], y: c.av[1], z: c.av[2] }).setCcdEnabled(true).setAngularDamping(0.25)); const k = w.createCollider(RAPIER.ColliderDesc.cylinder(HT, RAD).setRestitution(0.42).setFriction(0.28).setDensity(8).setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS), c.b); byH.set(k.handle, i); c.vy = 0; }
    const sp = coins.map((c) => c.b ? Math.hypot(...Object.values(c.b.linvel())) : 0); w.step(ev);
    ev.drainCollisionEvents((a, b, on) => { if (!on) return; const i = byH.get(a), j = byH.get(b), v = Math.max(sp[i] ?? 0, sp[j] ?? 0); if (v > 0.9) { const c = coins[i ?? j], p = c.b.translation(); hits.push([+t.toFixed(3), +v.toFixed(2), i !== undefined && j !== undefined ? 1 : 0, i ?? j, +p.x.toFixed(2)]); } });
  }
}
fs.mkdirSync(new URL('./uretim/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('./uretim/altin.bin', import.meta.url), Buffer.from(buf.buffer)); fs.writeFileSync(new URL('./uretim/altin.json', import.meta.url), JSON.stringify({ HZ, F, N, hits }));
const end = coins.map((c) => c.b.translation()), onB = end.filter((p) => p.y > -0.01).length; console.log(`${N} sikke, ${hits.length} çarpma, tahtada kalan ${onB}, son karede hareketli ${coins.filter((c) => Math.hypot(...Object.values(c.b.linvel())) > 0.05).length}`);
