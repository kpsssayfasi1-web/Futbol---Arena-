import test from 'node:test'; import assert from 'node:assert/strict'; import { execFileSync } from 'node:child_process'; import { Chess } from 'chess.js'; import * as THREE from 'three';
import { existsSync, readFileSync } from 'node:fs'; import { AD, videodan } from '../video.mjs';
import { kameraEksikleri } from './kamera-olcu.mjs'; import * as Y from '../hikaye.mjs'; import { NOTLAR, NOT_RENK, DEGERLER, CUBUK, cubukYeri, ustunluk } from '../not.mjs'; import { DUGME } from '../abone.mjs'; import { boya, ISARETLER, KARE_RENK, ISARET_RENK, OK_CIZ } from '../boya.mjs';
// Her filmin uyduğu kurallar. VIDEO=<ad> node --test test/ortak.test.mjs; hepsi birden: chess-shorts içinde npm test
const S = await videodan('senaryo');
const YAZI_ALTI = 575, SON = Y.T - 1e-3, TUR = { p: 'PİYON', n: 'AT', b: 'FİL', r: 'KALE', q: 'VEZİR', k: 'ŞAH' };
const cam = new THREE.PerspectiveCamera(Y.FOV, 1080 / 1920, 1, 200), v = new THREE.Vector3();
function bak(t) { const p = Y.kamera(t), az = p.az * Math.PI / 180, el = p.el * Math.PI / 180; cam.position.set(p.x + p.d * Math.sin(az) * Math.cos(el), p.y + p.d * Math.sin(el), p.z + p.d * Math.cos(az) * Math.cos(el)); cam.lookAt(p.x, p.y, p.z); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); return (x, y, z) => { v.set(x, y, z).project(cam); return [540 * (1 + v.x), 960 * (1 - v.y + p.kay)]; }; }
const yerde = (t, sq) => { const q = Y.XZ(sq); return bak(t)(q.x, 0, q.z); };

