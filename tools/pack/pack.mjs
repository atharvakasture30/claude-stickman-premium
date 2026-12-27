// Packs the production system into "project instructions.md": one file that rebuilds it in an empty folder
// when the user types "start" in a fresh Claude Code chat. It holds the start procedure (tools/pack/header.md),
// the extractor (tools/pack/extract.mjs) and every source, doc and data file plus Claude's project memory,
// verbatim or base64, each with its SHA-256. No videos, episodes or render outputs: the copy starts as an empty
// channel, set up before Fish Audio is connected (tools/pack/fresh/ adds the first-connect checklist and notes).
//   node tools/pack/pack.mjs [--out <file>] [--memory <dir>]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\\/]+$/, '');
const HERE = path.join(ROOT, 'tools', 'pack');
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
// --collab: a collaborator copy of THIS channel (same hero, cast, rules; no setup questions, ElevenLabs +
// ChatGPT workflow, the reference episode's shot list, an "update" procedure). Default: a fresh new channel.
const COLLAB = args.includes('--collab');
const PACK_NAMES = ['project instructions.md', 'Stickman Studio - collaborator.md'];
const OUT_NAME = COLLAB ? PACK_NAMES[1] : PACK_NAMES[0];
const REFERENCE_EPISODE = 'crush-time-traveler'; // collab only: shot list + timing (no audio) as the worked example
const REFERENCE_FILES = ['episode.json', 'timing.json', 'chunks.md', 'scene_plan.md'];
const out = path.resolve(ROOT, opt('--out') ?? OUT_NAME);
// Claude Code keeps per-project memory under ~/.claude/projects/<project path with every non-alphanumeric as "-">/memory;
// a copy installed without one keeps it in docs/memory/ (see header.md step 4).
const DOCS_MEMORY = path.join(ROOT, 'docs', 'memory');
const memDir = opt('--memory') ?? (fs.existsSync(path.join(DOCS_MEMORY, 'MEMORY.md'))
  ? DOCS_MEMORY
  : path.join(os.homedir(), '.claude', 'projects', ROOT.replace(/[^a-zA-Z0-9]/g, '-'), 'memory'));

