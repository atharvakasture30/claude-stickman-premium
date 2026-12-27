// Storyboard: one still per shot (at 60% of the shot), tiled into a labelled contact sheet per chunk.
// Works before any voice exists (draft timing) — use it to review the scene plan.
//   node tools/storyboard.mjs <slug> [--chunks 1,2,5] [--shots 10-24] [--tile-only]
// Output: out/<slug>/storyboard/chunk_NN.png (+ the stills in out/lab/sb_<slug>_<i>.jpg)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const [slug, ...args] = process.argv.slice(2);
if (!slug) {
  console.error('usage: node tools/storyboard.mjs <slug> [--chunks 1,2] [--shots a-b]');
  process.exit(1);
}
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const D = path.join(ROOT, 'public', 'episodes', slug);
const ep = JSON.parse(fs.readFileSync(path.join(D, 'episode.json'), 'utf8'));
const tm = JSON.parse(fs.readFileSync(path.join(D, 'timing.json'), 'utf8'));
const fps = tm.fps || 30;
const vertical = ep.format === 'vertical'; // Shorts: 9:16 thumbnails, more per row
const chunkOf = i => { for (let k = i; k >= 0; k--) if (ep.shots[k].chunk) return ep.shots[k].chunk; return 1; };
const wantChunks = opt('--chunks')?.split(',').map(Number);
const [s0, s1] = opt('--shots') ? opt('--shots').split('-').map(Number) : [NaN, NaN];
const sel = ep.shots.map((_, i) => i).filter(i => (!wantChunks || wantChunks.includes(chunkOf(i))) && (isNaN(s0) || (i >= s0 && i <= (isNaN(s1) ? s0 : s1))));

const OUT = path.join(ROOT, 'out', slug, 'storyboard');
fs.mkdirSync(OUT, { recursive: true });
const jobs = sel.map(i => ({ out: `sb_${slug}_${String(i).padStart(3, '0')}`, id: 'Episode', props: { slug }, frame: Math.round((tm.shots[i].start + tm.shots[i].dur * 0.6) * fps) }));
const jobsFile = path.join(OUT, 'jobs.json');
fs.writeFileSync(jobsFile, JSON.stringify(jobs));
if (!args.includes('--tile-only')) { // --tile-only: rebuild the sheets from the stills already in out/lab
  console.log(`rendering ${jobs.length} stills…`);
  const r = spawnSync('node', [path.join(ROOT, 'tools', 'stills.cjs'), jobsFile], { cwd: ROOT, stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8', maxBuffer: 1 << 26 });
  const fails = (r.stdout || '').split('\n').filter(l => l.startsWith('FAIL'));
  fails.forEach(l => console.log(l));
}

// labelled thumbnails, one sheet per chunk
const font = process.platform === 'win32' ? 'C\\:/Windows/Fonts/arialbd.ttf' : '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';
const byChunk = new Map();
sel.forEach(i => { const c = chunkOf(i); if (!byChunk.has(c)) byChunk.set(c, []); byChunk.get(c).push(i); });
for (const [c, list] of byChunk) {
  const tdir = path.join(OUT, `c${String(c).padStart(2, '0')}`);
  fs.rmSync(tdir, { recursive: true, force: true });
  fs.mkdirSync(tdir, { recursive: true });
  list.forEach((i, k) => {
    const src = path.join(ROOT, 'out', 'lab', `sb_${slug}_${String(i).padStart(3, '0')}.jpg`);
    if (!fs.existsSync(src)) return;
    const label = `${i}  ${(ep.shots[i].id || '').replace(/^c\d+-/, '')}`.replace(/[':\\]/g, '');
    spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-vf', `scale=${vertical ? '360:640' : '640:360'},drawtext=fontfile='${font}':text='${label}':x=10:y=10:fontsize=${vertical ? 20 : 24}:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=6`, path.join(tdir, `${String(k).padStart(3, '0')}.jpg`)]);
  });
  const n = list.length, cols = Math.min(vertical ? 7 : 5, n), rows = Math.ceil(n / cols);
  spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(tdir, '%03d.jpg'), '-vf', `tile=${cols}x${rows}:padding=4:color=white`, '-frames:v', '1', '-update', '1', path.join(OUT, `chunk_${String(c).padStart(2, '0')}.png`)]);
  console.log(`chunk ${c}: ${n} shots → ${path.relative(ROOT, path.join(OUT, `chunk_${String(c).padStart(2, '0')}.png`))}`);
}
