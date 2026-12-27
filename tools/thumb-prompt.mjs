// Build GPT Image 2.5 thumbnail prompts from thumbnails/prompt_template.json.
//   node tools/thumb-prompt.mjs <slug>                 prompts for the mode in thumbnails/config.json
//   node tools/thumb-prompt.mjs <slug> --mode chatgpt  override the mode (fish | chatgpt)
//   node tools/thumb-prompt.mjs <slug> --copy B        also put variant B's prompt on the clipboard
//   node tools/thumb-prompt.mjs <slug> --pick B        make out/B_*.png the episode thumbnail
// Reads thumbnails/<slug>/brief.json ({topic, context, variants:[{id, text:[{text,color}], scene}]}).
// fish:    writes prompt_<id>.txt and fish_jobs.json (Claude submits them through the Fish MCP).
// chatgpt: writes chatgpt_<id>.txt and CHATGPT.md (the user pastes them into ChatGPT with the refs).
// The references in thumbnails/refs/refs.json go with every prompt, in order.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = process.argv.slice(2);
const slug = args[0];
const flag = (name) => { const i = args.indexOf(`--${name}`); return i > 0 ? args[i + 1] : undefined; };
if (!slug || slug.startsWith('--')) {
  console.error('usage: node tools/thumb-prompt.mjs <slug> [--mode fish|chatgpt] [--copy <id>] [--pick <id>]');
  process.exit(1);
}

const dir = path.join(root, 'thumbnails', slug);
const briefPath = path.join(dir, 'brief.json');
const brief = JSON.parse(fs.readFileSync(briefPath, 'utf8'));
const config = JSON.parse(fs.readFileSync(path.join(root, 'thumbnails', 'config.json'), 'utf8'));
const template = fs.readFileSync(path.join(root, 'thumbnails', 'prompt_template.json'), 'utf8');
const { refs } = JSON.parse(fs.readFileSync(path.join(root, 'thumbnails', 'refs', 'refs.json'), 'utf8'));

if (flag('pick')) { pick(flag('pick')); process.exit(0); }

const mode = flag('mode') ?? config.mode;
if (!['fish', 'chatgpt'].includes(mode)) { console.error(`unknown mode "${mode}" (fish | chatgpt)`); process.exit(1); }
if (brief.variants.length !== config.variants) {
  console.error(`brief has ${brief.variants.length} variants; config.json locks it at ${config.variants}`);
  process.exit(1);
}

const HEX = { white: '#FFFFFF', yellow: '#FFE12B' };
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];
const n = WORDS[refs.length] ?? String(refs.length);

