// Writes the YouTube upload sheet: 3 title options, description, hashtags and
// tags, checked against YouTube's limits so it can be pasted as-is.
const fs = require('fs');
const path = require('path');
const { legacyIds } = require('./narration');

const LIMITS = { title: 100, description: 5000, tags: 500 };
// Credit line for the piece set used (assets/pieces/KAYNAK.md).
const PIECE_CREDITS = {
  cburnett: 'Colin M.L. Burnett (cburnett), GPLv2+',
  merida: 'Armando Hernandez Marroquin (merida), GPLv2+',
  chessnut: 'Alexis Luengas (chessnut), Apache 2.0',
  mpchess: 'Maxime Chupin (mpchess), GPLv3+',
  celtic: 'Maurizio Monge (celtic), MIT',
};
// 3B taşlar kanalın kendi modelleri (renderer3d/pieces.js), atıf gerekmez. Font satırı yazılmaz: Poppins'in lisansı
// (SIL OFL) fontla yapılan videoda atıf istemez. Atıf yalnızca eski 2B taş setlerinde kalır.
const credits = (set, renderer) => (renderer === '3d' || renderer === 'long'
  ? null
  : `Satranç taşları: ${PIECE_CREDITS[set] || PIECE_CREDITS.cburnett}`);

// Kanal sahibinin kuralları (25 Aralık 2026, FORMATLAR.md ev kuralı 8): Shorts ve uzun videoların hepsinde geçerli.
// GECMIS.md'de bu tarihten önce yer alan videolar olduğu gibi kalır.
const YT_RULES_SINCE = '2026-12-26';
const REQUIRED_TAG = 'satranç nasıl oynanır';
const SHORTS_HASHTAG = /#shorts?(?![\p{L}\p{N}_])/iu;
const PAWN_EMOJI = /[♙♟]/u;
const FONT_LINE = /^\s*(font|yazı tipi)\s*:/imu;

function channelRuleProblems({ description = '', hashtags = [], tags = [] }) {
  const problems = [];
  if (SHORTS_HASHTAG.test([description, ...hashtags].join(' '))) problems.push('#short / #shorts hashtag\'i kullanılmaz');
  if (PAWN_EMOJI.test(description)) problems.push('açıklamada piyon emojisi (♟) kullanılmaz');
  if (FONT_LINE.test(description)) problems.push('açıklamaya font satırı yazılmaz');
  if (!tags.includes(REQUIRED_TAG)) problems.push(`etiketlerde "${REQUIRED_TAG}" olmalı (her videoda)`);
  return problems;
}

const isPublishedBefore = (id) => legacyIds(YT_RULES_SINCE).has(id);

// yayin/<id>.md içindeki açıklama, hashtag ve etiketler (uzun videoların bilgileri elle yazılır)
function parseSheet(text) {
  const section = (name) => {
    const m = text.match(new RegExp(`^## ${name}[^\\n]*\\n([\\s\\S]*?)(?=^## |$(?![\\s\\S]))`, 'm'));
    return m ? m[1].replace(/^```.*$/gm, '').trim() : '';
  };
  return {
    description: section('Açıklama'),
    hashtags: section('Hashtag').split(/\s+/).filter(Boolean),
    tags: section('Etiket').split(',').map((t) => t.trim()).filter(Boolean),
  };
}

function tagsLength(tags) {
  // YouTube counts the commas, and tags containing spaces are wrapped in quotes.
  return tags.reduce((n, t) => n + t.length + (t.includes(' ') ? 2 : 0), 0) + Math.max(0, tags.length - 1);
}

function stamp(t) {
  const s = Math.floor(t);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// YouTube chapter list ("0:00 Giriş", "0:21 Koridor matı" ...) for long videos.
function chapterLines(timeline, introLabel = 'Giriş') {
  if (!timeline || !timeline.chapters || !timeline.chapters.length) return [];
  const out = [];
  timeline.steps.forEach((s, i) => {
    const prev = timeline.steps[i - 1];
    const key = s.chapter ? `${s.chapter.index}|${s.chapter.name}` : 'intro';
    const prevKey = prev ? (prev.chapter ? `${prev.chapter.index}|${prev.chapter.name}` : 'intro') : null;
    if (key === prevKey) return;
    const name = s.chapter ? s.chapter.name : introLabel;
    if (!name) return;
    out.push(`${out.length ? stamp(s.t0) : '0:00'} ${s.chapter ? `${s.chapter.index + 1}. ${name}` : name}`);
  });
  return out;
}

function buildDescription(yt, channel, timeline) {
  const parts = [yt.description.trim()];
  const chapters = chapterLines(timeline, yt.chapterIntro);
  if (chapters.length) parts.push(['Bölümler:', ...chapters].join('\n'));
  if (channel && channel.handle) parts.push(`Yeni satranç dersleri için abone ol: ${channel.handle}`);
  const credit = credits(timeline && timeline.meta && timeline.meta.pieceSet, timeline && timeline.meta && timeline.meta.renderer);
  if (credit) parts.push(credit);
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
  const description = buildDescription(yt, timeline.meta.channel, timeline);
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
  // Shorts only: the week's long video, to add in YouTube's "İlgili video" field (see YAYIN-PLANI.md)
  if (yt.relatedVideo) lines.push('## İlgili video', '', `Yüklerken **İlgili video** alanına ekle: ${yt.relatedVideo}`, '');
  // the cover prompts (KAPAK-STILI.md) are written by hand under their own heading: keep them on a re-render
  const kept = coverPromptSection(file);
  if (kept) lines.push(kept);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, lines.join('\n'));
}

const COVER_HEADING = '## Kapak promptları';

function coverPromptSection(file) {
  if (!fs.existsSync(file)) return null;
  const old = fs.readFileSync(file, 'utf8');
  const at = old.indexOf(COVER_HEADING);
  return at >= 0 ? old.slice(at).trimEnd() + '\n' : null;
}

module.exports = { channelRuleProblems, isPublishedBefore, parseSheet, REQUIRED_TAG, writePublishSheet, validate, tagsLength, buildDescription, chapterLines };