// What ships. Generated media, episodes and installs stay behind; the copy rebuilds what it needs.
const SKIP_DIRS = new Set(['node_modules', '.venv', '.git', '.bootstrap', '.claude', 'out', 'voice_auditions', '__pycache__']);
const FIXTURE_EPISODE = 'pipetest'; // the compositions' default slug; ships as JSON only (no audio)
const EXAMPLE_BRIEF = 'thumbnails/swap-pilot/brief.json'; // CLAUDE.md points at it as the brief format
const KEEP_EMPTY = ['final/archive', 'final/thumbnails'];
function keep(rel) {
  if (PACK_NAMES.includes(rel)) return false;
  if (rel.startsWith('docs/memory/') && path.resolve(memDir) === DOCS_MEMORY) return false; // ships as @memory/ instead
  if (rel.startsWith('final/')) return rel === 'final/README.md';
  if (COLLAB && REFERENCE_FILES.some(f => rel === `public/episodes/${REFERENCE_EPISODE}/${f}`)) return true;
  if (COLLAB && rel === `thumbnails/${REFERENCE_EPISODE}/brief.json`) return true;
  if (rel.startsWith('public/episodes/')) return rel.startsWith(`public/episodes/${FIXTURE_EPISODE}/`) && /^[^/]+\.json$/.test(rel.split(`${FIXTURE_EPISODE}/`)[1]);
  if (rel.startsWith('public/audio/')) return !rel.endsWith('.wav'); // demo mixes come from their sfx scripts
  if (/^thumbnails\/[^/]+\//.test(rel) && !rel.startsWith('thumbnails/refs/')) return rel === EXAMPLE_BRIEF;
  return true;
}

// Changes that make the copy a fresh, Fish-less install. Idempotent, so a copy can repack itself.
const MEMORY_POINTER = /^Project memory \(the user's preferences and decisions\) lives in docs\/memory\/.*\r?\n(\r?\n)?/m;
const FISH_NOTE = '> **Fish Audio is not connected yet.** This copy was set up from `project instructions.md` before the Fish Audio MCP was connected. The first time Fish tools are available (`get_credit_balance`, `text_to_speech`, …), run `docs/FISH_SETUP.md` before any voice or thumbnail work; its last step deletes this note. Until then, take episodes as far as the draft preview.\n';
const eolOf = t => (t.includes('\r\n') ? '\r\n' : '\n');
const TRANSFORM = {
  'CLAUDE.md': t => {
    t = t.replace(MEMORY_POINTER, '');
    if (COLLAB) return t.includes('**Collaborator copy.**') ? t : t.replace(/^(# [^\r\n]*\r?\n)/, h => h + eolOf(t) + COLLAB_NOTE.replace(/\n/g, eolOf(t)));
    return t.includes('**Fish Audio is not connected yet.**') ? t : t.replace(/^(# [^\r\n]*\r?\n)/, h => h + eolOf(t) + FISH_NOTE.replace(/\n/g, eolOf(t)));
  },
  // the episode table lists finished videos, which don't ship: keep its header rows only
  'final/README.md': t => {
    const ls = t.split('\n'), at = ls.findIndex(l => l.startsWith('## Episodes'));
    let rows = 0;
    return ls.filter((l, i) => !(at >= 0 && i > at && l.startsWith('|') && ++rows > 2)).join('\n');
  },
};
const COLLAB_NOTE = "> **Collaborator copy.** This copy of the channel's studio was installed from the owner's collaborator file. The hero, the recurring characters (`src/characters.json`), the house style and the rules are shared with the owner: keep them as they are and send change requests to the owner. Read `docs/memory/project-collaboration.md` at the start of every session.\n";
const EXTRA = COLLAB ? [
  ['.claude/commands/stickman.md', path.join(HERE, 'fresh', 'stickman.md')],
  ['@memory/project-collaboration.md', path.join(HERE, 'collab', 'project-collaboration.md')],
] : [
  ['docs/FISH_SETUP.md', path.join(HERE, 'fresh', 'FISH_SETUP.md')],
  ['@memory/project-fish-pending.md', path.join(HERE, 'fresh', 'project-fish-pending.md')],
  // the /stickman command; .claude/ itself is skipped, so the local copy (which adds a demo shortcut) never ships
  ['.claude/commands/stickman.md', path.join(HERE, 'fresh', 'stickman.md')],
];
const MEMORY_LINE = COLLAB ? '- [Collaborator copy](project-collaboration.md) — READ FIRST: this is a collaborator copy of the channel; same hero/cast/rules, changes go through the owner, episodes handed over as folders, updates via a new file + "update"\n' : '- [Fish Audio pending](project-fish-pending.md) — Fish MCP NOT connected at setup; run docs/FISH_SETUP.md the first time Fish tools appear\n';

const files = new Map(); // rel → Buffer
const dirs = [];
(function walk(dir) {
  const ents = fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true });
  const relDir = dir.replace(/\\/g, '/');
  if (relDir && (ents.length === 0 || KEEP_EMPTY.includes(relDir))) dirs.push(relDir);
  for (const e of ents) {
    const rel = (dir ? `${dir}/` : '') + e.name;
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(rel); }
    else if (e.isFile() && keep(rel.replace(/\\/g, '/'))) files.set(rel.replace(/\\/g, '/'), fs.readFileSync(path.join(ROOT, rel)));
  }
})('');
for (const [rel, fn] of Object.entries(TRANSFORM)) if (files.has(rel)) files.set(rel, Buffer.from(fn(files.get(rel).toString('utf8'))));
for (const [rel, src] of EXTRA) files.set(rel, fs.readFileSync(src));
if (fs.existsSync(memDir)) {
  for (const f of fs.readdirSync(memDir).filter(f => f.endsWith('.md'))) {
    let b = fs.readFileSync(path.join(memDir, f));
    if (f === 'MEMORY.md') {
      const t = b.toString('utf8'), e = eolOf(t);
      if (!t.includes(COLLAB ? '(project-collaboration.md)' : '(project-fish-pending.md)')) b = Buffer.from(t.replace(/(\r?\n)*$/, e) + MEMORY_LINE.replace(/\n/g, e));
    }
    files.set(`@memory/${f}`, b);
  }
} else console.warn(`no memory folder at ${memDir}: packing without memory (pass --memory <dir>)`);

const BIN_EXT = /\.(png|jpe?g|webp|gif|ico|mp3|wav|flac|mp4|mov|webm|pyc|woff2?|ttf|otf|zip|gz)$/i;
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
/** Text verbatim when it survives the round trip (strict UTF-8, uniform line endings, no marker-like lines), else base64. */
function encode(rel, buf) {
  const b64 = () => ({ enc: 'base64', body: buf.toString('base64').match(/.{1,76}/g) ?? [''], noeol: false });
  if (BIN_EXT.test(rel) || buf.includes(0)) return b64();
  let t = buf.toString('utf8');
  if (!Buffer.from(t, 'utf8').equals(buf)) return b64();
  let enc = 'text';
  if (t.includes('\r')) {
    const lf = t.replace(/\r\n/g, '\n');
    if (lf.includes('\r') || /(^|[^\r])\n/.test(t)) return b64(); // lone CR or mixed endings
    t = lf;
    enc = 'text-crlf';
  }
  const noeol = !t.endsWith('\n');
  const body = (noeol ? t : t.slice(0, -1)).split('\n');
  if (body.some(l => l.startsWith('@@@@ ') || l.startsWith('~~~~~~~~~~~~~~~~'))) return b64();
  return { enc, body, noeol };
}

const order = [...files.keys()].sort((a, b) => (BIN_EXT.test(a) - BIN_EXT.test(b)) || (a < b ? -1 : 1));
const payload = ['~~~~~~~~~~~~~~~~ payload', '@@@@ PAYLOAD BEGIN', ...dirs.sort().map(d => `@@@@ DIR ${d}`)];
const groups = new Map();
for (const rel of order) {
  const buf = files.get(rel);
  const { enc, body, noeol } = encode(rel, buf);
  payload.push(`@@@@ FILE ${rel} | ${enc} | ${buf.length} | ${sha(buf)}${noeol ? ' | noeol' : ''}`, ...body, '@@@@ END');
  const g = rel.startsWith('@memory/') ? '@memory/' : rel.includes('/') ? rel.split('/')[0] + '/' : '(root)';
  const s = groups.get(g) ?? { n: 0, bytes: 0, bin: 0 };
  s.n++; s.bytes += buf.length; s.bin += enc === 'base64' ? 1 : 0;
  groups.set(g, s);
}
payload.push('@@@@ PAYLOAD END', '~~~~~~~~~~~~~~~~', '');

const WHAT = {
  '(root)': '`CLAUDE.md` (the project rules), `HOW_TO_USE.md`, `package.json`, `package-lock.json`, Remotion and TypeScript config',
  'src/': 'the engine (rig, Stickman, actors, cameras, materials, effects), sets, cards, overlays, the episode pipeline and its self-tests',
  'tools/': 'build, episode, QA, review, stills, thumbnail and pack tools; Python sound design, music and idea tools',
  'docs/': 'style bible, story blueprint, idea engine, reviewer brief, Fish first-connect checklist, channel research with reference frames',
  'data/': 'idea-engine data: competitor titles, beat sheets, transcripts, patterns, ideas backlog',
  'public/': COLLAB
    ? `the \`${FIXTURE_EPISODE}\` fixture episode, the reference episode \`${REFERENCE_EPISODE}\` (shot list and timing, no audio) and the sound effects in \`sfx/\``
    : `the \`${FIXTURE_EPISODE}\` fixture episode (JSON only), empty \`music/\` and \`sfx/\``,
  'thumbnails/': 'config, the prompt template, the 3 reference images, an example brief',
  'final/': 'its README (finished videos land here)',
  '.claude/': 'the `/stickman <topic>` command',
  '@memory/': "Claude's memory for this project (extracted into the new project's memory folder)",
};
const contents = ['| Path | Files | Size | What |', '|---|---|---|---|',
  ...[...groups].map(([g, s]) => `| \`${g}\` | ${s.n}${s.bin ? ` (${s.bin} binary)` : ''} | ${(s.bytes / 1024).toFixed(0)} KB | ${WHAT[g] ?? ''} |`)].join('\n');

// The hero as packed (src/characters.json → characters.hero.look), so the outfit step stays right after a
// copy changes outfits and repacks itself.
const heroLook = JSON.parse(files.get('src/characters.json').toString('utf8')).characters?.hero?.look;
if (!heroLook) throw new Error('no hero entry in src/characters.json');
const heroEntry = JSON.stringify(heroLook);
const heroField = k => heroLook[k];
const heroGrep = [...new Set(['hoodie', heroField('top'), heroField('topColor'), heroField('accent')].filter(Boolean))].join('|');

const extractor = fs.readFileSync(path.join(HERE, 'extract.mjs'), 'utf8').replace(/\r\n/g, '\n').replace(/\n+$/, '');
let header = fs.readFileSync(path.join(HERE, COLLAB ? 'header-collab.md' : 'header.md'), 'utf8').replace(/\r\n/g, '\n')
  .replace('{{EXTRACTOR}}', () => extractor)
  .replace('{{CONTENTS}}', () => contents)
  .replace('{{HERO_ENTRY}}', () => heroEntry)
  .replace('{{HERO_GREP}}', () => heroGrep)
  .replace(/\{\{DATE\}\}/g, new Date().toISOString().slice(0, 10))
  .replace(/\{\{FILE_COUNT\}\}/g, String(files.size));
header = header.replace(/\n*$/, '\n\n');
const headerEnd = header.split('\n').length - 1;
const body = payload.join('\n');
const mb = ((Buffer.byteLength(header) + Buffer.byteLength(body)) / 1e6).toFixed(1);
header = header.replace(/\{\{HEADER_END\}\}/g, String(headerEnd)).replace(/\{\{SIZE_MB\}\}/g, mb);
if (header.split('\n').includes('@@@@ PAYLOAD BEGIN')) throw new Error('header must not contain the payload marker line');
fs.writeFileSync(out, header + body);
console.log(`${path.relative(ROOT, out)}: ${files.size} files, ${dirs.length} empty folders, ${mb} MB, header ${headerEnd} lines`);
