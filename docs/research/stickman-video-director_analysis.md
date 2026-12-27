# stickman-video-director: analysis and comparison (2026-12-26)

Source: https://github.com/doorlessai/stickman-video-director (MIT), cloned to
`C:\Users\admin\Videos\stickman-video-director` (2.3 GB, kept OUTSIDE the project because
`tools/pack/pack.mjs` walks every project folder). Only ideas were taken; no code or assets were copied.

## 1. What the skill is

One Agent Skill, `directing-stickman-videos` (`skills/directing-stickman-videos/SKILL.md` + ~110
reference guides + ~150 scripts), with two engines and 20 styles:

- **A · Model Engine (A1–A10):** writes storyboards and prompts for video models (Google Flow / Veo,
  Omni Flash, Renoise). The model draws everything; the skill only controls it with locked text.
- **B · Code Engine (B1–B10, "Autopilot"):** renders voiced, captioned, SFX-mixed MP4s locally
  (Node/Python + FFmpeg, one C++/WebGPU 3D studio). Every B style has approved reference films and a
  review gate tied to the actual encode.

Most of its weight is process: event ledgers, review records bound to file hashes, "a technical pass is
not an approval". The reusable craft sits in the B guides (b-action-review, b5-left-stage-motion,
b6-studio, b6-motion-review, b6-art-direction, b8-greek-mythology, b10-performance-direction,
b3-semantic-motion, b4-picture-animation, b7-pixel-theater, storyboard-template, autopilot-sound-system).

## 2. How backgrounds, props and movement are made, by type

| Type | Backgrounds | Props | Movement |
|---|---|---|---|
| **A1–A5, A7–A10** (model prompts: minimal line, beanie, prehistoric, cozy, historical, rubber hose, Ghibli, voxel, paper stop-motion) | Words: a locked environment block per style ("flat 2D cel-shaded scenery…") + negative constraints against clutter. Cozy (A4): every story segment gets a NEW recognizable location. | Four separate scopes per prompt: static design, movable prop identity (no fixed start place), timed transfers (who holds what, what spot becomes empty), final state that persists after a cut. | Timed beat rows per clip ("0–3 s: …"), a visible change every 2–3 s, physical character-driven actions instead of morphs. Continuity at joins: match action phase, prop state and camera momentum. |
| **A6 Amber Noir** | Reference-image-guided warm-gold/dark plates. | Same prompt contract. | Reference-guided clips, finishing pass. |
| **B1/B2** hand-drawn explainers | One held illustration per idea; B2 watercolour washes, one light source, 2–3 colours. | Icons and inserts drawn on the actual object. | Little body motion: fixed whole poses, line draws, state replacement; gaze, blinks, clocks and object inserts carry time. |
| **B3** retro CRT | Code-drawn layers with near/mid/far parallax (near passes fast, far nearly still). | Connector arrows bound to object-local anchors. | "Semantic motion": every moving layer must be credited to an event with a before and after state; a deletion test removes decoration. |
| **B4** survival thriller | Story-specific generated stills, locked-region before/after pairs. | Local prop/environment state reveals (a door opening on the threat). | No picture state lasts > 3 s; holds need a reason; a crop or micro-zoom doesn't reset the clock. |
| **B5** avatar explainer | Left stage of successive "main visuals". | Whole drawn states (before / contact / after) prepared before tweening. | Event relay: entrance → decisive change → readable result → handoff. Setup → anticipation → contact → exaggerated consequence → delayed secondary → recovery. Sparse host gestures (≥ 85 % rest). |
| **B6 Studio 62** (closest to us: real 3D, C++ + WebGPU) | Procedural worlds in code (garden, sea, street): deliberately imperfect geometry (jittered pebbles, uneven ridge tiles, staggered field corners "so no grid runs through"), brush shaders with marks FIXED in world/material space, painted sky banks, raking window light, contact occlusion. | Built from primitives sharing one track with the hand ("hand and prop share the returned track"); a released prop gets its own physics only after release. | `stage.travel` camera rails with marks at anticipation, transit, contact and recovery; eyes lead, then the hand; motion flags: `held-frame`, `repeated-frontality`, `same-axis-push`, `check-depth-and-zoom-only`. |
| **B7** pixel theater | Pixel scenes. | Object responds to the action, then the actor reacts. | Goal → obstacle → payoff per beat; one event ledger drives picture AND sound. |
| **B8** Greek myth | Image-generated cels in a shared world coordinate system, near/mid/far layers. | Prop identity + state chain (owner, place, condition); no swap of pattern/shape across shot sizes. | Per-shot ledger (focus, information change, depth, camera motive and settle point); reveal through occlusion (rock, pillar, shoulder); reactions staggered, never all at once. |
| **B9** whiteboard | Pure white canvas. | Copy/move/scale of drawn objects with a real cursor. | One pen at a time along arc length. |
| **B10** slice of life | Code-drawn 2D rooms, focal hierarchy (character first, textured but quieter background). | Hand touches the prop before it moves; prop released only once it rests on a support. | Full-body key poses first (head, shoulders, torso, pelvis, knees, feet), then IK; continuous weight-bearing walks; big readable time passage (DAY 1 → 2 → 3 + light change + consequence). |

## 3. Comparison with our engine

✅ = we already have it · ◐ = partly, sharpened in /stickman · ➕ = new, added to /stickman · ✖ = not adopted

