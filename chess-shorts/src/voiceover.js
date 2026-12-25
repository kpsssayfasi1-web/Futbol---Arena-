// Writes a recording sheet: numbered lines, target timings and delivery notes.
const fs = require('fs');
const { ttsPrompt } = require('./tts');

const CALM = 'Sakin anlatıcı; sıcak, acele etmeden.';
const PLAIN = 'Düz anlatım; duygu etiketi yok, sakin ve eşit tempo.';
const MINIMAL = 'Sakin anlatıcı; çok hafif duygu (sıcak, meraklı ya da ciddi), fısıltı ve heyecan yok.';
const DELIVERY = {
  neutral: 'Sakin, anlatıcı tonu.',
  smile: 'Gülümseyerek, sıcak.',
  excited: 'Heyecanlı, enerjik, sesi yükselt.',
  shock: 'Şaşkın! Nefes alarak, vurgulu.',
  think: 'Merak uyandıran, hafif yavaş, gizemli.',
  smug: 'Sinsi, bilmiş bir ton; kısa duraklamalar.',
  worried: 'Gergin, endişeli, alçak ses.',
  sad: 'Hayal kırıklığı; yavaş ve düşük ton.',
};

function fmt(t) {
  const m = Math.floor(t / 60);
  const s = (t % 60).toFixed(1).padStart(4, '0');
  return `${m}:${s}`;
}

function writeVoiceoverSheet(timeline, file, script) {
  const lines = [
    `# Seslendirme metni — ${timeline.meta.title}`,
    '',
    `Toplam süre: ~${timeline.duration.toFixed(0)} sn. Her satırı ayrı dosya olarak kaydet:`,
    `\`vo/${timeline.id}/01.mp3\`, \`02.mp3\` ... Dosyalar varsa video süreleri sese göre otomatik ayarlanır.`,
    '',
    '| # | Zaman | Ton | Metin |',
    '|---|-------|-----|-------|',
  ];
  timeline.steps.forEach((s, i) => {
    const n = String(i + 1).padStart(2, '0');
    lines.push(`| ${n} | ${fmt(s.t0)} | ${{ energetic: DELIVERY[s.mood] || '', calm: CALM, plain: PLAIN }[script.style] ?? MINIMAL} | ${s.say.replace(/\|/g, '/')} |`);
  });
  lines.push('', `## ElevenLabs komutları (eleven_v4${{ calm: ', duygu etiketli', energetic: ', duygu etiketli', plain: ', duygu etiketi yok' }[script.style] ?? ', minimal duygu'})`, '', '```');
  script.scenes.forEach((s, i) => lines.push(`${String(i + 1).padStart(2, '0')}  ${ttsPrompt(s, script.style)}`));
  lines.push('```');
  fs.writeFileSync(file, lines.join('\n') + '\n');
}

module.exports = { writeVoiceoverSheet };
