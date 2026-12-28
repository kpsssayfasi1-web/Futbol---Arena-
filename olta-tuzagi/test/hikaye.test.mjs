import test from 'node:test'; import assert from 'node:assert/strict'; import { execFileSync } from 'node:child_process'; import { readFileSync } from 'node:fs'; import { Chess } from 'chess.js'; import * as THREE from 'three';
import * as Y from '../hikaye.mjs'; import { ISARETLER } from '../isaretler.mjs'; import { tepki, tepkileri } from '../tepki.mjs';
const KOK = new URL('..', import.meta.url).pathname, YAYIN = 'Nf3 Nc6 Bb5 Nf6 O-O Ng4 h3 h5 hxg4 hxg4 Ne1 Qh4 f4 g3 Qh5 Qxh5 Bxc6 Qh1#', ADIM = 1 / 60, BOY = { p: 0.8, r: 0.98, n: 1.12, b: 1.36, q: 1.48, k: 1.69 };
const BASLIK_ALT = 330 + 34, YAZI_ALT = 462, YT_ALT = 1920 * 0.8; // başlığın kuyruk dahil altı; altyazının altı; YouTube başlığının başladığı yer
const TAS = { n: 'AT', p: 'PİYON', q: 'VEZİR', b: 'FİL', k: 'ŞAH' }, SOZ = (m) => Y.SOZLER.find((q) => q.kim && q.at <= m.launch && q.son > m.launch);
const konum = (n) => { const g = new Chess(Y.FEN); Y.MOVES.slice(0, n).forEach((m) => g.move({ from: m.from, to: m.to })); return g; }, TASLAR = Y.buildPieces(Y.FEN);
function kameraKur(t) { const p = Y.kamera(t), az = p.az * Math.PI / 180, el = p.el * Math.PI / 180, c = new THREE.PerspectiveCamera(Y.FOV, 1080 / 1920, 1, 200); c.position.set(p.x + p.d * Math.sin(az) * Math.cos(el), p.y + p.d * Math.sin(el), p.z + p.d * Math.cos(az) * Math.cos(el)); c.lookAt(p.x, p.y, p.z); c.updateMatrixWorld(); c.updateProjectionMatrix(); return (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(c); return [540 * (1 + v.x), 960 * (1 - v.y + p.kay)]; }; }
const zaman = (f, a = Y.KANCA, b = Y.T, d = ADIM) => { for (let t = a; t < b - 1e-6; t += d) f(t); };