function buildPrompt(v) {
  // The template says "four" references; we send however many refs.json lists.
  const t = JSON.parse(template.replaceAll('four supplied', `${n} supplied`).replaceAll('four reference', `${n} reference`));
  const full = v.text.map((l) => l.text).join(' ');
  const lines = v.text.map((l, i) => ({ line: i + 1, text: l.text, color: HEX[l.color] ?? l.color, color_name: l.color }));

  t.input.video_topic = brief.topic;
  t.input.additional_context = brief.context;
  t.input.scene_direction = v.scene;
  t.input.reference_images = {
    rule: `Use the ${n} supplied images, in order, as primary visual references for character proportions, linework, rendering, lighting, composition, and typography. Every reference shows a BLUE hoodie: draw it bright ORANGE with cream trim, and add a white sweatband around the head.`,
    images: refs.map((r, i) => ({ image: i + 1, shows: r.about })),
  };

  // We choose the words; the model must not invent its own.
  const auto = t.automatic_thumbnail_text;
  t.automatic_thumbnail_text = {
    mode: 'PROVIDED',
    priority: auto.priority,
    instruction: `Use EXACTLY this thumbnail text and nothing else: "${full}". Same words, spelling, punctuation, line breaks and colours as listed. Do not add, drop or change any word, and add no other text anywhere in the image.`,
    provided_text: { full, lines },
    tone: auto.tone,
    text_examples: auto.text_examples,
  };

  t.automatic_scene_generation.mode = 'GUIDED';
  t.automatic_scene_generation.provided_scene = v.scene;
  // Channel world rules (the first test drew anime kids and a "PIZZA" sign).
  // character style (src/engine/charstyle.ts): v2 = coloured sculpted hair on everyone but the mascot, layered clothes,
  // clear age cues; classic = ink-black hair, boys bald. Same choice as the video: look.characters, else the classic list.
  const v2 = charStyleOf(slug) === 'v2';
  t.supporting_characters = v2 ? {
    rule: 'Everyone else in the scene is the same kind of cartoon character as the mascot: perfectly round black head, minimal off-white eyes and mouth, no ears, nose or visible skin, black hands. Unlike the bald mascot, everyone else has COLOURED hair sitting on top of the black head like a solid sculpted cap with soft rounded lobes: natural browns, blacks, blondes and auburn, sometimes lilac or plum; never orange (orange is only the mascot). Clothes are layered: open jackets or long coats over a contrasting tee or vest, collars, cuffs, boots. Body shapes differ: men and boys have broad, square shoulders and a straight boxy torso; women and girls have a defined waist with the jacket or coat flaring out over the hips, slimmer shoulders and thinner arms; small kids are straight. Tell people apart by hair colour, hairstyle and clothing colour.',
    girls: 'EVERY girl or woman ALWAYS has hair, NEVER a bald head: long hair falling past the shoulders, a ponytail, a bun on top, a bob, pigtails, a braid or curls, in a colour from the list above, drawn as smooth sculpted shapes (no individual strands, no skin, no human facial features). Give each girl a different hairstyle and colour.',
    ages: 'Ages read at a glance: kids are about half an adult\'s height with a big head (girls in pigtails); teens are shorter and slim, in hoodies; parents (30s-40s) are full height with NATURAL hair colours, dads with grey stubble speckled over the jaw, never grey hair, wrinkles or glasses; ONLY old people have white or silver hair (grandmas with a white bob and round glasses, grandpas with white side tufts and a full white beard). No young character has white hair.',
    avoid: ['Realistic humans', 'Anime or human-looking faces or skin', 'A bald girl or woman', 'White or grey hair on anyone young', 'Parents drawn as grandparents', 'Any character with a face other than the mascot style'],
  } : {
    rule: 'Everyone else in the scene is the same kind of cartoon character as the mascot: perfectly round black head, minimal off-white eyes and mouth, no ears, nose or visible skin, black hands. Boys and men have no hair (caps or hats are fine). Tell them apart by hoodie or clothing colour, never orange (orange is only the mascot). Adults may wear uniforms or helmets over the same black head.',
    girls: 'EVERY girl or woman ALWAYS has hair, NEVER a bald head: long let-down hair, a ponytail, a bun, a bob, pigtails or curls, drawn as smooth glossy black shapes in the same flat ink style as the head (no individual strands, no skin, no human facial features). Give each girl a different hairstyle and clothing colour.',
    avoid: ['Realistic humans', 'Anime or human-looking faces or skin', 'A bald girl or woman', 'Any character with a face other than the mascot style'],
  };
  // Recurring characters (src/characters.json) look the same in every thumbnail and video: any named in
  // the brief get their registered description.
  const reg = JSON.parse(fs.readFileSync(path.join(root, 'src', 'characters.json'), 'utf8')).characters;
  const text = String(v.scene).toLowerCase(); // only characters actually drawn in this variant
  const esc = (n) => n.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // generic aliases ("hero", "friend") would match ordinary words, so only names count
  const named = Object.values(reg).filter(r => [r.name, ...(r.aliases || [])].some(n => n !== 'hero' && n !== 'friend' && new RegExp(`\\b${esc(n)}\\b`).test(text)));
  if (named.length) t.recurring_characters = { rule: "Recurring channel characters who appear in this scene. Draw each EXACTLY as described here, the same as in every other thumbnail and video.", characters: named.map(r => ({ name: r.name, look: (v2 && r.thumb2) || r.thumb })) };
  // A named character may need one more mark the rule above doesn't cover.
  if (brief.cast_exception) t.supporting_characters.exception = brief.cast_exception;
  // The user's rule: phones in ONE hand, upright, a few inches from the face; nobody hugs an invisible object.
  // The user's rule: highly expressive cartoon faces (docs/EXPRESSIONS.md).
  t.expressions = 'Every face is HIGHLY expressive and exaggerated, cartoon style: use glyph eyes when the emotion calls for it (pink heart eyes for love, yellow star eyes for amazed/excited, spirals for dizzy, > < squint with a huge D grin for laughing, spoon eyes for a smug "I know something you do not" smirk: plain white half-moon eyes under a flat lid line, no pupils), plus blush, tears, and a big clear light-blue sweat drop on the forehead for nervous, busted or awkward moments. Never a mild neutral face.';
  t.supporting_characters.phones = 'Anyone holding a phone (the mascot too) holds it UPRIGHT in ONE hand, a few inches from the face and beside it, so the face stays visible; the other arm relaxed. Never two hands clasped in front of the chest.';
  t.negative_prompt.push('Humans with skin or human faces', 'Bald girls or women', 'Phones held flat or in both hands at the chest', 'Empty hands clasped in front of the chest as if hugging an invisible object', 'Signs, labels, logos or any lettering other than the provided thumbnail text');

  const fd = t.final_directive;
  fd.instruction = fd.instruction.replace(
    'Automatically generate an extremely short, emotionally compelling thumbnail hook, ideally 1-3 words.',
    `Use exactly the provided thumbnail text "${full}" (${lines.map((l) => `${l.text} in ${l.color_name}`).join(', ')}).`,
  );
  fd.internal_execution = fd.internal_execution.map((s) =>
    s === 'Select the strongest minimal thumbnail text.' ? `Use the provided thumbnail text "${full}" exactly.`
      : s === 'Determine white/yellow emphasis.' ? 'Apply the provided white/yellow line colours.'
        : s);

  return { full, json: JSON.stringify(t) };
}

