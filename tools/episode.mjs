// Episode voice pipeline.
//   node tools/episode.mjs sections <slug>          split narration into Fish TTS sections → sections.json (+ prints the calls to make)
//   node tools/episode.mjs fetch <slug> s01=<url|file>…   download a URL or copy a local audio file (ElevenLabs), trim/level it → vo/sNN.wav
//   node tools/episode.mjs align <slug>             Whisper word timing → timing.json (every cut lands on its first word)
//   node tools/episode.mjs draft <slug>             estimated timing (180 wpm) for previewing before any voice exists
//   node tools/episode.mjs script <slug>            readable script.md (speakers, timestamps) to show the user before voicing
//   node tools/episode.mjs pace <slug>              re-level/re-pace downloaded sections without new Fish calls
//   node tools/episode.mjs voiceover <slug> <audio> [--script <file>]
//        voiceover-first (GrowKaz flow): import ONE full narration file (ElevenLabs export or the user's
//        recording) as vo/s01.wav, transcribe it with word timings → transcript.json + transcript.md
//        (timestamped phrases and suggested cut points). Write episode.json from it with
//        "voice": {"id": "elevenlabs", "file": "vo/s01.wav"}; then `align` maps the shots onto that file.
//   node tools/episode.mjs chunk <slug> <n> <audio>
//        chunked delivery: import the ElevenLabs file for chunk n (shots carry "chunk": n) as vo/cNN.wav,
//        keep the narrator's pauses, then re-align. Chunks not voiced yet keep estimated timing, so
//        earlier chunks never move when a later one arrives. tools/chunk.mjs renders and assembles.
// Files live in public/episodes/<slug>/.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { spoken, norm, toks, spokenCaptions } from './spoken.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const [cmd, slug, ...rest] = process.argv.slice(2);
if (!cmd || !slug) {
  console.error('usage: node tools/episode.mjs <sections|fetch|align|draft|script|pace|voiceover> <slug> [...]');
  process.exit(1);
}
const DIR = path.join(ROOT, 'public', 'episodes', slug);
const read = f => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
const write = (f, o) => fs.writeFileSync(path.join(DIR, f), JSON.stringify(o, null, 1));
fs.mkdirSync(DIR, { recursive: true });
const hasEp = fs.existsSync(path.join(DIR, 'episode.json'));
if (!hasEp && cmd !== 'voiceover') {
  console.error(`no public/episodes/${slug}/episode.json`);
  process.exit(1);
}
const ep = hasEp ? read('episode.json') : { shots: [], voice: {} };
const FPS = ep.fps || 30;
// per-episode timing options (timing_options.json), outside episode.json so they don't change any chunk fingerprint
const TIMING_OPT = fs.existsSync(path.join(DIR, 'timing_options.json')) ? read('timing_options.json') : {};
const DEFAULT_DIRECTION = '[calm, warm storyteller, unhurried, relaxed pace, gentle pauses between sentences]'; // user found the old "energetic, quick pace" too hyper (2026-10-28)
// House voices (Fish, drama-3). Shots set `who`; episode.voices can add or override speakers.
export const HOUSE_VOICES = {
  narrator: '5c8dc6a69c0b4edfb32634db6384bf34', // Warm Storyteller (user's pick)
  male: '23c536451dd94b70b0d4ab0e8a630e1d', // "Teen": young friendly American male — boys, men (directions shift age/attitude)
  female: '933563129e564b19a115bedd57b7406a', // "Sarah" (Fish official): young natural female — girls, women
};
const MAX_CHARS = 1400;

// spoken() drops [directions] and <tags>; toks() gives the comparable words; spokenCaptions() builds the
// captions from what the recording actually says (tools/spoken.mjs)

/** Chunked delivery: a shot belongs to the last `chunk` set at or before it. */
const CHUNKED = ep.shots.some(x => x.chunk);
const chunkOf = i => { for (let k = i; k >= 0; k--) if (ep.shots[k].chunk) return ep.shots[k].chunk; return 1; };
const cid = n => `c${String(n).padStart(2, '0')}`;
function chunkSections() {
  const by = new Map();
  ep.shots.forEach((shot, i) => {
    const n = chunkOf(i);
    if (!by.has(n)) by.set(n, { id: cid(n), chunk: n, shots: [], voice_id: ep.voice.id, model: ep.voice.model || '', text: '', url: null, file: null });
    by.get(n).shots.push(i);
  });
  return [...by.values()].map(s => ({ ...s, text: s.shots.map(i => (ep.shots[i].vo || '').trim()).filter(Boolean).join(' ') }));
}

function buildSections() {
  if (CHUNKED) return chunkSections();
  const sections = [];
  let cur = null, breakNext = false, lastWho = null;
  // Every speaker change starts a new single-speaker section by default: Fish's multi-speaker calls
  // come back slow (~135 wpm) and the 1.22× catch-up stretch sounds rushed. voice.mixSpeakers: true
  // restores the old one-call-per-section behaviour.
  const split = !ep.voice.mixSpeakers;
  ep.shots.forEach((shot, i) => {
    const text = spoken(shot.vo);
    if (!text) {
      breakNext = true;
      return;
    }
    const who = shot.who || 'narrator';
    if (split && who !== lastWho) breakNext = true;
    lastWho = who;
    if (!cur || breakNext || cur.chars + shot.vo.length > MAX_CHARS) {
      cur = { id: `s${String(sections.length + 1).padStart(2, '0')}`, shots: [], parts: [], chars: 0 };
      sections.push(cur);
      breakNext = false;
    }
    cur.shots.push(i);
    cur.parts.push({ who, text: shot.vo.trim() });
    cur.chars += shot.vo.length + 1;
    if (shot.hold > 0) breakNext = true;
  });
  const voices = { ...HOUSE_VOICES, narrator: ep.voice.id, ...(ep.voices || {}) };
  const direction = ep.voice.direction || DEFAULT_DIRECTION;
  return sections.map(s => {
    const whos = [...new Set(s.parts.map(p => p.who))];
    let text;
    if (whos.length === 1) {
      // the house direction is the narrator's; other speakers carry their own [direction]
      text = (s.parts[0].text.startsWith('[') || whos[0] !== 'narrator' ? '' : direction + ' ') + s.parts.map(p => p.text).join(' ');
    } else {
      // multi-speaker call: <|speaker:N|> turns, narrator keeps the house direction
      let last = null;
      text = s.parts.map(p => {
        const idx = whos.indexOf(p.who);
        const head = p.who !== last ? `<|speaker:${idx}|>` + (p.who === 'narrator' && !p.text.startsWith('[') ? direction + ' ' : '') : ' ';
        last = p.who;
        return head + p.text;
      }).join('');
    }
    return { id: s.id, shots: s.shots, voice_id: whos.length === 1 ? voices[whos[0]] : whos.map(w => voices[w]), model: ep.voice.model || 'drama-3', text, url: null, file: null };
  });
}

