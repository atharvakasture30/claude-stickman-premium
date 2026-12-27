// Chunked delivery (user's workflow, 2026-11-18): the user voices the script in ElevenLabs one chunk at a
// time; every chunk is rendered as its own short video for the user to review, and a change re-renders
// only that chunk. At the end the chunks are joined (no re-render) under one continuous soundtrack.
//
//   node tools/chunk.mjs plan <slug>              chunks.md: each chunk's narration to paste into ElevenLabs
//   node tools/episode.mjs chunk <slug> <n> <audio>   import chunk n's voiceover and re-align (see episode.mjs)
//   node tools/chunk.mjs render <slug> <n> [--force]  audit + soundtrack + render chunk n → final/<Title> (chunks)/Chunk NN.mp4
//   node tools/chunk.mjs status <slug>            which chunks are voiced / rendered / stale
//   node tools/chunk.mjs assemble <slug>          join every chunk into final/<Title>.mp4 with the full mix (only when the user asks);
//                                                 refuses mixed engine versions (re-render older chunks with --force first) and frame drift,
//                                                 then writes out/<slug>/joins.png (the frames either side of every join)
//
// The user's rule (2026-11-22): a video is made STRICTLY IN CHUNKS, never rendered in one go.
// render takes ONE chunk; assemble only joins finished chunk renders and refuses while any is missing or stale.
//
// Chunks: shots carry "chunk": n on the first shot of each chunk (later shots inherit it). A chunk's first
// shot must cut, not flow (audit check "chunkflow"), so chunks render independently.
// A chunk is stale when its shots, its audio, its timing inside the chunk, or the episode-wide settings
// (look, cast, music…) change. Engine/code changes don't mark chunks stale: pass --force. Each render records
// the engine version (a hash of src/); status flags chunks from an older engine, and assemble warns when the
// joined chunks come from different engine versions (same character, different look or motion across a join).
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const [cmd, slug, ...rest] = process.argv.slice(2);
if (!cmd || !slug) {
  console.error('usage: node tools/chunk.mjs <plan|render|status|assemble> <slug> [n] [--force]');
  process.exit(1);
}
const D = path.join(ROOT, 'public', 'episodes', slug);
const OUT = path.join(ROOT, 'out', slug, 'chunks');
fs.mkdirSync(OUT, { recursive: true });
const readJ = f => JSON.parse(fs.readFileSync(f, 'utf8'));
// engine version: every source file under src/ (what the renderer runs)
function engineHash() {
  const h = crypto.createHash('sha1');
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)).forEach(e => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(tsx?|json|glsl)$/.test(e.name)) h.update(e.name).update(fs.readFileSync(p));
  });
  walk(path.join(ROOT, 'src'));
  return h.digest('hex').slice(0, 12);
}
const ep = readJ(path.join(D, 'episode.json'));
const title = (ep.title || slug).replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, ' ').trim();
const CHUNK_DIR = path.join(ROOT, 'final', `${title} (chunks)`);
const STATE = path.join(D, 'chunks.json');
const state = fs.existsSync(STATE) ? readJ(STATE) : {};
const saveState = () => fs.writeFileSync(STATE, JSON.stringify(state, null, 1));
const pad = n => String(n).padStart(2, '0');
const mmss = x => `${Math.floor(x / 60)}:${(x % 60).toFixed(1).padStart(4, '0')}`;
const chunkOf = i => { for (let k = i; k >= 0; k--) if (ep.shots[k].chunk) return ep.shots[k].chunk; return 1; };
if (!ep.shots.some(s => s.chunk)) {
  console.error(`${slug} is not chunked: put "chunk": 1, 2, … on the first shot of each chunk in episode.json`);
  process.exit(1);
}

