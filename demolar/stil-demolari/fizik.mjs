// Altın yağmuru: Rapier ile gerçek çarpışma. A: girişteki 90 sikke. B: sondaki yığın; ilk 90 sikkesi A ile aynı doğar.
import RAPIER from '@dimforge/rapier3d-compat'; import fs from 'fs'; import { BASE, sq } from './zaman.mjs'; import { rng } from './util.mjs';
await RAPIER.init(); const HZ = 60, SUB = 3, RAD = .27, HT = .042, NA = 90;
const GOVDE = { p: [[.34, 0, .2], [.22, .2, .9]], r: [[.37, 0, .22], [.30, .22, .98]], n: [[.37, 0, .22], [.29, .22, 1.15]], q: [[.39, 0, .24], [.27, .24, 1.42]], k: [[.39, 0, .24], [.28, .24, 1.4]] };
const SIK = (() => { const r = rng(20); return Array.from({ length: 430 }, (_, i) => { const a = i < NA, t0 = a ? (i < 26 ? r() * .2 : .15 + 2.6 * r()) : .55 + 4.0 * Math.pow(r(), .8), m = i % 3, x = (m ? 1.9 : .3) + (r() + r() - 1) * 3.6, z = (m ? 1.4 : .1) + (r() + r() - 1) * 3.6; const q = [r() - .5, r() - .5, r() - .5, r() - .5], l = Math.hypot(...q); return { t0, x, z, y: i < 26 ? 2.6 + r() * 5 : 7.5 + r() * 2, q: q.map((v) => v / l), v: [(r() - .5) * 1.4, -4 - r() * 3, (r() - .5) * 1.4], av: [(r() - .5) * 22, (r() - .5) * 10, (r() - .5) * 22] }; }); })();
function calistir(ad, N, SEC) {
  const w = new RAPIER.World({ x: 0, y: -30, z: 0 }); w.timestep = 1 / (HZ * SUB); const fix = (d, x, y, z, e) => w.createCollider(d.setTranslation(x, y, z).setRestitution(e).setFriction(.45));
  fix(RAPIER.ColliderDesc.cuboid(4.3, .3, 4.3), 0, -.3, 0, .3); fix(RAPIER.ColliderDesc.cuboid(40, .3, 40), 0, -1.35, 0, .2);
  for (const p of BASE) { const [x, z] = sq(p.id === 'qc3' ? 'g3' : p.at); for (const [a, b, c] of GOVDE[p.type]) fix(RAPIER.ColliderDesc.cylinder((c - b) / 2, a), x, (b + c) / 2, z, .25); }
  const F = HZ * SEC, buf = new Float32Array(F * N * 7), hits = [], C = SIK.slice(0, N).map((c) => ({ ...c, b: null })), byH = new Map(), ev = new RAPIER.EventQueue(true);
  for (let f = 0; f < F; f++) {
    C.forEach((c, i) => { const o = (f * N + i) * 7; if (c.b) { const p = c.b.translation(), q = c.b.rotation(); buf.set([p.x, p.y, p.z, q.x, q.y, q.z, q.w], o); } else buf.set([c.x, 60, c.z, ...c.q], o); });
    for (let s = 0; s < SUB; s++) {
      const t = (f + s / SUB) / HZ;
      C.forEach((c, i) => { if (c.b || t < c.t0) return; c.b = w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(c.x, c.y, c.z).setRotation({ x: c.q[0], y: c.q[1], z: c.q[2], w: c.q[3] }).setLinvel(...c.v).setAngvel({ x: c.av[0], y: c.av[1], z: c.av[2] }).setAngularDamping(.4)); byH.set(w.createCollider(RAPIER.ColliderDesc.cylinder(HT, RAD).setRestitution(.36).setFriction(.35).setDensity(8).setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS), c.b).handle, i); });
      const hiz = C.map((c) => { if (!c.b) return 0; const v = c.b.linvel(); return Math.hypot(v.x, v.y, v.z); }); for (const c of C) if (c.b && !c.dustu && c.b.translation().y < -.7) { c.dustu = true; c.b.setLinearDamping(7); c.b.setAngularDamping(9); } // tahtadan düşen yuvarlanıp ufka gitmesin
      w.step(ev);
      ev.drainCollisionEvents((a, b, on) => { if (!on) return; const i = byH.get(a), j = byH.get(b), v = Math.max(hiz[i] ?? 0, hiz[j] ?? 0); if (v > 1.4) hits.push([+t.toFixed(3), +v.toFixed(2), i ?? j, +C[i ?? j].b.translation().x.toFixed(2)]); });
    }
  }
  fs.mkdirSync('uretim', { recursive: true }); fs.writeFileSync(`uretim/altin${ad}.bin`, Buffer.from(buf.buffer)); fs.writeFileSync(`uretim/altin${ad}.json`, JSON.stringify({ HZ, F, N, RAD, HT, hits })); console.log(ad, N, 'sikke', hits.length, 'çarpma, tahtada', C.filter((c) => c.b && c.b.translation().y > -.02).length);
}
calistir(process.argv[2] === 'B' ? 'B' : 'A', process.argv[2] === 'B' ? 430 : NA, process.argv[2] === 'B' ? 8 : 5);