// ChatGPT answers a bare JSON paste with text, so it gets a one-line ask first.
const chatgptLead = () =>
  `Create one image (no text reply). I've attached ${n} reference images in this order: ${refs.map((r, i) => `${i + 1}) ${r.label}`).join(', ')}. Make a 16:9 landscape YouTube thumbnail that follows this JSON brief exactly:\n\n`;

const written = [];
for (const v of brief.variants) {
  const { full, json } = buildPrompt(v);
  const file = path.join(dir, mode === 'fish' ? `prompt_${v.id}.txt` : `chatgpt_${v.id}.txt`);
  fs.writeFileSync(file, mode === 'fish' ? json : chatgptLead() + json);
  written.push({ id: v.id, full, file });
  console.log(`${path.relative(root, file)}  ${fs.statSync(file).size} bytes  "${full}"`);
}

if (mode === 'fish') {
  const jobs = {
    note: 'Submit each job with Fish generate_image_edit after estimate_image_edit and the user\'s OK. prompt = the exact text of prompt_file.',
    model_id: config.fish.model_id,
    parameters: config.fish.parameters,
    inputs: refs.map((r) => ({ role: 'ref', object_key: r.object_key })),
    jobs: written.map((w) => ({ id: w.id, text: w.full, prompt_file: path.relative(root, w.file).replaceAll('\\', '/') })),
  };
  fs.writeFileSync(path.join(dir, 'fish_jobs.json'), JSON.stringify(jobs, null, 2) + '\n');
  console.log(`${path.join('thumbnails', slug, 'fish_jobs.json')}  ${config.fish.model_id} ${Object.values(config.fish.parameters).join(' ')}`);
} else {
  const refDir = path.join(root, 'thumbnails', 'refs');
  const md = [
    `# ${brief.topic}: thumbnails in ChatGPT`,
    '',
    `Make each variant in a **new** ChatGPT chat, so the earlier ones don't bleed in.`,
    '',
    `1. Attach the ${n} reference images from \`${refDir}\`, in this order:`,
    ...refs.map((r, i) => `   ${i + 1}. \`${r.file}\` (${r.label})`),
    `2. Paste the prompt for the variant: open its file below, select all, copy, paste. Or run \`node tools/thumb-prompt.mjs ${slug} --mode chatgpt --copy <id>\` to put it on the clipboard.`,
    `3. Send. Download the image and save it as \`thumbnails/${slug}/out/<id>_chatgpt.png\`.`,
    `4. Repeat for every variant, then tell Claude which one to use.`,
    '',
    '| Variant | Text | Prompt file | Scene |',
    '|---|---|---|---|',
    ...brief.variants.map((v, i) => `| ${v.id} | ${written[i].full} | \`${path.basename(written[i].file)}\` | ${v.scene} |`),
    '',
  ].join('\n');
  fs.writeFileSync(path.join(dir, 'CHATGPT.md'), md);
  console.log(path.join('thumbnails', slug, 'CHATGPT.md'));
}

