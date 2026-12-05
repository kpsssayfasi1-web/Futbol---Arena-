// Writes the YouTube upload sheet: 3 title options, description, hashtags and
// tags, checked against YouTube's limits so it can be pasted as-is.
const fs = require('fs');
const path = require('path');

const LIMITS = { title: 100, description: 5000, tags: 500 };
const CREDITS = 'Satranç taşları: Colin M.L. Burnett (cburnett), GPLv2+ · Font: Poppins (SIL OFL)';

function tagsLength(tags) {
  // YouTube counts the commas, and tags containing spaces are wrapped in quotes.
  return tags.reduce((n, t) => n + t.length + (t.includes(' ') ? 2 : 0), 0) + Math.max(0, tags.length - 1);
}

function buildDescription(yt, channel) {
  const parts = [yt.description.trim()];
  if (channel && channel.handle) parts.push(`Her gün yeni satranç Shorts'u için abone ol: ${channel.handle}`);
  parts.push(CREDITS);
  parts.push(yt.hashtags.join(' '));
  return parts.join('\n\n');
}

function validate(yt) {
  const problems = [];
  if (!Array.isArray(yt.titles) || yt.titles.length !== 3) problems.push('3 başlık önerisi olmalı');
  (yt.titles || []).forEach((t, i) => {
    if (t.length > LIMITS.title) problems.push(`Başlık ${i + 1} ${t.length} karakter (en fazla ${LIMITS.title})`);
  });
  if (!yt.hashtags || !yt.hashtags.length) problems.push('hashtag yok');
  (yt.hashtags || []).forEach((h) => { if (!/^#[^\s#]+$/.test(h)) problems.push(`geçersiz hashtag: ${h}`); });
  if (yt.hashtags && yt.hashtags.length > 15) problems.push('15ten fazla hashtag olursa YouTube hepsini yok sayar');
  if (tagsLength(yt.tags || []) > LIMITS.tags) problems.push(`etiketler ${tagsLength(yt.tags)} karakter (en fazla ${LIMITS.tags})`);
  return problems;
}

function writePublishSheet(script, timeline, file) {
  const yt = script.youtube;
  const problems = validate(yt);
  if (problems.length) throw new Error(`YouTube bilgileri (${script.id}): ${problems.join('; ')}`);
  const description = buildDescription(yt, timeline.meta.channel);
  if (description.length > LIMITS.description) throw new Error('Açıklama 5000 karakteri aşıyor');
  const lines = [
    `# YouTube yükleme bilgileri — ${script.id}`,
    '',
    `Video: \`output/${script.id}.mp4\` (${timeline.duration.toFixed(0)} sn) · Kapak: \`output/${script.id}_kapak.jpg\``,
    '',
    '## Başlık önerileri',
    '',
    ...yt.titles.map((t, i) => `${i + 1}. ${t}  _(${t.length} karakter)_`),
    '',
    '## Açıklama',
    '',
    '```',
    description,
    '```',
    '',
    '## Hashtag\'ler',
    '',
    '```',
    yt.hashtags.join(' '),
    '```',
    '',
    `## Etiketler (${tagsLength(yt.tags)}/${LIMITS.tags} karakter)`,
    '',
    '```',
    yt.tags.join(', '),
    '```',
    '',
  ];
  if (yt.pinnedComment) lines.push('## Sabitlenecek yorum', '', '```', yt.pinnedComment, '```', '');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, lines.join('\n'));
}

module.exports = { writePublishSheet, validate, tagsLength, buildDescription };
