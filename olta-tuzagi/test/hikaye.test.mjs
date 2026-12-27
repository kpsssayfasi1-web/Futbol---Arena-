import test from 'node:test'; import assert from 'node:assert/strict'; import { Chess } from 'chess.js'; import * as THREE from 'three';
import * as Y from '../hikaye.mjs';
const YAYIN = 'Nf3 Nc6 Bb5 Nf6 O-O Ng4 h3 h5 hxg4 hxg4 Ne1 Qh4 f4 g3 Qh5 Qxh5 Bxc6 Qh1#'; // yayınlanan Short'un hamleleri
const TAS = { n: 'AT', p: 'PİYON', q: 'VEZİR', b: 'FİL', k: 'ŞAH' }, SOZ = (m) => Y.SOZLER.find((q) => q.kim && q.at <= m.launch && q.son > m.launch);
const izdusum = (t, sq, y) => { const p = Y.kamera(t), az = p.az * Math.PI / 180, el = p.el * Math.PI / 180, c = new THREE.PerspectiveCamera(26, 1080 / 1920, 1, 200); c.position.set(p.x + p.d * Math.sin(az) * Math.cos(el), p.y + p.d * Math.sin(el), p.z + p.d * Math.cos(az) * Math.cos(el)); c.lookAt(p.x, p.y, p.z); c.updateMatrixWorld(); c.updateProjectionMatrix(); const q = Y.XZ(sq), v = new THREE.Vector3(q.x, y, q.z).project(c); return [540 * (1 + v.x), 960 * (1 - v.y + p.kay)]; };

