# House Style: 3D Stickman "What If" Films

This style is built from IFOLOGY FILMS, Ifverse Tales, Last Soul Origin, Monk Mode Films and Day One Films. Our main character is modelled on IFOLOGY's lead, with our own orange wardrobe.
- The full script and packaging research is in `research/script_analysis.md`.
- HD reference contact sheets are in `research/reference_frames/`. They come from the user's three top picks:
  - "What IF You Were 10x Faster?"
  - "What IF You Could Stop Time?"
  - "What IF You Could Shapeshift?"

## 1. What the reference channels do

| | IFOLOGY / Ifverse ("What If", longform) | Day One / Monk Mode (motivational) | Last Soul Origin |
|---|---|---|---|
| Medium | 3D, low-poly toon | 2D vector on black | 3D silhouette, soft light |
| Length | 7–24 min | 2.5–4 min | 3–5.5 min |
| Avg shot | 2.9–5.5 s (IFOLOGY "Stop Time": 2.9 s) | 11–26 s | ~5 s |
| Voice | 2nd person present, 180–190 wpm (IFOLOGY), ~110 wpm (Ifverse) | almost none: text cards plus an inner voice | dialogue captions |
| Top video | 4.5M (Ifverse, "Reaction Time 10x"), 813K (IFOLOGY, "10x Faster") | 5.1M ("DISCIPLINE") | 747K ("1 MINUTE") |

**Our lane:** the IFOLOGY/Ifverse "What If" format, 8–10 min, numbers in the title. This has the steadiest views and carries mid-roll ads. See the research doc §7 for the beat sheet and topics.

## 2. Character: the hero

The IFOLOGY lead's construction, in our own wardrobe: a bright orange hoodie and white sweatband, chosen at setup on 2026-11-17.
- **Head:** a big matte-black sphere (r 0.212 m) with a **crisp cream crescent** (`#f6e7c6`) on its upper-left silhouette edge, plus a thin black contour. No neck: the head sits on the hood.
- **Face:** bold white line art on the front of the head (user, 2026-11-18: the old tiny face was "way too small relative to the head").
  - The features fill about 53% of the head front-on, with the eyes set close together. The user tuned this on 2026-11-18: tiny was too small, 80% too big and wide-set, 60% "nearly perfect", then 53% with the eyes a little closer. The face is a decal projected onto the head's front (`FACE_K` 2.92, `FACE_CY` 0.56, `EYE_DX` 0.045 in `src/engine/Stickman.tsx`).
  - Eyes are tall white ovals, or ∩ arcs when happy or closed.
  - Brows appear only when emotional and stay below the sweatband line; the mouth is a bold curve.
  - When shocked, the eyes turn into big white discs with pupils.
  - Hats sit high (caps, beanies and helmets cover only the crown) and glasses ring the big eyes, so nothing covers the face.
- **Body:** puffy hoodie in bright orange `#f07a1f` with cream trim `#ffe2c2` (hem and cuffs), cream drawstrings, a kangaroo pocket, and the hood resting behind the neck. A white sweatband `#f4f1ea` round the head. Charcoal joggers `#34343c`, white sneakers `#ffffff`. No other character wears orange.
- **Limbs:** thin black sticks with black mitten hands (with thumb). Two-band cel shading on the cloth, cream edge highlight, thin black inverted-hull outline.
- **Proportions:** about 1.8 m tall. Head diameter ≈ 1.25× hoodie width. Legs are long and thin.
- **When powered:** the crescent turns lavender (`#d2b2ff`), the face lines glow purple, and you get a purple aura, sparks and crackles.

All of this is code in `src/engine/Stickman.tsx` and `src/cast.ts`. Recurring characters (the hero Alex, Emma, Marcus…) are in `src/characters.json` and look the same in every video; one-off roles are in `cast.ts`.

## 3. World

- **Low-poly suburb:** pastel two-storey houses with gable roofs, white trim and light-blue glass; green lawns; bumpy rounded hedges; round-blob trees; beige sidewalks with joints; blue-grey asphalt with a yellow dashed centre line and white edge lines.
- **Light:** bright late afternoon. The sky runs from blue to a pale horizon. Shadows are soft but clear, from one sun.
- **Shading:**
  - Environments use 3-band toon shading.
  - Characters use 2 bands plus the rim crescent.
  - No tone mapping, so the colours you type are the colours you get.
- **Grade:** a heavy IFOLOGY vignette and fine film grain (`src/overlays/Grade.tsx`).

## 4. Camera and editing

- **Lens:** fov 28–35 (no wide-angle distortion), mostly at eye or chest height. Use a low angle for hero and power moments, and an ECU for reactions.
- **Shot length:** cut every 2.5–5 s; action beats 0.5–1.5 s.
- **Motion:** every shot moves a little (push-in, drift, small shake). Use impulse shake on impacts.
- **Speed shots:** use a two-layer render.
  - The world goes on its own canvas with a strong horizontal blur.
  - The hero renders sharp on a transparent canvas, with real shadows from a `shadowMaterial` ground.
  - Anime speed lines sit between the two layers, with afterimages behind him.
