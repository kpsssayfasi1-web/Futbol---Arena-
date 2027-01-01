// Bir Short'u baştan sona üretir. chess-shorts klasöründen:
// node film/uret.mjs <ad> --hazirla  → doğrulama, oklar, hamle değerleri, kurallar, ses ve kontrol kareleri (1-2 dakika)
// node film/uret.mjs <ad> --4k       → 2160x3840 çizer: output/<ad>-4k.mp4 ve ondan küçültülmüş output/<ad>.mp4 (yaklaşık 3 kat uzun sürer)
// node film/uret.mjs <ad>            → hepsi + video: output/<ad>.mp4 (30 saniyelik video yaklaşık 35 dakika; yarıda kalırsa kaldığı yerden sürer)
import { spawnSync } from 'node:child_process'; import { createHash } from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const FILM = path.dirname(fileURLToPath(import.meta.url)), KOK = path.join(FILM, '..'), ad = process.argv[2], HAZIRLA = process.argv.includes('--hazirla'), DORT_K = process.argv.includes('--4k'), klasor = path.join(FILM, 'videolar', ad || '-'), cikti = path.join(FILM, 'cikti', ad || '-');
if (!fs.existsSync(path.join(klasor, 'senaryo.mjs'))) { console.error(`film/videolar/${ad ?? '<ad>'}/senaryo.mjs yok`); process.exit(1); }
process.env.VIDEO = ad;
const calis = (komut, arg, cwd = FILM) => { console.log(`\n> ${komut} ${arg.join(' ')}`); const r = spawnSync(komut, arg, { cwd, stdio: 'inherit' }); if (r.status !== 0) { console.error(`\nDurdu: ${arg[0]}. Hata düzelmeden video üretilmez.`); process.exit(1); } };
const guncel = (arac) => spawnSync('python3', [arac, '--denetle'], { cwd: FILM, stdio: 'ignore' }).status === 0;
const S = await import(path.join(klasor, 'senaryo.mjs'));
if (!S.MOTOR_ORNEGI) calis('node', ['src/verify.js', `scripts/${ad}.json`], KOK);
if (S.SAHNE.some((c) => c.ses && !c.ses[2])) calis('node', ['kelime.cjs']);
['isaret.py', 'deger.py'].forEach((a) => { if (!guncel(a)) calis('python3', [a]); });
const ozel = path.join(klasor, 'ozel.test.mjs');
calis('node', ['--test', '--test-reporter=dot', 'test/ortak.test.mjs', ...(fs.existsSync(ozel) ? [ozel] : [])]);
calis('python3', ['ses.py']);
if (HAZIRLA) {
  const Y = await import('./hikaye.mjs'), an = [...Y.MOVES.flatMap((m) => [(m.launch + m.land) / 2, m.land + 0.45]), ...Y.SIMGELER.map((q) => (q.in_ + Math.min(q.cek, Y.T)) / 2), ...Y.ABONE.flatMap((q) => [q.bas - 0.1, q.bas + 0.7]), Y.T - 0.1].sort((a, b) => a - b).map((t) => t.toFixed(2));
  calis('node', ['ciz.cjs', '--kare', an.join(','), '--n', '3', '--w', '300', '--sutun', '6']); console.log(`\nKontrol kareleri: film/cikti/${ad}/kontrol.png (her hamlenin ortası ve sonrası, görsel işaret, son kare)`); process.exit(0);
}
// senaryo ya da motor değiştiyse eski kareler kullanılmaz
const dosyalar = [...fs.readdirSync(FILM).filter((f) => /\.(mjs|js|html)$/.test(f) && f !== 'uret.mjs').map((f) => path.join(FILM, f)), ...['senaryo', 'simge', 'isaretler', 'degerler', 'kelimeler'].map((f) => path.join(klasor, `${f}.mjs`)).filter(fs.existsSync), path.join(FILM, 'model', 'taslar.bin'), path.join(cikti, 'zarf.json')];
const imza = dosyalar.sort().reduce((h, f) => h.update(fs.readFileSync(f)), createHash('sha256').update(DORT_K ? '4k' : '')).digest('hex'), kareler = path.join(cikti, `kareler-${ad}`), imzaYeri = path.join(cikti, 'imza.txt');
if ((fs.existsSync(imzaYeri) ? fs.readFileSync(imzaYeri, 'utf8') : '') !== imza) { fs.rmSync(kareler, { recursive: true, force: true }); fs.writeFileSync(imzaYeri, imza); }
calis('node', ['ciz.cjs', '--video', ...(DORT_K ? ['--kat', '2'] : [])]);
const cizilen = path.join(cikti, `${ad}.mp4`), cikis = path.join(KOK, 'output', `${ad}.mp4`);
fs.mkdirSync(path.dirname(cikis), { recursive: true });
if (DORT_K) {
  fs.copyFileSync(cizilen, cikis.replace(/\.mp4$/, '-4k.mp4'));
  calis('ffmpeg', ['-v', 'error', '-y', '-i', cizilen, '-vf', 'scale=1080:1920:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'copy', '-movflags', '+faststart', cikis]);
} else fs.copyFileSync(cizilen, cikis);
console.log(`\nVideo: output/${ad}.mp4${DORT_K ? ` ve output/${ad}-4k.mp4` : ''}`);
