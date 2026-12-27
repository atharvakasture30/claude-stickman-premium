// The user's ElevenLabs voices come from a folder THEY choose (2026-11-22 rule), usually already in order:
// one generation per line or paragraph, or one file per chunk. This maps the folder onto the episode's
// chunks and builds one audio file per chunk.
//   node tools/clips.mjs voice <slug> <n> [<folder>] [--glob text] [--add <file> …]   ONE STEP: map + build chunk n + import it
//                                                                   (episode.mjs chunk: trim, level, align)
//   node tools/clips.mjs map <slug> [<folder>] [--glob ElevenLabs_2026-11-14]   transcribe (cached) + align → clips_map.md/json
//   node tools/clips.mjs build <slug> <n>                                      concatenate chunk n's clips → vo_in/chunk_NN.wav
// The folder (and --glob) is remembered per episode (voice_folder.json), so later chunks need only the number.
// Clips are taken in natural file-name order ("clip 2" before "clip 10"; ElevenLabs names start with a
// timestamp, so that is recording order). Duplicates ("… (1).mp3") are skipped. Every clip is transcribed
// and matched to the script, so a clip out of order shows up as a low match in clips_map.md.
// Each clip is trimmed of edge silence; clips are joined with a short pause (longer when the speaker changes).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const [cmd, slug, ...rest] = process.argv.slice(2);
const D = path.join(ROOT, 'public', 'episodes', slug || '');
const opt = k => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : undefined; };
// --add <file> (repeatable): voice files kept outside the folder (a missing line, a re-take); remembered like the folder
const addFiles = rest.flatMap((a, i) => (rest[i - 1] === '--add' ? [a] : []));
const AUDIO = /.(mp3|wav|m4a|ogg|flac|aac|opus)$/i;
const natural = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
// the user-defined voice folder, remembered per episode
const VF = path.join(D, 'voice_folder.json');
function voiceFolder(argFolder, argGlob) {
  const CM = path.join(D, 'clips_map.json'); // episodes mapped before the folder was remembered
  const saved = fs.existsSync(VF) ? JSON.parse(fs.readFileSync(VF, 'utf8')) : fs.existsSync(CM) ? { folder: JSON.parse(fs.readFileSync(CM, 'utf8')).folder } : {};
  const folder = argFolder || saved.folder;
  const glob = argGlob ?? (argFolder && argFolder !== saved.folder ? '' : saved.glob || '');
  if (!folder) { console.error(`no voice folder yet for ${slug}: ask the user which folder holds the ElevenLabs files, then pass it once (it is remembered)`); process.exit(1); }
  if (!fs.existsSync(folder) || !fs.statSync(folder).isDirectory()) { console.error(`voice folder not found: ${folder}`); process.exit(1); }
  if (!fs.readdirSync(folder).some(f => AUDIO.test(f))) { console.error(`no audio files in ${folder}`); process.exit(1); }
  const extra = [...new Set([...(saved.extra || []), ...addFiles.map(f => path.resolve(f))])];
  for (const f of extra) if (!fs.existsSync(f)) { console.error(`extra voice file not found: ${f}`); process.exit(1); }
  if (!fs.existsSync(VF) || folder !== saved.folder || glob !== (saved.glob || '') || extra.length !== (saved.extra || []).length) fs.writeFileSync(VF, JSON.stringify({ folder: path.resolve(folder), glob, ...(extra.length ? { extra } : {}) }, null, 1));
  return { folder: path.resolve(folder), glob, extra };
}
const sh = (c, a, o = {}) => { const r = spawnSync(c, a, { encoding: 'utf8', maxBuffer: 1 << 30, ...o }); if (r.status !== 0) { console.error(r.stderr); process.exit(1); } return r; };
const norm = s => s.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, ' ').trim();
const toks = s => norm((s || '').replace(/\[[^\]]*\]/g, ' ').replace(/-/g, ' ')).split(/\s+/).filter(Boolean);
const NUM = { 10: 'ten', 2036: 'twenty thirty six', 2026: 'twenty twenty six', 3: 'three' };
const canon = w => w.replace(/travell/g, 'travel').replace(/realis/g, 'realiz').replace(/favour/g, 'favor').replace(/flavour/g, 'flavor');

