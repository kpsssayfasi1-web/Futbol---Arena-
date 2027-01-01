// Hangi video çiziliyor: node ve python'da VIDEO=<ad>, tarayıcıda ?video=<ad>. Videoya özgü her şey videolar/<ad>/ içindedir.
export const AD = globalThis.process?.env?.VIDEO || new URLSearchParams(globalThis.location?.search).get('video');
if (!/^[a-z0-9-]+$/.test(AD ?? '')) throw new Error('hangi video? VIDEO=<ad> (videolar/ içindeki klasörün adı)');
export const videodan = (dosya) => import(`./videolar/${AD}/${dosya}.mjs`);
const node = !!globalThis.process?.versions?.node;
export async function okuJson(yol) {
  const url = new URL(yol, import.meta.url); if (node) return JSON.parse(await (await import('node:fs/promises')).readFile(url, 'utf8'));
  const r = await fetch(url); if (!r.ok) throw new Error(`${yol} okunamadı (${r.status})`); return r.json();
}
