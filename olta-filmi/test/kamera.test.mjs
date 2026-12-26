import test from 'node:test'; import assert from 'node:assert'; import * as H from '../hikaye.mjs';
const yer = (t) => { const c = H.kamera(t), a = c.az * Math.PI / 180, e = c.el * Math.PI / 180; return [c.x + Math.sin(a) * Math.cos(e) * c.d, c.y + Math.sin(e) * c.d, c.z + Math.cos(a) * Math.cos(e) * c.d]; };
test('kamera tek çekimde sıçramaz: karede en çok 0,2 birim, hız değişimi yumuşak', () => {
  let enHiz = [0, 0], enIvme = [0, 0]; for (let t = H.KES.sabah + .1; t < H.T - .1; t += 1 / 60) { const a = yer(t - 1 / 60), b = yer(t), c = yer(t + 1 / 60), h = Math.hypot(...b.map((v, i) => v - a[i])) * 60, iv = Math.hypot(...b.map((v, i) => c[i] - 2 * v + a[i])) * 3600; if (h > enHiz[0]) enHiz = [h, t]; if (iv > enIvme[0]) enIvme = [iv, t]; }
  console.log('en yüksek hız', enHiz, 'ivme', enIvme); assert.ok(enHiz[0] < 12, 'hız ' + enHiz); assert.ok(enIvme[0] < 60, 'ivme ' + enIvme);
});