function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 30, ...opts });
  if (r.status !== 0) {
    console.error(r.stderr);
    process.exit(1);
  }
  return r;
}

async function download(url, out) {
  // Local audio (ElevenLabs MCP output or files the user supplies): copy instead of downloading.
  if (!/^https?:\/\//i.test(url)) {
    const src = url.replace(/^file:\/\/\/?/i, '');
    if (!fs.existsSync(src)) throw new Error('audio file not found: ' + src);
    fs.copyFileSync(src, out);
    return;
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download failed ${res.status} ${url}`);
  fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()));
}

function processVoice(src, dst, tempoOverride) {
  const tempo = tempoOverride ?? ep.voice.tempo ?? 1.0;
  const maxPause = ep.voice.maxPause ?? 0.45;
  const af = [
    'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03',
    'areverse', 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06', 'areverse',
    `silenceremove=stop_periods=-1:stop_duration=${maxPause}:stop_threshold=-42dB:stop_silence=${maxPause}`,
    ...(tempo !== 1 ? [`atempo=${tempo}`] : []),
    'loudnorm=I=-16:TP=-1.5:LRA=9',
    'afade=t=in:d=0.01',
  ].join(',');
  sh('ffmpeg', ['-y', '-v', 'error', '-i', src, '-af', af, '-ar', '48000', '-ac', '1', dst]);
}

/** Keep narration pace consistent: measure the section, then time-stretch (pitch kept) toward targetWpm,
 *  both ways but only gently (voice.tempoRange, default ±10%: bigger stretches sound rushed or dragged).
 *  Short lines (< 12 words, e.g. "Dude.") are left as read. */
function pace(s) {
  const mp3 = path.join(DIR, 'vo', `${s.id}.mp3`), wav = path.join(DIR, 'vo', `${s.id}.wav`);
  processVoice(mp3, wav, 1.0);
  const words = toks(s.text).length;
  const wpm = words / (durOf(wav) / 60);
  const target = ep.voice.targetWpm ?? 175;
  const [lo, hi] = ep.voice.tempoRange ?? [0.9, 1.1];
  const tempo = ep.voice.tempo ?? (words < 12 ? 1 : Math.min(hi, Math.max(lo, target / wpm)));
  if (Math.abs(tempo - 1) > 0.005) processVoice(mp3, wav, tempo);
  s.tempo = +tempo.toFixed(3);
  console.log(`${s.id}: ${durOf(wav).toFixed(2)} s  (${wpm.toFixed(0)} wpm read → ×${tempo.toFixed(2)} → ${(wpm * tempo).toFixed(0)} wpm)`);
}

const durOf = f => parseFloat(sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', f]).stdout);

/**
 * Whisper word timestamps for one wav, transcribed in <= 12 s pieces split at pauses (longer pieces drop whole
 * sentences now and then), then every spoken stretch that came back empty is retried in smaller windows.
 */
async function transcribe(asr, wav) {
  const pcm = sh('ffmpeg', ['-v', 'error', '-i', wav, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], { encoding: 'buffer' }).stdout;
  const audio = new Float32Array(pcm.buffer, pcm.byteOffset, pcm.byteLength / 4);
  const dur = audio.length / 16000;
  const sd = sh('ffmpeg', ['-v', 'info', '-i', wav, '-af', 'silencedetect=n=-40dB:d=0.15', '-f', 'null', '-']).stderr;
  const sil = [...sd.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)].map(m => [parseFloat(m[1]), parseFloat(m[2])]);
  const gaps = sil.map(([a, b]) => (a + b) / 2);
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
    const ws = [];
    let paren = 0; // Whisper's sound descriptions, "(electronic whirring)" / "[music]", are not speech
    for (const c of out.chunks) {
      if (/^\s*\[.*\]\s*$/.test(c.text)) continue;
      const opens = (c.text.match(/\(/g) || []).length, closes = (c.text.match(/\)/g) || []).length;
      if (paren > 0 || opens) { paren += opens - closes; if (paren < 0) paren = 0; continue; }
      const w = numbersToWords(norm(c.text.replace(/,(?=\d{3})/g, '')));
      if (w) ws.push({ w, raw: c.text.trim(), t0: t0 + c.timestamp[0], t1: t0 + (c.timestamp[1] ?? c.timestamp[0] + 0.3) });
    }
    return ws.filter(x => x.t0 <= t1 + 0.2);
  };
  let words = [];
  for (let i = 0; i < cuts.length - 1; i++) words.push(...await asrSpan(cuts[i], cuts[i + 1]));
  const voiced = (a, b) => { let v = b - a; for (const [s0, s1] of sil) v -= Math.max(0, Math.min(b, s1) - Math.max(a, s0)); return v; };
  const fill = async (a, b) => {
    const got = await asrSpan(a, b);
    if (got.length >= voiced(a, b) * 1.3) return got;
    if (b - a < 6) {
      // short stretch: try each run of sound between pauses on its own (Whisper drops a lone "Hey" in a longer window)
      const pts = [a, ...sil.filter(([s0, s1]) => s0 > a && s1 < b).flatMap(([s0, s1]) => [s0, s1]), b];
      let parts = [];
      for (let k = 0; k < pts.length; k += 2) {
        if (pts[k + 1] - pts[k] <= 0.25) continue;
        const s0 = Math.max(0, pts[k] - 0.1), s1 = Math.min(dur, pts[k + 1] + 0.1);
        let ws = await asrSpan(s0, s1);
        if (!ws.length) {
          // word timestamps sometimes come back empty on a lone short word: take the plain text, spread over the sound
          const out = await asr(audio.slice(Math.floor(s0 * 16000), Math.floor(s1 * 16000)));
          const toks0 = (out.text || '').replace(/\([^)]*\)|\[[^\]]*\]/g, ' ').trim().split(/\s+/).filter(Boolean);
          const a0 = pts[k], step = (pts[k + 1] - pts[k]) / Math.max(1, toks0.length);
          ws = toks0.map((raw, j) => ({ w: numbersToWords(norm(raw)), raw, t0: a0 + j * step, t1: a0 + (j + 1) * step })).filter(x => x.w);
        }
        parts.push(...ws);
      }
      return parts.length > got.length ? parts : got;
    }
    const mid = (a + b) / 2, g = gaps.filter(x => x > a + 2 && x < b - 2).sort((x, y) => Math.abs(x - mid) - Math.abs(y - mid))[0] ?? mid;
    const split = [...await fill(a, g + 0.1), ...await fill(g - 0.1, b)];
    return split.length > got.length ? split : got;
  };
  // a word's raw end can stretch over a whole pause ("Alex." to 4.0 s over a silent gap and a skipped "Hey"): end it at the
  // first pause after it starts, so the gap shows up
  const endAtPause = w => { const g = sil.find(([s0]) => s0 > w.t0 + 0.05 && s0 < w.t1); return g ? g[0] : w.t1; };
  // two rounds: a big skipped stretch is refilled first, then any word still missing inside it (a lone "Hey")
  for (let round = 0; round < 2; round++) {
  words.sort((x, y) => x.t0 - y.t0);
  const edges = [0, ...words.flatMap(w => [w.t0, endAtPause(w)]), dur];
  for (let i = 0; i < edges.length; i += 2) {
    const a = edges[i], b = edges[i + 1];
    if (b - a > 1.2 && voiced(a, b) > 0.5) { // a skipped short word ("Hey") leaves ~1 s of sound with no words
      const add = (await fill(Math.max(0, a + 0.02), Math.min(dur, b - 0.02))).filter(w => !words.some(x => x.w === w.w && (Math.abs(x.t0 - w.t0) < 0.25 || (w.t0 < x.t1 && x.t0 < w.t1)))); // the same word overlapping in time = a duplicate
      words.push(...add);
    }
  }
  }
  words = words.sort((x, y) => x.t0 - y.t0);
  return { words, dur };
}

/** Whisper writes "365" / "10x" / "1,500"; the script usually spells them out. */
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function say(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
  if (n < 1000) return ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' and ' + say(n % 100) : '');
  for (const [v, w] of [[1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']]) if (n >= v) return say(Math.floor(n / v)) + ' ' + w + (n % v ? ' ' + say(n % v) : '');
  return String(n);
}
function numbersToWords(s) {
  return s.replace(/\b(\d+)(x)?\b/g, (_, d, x) => (d.length > 12 ? d : say(parseInt(d, 10))) + (x ? ' times' : ''));
}

/** Edit-distance alignment of script words to heard words → time of every script word. */
function alignWords(scriptWords, heard, dur) {
  const hw0 = heard.flatMap(h => h.w.split(/\s+/).map(w => ({ ...h, w })));
  // Whisper splits compounds the script writes as one word ("dodge balls" → dodgeballs): merge them back,
  // or the whole stretch after them can slip out of alignment
  const sset = new Set(scriptWords), hw = [];
  for (let j = 0; j < hw0.length; j++) {
    const pair = j + 1 < hw0.length ? hw0[j].w + hw0[j + 1].w : '';
    if (pair && sset.has(pair) && !sset.has(hw0[j].w)) { hw.push({ ...hw0[j], w: pair }); j++; }
    else hw.push(hw0[j]);
  }
  const n = scriptWords.length, m = hw.length;
  const D = Array.from({ length: n + 1 }, () => new Float64Array(m + 1)); // float64: 0.4 near-match costs must compare exactly in the traceback
  for (let i = 0; i <= n; i++) D[i][0] = i;
  for (let j = 0; j <= m; j++) D[0][j] = j;
  const sub = (a, b) => (a === b ? 0 : a.slice(0, 3) === b.slice(0, 3) ? 0.4 : 1);
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++)
    D[i][j] = Math.min(D[i - 1][j - 1] + sub(scriptWords[i - 1], hw[j - 1].w), D[i - 1][j] + 1, D[i][j - 1] + 1);
  const match = new Array(n).fill(-1);
  for (let i = n, j = m; i > 0 && j > 0;) {
    if (Math.abs(D[i][j] - (D[i - 1][j - 1] + sub(scriptWords[i - 1], hw[j - 1].w))) < 1e-9) { match[i - 1] = j - 1; i--; j--; }
    else if (Math.abs(D[i][j] - (D[i - 1][j] + 1)) < 1e-9) i--;
    else j--;
  }
  const T = scriptWords.map((_, i) => (match[i] >= 0 ? hw[match[i]].t0 : null));
  for (let i = 0; i < n; i++) if (T[i] === null) {
    let a = i - 1; while (a >= 0 && T[a] === null) a--;
    let b = i + 1; while (b < n && T[b] === null) b++;
    const ta = a >= 0 ? T[a] : 0, tb = b < n ? T[b] : dur;
    T[i] = ta + ((tb - ta) * (i - a)) / (b - a);
  }
  // heard speech the script doesn't have (an extra line in the recording, e.g. a character's "WHAT?!"):
  // runs of 2+ unmatched heard words, or one shouted word, become their own shot or the cut lands mid-line
  const used = new Set(match.filter(j => j >= 0)), extra = [];
  for (let j = 0; j < m;) {
    if (used.has(j)) { j++; continue; }
    let k = j; while (k < m && !used.has(k)) k++;
    const isolated = k - j === 1 && (j === 0 || hw[j].t0 - hw[j - 1].t0 > 0.6) && (k >= m || hw[k].t0 - hw[j].t0 > 0.6); // a lone exclamation between pauses
    const NUM = /^(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|and|oh|point|percent|\d+)$/;
    const numbers = hw.slice(j, k).every(h => NUM.test(h.w)); // a spelled-out number the script wrote as digits ("2036")
    if ((k - j >= 2 || isolated) && !numbers) extra.push({ t: hw[j].t0, text: hw.slice(j, k).map(h => h.w).join(' ') });
    j = k;
  }
  return { T, unmatched: scriptWords.filter((_, i) => match[i] < 0), extra, match, hw };
}

/** Lay shots and sections on the timeline. sectionDur[s] = audio length; shotOffset[i] = first-word time within its section. */
// legacyBeatHold: true keeps the old layout for every chunk; with legacyBeatHoldBefore: n only chunks numbered below n
// (gamer-crush 2026-12-07: chunks 1–99 were rendered with it; chunk 100 ends on a silent beat that needs its full hold)
const legacyHold = s => !!TIMING_OPT.legacyBeatHold && (TIMING_OPT.legacyBeatHoldBefore == null || (parseInt(String(s.id).replace(/\D/g, ''), 10) || 0) < TIMING_OPT.legacyBeatHoldBefore);
function layout(sections, sectionDur, shotOffset) {
  const LEAD = 0.12; // cut this much before the shot's first word
  const shots = ep.shots.map(() => ({ start: 0, dur: 0, section: null }));
  const secOf = {};
  sections.forEach((s, k) => s.shots.forEach(i => (secOf[i] = k)));
  const secStart = [];
  let cursor = 0.3;
  ep.shots.forEach((shot, i) => {
    const k = secOf[i];
    if (k === undefined) {
      shots[i] = { start: cursor, dur: shot.hold || 1.5, section: null };
      cursor += shots[i].dur;
      return;
    }
    const s = sections[k];
    const firstInSec = s.shots[0] === i;
    // silent beats before the section's first line have negative offsets: the audio starts after them
    if (firstInSec) secStart[k] = cursor + 0.15 + Math.max(0, -Math.min(0, ...s.shots.map(x => shotOffset[x] ?? 0)));
    const isBeat = !shot.vo;
    const start = firstInSec ? cursor : Math.max(shots[i - 1].start + (isBeat ? 0.3 : 0.5), secStart[k] + shotOffset[i] - (isBeat ? 0 : LEAD));
    shots[i] = { start, dur: 0, section: k };
    // a section that ends on silent beats runs until the LAST beat has its full hold (2026-12-04, mom-hires-girl c1:
    // a card + a beat after the last line overran the audio end, and the closing beat got a negative length)
    // an episode whose chunks were rendered before that fix can keep the old layout (timing_options.json {"legacyBeatHold": true},
    // gamer-crush: the fix moved chunk 11/17/18/20/33 ends by ~3 frames and staled 60 approved chunks)
    if (s.shots[s.shots.length - 1] === i) cursor = Math.max(secStart[k] + sectionDur[k] + Math.max(shot.hold || 0, 0.3), isBeat && !legacyHold(s) ? start + (shot.hold || 1.2) : 0);
    else cursor = start;
  });
  // snap cuts to frame boundaries first, so start + dur of one shot is exactly the next start (no black frame)
  const snap = s => Math.round(s * FPS) / FPS;
  shots.forEach(s => (s.start = snap(s.start)));
  ep.shots.forEach((_, i) => {
    const next = i + 1 < shots.length ? shots[i + 1].start : snap(cursor + 0.4);
    shots[i].dur = +(next - shots[i].start).toFixed(4);
    shots[i].start = +shots[i].start.toFixed(4);
  });
  const total = +(shots[shots.length - 1].start + shots[shots.length - 1].dur).toFixed(3);
  return { fps: FPS, total, shots, sections: sections.map((s, k) => ({ file: `episodes/${slug}/vo/${s.id}.wav`, start: +(secStart[k] ?? 0).toFixed(3), dur: +sectionDur[k].toFixed(3) })) };
}

if (cmd === 'sections') {
  const secs = buildSections();
  const old = fs.existsSync(path.join(DIR, 'sections.json')) ? read('sections.json') : [];
  // keep downloaded audio for sections whose text didn't change
  secs.forEach(s => {
    const o = old.find(x => x.id === s.id && x.text === s.text);
    if (o) Object.assign(s, { url: o.url, file: o.file });
  });
  write('sections.json', secs);
  const bytes = secs.reduce((a, s) => a + Buffer.byteLength(s.text), 0);
  console.log(`${secs.length} sections, ${bytes} bytes (~${bytes} Fish credits), ${ep.shots.length} shots`);
  secs.forEach(s => console.log(`${s.id}  shots ${s.shots[0]}–${s.shots[s.shots.length - 1]}  ${Buffer.byteLength(s.text)} B  ${s.url ? 'HAS AUDIO' : 'needs TTS'}`));
} else if (cmd === 'fetch') {
  const secs = read('sections.json');
  fs.mkdirSync(path.join(DIR, 'vo'), { recursive: true });
  for (const arg of rest) {
    const [id, url] = arg.split(/=(.+)/);
    const s = secs.find(x => x.id === id);
    if (!s) throw new Error('unknown section ' + id);
    const mp3 = path.join(DIR, 'vo', `${id}.mp3`), wav = path.join(DIR, 'vo', `${id}.wav`);
    await download(url, mp3);
    Object.assign(s, { url, file: `vo/${id}.wav` });
    pace(s);
  }
  write('sections.json', secs);
} else if (cmd === 'pace') {
  // re-level and re-pace already-downloaded sections (no new Fish calls)
  const secs = read('sections.json');
  secs.filter(s => s.file && fs.existsSync(path.join(DIR, 'vo', `${s.id}.mp3`))).forEach(pace);
  write('sections.json', secs);
} else if (cmd === 'chunk') {
  if (!CHUNKED) {
    console.error('this episode is not chunked: put "chunk": 1, 2, … on the first shot of each chunk in episode.json');
    process.exit(1);
  }
  const n = +rest[0], src = rest[1];
  const secs = mergedChunkSections();
  const s = secs.find(x => x.chunk === n);
  if (!s || !src || !fs.existsSync(src)) {
    console.error(`usage: node tools/episode.mjs chunk <slug> <n> <audio file>   (chunks: ${secs.map(x => x.chunk).join(', ')})`);
    process.exit(1);
  }
  fs.mkdirSync(path.join(DIR, 'vo'), { recursive: true });
  // like voiceover: trim the ends, level to -16 LUFS, keep the narrator's own pauses (no re-pacing)
  const af = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,areverse,loudnorm=I=-16:TP=-1.5:LRA=9';
  sh('ffmpeg', ['-y', '-v', 'error', '-i', src, '-af', af, '-ar', '48000', '-ac', '1', path.join(DIR, 'vo', `${s.id}.wav`)]);
  Object.assign(s, { url: path.resolve(src), file: `vo/${s.id}.wav`, voicedText: s.text });
  write('sections.json', secs);
  console.log(`chunk ${n}: imported ${path.basename(src)} → vo/${s.id}.wav (${durOf(path.join(DIR, s.file)).toFixed(2)} s)`);
  await align();
} else if (cmd === 'align') {
  await align();
} else if (cmd === 'voiceover') {
  const src = rest.find(a => !a.startsWith('--') && rest[rest.indexOf(a) - 1] !== '--script');
  const si = rest.indexOf('--script'), scriptFile = si >= 0 ? rest[si + 1] : null;
  if (!src || !fs.existsSync(src)) {
    console.error('usage: node tools/episode.mjs voiceover <slug> <audio file> [--script <script.txt>]');
    process.exit(1);
  }
  fs.mkdirSync(path.join(DIR, 'vo'), { recursive: true });
  const wav = path.join(DIR, 'vo', 's01.wav');
  // trim the ends and level to -16 LUFS, but keep the narrator's own pauses (the timeline is built on them)
  const af = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,areverse,loudnorm=I=-16:TP=-1.5:LRA=9';
  sh('ffmpeg', ['-y', '-v', 'error', '-i', src, '-af', af, '-ar', '48000', '-ac', '1', wav]);
  const { pipeline } = await import('@huggingface/transformers');
  const asr = await pipeline('automatic-speech-recognition', 'Xenova/whisper-small.en', { dtype: 'fp32' });
  const { words, dur } = await transcribe(asr, wav);
  // phrases: break on pauses ≥ 0.3 s or every ~14 words
  const phrases = [];
  let cur = null;
  words.forEach((w, k) => {
    const gap = k ? w.t0 - words[k - 1].t1 : 0;
    if (!cur || gap >= 0.3 || cur.words.length >= 14) phrases.push(cur = { t0: w.t0, t1: w.t1, words: [] });
    cur.words.push(w.w);
    cur.t1 = w.t1;
  });
  // suggested cuts (GrowKaz pacing): phrase boundaries, shots of ~2.5–4.5 s
  const cuts = [];
  let a = phrases[0]?.t0 ?? 0, txt = [];
  phrases.forEach((p, k) => {
    txt.push(...p.words);
    const next = phrases[k + 1];
    if (!next || p.t1 - a >= 2.5 && (next.t1 - a > 4.5 || next.t0 - p.t1 >= 0.3)) {
      cuts.push({ start: +a.toFixed(2), end: +p.t1.toFixed(2), text: txt.join(' ') });
      if (next) a = next.t0;
      txt = [];
    }
  });
  const mmss = x => `${String(Math.floor(x / 60)).padStart(2, '0')}:${(x % 60).toFixed(1).padStart(4, '0')}`;
  const NL = String.fromCharCode(10);
  write('transcript.json', { source: path.basename(src), dur: +dur.toFixed(3), words: words.map(w => ({ w: w.w, t0: +w.t0.toFixed(3), t1: +w.t1.toFixed(3) })), phrases: phrases.map(p => ({ t0: +p.t0.toFixed(2), t1: +p.t1.toFixed(2), text: p.words.join(' ') })), cuts });
  let md = `# Transcript: ${path.basename(src)} (${mmss(dur)}, ${words.length} words, ${(words.length / (dur / 60)).toFixed(0)} wpm)

## Phrases

`;
  md += phrases.map(p => `[${mmss(p.t0)}] ${p.words.join(' ')}`).join(NL);
  md += `

## Suggested shots (${cuts.length}, median ${(cuts.map(c => c.end - c.start).sort((x, y) => x - y)[cuts.length >> 1] || 0).toFixed(1)} s)

`;
  md += cuts.map((c, k) => `${String(k).padStart(3)}  ${mmss(c.start)}–${mmss(c.end)}  ${c.text}`).join(NL) + NL;
  if (scriptFile) {
    // the user's script keeps the exact wording; check it matches the audio (GrowKaz wants ≥ 90%)
    const sw = toks(fs.readFileSync(scriptFile, 'utf8'));
    fs.copyFileSync(scriptFile, path.join(DIR, 'script_input.txt'));
    const { unmatched } = alignWords(sw, words, dur);
    const pct = 100 * (1 - unmatched.length / Math.max(1, sw.length));
    md += `
## Script match: ${pct.toFixed(1)}% of ${sw.length} script words found in the audio${pct < 90 ? ' — BELOW 90%: the script and the audio differ' : ''}
`;
    console.log(`script match ${pct.toFixed(1)}%` + (pct < 90 ? ' (below 90%: script and audio differ)' : ''));
  }
  fs.writeFileSync(path.join(DIR, 'transcript.md'), md);
  console.log(`voiceover: ${mmss(dur)}, ${words.length} words, ${phrases.length} phrases, ${cuts.length} suggested shots → public/episodes/${slug}/transcript.md`);
  console.log(`next: write episode.json (vo text in order = the transcript/script), "voice": {"id": "elevenlabs", "file": "vo/s01.wav"}, then align`);
} else if (cmd === 'draft') {
  const secs = buildSections();
  const WPS = 3.0;
  // silent beats (hold, no vo) inside a section keep their length in the draft (2026-12-03: they were squashed to ~0.5 s)
  const est = i => toks(ep.shots[i].vo).length / WPS + 0.15 + (ep.shots[i].vo ? 0 : ep.shots[i].hold || 1.2);
  const sectionDur = secs.map(s => s.shots.reduce((a, i) => a + est(i), 0));
  const shotOffset = {};
  secs.forEach(s => {
    let acc = 0;
    s.shots.forEach(i => { shotOffset[i] = acc; acc += est(i); });
  });
  const timing = layout(secs, sectionDur, shotOffset);
  timing.draft = true;
  attachWords(timing, secs, secs.map(sec => {
    const out = [];
    sec.shots.forEach(i => { let acc = shotOffset[i]; toks(ep.shots[i].vo).forEach(w => { out.push({ w, t: acc, shot: i }); acc += 1 / WPS; }); });
    return out;
  }));
  write('timing.json', timing);
  report(timing);
} else if (cmd === 'script') {
  // readable script for review: one line per shot, speaker names from the cast, times from timing.json
  const tm = fs.existsSync(path.join(DIR, 'timing.json')) ? read('timing.json') : null;
  const castNames = { ...(ep.cast || {}) };
  const out = [`# ${ep.title}`, '', tm ? `${tm.draft ? 'Draft timing' : 'Voiced timing'}: ${Math.floor(tm.total / 60)}:${String(Math.round(tm.total % 60)).padStart(2, '0')}` : '', ''];
  ep.shots.forEach((shot, i) => {
    if (!shot.vo) return;
    const talker = (shot.actors || []).find(a => a.talk);
    const name = shot.who ? (talker ? (castNames[talker.id]?.name || talker.id) : shot.who).toUpperCase() : talker?.id === 'hero' ? 'YOU' : null;
    const line = shot.vo.replace(new RegExp('^' + (ep.voice.direction || DEFAULT_DIRECTION).replace(/[[\]()]/g, '\\$&') + '\\s*'), '').replace(/\[([^\]]*)\]/g, '*[$1]*').trim();
    const ts = tm ? `\`${Math.floor(tm.shots[i].start / 60)}:${String(Math.floor(tm.shots[i].start % 60)).padStart(2, '0')}\` ` : '';
    out.push(name ? `${ts}> **${name}:** ${line}` : `${ts}${line}`, '');
  });
  fs.writeFileSync(path.join(DIR, 'script.md'), out.join('\n'));
  console.log(`script.md: ${ep.shots.filter(s => s.vo).length} lines`);
} else {
  console.error('unknown command ' + cmd);
  process.exit(1);
}