test('hamleler kurallı, yayınlanan videoyla aynı ve sonu mat; taşlar doğru karelere iner', () => {
  const g = new Chess(Y.FEN); Y.MOVES.forEach((m) => { assert.equal(+g.fen().split(' ')[5], m.no, m.san); const r = g.move({ from: m.from, to: m.to }); assert.equal(r.san, m.san); assert.equal(r.color, m.side); assert.equal(!!r.captured, !!m.takes); }); assert.ok(g.isCheckmate()); assert.equal(Y.MOVES.map((m) => m.san).join(' '), YAYIN);
  const L = TASLAR.filter((p) => !p.gone); assert.equal(L.length, g.board().flat().filter(Boolean).length); L.forEach((p) => { const q = Y.pose(p, 99), sq = Y.SQUARES.find((k) => Math.hypot(Y.XZ(k).x - q.x, Y.XZ(k).z - q.z) < 0.01), t = g.get(sq); assert.ok(t && t.type === p.type && t.color === p.color, `${p.type} ${sq}`); });
});
test('işaretler python-chess sonucuyla aynı (dosya güncel) ve ikinci bir satranç kitaplığı da doğruluyor', () => {
  execFileSync('python3', ['isaret.py', '--denetle'], { cwd: KOK }); assert.equal(ISARETLER.length, Y.ISTEK.length);
  ISARETLER.forEach((i) => { const g = konum(i.n), ad = `${i.at} ${i.tur} ${i.kare}`, t = g.get(i.kare); assert.equal(g.fen().split(' ')[0], i.fen.split(' ')[0], ad); const kim = (r) => g.attackers(i.kare, r).sort(), cikis = i.ok.map((o) => o[0]).sort();
    if (i.tur === 'tehdit') assert.deepEqual(cikis, kim(i.ek ?? (t.color === 'w' ? 'b' : 'w')), ad); if (i.tur === 'koruma') assert.deepEqual(cikis, kim(t.color), ad);
    if (i.tur === 'hat') { const [a, b] = i.ok[0], k = new Chess(g.fen()); assert.ok(k.attackers(b, t.color).includes(a), ad); assert.equal(i.kesik, !!g.get(b)); }
    i.halka.forEach((q) => assert.equal(g.get(q), undefined)); i.carpi.forEach((q) => assert.ok(!g.get(q) && g.isAttacked(q, 'b'), `${ad} ${q}`)); });
});
test('talimattaki anlar: her işaret istenen kareden istenen kareye', () => {
  const son = (san, n = 0) => { const i = Y.MOVES.findIndex((m, k) => m.san === san && k >= n) + 1; return ISARETLER.filter((q) => q.n === i).map((q) => [q.tur, q.ok.map((o) => o.join('')).sort().join(), q.halka.join(), q.carpi.join()].join(':')); };
  assert.deepEqual(son('h3'), ['tehdit:h3g4::']); assert.deepEqual(son('h5'), ['koruma:h5g4::']); assert.deepEqual(son('hxg4', 9), ['hat:h8h1::', 'tehdit:g4f3::', 'koruma:d1f3,g2f3::']); assert.deepEqual(son('Qh4'), ['tehdit:h4h1::']);
  assert.deepEqual(son('f4'), ['kacis::f2:']); assert.deepEqual(son('g3'), ['kapandi:::f2']); assert.deepEqual(son('Qh5'), ['hat:h8h5::']); assert.deepEqual(son('Qh1#').map((q) => q.split(',').sort().join()), ['koruma:h8h1::', 'kapali:::f2,h2'].map((q) => q.split(',').sort().join()));
  const g = konum(18), k = new Chess(g.fen()); k.remove('h8'); assert.ok(g.isCheckmate() && !k.isCheckmate(), 'mat h8 kalesine bağlı');
});
test('aynı anda en fazla 3 ok; işaret konumu hâlâ doğruyken durur', () => {
  zaman((t) => assert.ok(ISARETLER.filter((i) => t >= i.at && t < i.son).reduce((n, i) => n + i.ok.length, 0) <= 3, `t=${t}`)); ISARETLER.forEach((i) => { const m = Y.MOVES[i.n]; if (m && !['kacis', 'tehdit'].includes(i.tur)) assert.ok(i.son <= m.launch + 1e-6, `${i.at} ${i.tur}`); assert.ok(!m || i.son <= m.land + 0.05 || i.tur === 'kacis', `${i.at} ${i.tur}`); assert.ok(Math.min(i.son, Y.T) - i.at >= 0.9, `${i.at} kısa`); });
});
test('ana plan: 64 karenin ve bütün taşların tamamı kadrajda; tahta genişliğin %94-96 sı; yalnız bu planda hamle', () => {
  const P = kameraKur(Y.KANCA + 0.1), k = Y.KENAR, uc = [[-k, -k], [k, -k], [-k, k], [k, k]].flatMap(([x, z]) => [P(x, 0, z), P(x, -0.5, z)]), en = Math.max(...uc.map((q) => q[0])) - Math.min(...uc.map((q) => q[0])); assert.ok(en / 1080 >= 0.94 && en / 1080 <= 0.96, `${en / 1080}`); uc.forEach(([x, y]) => assert.ok(x > 10 && x < 1070 && y > YAZI_ALT && y < YT_ALT, `${x | 0},${y | 0}`)); assert.ok(Y.ANA.el >= 60 && Y.ANA.el <= 65 && Y.ANA.az === 0);
  Y.MOVES.forEach((m) => { for (let t = m.launch; t < m.land + 0.6; t += ADIM) assert.ok(Y.anaPlan(t), `${m.san} ana plan dışında`); });
  zaman((t) => { if (Y.anaPlan(t)) assert.deepEqual({ ...Y.kamera(t), no: 0, isik: 0 }, { ...Y.ANA, no: 0, isik: 0 }); });
});
test('ana planda hiçbir taş arkadaki karenin merkezini kapatmaz', () => {
  const P = kameraKur(Y.KANCA + 0.1); Object.entries(BOY).forEach(([ad, h]) => ['h2', 'e4', 'a8'].forEach((q) => { const c = Y.XZ(q), tepe = P(c.x, h, c.z)[1], arka = P(c.x, 0, c.z - 1)[1]; assert.ok(tepe > arka - 2, `${ad} ${q}`); }));
});
test('bütün tahta sürenin en az %80 inde; üç yakın plan, her biri en fazla 1,5 sn', () => {
  let n = 0, a = 0; zaman((t) => { n++; a += Y.anaPlan(t); }, 0); assert.ok(a / n >= 0.8, `%${(100 * a / n).toFixed(1)}`); assert.equal(Y.YAKIN.length, 3); Y.YAKIN.forEach((y) => assert.ok(Math.min(y.son, Y.T) - y.at <= 1.501, `${y.at}`));
});
test('başlık ve altyazı hiçbir taşa değmez; taşlar YouTube başlığının üstünde kalır', () => {
  zaman((t) => { const P = kameraKur(t), s = Y.storyTime(t), kanca = t < Y.KANCA, ana = Y.anaPlan(t), baslik = Y.SOZLER.some((w) => t >= w.at && t < w.son); TASLAR.forEach((p) => { if (p.gone && Y.silinme(p.gone, s) >= 1) return; const q = Y.pose(p, s), [x, y] = P(q.x, q.y + BOY[p.type], q.z), [, alt] = P(q.x, q.y, q.z + 0.34); if (x < -60 || x > 1140 || y > 1920) return;
    if (baslik && x < 820) assert.ok(y > BASLIK_ALT, `başlık t=${t.toFixed(2)} ${p.type}${p.home} y=${y | 0}`); if (ana) assert.ok(y > YAZI_ALT && alt < YT_ALT, `altyazı t=${t.toFixed(2)} ${p.type}${p.home} y=${y | 0}`); }); }, 0, Y.T, 1 / 20);
});
test('hamle: 0,45-0,55 sn; tam karede konar; konduktan sonra 0,6 sn hiçbir şey oynamaz', () => {
  Y.MOVES.forEach((m, i) => { const d = m.land - m.launch; assert.ok(d >= 0.449 && d <= 0.551, `${m.san} ${d}`); assert.ok(Math.abs(m.land * 60 - Math.round(m.land * 60)) < 1e-6); const n = Y.MOVES[i + 1]; if (n) assert.ok(n.launch - m.land >= Y.DURGUN - 1e-6, `${m.san} sonrası ${(n.launch - m.land).toFixed(3)}`);
    const son = m.land + Y.DURGUN - 1e-6; [...ISARETLER.map((q) => q.at), ...Y.YAKIN.map((q) => q.at), ...Y.IGNELER.filter((q) => !q.kanca).map((q) => q.at), ...Y.TEPKI.map((q) => q.at), ...Y.SOZLER.map((q) => q.at), ...Y.AMAC.map((q) => q.at), ...Y.RENKLER.map((q) => q.at)].forEach((t) => assert.ok(t <= m.land || t >= son, `${m.san} indikten ${(t - m.land).toFixed(2)} sn sonra bir şey başlıyor`)); });
});
test('taş hareketi: at yay çizer, sürgü taşlar tahtaya yakın kayar, piyon alçak; konunca 0,08 sn de oturur', () => {
  TASLAR.forEach((p) => p.moves.forEach((m) => { let tepe = 0; for (let s = m.launch; s <= m.land; s += 1 / 240) tepe = Math.max(tepe, Y.pose(p, s).y); if (p.type === 'n' || m.asir) assert.ok(tepe > 1); else assert.ok(tepe < (p.type === 'p' ? 0.3 : 0.15), `${m.san} ${tepe}`); const q = Y.pose(p, m.land + 0.081), B = Y.XZ(m.to); assert.ok(q.y === 0 && q.lean === 0 && q.x === B.x && q.z === B.z); assert.ok(Y.pose(p, m.land).lean > 0); }));
  zaman((s) => TASLAR.forEach((p) => { const a = Y.pose(p, s), b = Y.pose(p, s + ADIM); assert.ok(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 0.62 && Math.abs(a.lean - b.lean) < 0.12, `${p.type}${p.home} s=${s.toFixed(2)}`); }));
});
test('kırılma yalnız 6.hxg4 te ve 0,6 sn', () => { assert.deepEqual(Y.MOVES.filter((m) => m.kir).map((m) => `${m.no}${m.side}`), ['6w']); assert.ok(Y.KIRIK_OMUR <= 0.6); });
test('renk: ana filmde üç renk, iki değişim; değişirken ne taş ne kamera oynar', () => {
  assert.equal(Object.keys(Y.SETLER).length, 3); assert.equal(Y.RENKLER.length, 2); Y.RENKLER.forEach((r) => { assert.ok(!Y.MOVES.some((m) => m.launch < r.son - 1e-6 && m.land + 0.6 > r.at + 1e-6), r.set); assert.ok(!Y.YAKIN.some((y) => y.at < r.son && y.son > r.at), r.set); });
});
test('kamera her an sonlu ve sıçramasız; gölge ışığı ana filmde sabit', () => { let o = null; zaman((t) => { const k = Y.kamera(t); assert.deepEqual(k.isik, { x: 0, z: 0, az: 0 }); if (o) assert.ok(Math.hypot(k.x - o.x, k.z - o.z) < 0.4 && Math.abs(k.d / o.d - 1) < 0.075 && Math.abs(k.el - o.el) < 1.7, `t=${t}`); o = k; }); });
test('başlıktaki ad ve taraf oynanan hamleyle aynı; başlıklar çakışmaz', () => {
  const g = new Chess(Y.FEN); Y.MOVES.forEach((m) => { const r = g.move({ from: m.from, to: m.to }), w = SOZ(m); assert.ok(w, m.san); assert.equal(w.soz, r.san === 'O-O' ? 'ROK' : `${TAS[r.piece]} ${m.to}`); assert.equal(w.kim, m.side === 'b' ? 'sen' : 'rakip'); }); Y.SOZLER.forEach((w, i) => { const n = Y.SOZLER[i + 1]; assert.ok(!n || w.son <= n.at + 1e-6, w.soz); });
});
test('altyazı: 2-5 kelimelik parçalar, tek kelime yok; cümle kendi sahnesinde biter', () => { Y.LINES.forEach((l, i) => { assert.equal(l.parca.reduce((a, b) => a + b), l.words.length, l.src[0]); l.parca.forEach((n) => assert.ok(n >= 2 && n <= 5)); assert.ok(l.at + l.src[2] <= (Y.LINES[i + 1]?.at ?? Y.T) + 0.05, l.src[0]); }); });
test('"??" yalnız motorun ağır hata bulduğu hamlelerde', () => { const M = JSON.parse(readFileSync(`${KOK}motor.json`)); assert.ok(M.derinlik >= 22); const agir = M.hamleler.filter((h) => h.isaret === '??').map((h) => h.hamle); assert.deepEqual(agir, ['6.hxg4', '7.Ne1']); assert.deepEqual(Y.SOZLER.filter((w) => w.soz.includes('??')).map((w) => { const m = Y.MOVES.filter((q) => q.land < w.at).at(-1); return `${m.no}.${m.san}`; }), agir); });
test('şah yalnız matta başını eğer', () => { assert.equal(TASLAR.reduce((n, p) => n + tepkileri(p).length, 0), 1); assert.ok(TASLAR.every((p) => tepki(p, Y.MATE.land + 0.6) === null)); });