| # | Technique (repo) | Ours before | Verdict |
|---|---|---|---|
| 1 | Action card per physical beat: trigger → anticipation → contact → consequence → delayed secondary → reaction → settle → next state | three-beat gags (checklist §4), cut on the action | ◐ |
| 2 | One event time drives picture AND sound (the sfx sits on the contact frame, not the word) | sfx on word cues | ➕ |
| 3 | Deletion test: a move or cut that adds no information is decoration | audit `static` (every shot moves) | ➕ (moves need a motive and a landing) |
| 4 | Principal subject's information state changes within ~2.5 s; captions, particles and micro-zooms don't count | `[frozen]`, `static` | ◐ |
| 5 | Camera marks at anticipation / transit / contact / recovery; action leads the camera; settle once read, no drift after the line | `camera.path`, `cruise` | ➕ |
| 6 | Depth relay in travelling shots: near layer wipes fast, subject lands, background settles last; reveals through foreground occluders | sets have depth, no rule | ➕ |
| 7 | Flags: same-axis push chains, repeated frontal quiet shots, a whole chunk with zoom only | none | ➕ (as planning rules; audit check = possible engine follow-up) |
| 8 | Space transition carried by a follow object (thrown ball, paper plane, phone) | whip/zoom cuts | ➕ |
| 9 | Inside one place, vary real viewpoints (door inside/outside, reverse, object POV, high wide, low pass-through); a reframe of the same background counts as one setup | angle rules (≥30°) | ◐ |
| 10 | Gaze leads: eyes → head → body → hand | `look` | ➕ |
| 11 | Overlapping action: secondary parts settle a beat later; unequal phase lengths (slow prep, fast action, held result) | pose `blend` | ➕ |
| 12 | Full-body key poses before wrist IK; reachable targets (move the body, never stretch the arm); weight through hips and the standing leg | `reachR` IK, `[clip]` | ◐ |
| 13 | Arms have a start and an end: rest → prepare → reach → grip → use → release → return; every hand has a task or a natural rest | `[emptyhands]`, `[phone]` | ◐ |
| 14 | Walks: continuous weight, no per-step easing; starts shift weight; on a stop the arms and torso settle after the feet | natural walk, braking stops | ◐ |
| 15 | Reactions staggered and varied across listeners | listeners react | ➕ |
| 16 | A repeated attempt escalates: new viewpoint, more force, a different result | — | ➕ |
| 17 | Prop state chain (owner, place, condition, visible side); final state persists after a cut | "nothing appears or vanishes" | ✅ (kept, stated as a ledger) |
| 18 | Era/place read test: hide the captions; clothes + hair + set must say where and when | clothes by place | ◐ |
| 19 | Imperfect, varied set dressing (seeded sizes, rotations, colours), no perfect grids; texture fixed to the object | seeded `rng()`, crowd variety | ◐ |
| 20 | Grounding light: soft contact shadow/occlusion under every resting prop and foot, motivated light sources in frame with a pool or spill, matte cloth | toon key/fill, `premium` style | ◐ |
| 21 | Focal hierarchy: the character is the brightest, most contrasted thing; background textured but quieter; no empty flat walls, no filler rooms | blur only busy | ➕ |
| 22 | Time passage is big and has a consequence (chip + light change + changed props) | clock swing, `chip` | ◐ |
| 23 | Visual-density menu: ≥ 4 devices per segment (action, environment change, metaphor, icon, particles/light, camera move, foreground wipe, match cut, oversized object) | dream, panels, cards | ➕ (as a menu) |
| 24 | Match cuts (shape or motion carried across a cut) | cut vocabulary | ➕ |
| 25 | 0–1 s: the character is already doing something; end on the result, no recap filler | hook (Shorts) | ➕ for every chunk |
| 26 | Sound: contact → body → tail; a recurring source changes distance/occlusion as the plot moves (not just volume); ambience beds change with place/time; an audio cut before a big reveal; strongest hits saved for few payoffs | ElevenLabs sfx, auto whooshes | ➕ |
| 27 | Review at 1× with sound, then frames before/at/after each contact and both sides of every cut; camera extremes checked for set edges | sheets, review.mjs | ◐ |
| 28 | Determinism (state from absolute time) | ✅ episode clock | ✅ |
| 29 | Bounded cartoon squash/stretch with recovery | no squash in our rig | ✖ (sell impacts with pose, `shake`/`impulse`, DustBurst, cut on action; never stretch limbs) |
| 30 | Hash-bound review JSON, 35 sub-checks, approval files | user reviews each chunk | ✖ (the user's chunk review replaces it) |
| 31 | Max 3 s per picture state (B4) | — | ✖ as a hard rule (our dialogue shots run longer); kept as the 2.5 s information rule (#4) |
| 32 | Model-engine prompt locks, image generation for cels | — | ✖ (we draw everything in 3D code) |

## 4. Possible engine follow-ups (not done: each changes the `src/` hash and marks every rendered chunk stale)

- Audit warnings ported from `scripts/b6-camera.mjs`: `same-axis-push` (≥ 2 consecutive shots of slow
  push-in on one axis over ≥ 3.4 s), `repeated-frontality` (consecutive near-still frontal shots ≥ 3.5 s),
  `zoom-only` (a chunk ≥ 6 s whose cameras never travel ≥ 0.35 frame widths, turn ≥ 12° or dolly).
- `[secondary]` hint: a pose change where the head, arms and body all blend over the same window.
- Contact-frame sfx: `sfx[].at: {actor, contact: 'R'}` resolving to the frame a hand reaches its target.