/** Per-shot word list [word, seconds-into-shot] so specs can cue effects on words ("@blink#2+0.1"). */
function attachWords(timing, secs, wordsPerSection) {
  secs.forEach((sec, k) => {
    const s0 = timing.sections[k].start;
    for (const w of wordsPerSection[k]) {
      const sh = timing.shots[w.shot];
      (sh.words ||= []).push([w.w, +(s0 + w.t - sh.start).toFixed(3)]);
    }
  });
}

function report(timing) {
  const short = timing.shots.map((s, i) => [i, s.dur]).filter(([, d]) => d < 0.8);
  console.log(`total ${timing.total.toFixed(1)} s (${(timing.total / 60).toFixed(2)} min), ${timing.shots.length} shots, avg ${(timing.total / timing.shots.length).toFixed(2)} s/shot`);
  if (short.length) console.log('very short shots (merge or extend): ' + short.map(([i, d]) => `#${i} ${d}s`).join(', '));
}

/** Whisper alignment → timing.json (all modes). */
async function align() {
  // single-file mode (voiceover-first): one section holding every shot, read from voice.file
  if (ep.voice.file && !CHUNKED) {
    const one = { id: 's01', shots: ep.shots.map((_, i) => i), voice_id: ep.voice.id, model: ep.voice.model || '', text: ep.shots.map(x => spoken(x.vo)).filter(Boolean).join(' '), url: null, file: ep.voice.file };
    if (ep.voice.file !== 'vo/s01.wav') fs.copyFileSync(path.join(DIR, ep.voice.file), path.join(DIR, 'vo', 's01.wav'));
    one.file = 'vo/s01.wav';
    write('sections.json', [one]);
  }
  const secs = CHUNKED ? mergedChunkSections() : read('sections.json');
  if (CHUNKED) write('sections.json', secs);
  const missing = secs.filter(s => !s.file || !fs.existsSync(path.join(DIR, s.file)));
  if (missing.length && !CHUNKED) {
    console.error('sections without audio: ' + missing.map(s => s.id).join(' '));
    process.exit(1);
  }
  // Whisper loads only when something actually needs transcribing (cached chunks don't)
  let model = null;
  const asr = async (...a) => {
    if (!model) {
      const { pipeline } = await import('@huggingface/transformers');
      model = await pipeline('automatic-speech-recognition', 'Xenova/whisper-small.en', { dtype: 'fp32' });
    }
    return model(...a);
  };
  const sectionDur = [], shotOffset = {}, allWords = [], spokenCaps = [], capDiffs = [];
  // a Whisper mishearing the captions must not show: "captionFixes": {"markus": "Marcus"} (heard → shown)
  const fixes = Object.fromEntries(Object.entries(ep.captionFixes || {}).map(([k, v]) => [norm(k), v]));
  for (const [k, s] of secs.entries()) {
    const sw = [], owner = [];
    s.shots.forEach(i => toks(ep.shots[i].vo).forEach(w => { sw.push(w); owner.push(i); }));
    if (missing.includes(s)) {
      // chunk not voiced yet: estimated timing (calm narrator ~2.6 words/s), so cues resolve and later chunks have a place
      const WPS = 2.6;
      let acc = 0;
      s.shots.forEach(i => { shotOffset[i] = acc; acc += toks(ep.shots[i].vo).length / WPS + (ep.shots[i].vo ? 0.25 : ep.shots[i].hold || 1.2); });
      sectionDur[k] = Math.max(0.5, acc);
      allWords.push({ section: s.id, estimated: true, words: sw.map((w, j) => ({ w, t: +(shotOffset[owner[j]] + (j - owner.indexOf(owner[j])) / WPS).toFixed(3), shot: owner[j] })) });
      console.log(`${s.id}: not voiced yet, estimated ${sectionDur[k].toFixed(1)} s, ${sw.length} words`);
      continue;
    }
    const wav = path.join(DIR, s.file);
    const tr = snapToSound(CHUNKED ? await transcribeCached(asr, wav) : await transcribe(asr, wav), wav);
    // multi-word fixes first ("re whelmed": "rewound": Whisper split one word into two)
    const heardW = tr.words.slice();
    // fixes for this chunk only, written on one of its shots: "captionFixes": {"am i": ""} (a breath heard as "Am I" here,
    // while "Why am I like this?" elsewhere is real). Kept on the shot so the other chunks' renders stay current.
    const secFixes = Object.fromEntries(s.shots.flatMap(i => Object.entries(ep.shots[i].captionFixes || {})).map(([k, v]) => [norm(k), v]));
    const allFixes = { ...fixes, ...secFixes };
    for (const [k, v] of Object.entries(allFixes)) {
      const ks = k.split(/\s+/);
      if (ks.length < 2) continue;
      for (let i = 0; i + ks.length <= heardW.length; i++) if (ks.every((x, j) => heardW[i + j].w === x)) {
        if (v === '') { heardW.splice(i, ks.length); i--; continue; } // "" drops the misheard words
        heardW.splice(i, ks.length, { ...heardW[i], w: norm(v), raw: v + ((heardW[i + ks.length - 1].raw.match(/[.,!?…]+$/) || [''])[0]), t1: heardW[i + ks.length - 1].t1 });
      }
    }
    // a fix to "" drops a word Whisper invented (a retry hearing the tail of a drawn-out word: "refrigerator… curator")
    const dur = tr.dur, words = heardW.filter(h => allFixes[h.w] !== '').map(h => (allFixes[h.w] ? { ...h, w: norm(allFixes[h.w]), raw: allFixes[h.w] } : h));
    sectionDur[k] = durOf(wav);
    const { T, unmatched, extra, match, hw } = alignWords(sw, words, dur);
    s.shots.forEach(i => (shotOffset[i] = T[owner.indexOf(i)]));
    for (const x of extra) {
      const host = s.shots.filter(i => shotOffset[i] !== undefined && shotOffset[i] <= x.t).pop();
      console.log(`  UNSCRIPTED SPEECH in ${s.id} at ${x.t.toFixed(2)} s (inside shot ${host} ${ep.shots[host]?.id ?? ''}): "${x.text}". Add it to the shot list as its own shot (who: the speaker, camera on them), then re-run align.`);
    }
    // silent beats (shots with no narration): they must sit in SILENCE, never over a line
    //  - before the section's first line: the section's audio starts later (layout adds the lead), offsets are negative
    //  - between lines: start once the previous line's sound has ended, as late as the next line allows
    //  - after the last line: right after it ends (the section runs on by the holds)
    const sdS = sh('ffmpeg', ['-v', 'info', '-i', wav, '-af', 'silencedetect=n=-40dB:d=0.12', '-f', 'null', '-']).stderr;
    const silS = [...sdS.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)].map(m => [parseFloat(m[1]), parseFloat(m[2])]);
    const lineEnd = i => {
      const ts = sw.map((_, j) => j).filter(j => owner[j] === i).map(j => T[j]).filter(x => x !== undefined);
      if (!ts.length) return undefined;
      const last = Math.max(...ts);
      const g = silS.find(([a]) => a > last + 0.05);
      return g ? g[0] : Math.min(dur, last + 0.5);
    };
    const holdOf = i => ep.shots[i].hold || 1.2;
    const lead = [];
    for (const i of s.shots) { if (shotOffset[i] !== undefined) break; lead.push(i); }
    let acc = -lead.reduce((a, i) => a + holdOf(i), 0);
    for (const i of lead) { shotOffset[i] = acc; acc += holdOf(i); }
    s.shots.forEach((i, j) => {
      if (shotOffset[i] !== undefined) return;
      // the run of silent beats starting here
      let r = j; const run = [];
      while (r < s.shots.length && shotOffset[s.shots[r]] === undefined) run.push(s.shots[r++]);
      const prevSpoken = [...s.shots.slice(0, j)].reverse().find(x => ep.shots[x].vo);
      const next = s.shots.slice(r).find(x => shotOffset[x] !== undefined);
      const after = (prevSpoken !== undefined ? lineEnd(prevSpoken) : undefined) ?? (j > 0 ? (shotOffset[s.shots[j - 1]] ?? 0) + 0.5 : 0);
      const total = run.reduce((a, x) => a + holdOf(x), 0);
      let t = next !== undefined ? Math.max(after + 0.08, shotOffset[next] - total) : after + 0.1;
      for (const x of run) { shotOffset[x] = t; t += holdOf(x); }
    });
    allWords.push({ section: s.id, words: sw.map((w, j) => ({ w, t: +T[j].toFixed(3), shot: owner[j] })) });
    // captions follow the recording, not the script
    const cap = spokenCaptions({ shots: s.shots.map(i => ({ i, vo: ep.shots[i].vo })), sw, hw, match, T, shotOffset });
    spokenCaps[k] = cap.out;
    // a shot starts with its first HEARD word: words added in front of a line ("But before…") move its cut earlier
    for (const c of cap.out) if (c.heard && shotOffset[c.shot] !== undefined && c.t < shotOffset[c.shot]) shotOffset[c.shot] = c.t;
    cap.diffs.forEach(d => capDiffs.push({ section: s.id, ...d }));
    const realDiffs = cap.diffs.filter(d => !d.kept);
    if (realDiffs.length) console.log(`  captions follow the recording: ${realDiffs.length} difference(s) from the script, e.g. ${realDiffs.slice(0, 3).map(d => `"${d.script || '—'}" → "${d.heard || '(not said)'}"`).join(', ')} (all in captions_vs_script.md)`);
    const matchPct = 100 * (1 - unmatched.length / Math.max(1, sw.length));
    console.log(`${s.id}: ${sectionDur[k].toFixed(2)} s, ${sw.length} words, script match ${matchPct.toFixed(1)}%` + (matchPct < 90 ? ' (BELOW 90%: the audio and the shot list differ)' : '') + (unmatched.length ? `, unmatched: ${unmatched.slice(0, 12).join(' ')}` : ''));
    if (CHUNKED && s.voicedText && s.voicedText !== s.text) console.log(`  note: ${s.id}'s narration text changed after it was voiced; re-voice it if the words differ`);
  }
  const timing = layout(secs, sectionDur, shotOffset);
  attachWords(timing, secs, allWords.map(x => x.words));
  // the caption text of every voiced shot, as heard: [text, seconds into the shot]
  secs.forEach((sec, k) => {
    if (!spokenCaps[k]) return;
    const s0 = timing.sections[k].start;
    for (const c of spokenCaps[k]) {
      const sh = timing.shots[c.shot];
      (sh.spoken ||= []).push([c.text, +(s0 + c.t - sh.start).toFixed(3)]);
    }
    // a voiced shot whose line the recording skips gets no caption: drop its script-estimated words, or the
    // captions fall back to the script text (gamer-crush c10 "Oh?", not recorded, still showed on screen)
    for (const i of sec.shots) {
      const sh = timing.shots[i];
      if (sh && !sh.spoken?.length && sh.words?.length) sh.words = [];
    }
  });
  // lip sync (the user's rule, 2026-11-23: lips move ONLY while the voice plays): each voiced shot gets the
  // recording's loudness per 1/30 s ('0'..'9'); the speaker's mouth follows it and shuts in every pause
  secs.forEach((sec, k) => {
    if (missing.includes(sec) || !sec.file) return;
    const pcm = sh('ffmpeg', ['-v', 'error', '-i', path.join(DIR, sec.file), '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], { encoding: 'buffer' }).stdout;
    const au = new Float32Array(pcm.buffer, pcm.byteOffset, pcm.byteLength / 4);
    const s0 = timing.sections[k].start;
    const lvl = tt => {
      // RMS over a 50 ms window centred on tt (seconds into the section audio)
      const c = Math.round(tt * 16000), h = 400;
      let e = 0, n = 0;
      for (let j = Math.max(0, c - h); j < Math.min(au.length, c + h); j++) { e += au[j] * au[j]; n++; }
      if (!n) return 0;
      const db = 10 * Math.log10(e / n + 1e-12);
      return Math.max(0, Math.min(1, (db + 46) / 30));
    };
    for (const i of sec.shots) {
      const sh0 = timing.shots[i];
      const nF = Math.ceil(sh0.dur * 30) + 2;
      let env = '';
      for (let f = 0; f < nF; f++) env += String.fromCharCode(48 + Math.round(lvl(sh0.start - s0 + f / 30) * 9));
      sh0.voice = /[1-9]/.test(env) ? env.replace(/0+$/, '') : '';
    }
  });
  const md = ['# Captions vs script', '', 'Captions show what the recording says. Every place it differs from the script:', '',
    '| section | time | script | heard (shown in the captions) |', '|---|---|---|---|',
    ...capDiffs.filter(d => !d.kept).map(d => `| ${d.section} | ${d.t.toFixed(2)} s | ${d.script || '—'} | ${d.heard || '(not said: no caption)'} |`),
    '', 'Heard differently by Whisper but the same sounds, so the captions keep the script (check none is a real change):', '',
    ...capDiffs.filter(d => d.kept).map(d => `- ${d.section} ${d.t.toFixed(2)} s: script "${d.script}", Whisper "${d.heard}"`),
    '', 'A Whisper mishearing (not what the voice said) is fixed with "captionFixes": {"heard": "Shown"} in episode.json, then align again.'];
  fs.writeFileSync(path.join(DIR, 'captions_vs_script.md'), md.join('\n') + '\n');
  if (CHUNKED) {
    secs.forEach((s, k) => { if (missing.includes(s)) timing.sections[k].file = null; });
    timing.chunks = secs.map(s => {
      const first = s.shots[0], last = s.shots[s.shots.length - 1];
      const start = first === 0 ? 0 : timing.shots[first].start, end = +(timing.shots[last].start + timing.shots[last].dur).toFixed(4);
      return { n: s.chunk, id: s.id, voiced: !missing.includes(s), first, last, start, end };
    });
    timing.chunks.forEach(c => console.log(`chunk ${c.n}: shots ${c.first}–${c.last}, ${c.start.toFixed(2)}–${c.end.toFixed(2)} s (${(c.end - c.start).toFixed(1)} s)${c.voiced ? '' : ', estimated'}`));
  }
  write('timing.json', timing);
  write('words.json', allWords);
  report(timing);
}

/** Chunk sections built from episode.json, keeping imported audio from sections.json (ids are cNN). */
function mergedChunkSections() {
  const old = fs.existsSync(path.join(DIR, 'sections.json')) ? read('sections.json') : [];
  return chunkSections().map(s => {
    const o = old.find(x => x.id === s.id);
    return o && o.file ? { ...s, url: o.url, file: o.file, voicedText: o.voicedText } : s;
  });
}

/**
 * Whisper often starts a word inside the pause before it ("Good!" at 17.25 s when the voice starts at 18.06 s), which
 * puts the cut (and a silent hold before it) over the end of the previous line. Snap each word's edges out of real
 * silences: a start inside a pause moves to the pause's end, an end inside a pause moves to its start.
 */
function snapToSound(tr, wav) {
  const sd = sh('ffmpeg', ['-v', 'info', '-i', wav, '-af', 'silencedetect=n=-40dB:d=0.15', '-f', 'null', '-']).stderr;
  const sil = [...sd.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g)].map(m => [parseFloat(m[1]), parseFloat(m[2])]);
  // a "word" lying entirely inside a pause is invented (Whisper hearing "Yes." in a silent beat): drop it
  // a zero-length word stacked on the next one at the very start of the audio is invented ("But" at 0.00 s);
  // elsewhere Whisper gives real words zero length too, so only this case is dropped
  const real = tr.words.filter((w, k, all) => !(w.t0 < 0.05 && w.t1 - w.t0 < 0.02 && all[k + 1] && all[k + 1].t0 < 0.05) && !sil.some(([a, b]) => w.t0 >= a - 0.02 && w.t1 <= b + 0.02 && b - a > 0.3));
  const words = real.map(w => {
    let { t0, t1 } = w;
    for (const [a, b] of sil) {
      if (t0 >= a - 0.02 && t0 < b && b < t1) t0 = b; // starts in a pause, sound comes later
      if (t1 > a && t1 <= b + 0.02 && a > t0) t1 = a; // ends in a pause
    }
    return t0 === w.t0 && t1 === w.t1 ? w : { ...w, t0: +t0.toFixed(3), t1: +Math.max(t1, t0 + 0.05).toFixed(3) };
  });
  return { ...tr, words };
}

/** transcribe(), cached next to the wav (re-aligning after chunk 7 shouldn't re-run Whisper on chunks 1–6). */
async function transcribeCached(asr, wav) {
  const st = fs.statSync(wav), cache = wav.replace(/\.wav$/, '.words.json');
  const key = `${st.size}:${Math.round(st.mtimeMs)}`;
  if (fs.existsSync(cache)) {
    const c = JSON.parse(fs.readFileSync(cache, 'utf8'));
    if (c.key === key) return c;
  }
  const r = await transcribe(asr, wav);
  fs.writeFileSync(cache, JSON.stringify({ key, ...r }));
  return r;
}