- **Flashes:** short (0.1–0.2 s) white or purple flashes on surges and impacts only.

## 5. On-screen graphics

- **Stat callout** (IFOLOGY gold): a chunky serif number (Bree Serif) with a gold gradient and a dark purple drop-shadow, a gold underline, and a cream condensed label (Barlow Condensed 800). Numbers count up. See `src/overlays/Stat.tsx`.
- **Energy:** 2D lightning arcs that leave the silhouette outward (never across the face), plus 3D sparks and glow (`src/overlays/Energy.tsx`, `src/engine/fx.tsx`).
- **Later** (not built yet): IFOLOGY's navy "blueprint" explainer cards with white line-art and gold numbers, title cards, chapter labels.

## 6. Sound

Every sound is generated in Python (`tools/sfx/sfxlib.py`). No samples are used.
- **Layers:** ambience (air, distant traffic, birds), foley (cloth, clicks, gulp), power (reverse swell, heartbeat, sub drop, riser, crackle), impacts (boom, debris, leaves, distant sonic boom), speed (wind roar, footfalls, pass-by whooshes), and UI (ticks, chime).
- **Biggest hit:** the main action (the launch), not the setup.
- **Master:** about −14 dB RMS, peak −1 dBFS.

## Character style v2: coloured hair, layered clothes, clear ages (2026-12-15)

The user's references: `Downloads/videoplayback (5).mp4` (hair and clothes) and `Downloads/videoplayback (6).mp4` (ages). We keep our own look (matte ink head, line-art face, stick limbs, cel shading, thin contours) and add what those videos do better. Comparison: `docs/style/v2_comparison.jpg` (classic / v2 / the age ladder). Code: `src/engine/charstyle.ts` (switch, palette, age presets) and the "v2 style" section of `src/engine/Stickman.tsx`.

**The switch.** `DEFAULT_CHAR_STYLE = 'v2'` in charstyle.ts; episodes in `CLASSIC_EPISODES` (everything rendered before 2026-12-15) stay classic so their chunks still match; any episode can choose with `look.characters: "v2" | "classic"`. Reverting the channel = set the default to `'classic'` (the classic code path is untouched). Full pre-v2 sources: `backups/style-classic-2026-12-15/`.

**How hair sits on the head** (studied frame by frame):
- A solid coloured cap ON the black head, never painted on: a lobed, slightly puffy shell over the crown and back, taller than wide (crown puff), edged by the same thin contour, two-tone toon shading, creases between lobes, faint strand grooves running from the crown down. The underside is lined in a deep shade of the hair colour.
- Front hairline just above the brows, with a few fringe locks; it NEVER covers the brows (clamped at 52° from the crown across the brow zone: expressions live in the brows). At the temples it drops behind the face to ear level; at the back to the nape.
- Long hair: the sides and back keep falling straight down past the head as one curtain to the chest/upper back, framing the face. Braid: the long curtain plus a thick plait over the left shoulder with a tie and tuft. Ponytail: a sleek shell with a centre parting, the tail, and loose side curtains falling IN FRONT of the ears to the chin, like Emma's long hair (the user, 2026-12-15, for Holly). Bun/pigtails: the sleek shell plus a bun high on the crown (visible from the front) / two side bunches with bobble ties. Curly: a BIG mass, wide over the crown and falling past the jaw to the shoulders in soft round curls that puff out toward the ends (the user, 2026-12-15: small tight curls on Peyton read as a boy's cut). Bob: shell to the jaw, ends kicking out. Caps/beanies/helmets: hair only shows below the hat. A sweatband pinches the hair in, hair puffs above and below.
- Styles: `short`, `tousled`, `swept`, `curly`, `spiky`, `afro`, `long`, `braid`, `ponytail`, `bun`, `pigtails`, `bob`, `side` (drawn as a balding horseshoe of tufts).
- Colours: natural browns, black-brown, blondes, mahogany, auburn-red, plus soft fantasy lilac/plum/wine/midnight. **Never orange** (the hero's). **Never white/silver/grey/platinum on anyone young** (the user's rule): only `age: "old"`/`older`, or an explicit `whiteHair: "<script reason>"`; the audit's `[hair]` check warns.
- **Alex (hero) stays bald** with his sweatband (the user, 2026-12-15), and so do older and future Alex. Everyone else, boys included, gets hair; unregistered characters and crowd extras get a seeded haircut and colour that never changes between shots. `bald: true` keeps someone bald.

