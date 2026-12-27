#!/usr/bin/env node
// Minimal full-screen text (the owner's rule, 2026-12-27): a good visual always beats a text card, and
// full-screen text belongs on the end card only. This lists every full-screen text card in an episode,
// with the visual to use instead, and counts the text laid over the picture (keep that small too).
//
//   node tools/textcheck.mjs <slug> [--end <n>]
//
// --end n: how many closing shots count as the end card (default 3). Exits 1 while any full-screen
// text card sits outside the end card, so it can gate a plan.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const slug = args.find(a => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--end');
if (!slug) { console.error('usage: node tools/textcheck.mjs <slug> [--end <n>]'); process.exit(2); }
const endN = args.includes('--end') ? Math.max(0, +args[args.indexOf('--end') + 1] || 0) : 3;
const file = path.join(ROOT, 'public', 'episodes', slug, 'episode.json');
if (!fs.existsSync(file)) { console.error(`no episode at ${path.relative(ROOT, file)}`); process.exit(2); }
const ep = JSON.parse(fs.readFileSync(file, 'utf8'));
const shots = ep.shots || [];

// full-screen text cards → the visual that replaces each one
const TEXT_CARDS = {
  title: 'Open on action instead. If the title must show, lay it over the 3D opening for a moment (title card with `bg: false`), or keep it for the end card.',
  note: 'Show the aside: the characters act it, an insert of the object, a `dream` thought bubble, or `panels` (one live scene per item). A list someone says or orders = a speech `bubble` with `lines` while they do it.',
  rules: 'Act each rule in its own quick shot (or `panels`, one live scene per rule), with at most a 2–3 word `label`.',
  icon: 'Show the real thing the icon stands for: an insert of the object or body part in the set, or a `dream` bubble.',
  stat: 'Show the scale in 3D (a pile, a crowd, a screen in the set via `liveScreen`), with the number as a small `stat` overlay over that shot if it must be read.',
  chain: 'Cut through the cause → effect as quick inserts, one per link, or use `panels`.',
  compare: 'Put both sides in the picture: two characters side by side, a race, a `split` screen; numbers as small labels at most.',
  distance: 'Show the distance in the set: the character covering it, a camera move along it; the value as a small `label` at most.',
  speed: 'Show the speed: the character passing something (a car, a train), speed lines, motion blur; the value as a small `label` at most.',
  clock: 'Swing to the set\'s wall clock (`clock: {from, to, at}`), or a `chip` ("3 HOURS LATER") over the changed scene.',
};
// cards that are pictures of real things (phone screens, polaroids, a notepad…): fine
const VISUAL_CARDS = new Set(['phone', 'watch', 'photos', 'post', 'timeline', 'grocery', 'black']);
// overlays that put words over the picture
const TEXT_OVERLAYS = new Set(['label', 'title', 'stat', 'caption', 'chip', 'tagline', 'badge', 'news', 'cornerCard', 'hook']);

let chunk = 0;
const flagged = [], onEnd = [], overlays = {}, other = {};
shots.forEach((s, i) => {
  if (s.chunk != null) chunk = s.chunk;
  for (const o of s.overlays || []) if (TEXT_OVERLAYS.has(o.type)) overlays[o.type] = (overlays[o.type] || 0) + 1;
  if (s.kind !== 'card') return;
  const card = s.card;
  if (card === 'title' && s.bg === false) { overlays.title = (overlays.title || 0) + 1; return; }
  if (!TEXT_CARDS[card]) { if (!VISUAL_CARDS.has(card)) other[card] = (other[card] || 0) + 1; return; }
  const row = { i, chunk, id: s.id || `#${i}`, card, vo: (s.vo || '').replace(/\[[^\]]*\]\s*/g, '').trim() };
  (i >= shots.length - endN ? onEnd : flagged).push(row);
});

console.log(`Full-screen text check: ${slug} (${shots.length} shots; the last ${endN} count as the end card)\n`);
if (!flagged.length) console.log('No full-screen text card outside the end card.');
for (const r of flagged) {
  console.log(`  chunk ${String(r.chunk).padEnd(4)} ${r.id}  [${r.card}]${r.vo ? `  "${r.vo.length > 70 ? r.vo.slice(0, 70) + '…' : r.vo}"` : ''}`);
  console.log(`      → ${TEXT_CARDS[r.card]}`);
}
const tally = rows => Object.entries(rows.reduce((m, r) => ((m[r.card] = (m[r.card] || 0) + 1), m), {})).map(([k, n]) => `${k} ×${n}`).join(', ');
const nOver = Object.values(overlays).reduce((a, b) => a + b, 0);
console.log(`\nSummary: ${flagged.length} full-screen text card(s) outside the end card${flagged.length ? ` (${tally(flagged)})` : ''}; ${onEnd.length} on the end card${onEnd.length ? ` (${tally(onEnd)})` : ''}.`);
console.log(`Text over the picture: ${nOver} overlay(s)${nOver ? ` (${Object.entries(overlays).map(([k, n]) => `${k} ×${n}`).join(', ')})` : ''}: keep each to a few words, only where the image can't say it.`);
if (Object.keys(other).length) console.log(`Cards not classified (check by eye): ${Object.entries(other).map(([k, n]) => `${k} ×${n}`).join(', ')}`);
process.exit(flagged.length ? 1 : 0);