/** Whisper word timestamps for one clip, in < 20 s pieces split at pauses (one 30 s window drops words in long clips). */
async function transcribeClip(asr, full) {
  const pcm = sh('ffmpeg', ['-v', 'error', '-i', full, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], { encoding: 'buffer' }).stdout;
  const audio = new Float32Array(pcm.buffer, pcm.byteOffset, pcm.byteLength / 4);
  const dur = audio.length / 16000;
  const sd = sh('ffmpeg', ['-v', 'info', '-i', full, '-af', 'silencedetect=n=-40dB:d=0.15', '-f', 'null', '-']).stderr;
  const sil = [...sd.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)].map(m => [parseFloat(m[1]), parseFloat(m[2])]);
  const gaps = sil.map(([a, b]) => +((a + b) / 2).toFixed(3));
  // pieces of <= 12 s split at pauses: on longer pieces Whisper sometimes skips whole sentences or invents timestamps
  const cuts = [0];
  while (dur - cuts[cuts.length - 1] > 12) {
    const c0 = cuts[cuts.length - 1];
    const cand = gaps.filter(g => g > c0 + 4 && g < c0 + 12), late = gaps.filter(g => g > c0 + 4 && g < c0 + 16);
    cuts.push(cand.length ? cand[cand.length - 1] : late.length ? late[0] : c0 + 12);
  }
  cuts.push(dur);
  const asrSpan = async (t0, t1) => {
    const a = Math.max(0, Math.floor(t0 * 16000)), b = Math.min(audio.length, Math.floor(t1 * 16000));
    if (b - a < 1600) return [];
    const out = await asr(audio.slice(a, b), { return_timestamps: 'word' });
    let paren = 0; // Whisper's sound descriptions, "(electronic whirring)", are not speech
    return out.chunks.filter(c => { const o = (c.text.match(/\(/g) || []).length, cl = (c.text.match(/\)/g) || []).length; if (paren > 0 || o) { paren = Math.max(0, paren + o - cl); return false; } return true; })
      .filter(c => c.text.trim() && !/^\[.*\]$/.test(c.text.trim()))
      .map(c => ({ raw: c.text.trim(), t0: +(t0 + c.timestamp[0]).toFixed(3), t1: +(t0 + (c.timestamp[1] ?? c.timestamp[0] + 0.3)).toFixed(3) }))
      .filter(w => w.t0 <= t1 + 0.2);
  };
  let words = [];
  for (let i = 0; i < cuts.length - 1; i++) words.push(...await asrSpan(cuts[i], cuts[i + 1]));
  // retry any spoken stretch (> 1 s of sound) that came back with no words
  const voiced = (a, b) => { let v = b - a; for (const [s0, s1] of sil) v -= Math.max(0, Math.min(b, s1) - Math.max(a, s0)); return v; };
  const edges = [0, ...words.flatMap(w => [w.t0, w.t1]), dur];
  const holes = [];
  for (let i = 0; i < edges.length; i += 2) if (edges[i + 1] - edges[i] > 1.2 && voiced(edges[i], edges[i + 1]) > 0.5) holes.push([Math.max(0, edges[i] - 0.15), Math.min(dur, edges[i + 1] + 0.15)]);
  // a stubborn hole is split (at the pause nearest its middle) into smaller windows, down to ~3 s
  const fill = async (a, b) => {
    const got = await asrSpan(a, b);
    const need = voiced(a, b) * 1.3; // ~2.5 words/s of speech; accept anything near it
    if (got.length >= need || b - a < 6) return got;
    const mid = (a + b) / 2, g = gaps.filter(x => x > a + 2 && x < b - 2).sort((x, y) => Math.abs(x - mid) - Math.abs(y - mid))[0] ?? mid;
    const split = [...await fill(a, g + 0.1), ...await fill(g - 0.1, b)];
    return split.length > got.length ? split : got;
  };
  for (const [a, b] of holes) {
    const add = (await fill(a, b)).filter(w => !words.some(x => Math.abs(x.t0 - w.t0) < 0.25 && x.raw === w.raw));
    words.push(...add);
  }
  words = words.sort((x, y) => x.t0 - y.t0);
  return { dur, gaps, words, text: words.map(w => w.raw).join(' ') };
}

