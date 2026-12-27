# Expressions: make every character HIGHLY expressive

The user's rule (2026-11-19, reinforced 2026-11-21): characters are **highly expressive cartoon faces**. That means star eyes, heart eyes, spoon eyes, `> D`, `>:(`, tears, blush and sweat, never a mild neutral face. A gag or an emotional beat lands only when the face sells it. Every face below is a named preset in `FACES` (`src/engine/rig.ts`), so in `episode.json` you write `"face": "heartEyes"` or `{"t": "@cute", "face": "flustered"}`.

**See them all:** `docs/expressions_sheet.jpg` (every preset, labelled, on Alex).

## The rules

1. **Every punchline, reaction and emotional beat gets a big face**, changed ON the word (`faces: [{t: "@word", face: …, blend: 0.15–0.25}]`). Never hold one mild face through a shot that has a beat in it.
2. **Listeners react too.** Whoever hears the news, the joke or the confession gets a reaction face (shocked, flustered, smug, mockAngry…), not neutral. Cut to the listener's reaction when it's the joke.
3. **Use glyph eyes at the peaks:** hearts for love, stars for amazed or excited, spirals for dizzy or overwhelmed, `> <` for laughing it off, spoon eyes for "I know something you don't". Save them for the beat they belong to, so they stay special.
4. **Two-stage reactions** sell a gag: a setup face, then the punch face on the punch word (`mockAngry` → `mockAngryPunch`, `surprised` → `starEyes`, `awkward` → `panic`).
5. **Face + body + motion together.** Pair each face with a pose (table below), and keep the body moving: `laugh: true` for laughing (never keyed bounces that run out), `talk` for speakers, gestures keyed to the end of the shot.
6. **Vary them.** Don't give the same face to every character, or the same face twice in a row to one character. Escalate through a scene: smile → grin → starEyes.
7. **Frame it.** Big reactions deserve `camera.shot: "bigface"` or a close shot, facing the lens (faces are a decal: never in profile).
8. **Everyone, every character:** girls and boys, the hero and extras in the shot's focus. A crowd that laughs gets `laughing` + `laugh: true`.

The audit enforces some of this:
- `[face]` warns when a shot's line is emotional (love, crush, laugh, shock, wow, scared, embarrassed, angry, sad, confused, "told you"…) and the character in focus has no expression;
- `[frozen]` errors on a laughing face on a still body.

## Expression guide

| Emotion / beat | Preset (`FACES`) | Looks like | Pair with pose | Notes |
|---|---|---|---|---|
| Laughing hard | `laughing` / `xd` | `> <` eyes, huge D grin | — | **always** with `laugh: true` (+ laugh sfx) |
| Laughing it off, "wow, that hurts" | `xd` | `> D` | `shrug`, hand to chest | the user's `> D` |
| Amused-angry, mock outrage | `mockAngry` → `mockAngryPunch` on the punch word | `>:(`: V-brows, narrowed eyes, pout; then blush | `point` at the target | the user's `>:(` (Marcus: "who was the best man?!") |
| Smirk, "I know something you don't" | `smirk` / `spoonEyes` / `knowing` (with a grin) | **spoon eyes**: plain white half-moon bowls under a flat lid, no pupils | `armsCrossed`, `confident` | the user's spoon eyes (never draw a pupil in them) |
| Smug, "told you so" | `smug`, `sly` | heavy lids, wide smile | `confident`, `armsCrossed` | |
| In love, crush | `heartEyes` / `lovestruck`, softer `love` | pink heart eyes + blush | `hug`, hand on heart (`reachR: 'heart'`) | the user's heart eyes |
| Amazed, excited, "so cool / rich / famous" | `starEyes` / `starstruck`, `awe` | yellow star eyes, open grin | `cheer`, `fistPump`, `celebrate` | the user's star eyes |
| Dizzy, overwhelmed, mind blown | `spiralEyes` / `dizzy`, `confused` | spiral eyes | `facepalm`, wobble | |
| Flustered (crush sits next to him) | `flustered` | wide eyes + pupils, small "o", blush, sweat | stiff upright spine, looking at her | |
| Embarrassed | `embarrassed` | blush + sweat, shy smile | `facepalm`, `hide` | |
| Caught covering a slip, 😅 ("…Right. I meant the TRAILER.") | `sweatSmile` (alias `busted`) | awkward small smile, eyes sliding away, worried brows, **a clear sweat drop on the forehead** | `scratchHead` (hand scratching the side of the head) | the user's request (Emma's trailer line); any lie, excuse or "nothing to see here" |
| Awkward, nervous fake smile | `awkward` | worried brows, too-wide smile, eyes darting | `shrug` | |
| Panic, "oh no" | `panic`, `scared` | huge eyes + pupils, open mouth, sweat | `scared`, `hide` | |
| Shocked, "WHAT?!" | `shocked`, `surprised` | wide eyes, pupils, open mouth | `shocked` | spit-takes, reveals |
| Sulking, cute-annoyed | `pout` | small frown, blush, looking away | `armsCrossed` | |
| Angry | `angry`, `furious` | V-brows, frown | `fight` | |
| Sad, missing someone | `sad`, `cry` | worried brows, frown (tears) | `sad`, `defeated`, `cry` | |
| Touched, tears of joy | `happyTears` | closed happy eyes, tears, smile, blush | `hug` | |
| Happy, warm | `happy`, `grin`, `smile`, `bliss` | | `wave`, `relaxed` | the baseline, not the peak |
| Determined | `determined`, `focused` | | `determined`, `power` | |
| Bored, tired, sleepy | `bored`, `tired`, `sleepy` | | `sitSlump` | |
| Suspicious, confused | `suspicious`, `confused` | side-eye / one brow up | `thinking`, `sitThink` | |

