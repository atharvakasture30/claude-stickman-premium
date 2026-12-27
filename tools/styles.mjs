// Style comparison grid (the GrowKaz style-choice step): renders the same moments of an episode in
// every film style and tiles them, one row per style, so the user can pick a look.
//   node tools/styles.mjs <slug> [--at 3.2,18,41] [--styles house,emerald,ember,arctic,sakura,retro]
// Times default to three representative 3D shots (a wide, a close-up, one more). Output:
//   out/<slug>/styles/style_grid.png  (+ one still per style and time)
// Save the pick in episode.json → "look": {"style": "<key>"}.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const [slug, ...args] = process.argv.slice(2);
if (!slug) {
  console.error('usage: node tools/styles.mjs <slug> [--at t1,t2,t3] [--styles a,b,c]');
  process.exit(1);
}
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const DIR = path.join(ROOT, 'public', 'episodes', slug);
const ep = JSON.parse(fs.readFileSync(path.join(DIR, 'episode.json'), 'utf8'));
const tm = JSON.parse(fs.readFileSync(path.join(DIR, 'timing.json'), 'utf8'));
const fps = tm.fps || 30;
const styles = (opt('--styles') || 'house,emerald,ember,arctic,sakura,retro').split(',');

let times = opt('--at')?.split(',').map(Number);
if (!times) {
  // pick: the widest 3D shot, the closest 3D shot, and the longest remaining 3D shot
  const s3 = ep.shots.map((s, i) => ({ s, i, tm: tm.shots[i] })).filter(x => x.s.kind !== 'card');
  const rank = { establishing: 0, wide: 1, full: 2, medium: 3, close: 4, xclose: 5, bigface: 6, insert: 7 };
  const r = x => rank[x.s.camera?.shot] ?? 3;
  const wide = [...s3].sort((a, b) => r(a) - r(b))[0];
  const close = [...s3].sort((a, b) => r(b) - r(a)).find(x => x !== wide);
  const other = [...s3].sort((a, b) => b.tm.dur - a.tm.dur).find(x => x !== wide && x !== close);
  times = [wide, close, other].filter(Boolean).map(x => +(x.tm.start + x.tm.dur * 0.6).toFixed(2));
}

const OUT = path.join(ROOT, 'out', slug, 'styles');
fs.mkdirSync(OUT, { recursive: true });
// npx needs a shell on Windows; ffmpeg must not get one (cmd.exe would read the "|" in xstack layouts as a pipe)
const run = (cmd, a) => {
  const r = spawnSync(cmd, a, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', shell: cmd === 'npx' && process.platform === 'win32' });
  if (r.status !== 0) { console.error(r.stderr || r.stdout); process.exit(1); }
};

const files = [];
for (const st of styles) {
  for (const t of times) {
    const f = path.join(OUT, `${st}_${t}.png`);
    const props = path.join(OUT, `props_${st}.json`);
    fs.writeFileSync(props, JSON.stringify({ slug, style: st }));
    // reuse a still newer than the episode (pass --fresh to re-render everything)
    const stale = !fs.existsSync(f) || fs.statSync(f).mtimeMs < fs.statSync(path.join(DIR, 'episode.json')).mtimeMs || args.includes('--fresh');
    if (stale) run('npx', ['remotion', 'still', 'Episode', f, `--props=${props}`, `--frame=${Math.round(t * fps)}`, '--log=error', '--scale=0.5']);
    files.push(f);
    process.stdout.write(`${st} @ ${t}s  `);
  }
}
console.log();
// grid: rows = styles, columns = times; label each row with the style name
const font = process.platform === 'win32' ? 'C\\:/Windows/Fonts/arialbd.ttf' : '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';
const inputs = files.flatMap(f => ['-i', f]);
const cols = times.length;
const lab = files.map((_, k) => {
  const st = styles[Math.floor(k / cols)];
  return `[${k}]scale=640:360${k % cols === 0 ? `,drawtext=fontfile='${font}':text='${st}':x=16:y=14:fontsize=30:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=8` : ''}[v${k}]`;
}).join(';');
const layout = files.map((_, k) => `${(k % cols) * 640}_${Math.floor(k / cols) * 360}`).join('|');
const grid = path.join(OUT, 'style_grid.png');
run('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', `${lab};${files.map((_, k) => `[v${k}]`).join('')}xstack=inputs=${files.length}:layout=${layout}`, grid]);
console.log(`style grid → ${path.relative(ROOT, grid)}  (rows: ${styles.join(', ')}; times: ${times.join(', ')} s)`);