async function map(folderArg, globArg) {
  const { folder, glob, extra } = voiceFolder(folderArg, globArg);
  // extra files (absolute paths) come after the folder's clips; out-of-order clips are placed by their words below
  // clips_skip.json: ["<part of a file name>", …] — retakes the user replaced with a later take (2026-12-07)
  const skipF = path.join(D, 'clips_skip.json');
  const skip = fs.existsSync(skipF) ? JSON.parse(fs.readFileSync(skipF, 'utf8')) : [];
  const files = [...fs.readdirSync(folder).filter(f => AUDIO.test(f) && f.includes(glob) && !/\(\d+\)\.\w+$/.test(f) && !skip.some(k => f.includes(k))).sort(natural), ...extra];
  if (!files.length) { console.error(`no audio files in ${folder}${glob ? ` matching "${glob}"` : ''}`); process.exit(1); }
  console.log(`voice folder: ${folder}${glob ? ` (files containing "${glob}")` : ''}: ${files.length - extra.length} clips, in name order${extra.length ? ` + ${extra.length} extra file(s)` : ''}`);
  // word-timed transcripts (clips that span two chunks are cut at the boundary between their words)
  const cacheF = path.join(D, 'clips_words.json');
  const cache = fs.existsSync(cacheF) ? JSON.parse(fs.readFileSync(cacheF, 'utf8')) : {};
  let asr = null;
  for (const f of files) {
    const full = path.isAbsolute(f) ? f : path.join(folder, f);
    const key = `${f}|${fs.statSync(full).size}`;
    if (cache[key]) continue;
    if (!asr) {
      const { pipeline } = await import('@huggingface/transformers');
      asr = await pipeline('automatic-speech-recognition', 'Xenova/whisper-small.en', { dtype: 'fp32' });
    }
    cache[key] = { file: f, ...(await transcribeClip(asr, full)) };
    fs.writeFileSync(cacheF, JSON.stringify(cache));
    process.stdout.write('.');
  }
  console.log();
  const ep = JSON.parse(fs.readFileSync(path.join(D, 'episode.json'), 'utf8'));
  const chunkOf = i => { for (let k = i; k >= 0; k--) if (ep.shots[k].chunk) return ep.shots[k].chunk; return 1; };
  // script words with their chunk
  const sw = [];
  ep.shots.forEach((s, i) => toks(s.vo).forEach(w => sw.push({ w: canon(NUM[w] ? NUM[w].split(' ')[0] : w), chunk: chunkOf(i), shot: i, who: s.who || 'narrator' })));
  // each clip: find where its words best continue in the script (monotonic greedy with a window)
  let pos = 0;
  const clips = files.map(f => cache[`${f}|${fs.statSync(path.isAbsolute(f) ? f : path.join(folder, f)).size}`]);
  const res = [];
  for (const c of clips) {
    // clip tokens with their times (one Whisper word can hold two tokens: "re-whelmed")
    const ct = c.words.flatMap(w => toks(w.raw).map(tk => ({ w: canon(tk), t0: w.t0, t1: w.t1 })));
    const cw = ct.map(x => x.w);
    const run = a => {
      // matched words of the clip against the script from a (allow small skips)
      let i = a, m = 0;
      const mi = [];
      cw.forEach((w, j) => {
        let hit = -1;
        for (let k = 0; k < 3 && i + k < sw.length; k++) if (sw[i + k].w === w || (w.length > 3 && sw[i + k].w.startsWith(w.slice(0, 4)))) { hit = i + k; m++; i = i + k + 1; break; }
        // a script line the recording skipped (never recorded, 2026-12-21): resync further on where this word and the
        // next three clip words follow each other exactly
        if (hit < 0 && j + 3 < cw.length) for (let k = 3; k < 120 && i + k + 3 < sw.length; k++) {
          if (sw[i + k].w === w && sw[i + k + 1].w === cw[j + 1] && sw[i + k + 2].w === cw[j + 2] && sw[i + k + 3].w === cw[j + 3]) { hit = i + k; m++; i = i + k + 1; break; }
        }
        mi.push(hit);
      });
      return { m, end: i, mi };
    };
    let best = { score: -1, at: pos };
    for (let a = Math.max(0, pos - 5); a <= Math.min(sw.length - 1, pos + 160); a++) {
      const r = run(a);
      const score = r.m / Math.max(1, cw.length) - Math.abs(a - pos) * 0.001 - (a < pos ? 0.004 : 0); // never prefer re-matching the previous clip's last words
      if (score > best.score) best = { score, at: a, end: r.end };
    }
    let outOfOrder = false;
    if (best.score <= 0.5) {
      for (let a = 0; a < sw.length; a++) {
        const r = run(a);
        const score = r.m / Math.max(1, cw.length);
        if (score > best.score + 0.02) { best = { score, at: a, end: r.end }; outOfOrder = true; }
      }
      if (best.score <= 0.5) outOfOrder = false;
    }
    const start = best.at, end = Math.max(best.end, start + 1);
    // split the clip where its words move from one chunk to the next
    const { mi } = run(start);
    const segs = [];
    let prev = -1;
    ct.forEach((x, j) => {
      if (mi[j] < 0) return;
      const ch = sw[mi[j]].chunk;
      if (!segs.length) segs.push({ chunk: ch, t0: 0, idx: [] });
      else if (ch !== segs[segs.length - 1].chunk) {
        let cut = (ct[prev].t1 + x.t0) / 2;
        const near = (c.gaps || []).filter(g => g > ct[prev].t0 && g < x.t1).sort((p, q) => Math.abs(p - cut) - Math.abs(q - cut))[0];
        if (near != null) cut = near;
        segs[segs.length - 1].t1 = cut;
        segs.push({ chunk: ch, t0: cut, idx: [] });
      }
      segs[segs.length - 1].idx.push(mi[j]);
      prev = j;
    });
    if (!segs.length) segs.push({ chunk: sw[start]?.chunk, t0: 0, idx: [] });
    segs[segs.length - 1].t1 = c.dur;
    const whoOf = idx => { const n = {}; idx.forEach(i => { n[sw[i].who] = (n[sw[i].who] || 0) + 1; }); return Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] || 'narrator'; };
    // a one-word piece at a clip edge is a stray match ("So," matching the previous chunk's last "so"): merge it into its neighbour
    for (let k = segs.length - 1; segs.length > 1 && k >= 0; k--) {
      if (segs[k].idx.length >= 2) continue;
      if (k + 1 < segs.length) { segs[k + 1].t0 = segs[k].t0; segs[k + 1].idx.unshift(...segs[k].idx); }
      else { segs[k - 1].t1 = segs[k].t1; segs[k - 1].idx.push(...segs[k].idx); }
      segs.splice(k, 1);
    }
    // manual split points (clips_splits.json: {"<part of the file name>": [seconds, ...]}) when Whisper's word times are off
    const SPLF = path.join(D, 'clips_splits.json');
    const manual = fs.existsSync(SPLF) ? Object.entries(JSON.parse(fs.readFileSync(SPLF, 'utf8'))).find(([k]) => c.file.includes(k))?.[1] : null;
    if (manual && manual.length === segs.length - 1) manual.forEach((cut, k) => { segs[k].t1 = cut; segs[k + 1].t0 = cut; });
    const segOut = segs.map(g => ({ chunk: g.chunk, t0: +g.t0.toFixed(3), t1: +g.t1.toFixed(3), who: whoOf(g.idx), words: g.idx.length, from: g.idx.length ? Math.min(...g.idx) : start }));
    // the clip belongs to the chunk (and speaker) holding most of its words
    const mode = key => { const n = {}; for (let i = start; i < Math.min(end, sw.length); i++) n[sw[i][key]] = (n[sw[i][key]] || 0) + 1; return Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0]; };
    const chunkMain = +mode('chunk');
    res.push({ file: c.file, dur: +c.dur.toFixed(2), text: c.text, words: c.words, match: +best.score.toFixed(2), chunk: chunkMain, chunkStart: sw[start]?.chunk, chunkEnd: sw[Math.min(end, sw.length) - 1]?.chunk, who: mode('who'), from: start, to: end, segs: segOut, ...(outOfOrder ? { outOfOrder } : {}) });
    if (best.score > 0.5 && !outOfOrder) pos = end;
  }
  fs.writeFileSync(path.join(D, 'clips_map.json'), JSON.stringify({ folder, clips: res }, null, 1));
  const md = [`# Clip map (${res.length} clips → script)`, '', '| # | chunk | speaker | match | dur | clip | heard |', '|---|---|---|---|---|---|---|'];
  res.forEach((r, k) => md.push(`| ${k} | ${r.chunk}${r.segs.length > 1 ? ` (split: ${r.segs.map(g => `c${g.chunk} ${g.t0.toFixed(1)}–${g.t1.toFixed(1)}s`).join(', ')})` : ''} | ${r.who} | ${Math.round(r.match * 100)}% | ${r.dur} | ${r.file.replace(/^ElevenLabs_2026-\d\d-\d\dT/, '').replace(/_pvc.*|_pre.*/, '')} | ${r.text.replace(/\|/g, '/')} |`));
  // script coverage: words not covered by any clip
  const covered = new Array(sw.length).fill(false);
  res.filter(r => r.match > 0.5).forEach(r => { for (let i = r.from; i < r.to; i++) covered[i] = true; });
  const gaps = [];
  for (let i = 0; i < sw.length; i++) if (!covered[i]) { const j0 = i; while (i < sw.length && !covered[i]) i++; gaps.push([j0, i]); }
  if (gaps.length) {
    md.push('', '## Script not covered by any clip', '');
    gaps.forEach(([a, b]) => md.push(`- chunk ${sw[a].chunk}, shot ${sw[a].shot}: "${sw.slice(a, b).map(x => x.w).join(' ')}"`));
  }
  fs.writeFileSync(path.join(D, 'clips_map.md'), md.join('\n') + '\n');
  const weak = res.filter(r => r.match <= 0.5);
  console.log(`${res.length} clips mapped → public/episodes/${slug}/clips_map.md; ${gaps.length} uncovered script spans` +
    (weak.length ? `; ${weak.length} clips match no script line (out of order, a retake, or another episode): ${weak.map(r => r.file).slice(0, 6).join(', ')}` : ''));
}