test('hamleler kurallı ve doğru numaralı; mat yazıyorsa mat', () => {
  const g = new Chess(Y.FEN); Y.MOVES.forEach((m, i) => { assert.equal(+g.fen().split(' ')[5], m.no, m.san); const r = g.move({ from: m.from, to: m.to }); assert.equal(r.san, m.san); assert.equal(r.color, m.side); assert.equal(!!r.captured, !!m.takes); if (!/[=O]/.test(m.san)) assert.equal(Y.HAMLE_AD[i].yazi, `${TUR[r.piece]} ${m.to}`); assert.equal(Y.HAMLE_AD[i].kim, r.color === Y.SEN ? 'sen' : 'rakip'); });
  assert.equal(g.isCheckmate(), !!Y.MATE); if (Y.MATE) assert.equal(Y.SOZLER.at(-1).soz, 'ŞAH MAT');
});
test('oklar konumdan hesaplanmış ve güncel', () => { execFileSync('python3', ['isaret.py', '--denetle'], { cwd: new URL('..', import.meta.url) }); });
test('taşlar doğru karelerde biter, inince dimdik durur, yol boyunca sıçramaz', () => {
  const g = new Chess(Y.FEN); Y.MOVES.forEach((m) => g.move(m.san)); Y.buildPieces(Y.FEN).forEach((p) => { if (Y.tahtada(p, 99)) { const t = g.get(Y.squareAt(p, 99)); assert.ok(t && t.type === p.type && t.color === p.color); } let o = Y.pose(p, 0); for (let s = 0; s < Y.T; s += 1 / 60) { const q = Y.pose(p, s); assert.ok(Math.hypot(q.x - o.x, q.y - o.y, q.z - o.z) < 0.5, `${p.type}${p.home} ${s.toFixed(2)}`); if (!q.air) assert.ok(q.y === 0); o = q; } });
});
test('her hamlenin iki karesi de hamle boyunca kadrajda ve yazının altında', () => {
  Y.MOVES.forEach((m) => { for (let t = m.launch - 0.1; t < m.land + 0.1; t += 0.05) for (const q of t < m.launch + 0.3 * (m.land - m.launch) ? [m.from, m.to] : [m.to]) { const [x, y] = yerde(Math.max(0, t), q); assert.ok(x > 40 && x < 1040 && y > YAZI_ALTI && y < 1700, `${m.san} ${q} t=${t.toFixed(2)} ${x | 0},${y | 0}`); } });
});
test('duvardaki yazıya hiçbir duran taş değmez', () => {
  const L = Y.buildPieces(Y.FEN), kotu = new Map(); for (let t = 0; t < SON; t += 0.1) { const w = Y.SOZLER.find((q) => t >= q.at && t < q.son); if (!w) continue; const p2 = bak(t); L.forEach((p) => { if (!Y.tahtada(p, t)) return; const q = Y.pose(p, t); if (q.air) return; const [x, y] = p2(q.x, Y.heightOf(p), q.z); if (x > 40 && x < 1000 && y > 0 && y < YAZI_ALTI) { const k = `${w.soz}: ${p.color}${p.type}`; kotu.set(k, `${(kotu.get(k) ?? '').split(' … ')[0] || t.toFixed(1)} … ${t.toFixed(1)} y=${y | 0} x=${x | 0}`); } }); } assert.deepEqual([...kotu], []);
});
test('kamera hep izleyicinin tarafında, akıcı; bütün tahta sık sık görünür', () => {
  let o = Y.kamera(0), ov = null, tam = 0, n = 0; for (let t = 1 / 60; t < SON; t += 1 / 60) { const k = Y.kamera(t), h = Math.hypot((k.az - o.az) / 20, (k.el - o.el) / 20, Math.log(k.d / o.d) * 2); assert.ok(Math.abs(k.az) < 45); assert.ok(h < 0.09, `hızlı kamera ${t.toFixed(2)} ${h.toFixed(3)}`); if (ov !== null) assert.ok(Math.abs(h - ov) < 0.012, `kamera sıçraması ${t.toFixed(2)}`); ov = h; o = k; n++; if (['a1', 'h1', 'a8', 'h8'].every((q) => { const [x] = yerde(t, q); return x > 30 && x < 1050; })) tam++; } assert.ok(tam / n > 0.25, `bütün tahta ${(100 * tam / n) | 0}%`); console.log(`bütün tahta: %${(100 * tam / n) | 0}`);
});
test('sesler sığar, yazılar çakışmaz, hamlelerin ardından duruş var', () => {
  Y.LINES.forEach((l, i) => assert.ok(l.at + l.src[2] <= (Y.LINES[i + 1]?.at ?? Y.T) + 0.05, `replik ${i + 1}`)); Y.SOZLER.forEach((w, i) => assert.ok(!Y.SOZLER[i + 1] || w.son <= Y.SOZLER[i + 1].at + 1e-6, w.soz)); Y.MOVES.forEach((m, i) => { assert.ok(m.land - m.launch >= 0.45); assert.ok((Y.MOVES[i + 1]?.launch ?? Y.T) - m.land >= 0.9, m.san); });
});
test('değer ikonları ölçümden gelir ve her hamlede yoktur', () => {
  execFileSync('python3', ['deger.py', '--denetle'], { cwd: new URL('..', import.meta.url) }); assert.deepEqual(DEGERLER.map((d) => d.san), Y.MOVES.map((m) => m.san));
  NOTLAR.forEach((n) => { assert.ok(NOT_RENK[n.not], `${n.san}: ikonu yok`); assert.ok(n.son - n.at >= 1.2, `${n.san} ikonu kısa kalıyor`); }); assert.ok(NOTLAR.length >= 1 && NOTLAR.length <= Math.max(5, Math.ceil(Y.MOVES.length * 0.6)));
  Y.SOZLER.filter((w) => /HATA/.test(w.soz)).forEach((w) => { const no = Y.MOVES.findLastIndex((m) => m.launch <= w.at); assert.equal(DEGERLER[no].not, '??', w.soz); });
});
test('ikonlar kadrajın içinde ve yazının altında durur', () => {
  const tas = Y.buildPieces(Y.FEN); NOTLAR.forEach((n) => { const p = Y.taskarede(tas, n.kare, n.at), k = Y.XZ(n.kare); for (let t = n.at + 0.3; t < Math.min(n.son, SON) - 0.2; t += 0.1) { const f = bak(t), [x, y] = f(k.x, Y.heightOf(p), k.z), r = Math.min(84, Math.max(46, 0.34 * Math.abs(f(k.x + 0.5, Y.heightOf(p), k.z)[0] - f(k.x - 0.5, Y.heightOf(p), k.z)[0]))), cx = x + n.yan * r * 1.45, cy = y - (n.yan ? 0 : r * 1.2); assert.ok(cx - r > 0 && cx + r < 1080, `${n.san} ${t.toFixed(1)} x=${cx | 0}`); if (Y.SOZLER.some((w) => t >= w.at && t < w.son)) assert.ok(cy - r > YAZI_ALTI - 12, `${n.san} ${t.toFixed(1)} y=${cy | 0} r=${r | 0}`); } });
});
test('kareler doğru boyanır: çıkış renkli, varış dolu; tehdit kırmızı, koruma mavi; matta şahın karesi kırmızı', () => {
  Y.MOVES.forEach((m, i) => { const b = boya(m.land + 0.3); assert.ok(b[m.to].alt.dolu > 0.8 && b[m.to].alt.sil === 1, m.san); assert.ok(b[m.from].cikis > 0.6 && b[m.from].alt.dolu < 0.01, m.san); if (!m.ikon) assert.equal(b[m.to].alt.renk, null); else assert.equal(b[m.to].alt.renk, KARE_RENK[DEGERLER[i].not]); });
  ISARETLER.filter((i) => i.ok.length).forEach((i) => { const b = boya(i.at + OK_CIZ + 0.2); assert.equal(b[i.kare].ust.renk, ISARET_RENK[i.tur]); assert.ok(b[i.kare].ust.dolu > 0.9 && b[i.kare].ust.halka > 0, `${i.at}: ok çok kısa kalıyor`); }); if (Y.MATE) { const sah = Y.buildPieces(Y.FEN).find((p) => p.type === 'k' && p.color !== Y.SON_HAMLE.side); assert.equal(boya(SON)[Y.squareAt(sah, SON)].ust.renk, ISARET_RENK.tehdit); }
});
test('taşlar eğilmez, tahtaya gömülmez, yumuşak iner', () => { Y.buildPieces(Y.FEN).forEach((p) => p.moves.forEach((m) => { for (let s = m.launch; s < m.land; s += 1 / 240) { const q = Y.pose(p, s); assert.ok(q.y >= 0 && !('lean' in q), m.san); } assert.ok(Y.pose(p, m.land - 1 / 240).y < 0.03, m.san); })); });
test('alınan taşın tozu boş karelere akar', () => { const g = new Chess(Y.FEN); Y.MOVES.forEach((m) => { g.move(m.san); if (m.takes) assert.ok(m.ruzgar && !g.get(m.ruzgar), m.san); }); });
test('üstünlük çubuğunun rozeti ikonlara değmez, matta çekilir', () => {
  const tas = Y.buildPieces(Y.FEN); NOTLAR.forEach((n) => { const p = Y.taskarede(tas, n.kare, n.at), k = Y.XZ(n.kare); for (let t = n.at + 0.1; t < Math.min(n.son, SON) - 0.1; t += 0.05) { const c = cubukYeri(t); if (c.kay >= 1) return; const f = bak(t), h = Y.heightOf(p), [x, y] = f(k.x, h, k.z), r = Math.min(84, Math.max(46, 0.34 * Math.abs(f(k.x + 0.5, h, k.z)[0] - f(k.x - 0.5, h, k.z)[0]))), cx = x + n.yan * r * 1.45, cy = y - (n.yan ? 0 : r * 1.2), dx = Math.max(0, cx - (CUBUK.x + CUBUK.rozet.w)), dy = Math.max(0, Math.abs(cy - c.rozet) - CUBUK.rozet.h / 2); assert.ok(Math.hypot(dx, dy) > r, `${n.san} ${t.toFixed(1)} ikon ${cx | 0},${cy | 0} r${r | 0} rozet ${c.rozet | 0}`); } });
  assert.equal(cubukYeri(Y.SON_HAMLE.land + 0.01).kay, Y.MATE ? 1 : 0);
});
test('renkler: her bölüm ayrı renk, koyu kırmızı yalnızca matta', () => {
  const r = Y.RENKLER.map((q) => q.set); r.forEach((q, i) => { assert.ok(Y.SETLER[q], `renk yok: ${q}`); assert.notEqual(q, r[i + 1]); assert.ok(q !== 'bordo' || (Y.MATE && i === r.length - 1), 'bordo yalnız matta'); });
  if (Y.MATE) { assert.equal(r.at(-1), 'bordo'); assert.notEqual(Y.renk(Y.MATE.land - 0.01).yeni, 'bordo'); assert.equal(Y.renk(Y.MATE.land + 0.75).yeni, 'bordo'); }
  if (Y.T > 20) assert.ok(new Set(r).size >= 4, 'en az 4 ayrı renk'); assert.ok(Y.T - Math.max(Y.RENKLER.at(-1).at, 0) > 1);
});
test('üstünlük çubuğu ölçümü gösterir ve sıçramaz', () => { const ilk = DEGERLER[0].sans + DEGERLER[0].kayip; assert.ok(Math.abs(ustunluk(0) - (Y.MOVES[0].side === Y.SEN ? ilk : 100 - ilk)) < 0.01, 'başta, ilk hamleden önceki değer'); if (Y.MATE) assert.equal(ustunluk(SON), Y.MATE.side === Y.SEN ? 100 : 0); for (let t = 0; t < SON; t += 1 / 60) assert.ok(Math.abs(ustunluk(t + 1 / 60) - ustunluk(t)) < 100 * 3 / 0.7 / 60 + 0.1); });
test('görsel işaret: baştaki fikirde ve sonda görünür, hamleleri örtmez', () => {
  assert.ok(Y.SIMGE?.ad && Y.SIMGE?.neden, 'SIMGE: { ad, neden, ses }'); assert.ok(['misina', 'metal'].includes(Y.SIMGE.ses)); const L = Y.SIMGELER; assert.ok(L.length >= 2 && L.length <= 4, `${L.length} kez görünüyor`);
  assert.ok(L[0].at < Y.T / 2, 'ilk yarıda tanıtılır'); assert.ok(L.at(-1).at >= Y.SON_HAMLE.land, 'sonda, son hamleden sonra döner');
  L.forEach((q) => { assert.ok(q.in_ - q.at >= 0.4 && q.cek - q.in_ >= 0.5, `${q.at.toFixed(1)}: çok hızlı`); Y.MOVES.forEach((m) => assert.ok(m.land <= q.at + 1e-6 || m.launch >= q.bit - 1e-6, `${m.san} oynanırken ekranda`)); });
});
test('ABONE OL: videoda bir kez, sonuçtan önce; hamleyi, yazıyı ve taşları örtmez, sesli söylenmez', () => {
  assert.equal(Y.ABONE.length, 1, 'bir sahnede abone: [başla, bas, bit] olmalı'); const [a] = Y.ABONE, ilk = Y.MOVES.findIndex((m) => m.launch >= a.at);
  assert.ok(a.at >= Y.T / 3 && a.bit <= Y.SON_HAMLE.launch, 'ilk üçte birden sonra, son hamleden önce'); assert.ok(a.bas - a.at >= 0.7 && a.bit - a.bas >= 1.1 && a.bit - a.at <= 2.6, 'okunacak kadar uzun, bekletmeyecek kadar kısa');
  Y.MOVES.forEach((m) => assert.ok(m.land <= a.at || m.launch >= a.bit - 1e-6, `${m.san} oynanırken ekranda`)); Y.SOZLER.forEach((w) => assert.ok(w.son <= a.at + 1e-6 || w.at >= a.bit - 1e-6, `${w.soz} ile çakışıyor`)); Y.SIMGELER.forEach((q) => assert.ok(q.bit <= a.at || q.at >= a.bit, 'görsel işaretle çakışıyor'));
  assert.ok(Y.HAMLE_AD[ilk - 1].yazi.length <= 9, 'hamle hapı uzun, düğmeye değer'); assert.ok(!Y.LINES.some((l) => /abone/i.test(l.words.map((k) => k[0]).join(' '))));
  const L = Y.buildPieces(Y.FEN); for (let t = a.at; t < a.bit; t += 0.1) { const f = bak(t); L.filter((p) => Y.tahtada(p, t)).forEach((p) => { const q = Y.pose(p, t), [x, y] = f(q.x, Y.heightOf(p), q.z); assert.ok(x < DUGME.sag - DUGME.w - 40 || x > 1080 || y > DUGME.y + DUGME.h + 90, `${p.type} düğmenin altında kalıyor`); }); }
});
test('ekran 4 saniyeden uzun durgun kalmaz', () => {
  const an = [0, ...Y.MOVES.flatMap((m) => [m.launch, m.land]), ...Y.SOZLER.map((q) => q.at), ...ISARETLER.map((q) => q.at), ...Y.SIMGELER.flatMap((q) => [q.at, q.cek]), ...Y.ABONE.map((q) => q.at), ...Y.HATLAR.map((q) => q.at), ...Y.RENKLER.map((q) => q.at), Y.T].filter((q) => q >= 0 && q <= Y.T).sort((a, b) => a - b);
  an.forEach((q, i) => i && assert.ok(q - an[i - 1] <= 4, `${an[i - 1].toFixed(1)}–${q.toFixed(1)} sn`));
});
const TEMPO_ONCESI = ['sapkasini-aldi']; // kuraldan önce teslim edildi
test('taşlar 6 saniyeden uzun durmaz', { skip: TEMPO_ONCESI.includes(AD) || S.MOTOR_ORNEGI }, () => {
  const u = [0, ...Y.MOVES.flatMap((m) => [m.launch, m.land]), Y.T]; for (let i = 0; i < u.length; i += 2) assert.ok(u[i + 1] - u[i] <= 6, `${u[i].toFixed(1)}–${u[i + 1].toFixed(1)} sn: hamle yok`);
});
test('kamera önemli anlarda yaklaşır, uzaktan ve tepeden seyretmez', { skip: TEMPO_ONCESI.includes(AD) || S.MOTOR_ORNEGI }, () => { assert.deepEqual(kameraEksikleri(Y), []); });
test('film, doğrulanmış senaryoyla (scripts/<ad>.json) aynı oyunu ve aynı metni anlatır', (c) => {
  const f = new URL(`../../scripts/${AD}.json`, import.meta.url); if (S.KISALTMA || S.MOTOR_ORNEGI) return c.skip('kısaltılmış ya da örnek'); assert.ok(existsSync(f), `scripts/${AD}.json yok: önce senaryo doğrulanır`);
  const j = JSON.parse(readFileSync(f, 'utf8')), duz = (s) => s.toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  assert.deepEqual(Y.MOVES.map((m) => m.san), j.scenes.flatMap((q) => q.moves ?? (q.move ? [q.move] : [])));
  assert.equal(duz(Y.LINES.flatMap((l) => l.words.map((k) => k[0])).join(' ')), duz(j.scenes.map((q) => q.say ?? '').join(' ')));
});
