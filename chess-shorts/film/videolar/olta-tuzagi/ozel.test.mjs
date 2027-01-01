// Yalnız bu videonun kuralları (ortak kurallar: film/test/ortak.test.mjs)
import test from 'node:test'; import assert from 'node:assert/strict'; import { Chess } from 'chess.js'; import * as THREE from 'three';
import * as Y from '../../hikaye.mjs'; import { ISARETLER } from '../../boya.mjs'; import { ustunluk } from '../../not.mjs';
const cam = new THREE.PerspectiveCamera(Y.FOV, 1080 / 1920, 1, 200), v = new THREE.Vector3();
function bak(t) { const p = Y.kamera(t), az = p.az * Math.PI / 180, el = p.el * Math.PI / 180; cam.position.set(p.x + p.d * Math.sin(az) * Math.cos(el), p.y + p.d * Math.sin(el), p.z + p.d * Math.cos(az) * Math.cos(el)); cam.lookAt(p.x, p.y, p.z); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); return (x, y, z) => { v.set(x, y, z).project(cam); return [540 * (1 + v.x), 960 * (1 - v.y + p.kay)]; }; }
const yerde = (t, sq) => { const q = Y.XZ(sq); return bak(t)(q.x, 0, q.z); };

test('"MAT TEHDİDİ" doğru: vezir h4e gelince Qh1 tek hamlede mat', () => { const g = new Chess(Y.FEN); Y.MOVES.slice(0, 7).forEach((m) => g.move(m.san)); const k = new Chess(g.fen().replace(' w ', ' b ')); assert.equal(k.move('Qh1').san, 'Qh1#'); });
test('h8 kalesi ve h1, "AÇIK HAT" ile "KALE" yazarken kadrajda', () => { Y.SOZLER.filter((w) => ['AÇIK HAT', 'KALE'].includes(w.soz)).forEach((w) => { for (let t = w.at + 0.5; t < w.son - 0.35; t += 0.1) for (const q of ['h8', 'h1', 'g1']) { const [x, y] = yerde(t, q); assert.ok(x > 60 && x < 1020 && y < 1760, `${w.soz} ${q} ${t.toFixed(1)} ${x | 0},${y | 0}`); } }); });
test('mat h8 kalesine dayanıyor; oklar beklenen yerde', () => { const g = new Chess(Y.FEN); Y.MOVES.forEach((m) => g.move(m.san)); g.remove('h8'); assert.ok(!g.isCheckmate()); assert.deepEqual(ISARETLER.filter((i) => i.ok.length).map((i) => i.ok[0].join('')), ['h3g4', 'h5g4', 'g4f3', 'h4h1', 'h8h1']); });
test('iki hata da çubuğu sana kaydırır', () => { const son = (i) => ustunluk(Y.MOVES[i].land + 0.8); assert.ok(son(3) - son(2) > 25); assert.ok(son(5) > 99); });