/** Insert silences into a wav: [[atSeconds, lengthSeconds], ...] in the file's own time. */
function insertPauses(out, pauses, label) {
  if (!pauses.length) return;
  const cut = [...pauses].sort((a, b) => a[0] - b[0]);
  const segs = [];
  let last = 0;
  cut.forEach(([at, len], k) => {
    segs.push(`[0:a]atrim=${last}:${at},asetpts=PTS-STARTPTS[s${k}]`, `anullsrc=r=48000:cl=mono,atrim=0:${len}[z${k}]`);
    last = at;
  });
  segs.push(`[0:a]atrim=${last},asetpts=PTS-STARTPTS[s${cut.length}]`);
  const order = cut.map((_, k) => `[s${k}][z${k}]`).join('') + `[s${cut.length}]`;
  const tmpOut = out.replace(/\.wav$/, '_p.wav');
  sh('ffmpeg', ['-y', '-v', 'error', '-i', out, '-filter_complex', `${segs.join(';')};${order}concat=n=${cut.length * 2 + 1}:v=0:a=1[o]`, '-map', '[o]', '-ar', '48000', '-ac', '1', tmpOut]);
  fs.renameSync(tmpOut, out);
  console.log(`  ${label}: ${cut.map(([a, l]) => `${l}s at ${a.toFixed(2)}s`).join(', ')}`);
}