test('hamleler kurallı, yayınlanan videoyla aynı ve sonu mat', () => {
  const g = new Chess(Y.FEN); Y.MOVES.forEach((m) => { assert.equal(+g.fen().split(' ')[5], m.no, m.san); const r = g.move({ from: m.from, to: m.to }); assert.equal(r.san, m.san); assert.equal(r.color, m.side); assert.equal(!!r.captured, !!m.takes); });
  assert.ok(g.isCheckmate()); assert.equal(Y.MOVES.map((m) => m.san).join(' '), YAYIN); assert.equal(Y.MATE.no, 10);
});
test('mat açıklaması doğru: h8 kalesi olmadan mat değil, kale hiç oynamadı', () => {
  const g = new Chess(Y.FEN); Y.MOVES.forEach((m) => g.move({ from: m.from, to: m.to })); ['f2', 'h2', 'h1'].forEach((q) => assert.ok(g.isAttacked(q, 'b'), q)); const k = new Chess(g.fen()); k.remove('h8'); assert.ok(!k.isCheckmate()); assert.ok(!Y.MOVES.some((m) => m.from === 'h8'));
});
test('fikir yazıları konumla uyuşuyor: mat tehdidi, kaçış karesi, kaçışın kapanması', () => {
  const g = new Chess(Y.FEN), oyna = (son) => { for (const m of Y.MOVES) { if (m.no * 2 + (m.side === 'b') <= g.moveNumber() * 2 + (g.turn() === 'b') - 1) continue; g.move({ from: m.from, to: m.to }); if (m.san === son) return; } };
  const matVar = () => { const k = new Chess(g.fen().replace(' w ', ' b ').replace(/ [a-h][36] /, ' - ')); return k.moves({ verbose: true }).filter((m) => { const n = new Chess(k.fen()); n.move(m); return n.isCheckmate(); }).map((m) => m.san); };
  oyna('Ne1'); assert.ok(g.isAttacked('h4', 'b')); oyna('Qh4'); assert.ok(matVar().includes('Qh1#'), 'mat tehdidi yok');
  oyna('f4'); assert.equal(g.get('f2'), undefined); assert.equal(matVar().length, 0, 'f4 tehdidi önlemiyor'); oyna('g3'); assert.ok(g.isAttacked('f2', 'b') && g.isAttacked('h2', 'b')); assert.ok(matVar().length > 0);
});
test('başlangıç 1.e4 e5 sonrasıdır; taşlar (rok dahil) doğru karelere iner', () => {
  const g = new Chess(); ['e4', 'e5'].forEach((x) => g.move(x)); assert.equal(g.fen().split(' ').slice(0, 3).join(' '), Y.FEN.split(' ').slice(0, 3).join(' '));
  const son = new Chess(Y.FEN); Y.MOVES.forEach((m) => son.move({ from: m.from, to: m.to })); const L = Y.buildPieces(Y.FEN).filter((p) => !p.gone); assert.equal(L.length, son.board().flat().filter(Boolean).length); L.forEach((p) => { const q = Y.pose(p, 99), sq = Y.SQUARES.find((k) => Math.hypot(Y.XZ(k).x - q.x, Y.XZ(k).z - q.z) < 0.01), t = son.get(sq); assert.ok(t && t.type === p.type && t.color === p.color, `${p.type} ${sq}`); });
});
test('replikler ve duvar yazıları çakışmaz; her cümle kendi sahnesinde biter', () => {
  Y.LINES.forEach((l, i) => { assert.ok(l.at + l.src[2] <= (Y.LINES[i + 1]?.at ?? Y.T) + 0.05, `replik ${i + 1}`); assert.ok(l.words.every((w, k) => w[1] < w[2] && (!k || w[1] >= l.words[k - 1][2] - 0.01)), `kelimeler ${i + 1}`); }); Y.CEKIM.forEach((c) => assert.ok(Y.SETLER[c.set] && c.son > c.at));
  Y.SOZLER.forEach((w, i) => { const n = Y.SOZLER[i + 1]; assert.ok(!n || w.son <= n.at + 1e-6, w.soz); });
});
test('anlaşılırlık: duvardaki ad ve taraf, oynanan hamleyle birebir aynı', () => {
  const g = new Chess(Y.FEN); Y.MOVES.forEach((m) => { const r = g.move({ from: m.from, to: m.to }), ad = r.san === 'O-O' ? 'ROK' : `${TAS[r.piece]} ${m.to}`, w = SOZ(m); assert.ok(w, m.san); assert.equal(w.soz, ad); assert.equal(w.kim, m.side === 'b' ? 'sen' : 'rakip'); assert.ok(w.son - w.at >= 0.79, `${ad} okunacak kadar durmuyor`); });
});
test('anlaşılırlık: hamleler tek tek; taş görülecek hızda, sonrasında durulacak zaman var', () => {
  Y.MOVES.forEach((m, i) => { assert.ok(m.land - m.launch >= 0.42, `${m.san} çok hızlı`); const n = Y.MOVES[i + 1]?.launch ?? Y.T; assert.ok(n - m.land >= (m.no < 4 ? 0.55 : 0.7), `${m.san} sonrası ${(n - m.land).toFixed(2)} sn`); });
});
test('anlaşılırlık: her hamle tek çekimde ve siyahın tarafından; kareler kadrajda, yazıların altında değil', () => {
  Y.MOVES.forEach((m) => { const no = Y.cekimNo(m.launch), c = Y.CEKIM[no]; assert.ok(m.launch - c.at >= 0.33, `${m.san} kesmeye çok yakın başlıyor`); assert.ok(c.son - m.land >= 0.35, `${m.san} inince hemen kesiliyor`);
    for (let t = m.launch - 0.25; t < m.land + 0.35; t += 0.05) { assert.ok(Math.abs(Y.kamera(t).az) <= 50, `${m.san} yön`); [m.from, m.to].filter((q) => q === m.to || t <= m.land).forEach((q) => { const [x, y] = izdusum(t, q, 0); assert.ok(x > 90 && x < 990 && y > 640 && y < (q === m.to ? 1560 : 1610), `${m.san} ${q} t=${t.toFixed(2)} x=${x | 0} y=${y | 0}`); }); } });
});
test('taş indiği an kıpırtısız durur', () => { Y.buildPieces(Y.FEN).forEach((p) => { for (let s = 0; s < Y.T; s += 1 / 30) { const q = Y.pose(p, s); if (!q.air) assert.ok(q.y === 0 && q.lean === 0 && Number.isInteger(q.x - 0.5), `${p.type} ${p.home} s=${s}`); } }); });
test('kareler ve kamera her an sonlu; çekim içinde sıçrama yok', () => {
  let once = null; for (let t = 0; t < Y.T; t += 1 / 60) { const s = Y.storyTime(t), k = Y.kamera(t); Object.values(Y.squares(s, t)).flat().forEach((v) => assert.ok(v >= 0 && v <= 1)); ['x', 'y', 'z', 'd', 'az', 'el'].forEach((q) => assert.ok(Number.isFinite(k[q]))); assert.ok(Y.hat(t).every(Number.isFinite)); if (once && once.no === k.no) assert.ok(Math.hypot(k.x - once.x, k.y - once.y, k.z - once.z, k.d - once.d) < 0.3 && Math.abs(k.az - once.az) < 0.6, `sıçrama t=${t}`); once = k; }
});
test('yön duygusu: matın ters açısı dışında hiçbir kesmede bakış 45 dereceden fazla dönmez', () => {
  Y.CEKIM.slice(1).forEach((c, i) => { const o = Y.CEKIM[i], a = Y.kamera(o.son - 0.001, i).az, b = Y.kamera(c.at, i + 1).az; if (Math.abs(a) > 90 || Math.abs(b) > 90) return; assert.ok(Math.abs(a - b) <= 45, `${c.at.toFixed(1)}: ${a | 0} -> ${b | 0}`); });
  assert.ok(Y.CEKIM.filter((c, i) => Math.abs(Y.kamera(c.at, i).az) > 90).length <= 1);
});
test('tahta hâkimiyeti: hamleler hep siyahın tarafından ve geniş plandan; bütün tahta sürenin en az beşte birinde görünür', () => {
  Y.MOVES.forEach((m) => { const c = Y.CEKIM[Y.cekimNo(m.launch)]; assert.ok(c.iz, `${m.san} yakın çekimde`); for (let t = m.launch; t <= m.land; t += 0.05) { const k = Y.kamera(t); assert.ok(Math.abs(k.az) <= 12 && k.el >= 42, `${m.san} yön ${k.az.toFixed(0)}`); } });
  let n = 0, tam = 0; for (let t = 0; t < Y.T; t += 0.1) { n++; if (['a1', 'a8', 'h1', 'h8'].every((q) => { const [x, y] = izdusum(t, q, 0); return x > 20 && x < 1060 && y > 560 && y < 1650; })) tam++; } assert.ok(tam / n >= 0.2, `${(100 * tam / n) | 0}%`);
});
test('etiketler satranç kurallarına uyar: saldıran, koruyan, korumasız ve kapalı kare', () => {
  Y.ETIKET.forEach((e) => { const g = new Chess(Y.FEN); Y.MOVES.filter((m) => m.land <= e.at).forEach((m) => g.move({ from: m.from, to: m.to })); assert.ok(!Y.MOVES.some((m) => m.land > e.at && m.launch < e.son - 0.25 && [m.from, m.to].includes(e.kare)), `${e.kare} ${e.yazi} sırasında oynanıyor`);
    const taraf = e.kim === 'sen' ? 'b' : 'w', rakip = taraf === 'b' ? 'w' : 'b', q = `${e.at.toFixed(1)} ${e.kare} ${e.yazi}`; if (e.yer === 'kare') assert.equal(g.get(e.kare), undefined, q); else assert.equal(g.get(e.kare)?.color, taraf, q);
    if (e.hedef) assert.ok(g.attackers(e.hedef, taraf).includes(e.kare), q); if (e.yazi === 'KORUMASIZ') { assert.equal(g.attackers(e.kare, taraf).length, 0, q); assert.ok(g.attackers(e.kare, rakip).length > 0, q); } if (e.yazi === 'TEHLİKEDE') assert.ok(g.attackers(e.kare, rakip).length > 0, q); if (e.yazi === 'KORUYOR') assert.equal(g.attackers(e.hedef, taraf).length, 1, q);
    if (e.yazi === 'KAÇIŞ KARESİ') { const k = new Chess(g.fen().replace(' w ', ' b ').replace(/ [a-h][36] /, ' - ')); k.move('Qh1+'); assert.ok(k.moves().includes('Kf2'), q); } if (e.yazi === 'ÖNÜ AÇILDI') assert.ok(['h7', 'h6', 'h5', 'h4', 'h3', 'h2', 'h1'].every((k) => !g.get(k)), q); });
});
test('amaç ve etiketler okunacak kadar durur, ekrandan taşmaz', () => {
  Y.ETIKET.forEach((e) => { assert.ok(e.son - e.at >= 0.85, `${e.yazi} ${(e.son - e.at).toFixed(2)}`); for (const t of [e.at, e.son - 0.01]) { const [x, y] = izdusum(t, e.kare, 0.7); assert.ok(x > 20 && x < 1000 && y > 640 && y < 1600, `${e.kare} ${e.yazi} x=${x | 0} y=${y | 0}`); } });
  Y.AMAC.forEach((e, i) => { assert.ok(e.son - e.at >= 0.5 || Y.AMAC[i + 1]?.at === e.son, e.yazi); const w = Y.SOZLER.find((q) => q.kim && q.at <= e.at && q.son > e.at); assert.ok(!w || w.kim === e.kim, e.yazi); });
});
test('hamleler YouTube başlığının üstüne iner; duvar yazısı anlatımı tekrar etmez', () => {
  Y.MOVES.forEach((m) => { const [, y] = izdusum(m.land, m.to, 0); assert.ok(y <= 1440, `${m.san} y=${y | 0}`); });
  assert.ok(Y.SOZLER.length <= 32, `${Y.SOZLER.length} yazı`); ['4. HAMLE: YEM', 'KAÇMIYOR', 'BIRAKMALIYDI', 'AT TEHLİKEDE', 'ACELE YOK', 'HAT AÇIK', 'ÇOK GEÇ', 'MAT'].forEach((s) => assert.ok(!Y.SOZLER.some((w) => w.soz === s), s));
});
test('konum doğru görünür: kameraya yakın diye çizilmeyen taşın karesi kadrajda boş durmaz', () => {
  Y.CEKIM.forEach((c, no) => { const goz = [c.at, c.son - 1e-3].map((t) => { const k = Y.kamera(t, no), az = k.az * Math.PI / 180, el = k.el * Math.PI / 180; return [k.x + k.d * Math.sin(az) * Math.cos(el), k.y + k.d * Math.sin(el), k.z + k.d * Math.cos(az) * Math.cos(el)]; });
    for (const t of [c.at + 0.01, c.son - 0.01]) Y.buildPieces(Y.FEN).forEach((p) => { const s = Y.storyTime(t); if (p.gone && s >= p.gone.land) return; const q = Y.pose(p, s); if (q.air || !goz.some((g) => Math.hypot(g[0] - q.x, g[1] - 0.8, g[2] - q.z) < (c.yakin ?? 2.5))) return; const sq = Y.SQUARES.find((k) => Math.hypot(Y.XZ(k).x - q.x, Y.XZ(k).z - q.z) < 0.01), [x, y] = izdusum(t, sq, 0); assert.ok(x < -40 || x > 1120 || y > 1880 || y < 0, `${c.at.toFixed(1)} ${c.ad}: ${sq} boş görünüyor x=${x | 0} y=${y | 0}`); }); });
});
