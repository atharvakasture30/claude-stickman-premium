---
name: project-motion-logic
description: 2026-12-26 motion v2 + motion logic (acts, talk gestures, mood body language), the reference walk with the leg jerk removed, and character design v3 (male/female dimorphism, real skirts); built in the dev copy C:\Users\admin\Videos\stickman-motion-dev and MERGED into main 2026-12-26
metadata:
  type: project
---

On 2026-12-26 the user approved motion v2 (planted footsteps, smooth paths) and asked for better motion LOGIC: "what do
the characters do when they're talking, where do their hands go, how do they pull out chairs and sit, how would they
kneel in a 1000x gravity video, what are their faces… hundreds of simple actions". Built in the dev copy
`C:\Users\admin\Videos\stickman-motion-dev` (src/ + tools/ copies; node_modules and public are junctions to this
project, so never write into its public). Status and the merge checklist: its `ACTIONS_PLAN.md`; the reference for
writing acts: its `docs/MOTION_LOGIC.md`; the showcase: `out/actionlab.mp4` (composition ActionLab).

**Why:** the user found the movement "unnatural and jerky" and wants premium-looking performances without hand-keying
every pose.

**How to apply:** until the user says to merge, the main engine is unchanged (classic output was verified identical for
mom-hires-girl, 1014 samples). On merge: copy the files listed in ACTIONS_PLAN.md, add pointers in CLAUDE.md and
`.claude/commands/stickman.md` + `tools/pack/fresh/stickman.md` (identical), repack, and tell stickman-long-58 first
(the engine hash changes; mom-hires-girl stays classic, so its chunks assemble with `--accept-mixed`). After the merge,
new episodes write `acts` (66 so far) instead of hand-keyed physical business, and add a new act (following the
grammar in MOTION_LOGIC.md) whenever a script needs one that is missing. Related: [[project-premium-direction]].

**Later the same day (2026-12-26):** the user said the walk "still gives the leg a little vibrating jerk" and that "the
boys and the girls look nearly the same" next to their reference `Downloads/videoplayback (8).mp4`, and asked for
stronger body dimorphism and better clothing. Both are done in the dev copy. The jerk came from exact IK at full leg
extension; a smooth knee curve plus a ≤2.5 % invisible limb stretch fixes it. Character design v3 (charstyle.ts
`designV3`) is the default for new episodes, and `V2_DESIGN_EPISODES` pins mom-hires-girl, crush-boxer and the other
episodes made in v2. Men get square broad shoulders, thick limbs and big shoes. Women get narrow shoulders with puffed
sleeves, a waist, slim legs, lashes, real A-line skirts that drape when sitting or kneeling, and waist seams. Coats and
jackets get piping, and there is a new `necklace` field. Review files in the dev copy: `out/walk_compare.mp4` and
`out/design_compare.jpg`. Merge notes are in the dev copy's `MERGE_TEXT.md`. Main's ShotView.tsx and types.ts changed
after the copy was made, so merge those two by hand. Open question for the user at merge time: should crush-boxer
(storyboarded in v2) switch to v3?

**Merged 2026-12-26.** The user said: "Yes. Merge everything into the main engine. Also; the crush-boxer episode should
switch to the new design and re-render it's stills".
- **What main now has:** motion v2, acts, the walk and design v3 in src.
- **Kept from the other session:** the collage `image` panels in ShotView.tsx/types.ts, and its newer tools/chunk.mjs.
- **Docs:**
  - CLAUDE.md (two bullets);
  - docs/STYLE.md "Character design v3";
  - docs/MOTION_LOGIC.md;
  - FIRST_RENDER_CHECKLIST §4;
  - EXPRESSIONS.md;
  - stickman.md + its fresh copy (identical).
- **Packs:** both repacked.
- **Checks after the merge:**
  - selftests 25/25;
  - mom-hires-girl's full actor state identical to the pre-merge main (7143 lines);
  - its audit has 0 errors.
- **Backup:** the pre-merge backup is in the dev copy's `main_premerge_backup/`, not in main's backups/, because the
  packer ships backups/.
- **crush-boxer:**
  - crush-boxer, crush-boxer-clips and boxlab were removed from `V2_DESIGN_EPISODES`, so they get v3.
  - crush-boxer also gets motion v2, because it was never in `CLASSIC_MOTION_EPISODES`.
  - Its stills were handed to the crush-boxer session (stickman-long-37), whose user asked it to take the episode back.
    It re-runs framecheck --fix, the generator, the storyboards and the phone clips.
  - Message that session about anything to do with crush-boxer.