/**
 * After an import: a silent `hold` shot sits in the narrator's pause between two lines. When that pause is
 * shorter than the hold, the aligner starts the hold early and it cuts in over the end of the line before
 * (the overlay or gag on that word never shows). Returns the pauses to insert into the chunk audio.
 */
function holdPauses(n) {
  const ep = JSON.parse(fs.readFileSync(path.join(D, 'episode.json'), 'utf8'));
  const tm = JSON.parse(fs.readFileSync(path.join(D, 'timing.json'), 'utf8'));
  const chunkOf = i => { for (let k = i; k >= 0; k--) if (ep.shots[k].chunk) return ep.shots[k].chunk; return 1; };
  const idx = ep.shots.map((_, i) => i).filter(i => chunkOf(i) === n);
  const words = i => (tm.shots[i].spoken || tm.shots[i].words || []);
  const spoken = i => ep.shots[i].vo && words(i).length;
  const sec = tm.sections.find(x => x.file && x.file.endsWith(`/c${String(n).padStart(2, '0')}.wav`));
  if (!sec) return [];
  const wav = path.join(ROOT, 'public', sec.file);
  const sd = sh('ffmpeg', ['-v', 'info', '-i', wav, '-af', 'silencedetect=n=-40dB:d=0.12', '-f', 'null', '-']).stderr;
  const sil = [...sd.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)].map(m => [parseFloat(m[1]), parseFloat(m[2])]);
  const out = [];
  for (let k = 0; k < idx.length; k++) {
    const i = idx[k];
    if (!(ep.shots[i].hold && !ep.shots[i].vo) || !k || !spoken(idx[k - 1])) continue;
    // the run of silent holds starting here, and the next spoken shot
    let hold = 0, j = k;
    while (j < idx.length && ep.shots[idx[j]].hold && !ep.shots[idx[j]].vo) hold += ep.shots[idx[j++]].hold;
    if (j >= idx.length || !spoken(idx[j])) continue;
    const prev = idx[k - 1], next = idx[j];
    const lastW = tm.shots[prev].start + words(prev)[words(prev).length - 1][1] - sec.start;
    const nextW = tm.shots[next].start + words(next)[0][1] - sec.start;
    // the pause the narrator left: from the first silence after the last word's start to the next word
    const gap = sil.find(([a, b]) => b > lastW + 0.1 && a < nextW);
    if (!gap) continue;
    const have = Math.min(gap[1], nextW) - gap[0];
    const need = hold + 0.3; // 0.12 s cut lead before the next line + a breath after the last word
    if (need - have > 0.1) out.push([+((gap[0] + Math.min(gap[1], nextW)) / 2).toFixed(3), +(Math.ceil((need - have) * 20) / 20).toFixed(2)]);
  }
  return out;
}