**Fine-tuning** with a `Face` object, when a preset is close but not exact:
- `eyes` (0–1.45), `pupils`, `look: [x, y]`;
- `brow` (−1 angry … 1 worried), `browY`;
- `mouth` (−1 … 1), `open`, `width`;
- `lid` / `lidTilt`;
- `tears`, `sweat` (a big light-blue teardrop on the upper forehead, outlined so it reads on the black head), `blush`;
- `eyeShape` (`squint`, `heart`, `star`, `spiral`, `spoon`);
- `size` (thumbnails use ~1.8).

## Thumbnails

Thumbnail faces are even bigger: the same glyph eyes and emotions, exaggerated, in the scene text ("heart eyes and a blush", "smug spoon-eyed smirk"). `tools/thumb-prompt.mjs` reminds the model.

- **Scared / anxious 😰** (the user, 2026-12-06): face `anxious` — raised worried brows, wide eyes, a small open frown and a sweat drop. Use it for bystanders watching something frightening (a crowd during a bully's outburst), mixed with `shocked`; pair with arms hugged tight (`armsCrossed`) or a hand over the mouth (`reachR: {to: 'mouth'}`).

## Kisses and blowing a kiss (the user, 2026-12-18)

- **😘 `kissy`**: one eye winking (`wink: 1`), puckered lips, blush and a little red heart by the mouth (`kissHeart`).
- **Cheek kiss:** the kisser leans in (spine side-bend toward her, e.g. `spine: [6, 6, 0]` when she is on his left), turns his head to her (`head: [6, 42, 6]`, and drop `look` for that beat), `kissy` face from just before the kiss, and a tiny heart floats up from between them (overlay `heartPop {actor, toward, at}`). Heads stay ≥ 0.39 m apart.
- **Kiss on the lips:** both turn toward each other with `kissy` faces, and the tiny heart floats up between them.

## Stress emoji (the user, 2026-12-19)

- **😖 `confounded`**: > < eyes, clenched zigzag mouth, worried brows, sweat drop (busy and stressed; pair with both hands on the temples).
- **🥴 `woozy`**: one eye drooping shut, the other half-lidded, wobbly mouth, flushed cheeks (overwhelmed; pair with a slow side-to-side sway).
- **🫩 `drained`**: heavy lids, bags under the eyes, a small frown (worn out, can't ask for help).

## Effort, pain and body states (motion logic, 2026-12-26)

Used by the acts in `src/episode/acts.ts` (see `docs/MOTION_LOGIC.md`); pair them with the matching act.

| Emotion / beat | Preset (`FACES`) | Pair with act |
|---|---|---|
| Effort, lifting | `effort` | `pickUp` (a heavy object) |
| All-out strain, crushed by gravity | `strain` (gritted teeth `mouthShape: "grit"`, 💢 `vein`, sweat), `strainLook` | `gravity` with `g`, `strain` windows (tremor) |
| Pain | `grimace`, `wince` | `trip`, `collapse` |
| Pressed flat, can't take more | `crushed` | `gravity` 1000x |
| Shock intake | `gasp` | `gasp`, `startle`, `doubleTake` |
| Phew | `relief` | `relief`, `sigh` |
| Spent | `exhausted` | `rise` off the floor, after `gravity` |
| Yawn / sneeze | `yawn` / `sneezeBuild` → `sneeze` | `yawn`, `sneeze` |
| Ew | `disgust` | — |
| Freezing (teeth chattering) | `cold` | `shiver` |
| Puppy eyes / hope | `pleading` / `hopeful` | `beckon`, hands clasped |
| Smug, eyes closed | `proud` | `crossArms`, `handsOnHips` |
| Jaw set | `grit` | — |
| Rage | `furiousVein` | — |
| Thinking it over | `thinking` | `thinkChin` |
