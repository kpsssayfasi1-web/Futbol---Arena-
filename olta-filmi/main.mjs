import * as THREE from 'three'; import * as H from './hikaye.mjs'; import { kur } from './sahne.mjs'; import { yukle, tahtaCiz, ustCiz } from './arayuz.mjs';
const q = new URLSearchParams(location.search), o = +(q.get('o') || 1), W = Math.round(1080 * o), HH = Math.round(1920 * o);
try {
  const cv = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas: cv, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.setSize(W, HH, false); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping;
  await yukle(); const s = await kur(r, W, HH), ust = new OffscreenCanvas(1080, 1920), uc = ust.getContext('2d'), son = new OffscreenCanvas(W, HH), sc = son.getContext('2d'); const zarf = await fetch('cikti/zarf.json').then((x) => (x.ok ? x.json() : null)).catch(() => null);
  const olcek = { ekran: (...a) => s.ekran(...a).map((v) => v / o) };
  window.kare = async (t, N, kalite = .95, orta) => { tahtaCiz(s.tuval, H.hikayeZamani(t)); s.ciz(t, N, orta); ustCiz(uc, t, olcek, zarf); sc.drawImage(cv, 0, 0); sc.drawImage(ust, 0, 0, W, HH); const b = new Uint8Array(await (await son.convertToBlob({ type: 'image/jpeg', quality: kalite })).arrayBuffer()); let x = ''; for (let i = 0; i < b.length; i += 32768) x += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(x); };
  window.hazir = true;
} catch (e) { window.hata = e.stack || String(e); }