function build(n, autoPauses = []) {
  const cmap = JSON.parse(fs.readFileSync(path.join(D, 'clips_map.json'), 'utf8'));
  // every clip piece that belongs to chunk n (a clip spanning two chunks is cut at the word boundary)
  const mine = cmap.clips.filter(c => c.match > 0.5).flatMap(c => (c.segs || [{ chunk: c.chunk, t0: 0, t1: c.dur, who: c.who }])
    .filter(g => g.chunk === n).map(g => ({ ...c, who: g.who, t0: g.t0, t1: g.t1, part: (c.segs || []).length > 1, at: g.from ?? c.from })))
    .sort((a, b) => a.at - b.at);
  if (!mine.length) { console.error(`no clips mapped to chunk ${n}`); process.exit(1); }
  const tmp = path.join(D, 'vo_in', `c${String(n).padStart(2, '0')}_parts`);
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.mkdirSync(tmp, { recursive: true });
  const parts = [];
  // sounds to silence (clips_mutes.json: {"<part of the file name>": [[fromSec, toSec], ...]}, in the clip's own time):
  // ElevenLabs sometimes generates a sound effect (a thud, a gunshot) inside a dialogue clip; Whisper tags it "*gunshot"
  const MF = path.join(D, 'clips_mutes.json');
  const MUTES = fs.existsSync(MF) ? JSON.parse(fs.readFileSync(MF, 'utf8')) : {};
  mine.forEach((c, k) => {
    const out = path.join(tmp, `${String(k).padStart(2, '0')}.wav`);
    const off = c.part ? c.t0 : 0;
    const mute = Object.entries(MUTES).filter(([key]) => c.file.includes(key)).flatMap(([, v]) => v)
      .map(([a, b]) => `volume=enable='between(t,${Math.max(0, a - off).toFixed(3)},${(b - off).toFixed(3)})':volume=0,`).join('');
    if (mute) console.log(`  muted in ${c.file.slice(0, 40)}…: ${Object.entries(MUTES).filter(([key]) => c.file.includes(key)).flatMap(([, v]) => v).map(([a, b]) => `${a}–${b}s`).join(', ')}`);
    // trim edge silence, 48 kHz mono
    sh('ffmpeg', ['-y', '-v', 'error', ...(c.part ? ['-ss', String(c.t0), '-to', String(c.t1)] : []), '-i', path.isAbsolute(c.file) ? c.file : path.join(cmap.folder, c.file), '-af', mute + 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse', '-ar', '48000', '-ac', '1', out]);
    parts.push(out);
    const next = mine[k + 1];
    if (next) {
      // pause: 0.45 s between narrator paragraphs, 0.6 s around a speaker change
      const gap = path.join(tmp, `${String(k).padStart(2, '0')}_gap.wav`);
      sh('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', next.who !== c.who ? '0.6' : '0.45', gap]);
      parts.push(gap);
    }
  });
  const list = path.join(tmp, 'list.txt');
  fs.writeFileSync(list, parts.map(p => `file '${p.replace(/\\/g, '/')}'`).join('\n'));
  const out = path.join(D, 'vo_in', `chunk_${String(n).padStart(2, '0')}.wav`);
  sh('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c:a', 'pcm_s16le', out]);
  // dramatic pauses (clips_pauses.json: {"<n>": [[atSeconds, lengthSeconds], ...]}, times in the joined chunk audio)
  const pf = path.join(D, 'clips_pauses.json');
  insertPauses(out, fs.existsSync(pf) ? (JSON.parse(fs.readFileSync(pf, 'utf8'))[n] || []) : [], 'pauses added');
  // automatic pauses so every silent hold beat fits between the lines around it (found after a first import)
  insertPauses(out, autoPauses, 'hold pauses added');
  console.log(`chunk ${n}: ${mine.length} clips → ${path.relative(ROOT, out)}`);
  mine.forEach(c => {
    if (!c.part) return console.log(`  ${c.who.padEnd(8)} ${c.text}`);
    const w = (c.words || []).filter(x => x.t0 >= c.t0 - 0.05 && x.t1 <= c.t1 + 0.05).map(x => x.raw).join(' ');
    console.log(`  ${c.who.padEnd(8)} [${c.t0.toFixed(2)}–${c.t1.toFixed(2)} s of ${c.file.slice(0, 40)}…] ${w}`);
  });
  return out;
}

