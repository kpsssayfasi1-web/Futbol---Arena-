import test from 'node:test'; import assert from 'node:assert/strict';
import { DIS, R, YER, FAZ, AN, SON, TAU, KAMERA, acilar, sarkac, ucus, kamera, tik, plan, alarm, sayac, MOD } from '../mekanik.mjs';
const D = Math.PI / 180, uz = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), mod1 = (x) => ((x % 1) + 1) % 1;
const faz = (pa, na, a, pb, nb, b) => { const y = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]); return mod1((y - a) / (TAU / na) + (y + Math.PI - b) / (TAU / nb)); };
test('dişli oranı gerçek saat gibi: kaçış 60 tur, yelkovan 1 tur', () => assert.equal((DIS.merkez / DIS.ucPinyon) * (DIS.uc / DIS.kacisPinyon), 60));
test('miller arası uzaklık, hatve yarıçaplarının toplamı', () => {
  for (const [a, b, r] of [['buyuk', 'merkez', R.buyuk + R.merkezPinyon], ['merkez', 'uc', R.merkez + R.ucPinyon], ['uc', 'kacis', R.uc + R.kacisPinyon]]) assert.ok(Math.abs(uz(YER[a], YER[b]) - r) < 1e-9, a + b);
  assert.ok(Math.abs(MOD.a * 48 - R.buyuk) < 1e-9 && Math.abs(MOD.b * 40 - R.merkez) < 1e-9 && Math.abs(MOD.c * 37.5 - R.uc) < 1e-9);
});
test('dişler her anda iç içe (diş boşluğa denk)', () => {
  for (const b of [0, 17.3, 19, 24.05, 27.5, 29.9]) { const a = acilar(b);
    for (const f of [faz(YER.kacis, DIS.kacisPinyon, a.kacis, YER.uc, DIS.uc, a.uc), faz(YER.uc, DIS.ucPinyon, a.uc, YER.merkez, DIS.merkez, a.merkez), faz(YER.merkez, DIS.merkezPinyon, a.merkez, YER.buyuk, DIS.buyuk, a.buyuk)]) assert.ok(Math.abs(f - 0.5) < 1e-6, `${b}: ${f}`); }
});
test('çapanın sırayla bir sol bir sağ ucunda diş durur', () => {
  for (let n = 24; n < 30; n++) { const b = n + 0.5, a = acilar(b).kacis, uc = sarkac(b) > 0 ? 135 : 45, fark = mod1((uc * D - a) / (12 * D)); assert.ok(Math.min(fark, 1 - fark) < 0.02, `${n}: ${fark}`); }
});
test('çapa yokken saat boşalır, 20de durur, çapa gelince her vuruşta bir tık', () => {
  assert.equal(acilar(15.9).yelkovan, acilar(0).yelkovan); assert.ok(Math.abs(acilar(20).yelkovan - acilar(0).yelkovan + 3 * TAU) < 1e-9);
  assert.equal(acilar(20).kacis, acilar(23.9).kacis); assert.ok(Math.abs(tik(28.9) - tik(27.9) - 1) < 0.02);
});
test('döngü: son kare ilk kareye bağlanır', () => {
  assert.deepEqual(kamera(0), kamera(SON)); assert.ok(plan(0) > 0.99 && plan(SON) > 0.99); assert.equal(alarm(0), 0); assert.ok(alarm(SON) < 1e-9);
  assert.equal(ucus({ B: 3, D: 1, gec: 0.5 }, SON), null);
});
test('kamera uçlarda durmadan, sıçramadan akar', () => { let o = kamera(0); for (let b = 0.01; b <= SON; b += 0.01) { const k = kamera(b); assert.ok(Math.abs(k[3] - o[3]) < 0.12, 'b=' + b); o = k; } assert.equal(KAMERA.at(-1)[0], SON); });
test('parça yerine tam vuruşta oturur', () => { const p = { B: 5, D: 1, gec: 0 }; assert.equal(ucus(p, 3.9), null); assert.ok(ucus(p, 4.5).uzak > 0.3); assert.ok(Math.abs(ucus(p, 5).uzak) < 1e-9); assert.equal(sayac([p], 4.99), 0); assert.equal(sayac([p], 5), 1); assert.ok(AN.capa < AN.tik); });
