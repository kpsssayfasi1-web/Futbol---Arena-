// Kameranın ne kadar yakın ve hareketli olduğunu ölçer. Sınırlar, kanal sahibinin örnek gösterdiği Olta Tuzağı'ndan alındı.
// VIDEO=<ad> node film/test/kamera-olcu.mjs → ölçüler ve eksikler (video çizilmeden önce, senaryo.mjs'teki YOL yazılırken bakılır)
import { pathToFileURL } from 'node:url';
export const SINIR = { yakin: 16, genis: 30, ilk: 5, ara: 11, enKisa: 1, genisAci: 50, genisPay: 0.4, hamlePay: 0.5, pencere: 1.5 };
const ADIM = 0.05;
export function kameraOlcu(Y) {
  const k = Array.from({ length: Math.floor(Y.T / ADIM) }, (_, i) => ({ t: i * ADIM, ...Y.kamera(i * ADIM) })), yakinlar = [];
  k.filter((c) => c.d < SINIR.yakin).forEach((c) => { const s = yakinlar.at(-1); if (s && c.t - s.son < ADIM * 1.5) { s.son = c.t; s.enYakin = Math.min(s.enYakin, c.d); } else yakinlar.push({ bas: c.t, son: c.t, enYakin: c.d }); });
  const genis = k.filter((c) => c.d >= SINIR.genis), uclar = [0, ...yakinlar.flatMap((q) => [q.bas, q.son]), Y.T];
  const hamleler = Y.MOVES.map((m) => ({ san: m.san, d: Math.min(...k.filter((c) => c.t > m.launch - SINIR.pencere && c.t < m.land + SINIR.pencere).map((c) => c.d)) }));
  return { yakinlar, hamleler, ilk: yakinlar[0]?.bas ?? Infinity, ara: Math.max(...uclar.filter((_, i) => i % 2 === 0).map((u, i) => uclar[2 * i + 1] - u)), genisAci: Math.max(0, ...genis.map((c) => c.el)), genisPay: genis.length / k.length, hamlePay: hamleler.filter((h) => h.d < SINIR.yakin).length / hamleler.length };
}
export function kameraEksikleri(Y) {
  const o = kameraOlcu(Y), sn = (x) => `${x.toFixed(1)} sn`, yuzde = (x) => `%${Math.round(100 * x)}`;
  return [
    [o.ilk > SINIR.ilk, `ilk yakın plan geç: ${sn(o.ilk)}, en geç ${sn(SINIR.ilk)}`],
    [o.ara > SINIR.ara, `iki yakın plan arası uzun: ${sn(o.ara)}, en çok ${sn(SINIR.ara)}`],
    [o.yakinlar.some((q) => q.son - q.bas < SINIR.enKisa), `yakın plan ${sn(SINIR.enKisa)} altında, göz yetişmez`],
    [o.genisAci > SINIR.genisAci, `geniş planda kamera fazla tepeden: ${o.genisAci.toFixed(0)}°, en çok ${SINIR.genisAci}°`],
    [o.genisPay > SINIR.genisPay, `videonun ${yuzde(o.genisPay)} kadarı uzaktan, en çok ${yuzde(SINIR.genisPay)}`],
    [o.hamlePay < SINIR.hamlePay, `hamlelerin ${yuzde(o.hamlePay)} kadarı yakından, en az ${yuzde(SINIR.hamlePay)}`],
    [o.hamleler.at(-1).d >= SINIR.yakin, `son hamle (${o.hamleler.at(-1).san}) yakından görünmüyor`],
  ].filter(([kotu]) => kotu).map(([, soz]) => soz);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const Y = await import('../hikaye.mjs'), o = kameraOlcu(Y), eksik = kameraEksikleri(Y);
  console.log('yakın planlar:', o.yakinlar.map((q) => `${q.bas.toFixed(1)}–${q.son.toFixed(1)}`).join(', '), '\nhamleler (uzaklık):', o.hamleler.map((h) => `${h.san} ${h.d.toFixed(0)}`).join(', ')); console.log(eksik.length ? `Eksik:\n- ${eksik.join('\n- ')}` : 'Kamera kurala uyuyor.');
}