const positional = rest.filter((a, i) => !a.startsWith('--') && rest[i - 1] !== '--glob' && rest[i - 1] !== '--add');
if (cmd === 'map') {
  await map(positional[0], opt('--glob'));
} else if (cmd === 'build') {
  build(+positional[0]);
} else if (cmd === 'voice') {
  const n = +positional[0];
  if (!n) { console.error('usage: node tools/clips.mjs voice <slug> <n> [<folder>] [--glob text]'); process.exit(1); }
  await map(positional[1], opt('--glob'));
  const importChunk = wav => {
    const r = spawnSync('node', [path.join(ROOT, 'tools', 'episode.mjs'), 'chunk', slug, String(n), wav], { stdio: 'inherit', cwd: ROOT });
    if (r.status !== 0) process.exit(r.status ?? 1);
  };
  importChunk(build(n));
  const hp = holdPauses(n);
  if (hp.length) {
    console.log(`chunk ${n}: ${hp.length} silent hold beat(s) longer than the pause in the recording; adding the missing pause and re-importing`);
    importChunk(build(n, hp));
  }
  console.log(`chunk ${n} voiced. Read the align output above (script match, UNSCRIPTED SPEECH), then: node tools/chunk.mjs render ${slug} ${n}`);
} else {
  console.error('usage: node tools/clips.mjs voice <slug> <n> [<folder>] [--glob text] | map <slug> [<folder>] [--glob text] | build <slug> <n>');
  process.exit(1);
}