/** run a command; npx needs a shell on Windows, ffmpeg/python must not get one (quoting, "|" in filters) */
function run(c, a, { quiet = false, allowFail = false } = {}) {
  const shell = c === 'npx' && process.platform === 'win32';
  const r = spawnSync(c, shell ? a.map(x => (/[\s"]/.test(x) ? `"${x.replace(/"/g, '\\"')}"` : x)) : a, { cwd: ROOT, stdio: quiet ? 'pipe' : 'inherit', encoding: 'utf8', shell, maxBuffer: 1 << 28 });
  if (r.status !== 0 && !allowFail) {
    if (quiet) console.error(r.stderr || r.stdout);
    console.error(`failed: ${c} ${a.slice(0, 3).join(' ')} …`);
    process.exit(r.status ?? 1);
  }
  return r;
}
const PY = path.join(ROOT, '.venv', process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python');

function timing() {
  const f = path.join(D, 'timing.json');
  if (!fs.existsSync(f)) {
    console.error(`no timing.json yet: import a chunk first (node tools/episode.mjs chunk ${slug} 1 <audio>)`);
    process.exit(1);
  }
  const tm = readJ(f);
  if (!tm.chunks) {
    console.error(`timing.json has no chunk table: re-run node tools/episode.mjs align ${slug}`);
    process.exit(1);
  }
  return tm;
}

/** What a chunk's picture and sound depend on. */
function fingerprint(tm, c) {
  const { shots, ...rest } = ep;
  // music cues by shot id, so inserting shots elsewhere doesn't make every later chunk look changed
  const global = { ...rest, music: (rest.music || []).map(m => ({ ...m, shot: shots[m.shot]?.id ?? m.shot })) };
  const rel = tm.shots.slice(c.first, c.last + 1).map(s => ({ start: Math.round((s.start - c.start) * 30), dur: Math.round(s.dur * 30), words: s.words }));
  const sec = readJ(path.join(D, 'sections.json')).find(s => s.id === c.id);
  const wav = sec?.file && path.join(D, sec.file);
  const audio = wav && fs.existsSync(wav) ? `${fs.statSync(wav).size}:${Math.round(fs.statSync(wav).mtimeMs)}` : 'none';
  const nextCut = shots[c.last + 1]?.cut || null; // a dip/fade into the next chunk fades this chunk's last shot out
  return crypto.createHash('sha1').update(JSON.stringify({ global, shots: shots.slice(c.first, c.last + 1), rel, audio, nextCut })).digest('hex').slice(0, 16);
}

/** newest modification time among files under these paths (recursive); `skip` filters out file names */
function newest(paths, skip = () => false) {
  let m = 0;
  const visit = p => {
    if (!fs.existsSync(p)) return;
    const st = fs.statSync(p);
    if (st.isDirectory()) { for (const e of fs.readdirSync(p)) visit(path.join(p, e)); }
    else if (!skip(path.basename(p))) m = Math.max(m, st.mtimeMs);
  };
  paths.forEach(visit);
  return m;
}
const fresh = (out, inputs, skip) => fs.existsSync(out) && fs.statSync(out).mtimeMs > newest(inputs, skip);

function audit(tm, c) {
  const f = path.join(ROOT, 'out', slug, 'audit.json');
  // the whole-episode audit is the same for every chunk until the shots, timing or engine change: reuse it (2026-12-09)
  if (!fresh(f, [path.join(D, 'episode.json'), path.join(D, 'timing.json'), path.join(ROOT, 'src'), path.join(ROOT, 'tools', 'qa.cjs')])) run('node', [path.join(ROOT, 'tools', 'qa.cjs'), 'audit', slug], { quiet: true, allowFail: true });
  else console.log('  (audit unchanged since the last run: reused)');
  const findings = fs.existsSync(f) ? readJ(f).findings : [];
  const mine = findings.filter(x => x.shot >= c.first && x.shot <= c.last);
  const errs = mine.filter(x => x.sev === 'error'), warns = mine.filter(x => x.sev !== 'error');
  warns.forEach(w => console.log(`  warn  #${w.shot} ${w.id || ''} ${w.check}: ${w.msg}`));
  errs.forEach(w => console.log(`  ERROR #${w.shot} ${w.id || ''} ${w.check}: ${w.msg}`));
  return errs.length;
}

function mix() {
  const out = path.join(D, 'mix.wav');
  // the full soundtrack only changes with the episode, its audio or the sound code: rebuild it only then (2026-12-09;
  // it took ~2 of every chunk's ~4 minutes)
  const inputs = [D, path.join(ROOT, 'tools', 'sfx'), path.join(ROOT, 'public', 'sfx'), path.join(ROOT, 'public', 'music')];
  if (!fresh(out, inputs, name => /^mix/i.test(name) || name === 'chunks.json' /* this tool's own state */ || /\.(log|md)$/i.test(name))) run(PY, ['-I', path.join(ROOT, 'tools', 'sfx', 'episode_audio.py'), slug], { quiet: true });
  else console.log('  (soundtrack unchanged since the last build: reused)');
  return out;
}

/** Windows laptops with two GPUs (the user's machine, 2026-12-09: AMD Radeon 780M + NVIDIA RTX 5050): Remotion's
 *  headless Chrome ran WebGL on the power-saving integrated GPU. Give every copy of it under node_modules/.remotion the
 *  per-app "high performance" preference (HKCU DirectX UserGpuPreferences, GpuPreference=2 — the same switch as
 *  Settings › Display › Graphics) so frames render on the discrete GPU. Remotion runs Chrome from a VERSIONED folder
 *  (…/chrome-headless-shell/<version>/win64/…): an update brings a new exe, which this covers. Takes effect for each new
 *  browser (every chunk starts one). No-op elsewhere; harmless on single-GPU machines. */
function preferDiscreteGpu() {
  if (process.platform !== 'win32') return;
  const base = path.join(ROOT, 'node_modules', '.remotion');
  const exes = [];
  const walk = d => { if (!fs.existsSync(d)) return; for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/^chrome-headless-shell\.exe$|^chrome\.exe$/i.test(e.name)) exes.push(p); } };
  walk(base);
  const key = String.raw`HKCU\Software\Microsoft\DirectX\UserGpuPreferences`;
  for (const exe of exes) {
    const q = spawnSync('reg', ['query', key, '/v', exe], { encoding: 'utf8' });
    if (q.status === 0 && /GpuPreference=2;/.test(q.stdout || '')) continue;
    const r = spawnSync('reg', ['add', key, '/v', exe, '/t', 'REG_SZ', '/d', 'GpuPreference=2;', '/f'], { encoding: 'utf8' });
    if (r.status === 0) console.log(`  GPU: ${path.relative(ROOT, exe)} set to the high-performance GPU`);
  }
}

function renderChunk(tm, c, fpsx) {
  preferDiscreteGpu();
  const fps = tm.fps || 30;
  const f0 = Math.round(c.start * fps), f1 = Math.round(c.end * fps) - 1;
  const silent = path.join(OUT, `${c.id}_silent.mp4`);
  console.log(`chunk ${c.n}: rendering shots ${c.first}–${c.last}, frames ${f0}–${f1} (${((f1 - f0 + 1) / fps).toFixed(1)} s)…`);
  const m = mix(); // the Episode composition references mix.wav, so build it first
  const t0 = Date.now();
  // Remotion leaves a multi-GB 'remotion-*' folder in the temp dir per render (455 of them filled the disk, 2026-11-23):
  // remember what was there, delete what this render added once it is done
  // (2026-12-24) a PRIVATE temp folder per render: another session's tool (qa/stills) deletes every new 'remotion-*'
  // folder that appears in the shared temp dir while it runs, which pulled this render's stitch folder away mid-render
  const TMP0 = process.env.TEMP || process.env.TMPDIR || '/tmp';
  const TMP = path.join(TMP0, `stickman-chunk-${process.pid}`);
  fs.mkdirSync(TMP, { recursive: true });
  const env0 = { TEMP: process.env.TEMP, TMP: process.env.TMP, TMPDIR: process.env.TMPDIR };
  process.env.TEMP = process.env.TMP = process.env.TMPDIR = TMP;
  run('npx', ['remotion', 'render', 'Episode', silent, `--props=${JSON.stringify({ slug })}`, '--muted', `--concurrency=${(rest.find(a => a.startsWith('--concurrency=')) || '--concurrency=4').split('=')[1]}` /* --concurrency=2 halves peak memory for crowd-heavy chunks */, '--crf=14', '--log=error', `--frames=${f0}-${f1}`]);
  console.log(`  rendered in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  for (const [k, v] of Object.entries(env0)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch { /* still locked: left for next time */ }
  // the review copy: this chunk's slice of the full soundtrack (music and ambience continue across chunks)
  fs.mkdirSync(CHUNK_DIR, { recursive: true });
  let outFile = path.join(CHUNK_DIR, `Chunk ${pad(c.n)}.mp4`);
  const tmpOut = path.join(OUT, `${c.id}_review.mp4`);
  run('ffmpeg', ['-v', 'error', '-y', '-i', silent, '-ss', (f0 / fps).toFixed(4), '-t', ((f1 - f0 + 1) / fps).toFixed(4), '-i', m,
    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-shortest', '-movflags', '+faststart', tmpOut]);
  // the previous cut may be open in a player (Windows locks it): fall back to a numbered name
  for (let v = 1; ; v++) {
    try { fs.copyFileSync(tmpOut, outFile); break; } catch (e) {
      if (v > 9) throw e;
      outFile = path.join(CHUNK_DIR, `Chunk ${pad(c.n)} (v${v + 1}).mp4`);
      console.log(`  ${path.basename(outFile).replace(/ \(v\d+\)/, '')} is open in another program; writing ${path.basename(outFile)} instead`);
    }
  }
  // QA sheet: one frame from the middle of every shot, labelled with the shot number
  const shotDir = path.join(OUT, `${c.id}_shots`);
  fs.rmSync(shotDir, { recursive: true, force: true });
  fs.mkdirSync(shotDir, { recursive: true });
  for (let i = c.first; i <= c.last; i++) {
    const s = tm.shots[i];
    run('ffmpeg', ['-v', 'error', '-y', '-ss', (s.start - c.start + s.dur * 0.6).toFixed(3), '-i', silent, '-frames:v', '1', '-vf', 'scale=480:-2', path.join(shotDir, `${String(i - c.first).padStart(3, '0')}.png`)], { quiet: true });
  }
  const n = c.last - c.first + 1, cols = Math.min(ep.format === 'vertical' ? 8 : 5, n), rows = Math.ceil(n / cols);
  run('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(shotDir, '%03d.png'), '-vf', `tile=${cols}x${rows}:padding=4:color=white`, '-frames:v', '1', '-update', '1', path.join(OUT, `${c.id}_sheet.png`)], { quiet: true });
  state[c.n] = { fingerprint: fpsx, engine: engineHash(), frames: f1 - f0 + 1, silent: path.relative(ROOT, silent), file: path.relative(ROOT, outFile), rendered: new Date().toISOString() };
  saveState();
  console.log(`chunk ${c.n} → ${path.relative(ROOT, outFile)}   (QA sheet: ${path.relative(ROOT, path.join(OUT, `${c.id}_sheet.png`))})`);
}

if (cmd === 'plan') {
  // the narration of every chunk, ready to voice in ElevenLabs (one file per chunk), with the speaker of every line
  const spoken = s => (s || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const who = sh => (sh.who && sh.who !== 'narrator' ? (ep.cast?.[sh.who]?.name || (sh.who === 'alex' ? 'Alex' : sh.who)).toUpperCase() : 'NARRATOR');
  const by = new Map();
  ep.shots.forEach((s, i) => { const n = chunkOf(i); if (!by.has(n)) by.set(n, []); by.get(n).push(i); });
  const lines = [`# ${ep.title}: voiceover chunks`, '',
    'Voice each chunk as ONE audio file, lines in this order, and send it with its number ("chunk 3: <path>").',
    '- Use the same voices and settings for every chunk (narrator, Alex, Emma). Mixing voices inside a chunk file is fine (ElevenLabs dialogue mode, or stitch the lines together).',
    '- Keep natural pauses; the video is timed to your audio. Small wording changes are OK (the tool flags anything under 90% match).',
    '- Bracketed [tags] would be ElevenLabs v3 audio tags; this script has none.', ''];
  let total = 0;
  for (const [n, idx] of by) {
    const rows = [];
    for (const i of idx) {
      const t = spoken(ep.shots[i].vo);
      if (!t) continue;
      const w = who(ep.shots[i]);
      if (rows.length && rows[rows.length - 1].w === w) rows[rows.length - 1].t += ' ' + t;
      else rows.push({ w, t });
    }
    const text = rows.map(r => r.t).join(' ');
    const words = text.replace(/\[[^\]]*\]/g, ' ').split(/\s+/).filter(Boolean).length;
    const est = words / 2.6 + idx.filter(i => !ep.shots[i].vo).reduce((a, i) => a + (ep.shots[i].hold || 1.2), 0);
    total += est;
    lines.push(`## Chunk ${n}  (${words} words, ~${mmss(est)})`, '');
    rows.forEach(r => lines.push(`**${r.w}:** ${r.t}`, ''));
  }
  lines.push(`Total ≈ ${mmss(total)} at a calm ~155 wpm.`);
  fs.writeFileSync(path.join(D, 'chunks.md'), lines.join('\n'));
  console.log(`${by.size} chunks, ≈ ${mmss(total)} → public/episodes/${slug}/chunks.md`);
} else if (cmd === 'status') {
  const tm = timing();
  const eng = engineHash();
  for (const c of tm.chunks) {
    const st = state[c.n];
    const fresh = st && st.fingerprint === fingerprint(tm, c);
    const old = st && st.engine !== eng ? '  (older engine: --force re-render picks up engine fixes)' : '';
    console.log(`chunk ${pad(c.n)}  shots ${c.first}–${c.last}  ${mmss(c.end - c.start)}  ${c.voiced ? 'voiced' : 'NOT VOICED'}  ${!st ? 'not rendered' : fresh ? 'rendered, up to date' : 'rendered, STALE (changed since)'}${old}`);
  }
} else if (cmd === 'remux') {
  // 2026-12-07: a soundtrack-only change (new sound files, audio.json beds, sfx cues) reaches rendered chunks without
  // re-rendering the picture: rebuild mix.wav once, then re-mux every rendered chunk's kept silent video with its slice.
  // `--restamp` also marks those chunks up to date (only after an audio-only edit of their shots, e.g. added sfx cues).
  const tm = timing();
  const fps = tm.fps || 30;
  const m = rest.includes('--no-mix') ? path.join(D, 'mix.wav') : mix();
  const want = rest.filter(x => /^\d+(-\d+)?$/.test(x)).flatMap(x => { const [a, b] = x.split('-').map(Number); return Array.from({ length: (b ?? a) - a + 1 }, (_, k) => a + k); });
  const ns = (want.length ? want : Object.keys(state).map(Number)).sort((a, b) => a - b);
  for (const n of ns) {
    const c = tm.chunks.find(x => x.n === n), st = state[n];
    if (!c || !st?.silent || !fs.existsSync(path.join(ROOT, st.silent))) { console.log(`chunk ${n}: not rendered, skipped`); continue; }
    const f0 = Math.round(c.start * fps), f1 = Math.round(c.end * fps) - 1;
    if (st.frames !== f1 - f0 + 1 && Math.abs(st.frames - (f1 - f0 + 1)) > 1) { console.log(`chunk ${n}: its timing changed (${st.frames} → ${f1 - f0 + 1} frames): re-render it instead`); continue; }
    const tmpOut = path.join(OUT, `${c.id}_review.mp4`);
    run('ffmpeg', ['-v', 'error', '-y', '-i', path.join(ROOT, st.silent), '-ss', (f0 / fps).toFixed(4), '-t', ((f1 - f0 + 1) / fps).toFixed(4), '-i', m,
      '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-shortest', '-movflags', '+faststart', tmpOut], { quiet: true });
    let outFile = path.join(ROOT, st.file);
    for (let v = 1; ; v++) {
      try { fs.copyFileSync(tmpOut, outFile); break; } catch (e) {
        if (v > 9) throw e;
        outFile = path.join(CHUNK_DIR, `Chunk ${pad(n)} (v${v + 1}).mp4`);
      }
    }
    st.file = path.relative(ROOT, outFile);
    st.remuxed = new Date().toISOString();
    if (rest.includes('--restamp')) st.fingerprint = fingerprint(tm, c);
    console.log(`chunk ${n}: new soundtrack → ${st.file}`);
  }
  saveState();
} else if (cmd === 'touch') {
  // mark chunks as up to date after a change that doesn't affect them (e.g. a fingerprint format change)
  const tm = timing();
  for (const n of rest.map(Number)) { const c = tm.chunks.find(x => x.n === n); if (c && state[n]) { state[n].fingerprint = fingerprint(tm, c); console.log(`chunk ${n}: marked up to date`); } }
  saveState();
} else if (cmd === 'render') {
  const n = +rest[0];
  const tm = timing();
  const c = tm.chunks.find(x => x.n === n);
  if (!c) { console.error(`no chunk ${n} (chunks: ${tm.chunks.map(x => x.n).join(', ')})`); process.exit(1); }
  if (!c.voiced) { console.error(`chunk ${n} has no voiceover yet: node tools/episode.mjs chunk ${slug} ${n} <audio>`); process.exit(1); }
  const fp = fingerprint(tm, c);
  if (state[n]?.fingerprint === fp && !rest.includes('--force') && fs.existsSync(path.join(ROOT, state[n].file))) {
    console.log(`chunk ${n} is up to date: ${state[n].file} (--force to re-render)`);
    process.exit(0);
  }
  console.log(`chunk ${n}: scene audit…`);
  if (audit(tm, c) && !rest.includes('--skip-audit')) { console.error(`chunk ${n}: fix the audit errors above first (or --skip-audit)`); process.exit(1); }
  renderChunk(tm, c, fp);
} else if (cmd === 'assemble') {
  const tm = timing();
  const fps = tm.fps || 30;
  const bad = tm.chunks.filter(c => !c.voiced);
  if (bad.length) { console.error(`not voiced yet: chunk ${bad.map(c => c.n).join(', ')}`); process.exit(1); }
  const stale = tm.chunks.filter(c => !state[c.n] || state[c.n].fingerprint !== fingerprint(tm, c) || !fs.existsSync(path.join(ROOT, state[c.n].silent)));
  if (stale.length) {
    // never a batch render: each chunk is rendered on its own (and checked) first
    console.error(`not rendered or changed since rendering: chunk ${stale.map(c => c.n).join(', ')}. Render each one first (node tools/chunk.mjs render ${slug} <n>), check its QA sheet, then assemble.`);
    process.exit(1);
  }
  // consistency: chunks rendered by different engine versions can differ in look or motion across a join
  const engines = new Set(tm.chunks.map(c => state[c.n].engine || 'untracked'));
  if (engines.size > 1) {
    const eng = engineHash();
    const older = tm.chunks.filter(c => state[c.n].engine !== eng).map(c => c.n);
    // the final cut must look as if it was rendered in one go (the user's rule, 2026-11-23): one engine for every chunk
    if (!rest.includes('--accept-mixed')) {
      console.error(`chunks come from ${engines.size} engine versions: chunk ${older.join(', ')} predate the current engine, so a look or motion fix would change across a join. Re-render each one first (one at a time):` + String.fromCharCode(10) + older.map(n => `  node tools/chunk.mjs render ${slug} ${n} --force`).join(String.fromCharCode(10)) + String.fromCharCode(10) + '(or pass --accept-mixed to join anyway)');
      process.exit(1);
    }
    console.warn(`WARNING: joining chunks from ${engines.size} engine versions (--accept-mixed): chunk ${older.join(', ')}`);
  }
  // join the silent chunk renders (same encoder settings → stream copy), then lay the full soundtrack under them
  const list = path.join(OUT, 'concat.txt');
  fs.writeFileSync(list, tm.chunks.map(c => `file '${path.join(ROOT, state[c.n].silent).replace(/\\/g, '/')}'`).join('\n'));
  const silent = path.join(OUT, 'assembled_silent.mp4');
  run('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', silent]);
  const frames = tm.chunks.reduce((a, c) => a + state[c.n].frames, 0);
  const want = Math.round(tm.chunks[tm.chunks.length - 1].end * fps) - Math.round(tm.chunks[0].start * fps);
  // --frame-slack (2026-12-26): after a deleted chunk shifts later boundaries by a fraction of a frame, old renders can sit one
  // frame either side of the new rounding; a net difference of one frame (33 ms, under lip-sync perception) is accepted
  const slack = rest.includes('--frame-slack') && Math.abs(frames - want) <= 1;
  if (slack && frames !== want) console.warn(`WARNING: chunks hold ${frames} frames, the timeline ${want} (--frame-slack: within one frame)`);
  if (frames !== want && !slack) { console.error(`chunks hold ${frames} frames but the timeline needs ${want}: the soundtrack would drift. Re-render the chunks whose frame count changed.`); process.exit(1); }
  const m = mix();
  const final = path.join(ROOT, 'final', `${title}.mp4`);
  if (fs.existsSync(final)) {
    const stamp = fs.statSync(final).mtime.toISOString().slice(0, 16).replace(/[-:]/g, '').replace('T', '-');
    fs.mkdirSync(path.join(ROOT, 'final', 'archive'), { recursive: true });
    fs.renameSync(final, path.join(ROOT, 'final', 'archive', `${slug}_${stamp}.mp4`));
  }
  run('ffmpeg', ['-v', 'error', '-y', '-i', silent, '-i', m, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-shortest', '-movflags', '+faststart', final]);
  // seam check: the last frame of every chunk next to the first frame of the next, one row per join (out/<slug>/joins.png)
  const jdir = path.join(ROOT, 'out', slug, 'joins');
  fs.rmSync(jdir, { recursive: true, force: true });
  fs.mkdirSync(jdir, { recursive: true });
  tm.chunks.slice(1).forEach((c, k) => {
    const f = Math.round(c.start * fps) - Math.round(tm.chunks[0].start * fps);
    [f - 1, f].forEach((fr, j) => run('ffmpeg', ['-v', 'error', '-y', '-ss', (fr / fps + 0.001).toFixed(4), '-i', final, '-frames:v', '1', '-vf', `scale=480:-2,drawtext=fontfile='${process.platform === 'win32' ? 'C\\:/Windows/Fonts/arialbd.ttf' : '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'}':text='${pad(c.n - 1)}|${pad(c.n)} ${j ? 'after' : 'before'}':x=8:y=8:fontsize=22:fontcolor=yellow:box=1:boxcolor=black`, path.join(jdir, `${String(k * 2 + j).padStart(3, '0')}.png`)], { quiet: true, allowFail: true }));
  });
  run('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(jdir, '%03d.png'), '-vf', 'tile=6x' + Math.ceil(tm.chunks.length / 3) + ':padding=4:color=white', '-frames:v', '1', '-update', '1', path.join(ROOT, 'out', slug, 'joins.png')], { quiet: true, allowFail: true });
  console.log(`assembled ${tm.chunks.length} chunks (${mmss(frames / fps)}) → ${path.relative(ROOT, final)}   (joins: out/${slug}/joins.png — check every seam)`);
} else {
  console.error('unknown command ' + cmd);
  process.exit(1);
}