**Clothes are layered:**
- `jacket`: open front over an inner tee (`inner`, default cream), folded lapels in a darker shade, a short standing collar, the hem split at the front, cuffs.
- `coat`: long open coat over a vest (`inner`, default brown) with gold buttons and a white shirt V at the neck, wide lapels, a tall standing collar, tails split at the front and lined, pushed out by the legs.
- `tee`: a crew-neck rim. Hoodie: unchanged (the hero's signature).
- Extras: `shoeStyle: "boot"` (shaft over the ankle, turned-down cuff, dark sole), `badge: "<colour>"` (round pin on the left chest), `strap: "<colour>"` (diagonal sash / bag strap).

**Body shapes: boys and girls are built differently** (the user, 2026-12-15, from both references; `figure: m | f | n`, default girl → `f`, everyone else → `m`, kids `n`; `figFac` in charstyle.ts):
- Men (`m`): broad, square shoulders (arm sockets 1.1× wider, the torso up to 1.16× wider at the shoulder line), a straight boxy torso, thicker sleeves. Alex too: he keeps his hoodie, colours and sweatband.
- Women (`f`): a defined waist (0.68× at the middle of the torso), hips flaring below it (1.18× at the hem, so jacket hems and coat tails kick out like a peplum and skirts start from the hips), a slimmer chest and sloped shoulders, thinner sleeves, and resting arms hanging a few degrees away from the body so the waist shows between arm and torso (gestures, reaches and props are untouched).
- Kids (`n`): the straight classic tube. Classic style: everyone `n`.
- Every body piece (torso, jacket hem, coat tails, vest, dresses, chest details, collars) uses the same factor, so the parts riding the hips and the spine always meet; the arm IK aims from the real (wider/narrower) shoulder in v2. Look-dev: `docs/style/v2_bodies.jpg` (old straight shape vs new, arms up to show the torsos, the whole cast).

**Ages read at a glance** (`age` preset fills only what a character doesn't set):

| age | height | cues |
|---|---|---|
| `kid` | 0.56 | big head (the engine enlarges heads of short characters), bright colours, girls in `pigtails` |
| `teen` | 0.86 | slim (build 0.9), hoodies, messy `tousled` hair |
| `lateTeen` | 0.96 | our college cast |
| `adult` | 1.03 women / 1.08 men | natural hair colour, broader men (1.12), dads with `beard: "stubble"`; NO grey hair, age lines or glasses by default |
| `old` | 0.98 | white/silver hair, round glasses, `older` lines, men `beard: "full"` (white jaw beard + moustache, the mouth drawn dark) and `side` tufts |

The parents (alexMom, alexDad, sarah, momCoat) are `adult` in v2: the classic grey hair, age lines and glasses made them read as grandparents (the user, 2026-12-15).

## Character design v3: male and female bodies, real skirts, richer clothes (2026-12-26)

The user's reference `Downloads/videoplayback (8).mp4`: "the boys and the girls in our videos look nearly the same... the reference shows a more distinct body shape dimorphism... and better clothing design". New episodes draw v2 characters (same hair, layers, ink head, faces) with a clearly male or female body and richer clothes. Switch: `designV3()` in `src/engine/charstyle.ts`; per episode `look.characters: "v3" | "v2" | "classic"`; `V2_DESIGN_EPISODES` keep the 2026-12-15 design (mom-hires-girl, pov-rewind-crush, lab-dorm, mem-panels). crush-boxer was switched to v3 before any chunk was rendered (the user, 2026-12-26).

- **Men:** square shoulders pushed out (shoulder sockets 1.22×, v2 1.1×), a boxy torso (figure knots 1.05 → 1.42 at the shoulder corner), thick sleeves (1.17×), straight trousers (thigh r 0.048, shin 0.044), hands 1.07×, shoes 1.08×, heavier brows.
- **Women:** narrow sloping shoulders (0.9×) with puffed sleeve heads on coats, jackets, suits, tees and sleeved dresses; a small waist and full hips (knots: hips 1.24, waist 0.62, shoulders 0.76–0.84); slim legs (thigh 0.036, shin 0.031); hands 0.9×, shoes 0.88×; three lashes on the outer upper lid of each eye (not on special eye shapes or closed eyes); a waist seam on coats and jackets; ~5 % shorter unless the look sets a `height` (kids and `figure: "n"` unchanged).
- **Skirts:** `bottom: "skirt"` is a real A-line skirt (it drew as navy thighs, read as shorts), slimmer under a long coat. Skirts, dresses and coat tails DRAPE when a thigh lifts: sitting, the cloth lies on the lap and is sat on; kneeling, it falls over the raised knee. Walking keeps the push-out (legs never come through the fabric).
- **Clothes:** coats and jackets get contrast piping down both front edges (cream, or a darker shade on pale cloth; `accent` overrides). New look field `necklace: "<colour>"`: a fine V chain with a diamond pendant.
- **Where it lives:** `FIG_KNOTS3` (body profiles), `figShoulder` / `figSleeve` / `figLimbs` (charstyle.ts); `DressSkirt` with the `drape` prop and the skirt profiles `skirtA` / `skirtCoat` (Stickman.tsx); lashes and brows in `drawFace` (`sex`).
- **Thumbnails** for v3 episodes describe the same shapes: men broad-shouldered and boxy; women with narrow shoulders, puffed sleeves, a small waist and lashes; skirts as A-line skirts.
- Classic and v2 episodes are code-identical (selftest "design v3"; the full actor state of every mom-hires-girl shot was checked identical). Comparison sheet: `out/design_compare.jpg` in the dev copy `C:\Users\admin\Videos\stickman-motion-dev`.