const copyId = flag('copy');
if (copyId) {
  const w = written.find((x) => x.id === copyId);
  if (!w) { console.error(`no variant "${copyId}"`); process.exit(1); }
  const r = spawnSync('powershell', ['-NoProfile', '-Command', `Get-Content -Raw -Encoding UTF8 -LiteralPath '${w.file}' | Set-Clipboard`]);
  console.log(r.status === 0 ? `variant ${copyId} prompt copied to the clipboard` : `clipboard copy failed: ${r.stderr}`);
}

// The chosen thumbnail goes in final/thumbnails/, next to the other episodes' thumbnails.
function pick(id) {
  const out = path.join(dir, 'out');
  const pngs = fs.existsSync(out) ? fs.readdirSync(out).filter((f) => f.startsWith(`${id}_`) && f.endsWith('.png')) : [];
  if (!pngs.length) { console.error(`no thumbnails/${slug}/out/${id}_*.png`); process.exit(1); }
  const src = pngs.map((f) => path.join(out, f)).sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
  const probe = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width', '-of', 'csv=p=0', src], { encoding: 'utf8' });
  if (Number(probe.stdout) < 1920) console.warn(`warning: ${path.basename(src)} is ${probe.stdout.trim()} px wide, upscaling to 1920`);
  const dst = path.join(root, 'final', 'thumbnails', `${slug}_thumbnail.jpg`);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  const ff = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-vf', 'scale=1920:1080:flags=lanczos', '-q:v', '2', dst]);
  if (ff.status !== 0) { console.error(String(ff.stderr)); process.exit(1); }
  brief.chosen = { id, file: path.relative(root, src).replaceAll('\\', '/'), at: new Date().toISOString().slice(0, 10) };
  fs.writeFileSync(briefPath, JSON.stringify(brief, null, 2) + '\n');
  console.log(`${path.relative(root, dst)}  ${(fs.statSync(dst).size / 1024).toFixed(0)} KB  from ${path.basename(src)}`);
}

/** The episode's character style, mirroring src/engine/charstyle.ts (look.characters, else the classic list, else the default). */
function charStyleOf(slug) {
  try {
    const ep = JSON.parse(fs.readFileSync(path.join(root, 'public', 'episodes', slug, 'episode.json'), 'utf8'));
    if (ep.look?.characters === 'v2' || ep.look?.characters === 'classic') return ep.look.characters;
  } catch { /* no episode.json yet */ }
  const src = fs.readFileSync(path.join(root, 'src', 'engine', 'charstyle.ts'), 'utf8');
  const list = (/CLASSIC_EPISODES = \[([^\]]*)\]/.exec(src)?.[1] || '').match(/'([^']+)'/g)?.map(x => x.slice(1, -1)) || [];
  if (list.includes(slug)) return 'classic';
  return /DEFAULT_CHAR_STYLE: CharStyle = 'classic'/.test(src) ? 'classic' : 'v2';
}
