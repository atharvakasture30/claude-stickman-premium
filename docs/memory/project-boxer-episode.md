---
name: project-boxer-episode
description: "Episode 5 'What If Your Crush Was a Boxer?' (crush-boxer): fully planned 2026-12-25 (129 chunks, 851 shots, generator out/crush-boxer/gen partA–J, audit 0 errors); storyboards next, then the user's ElevenLabs voice"
metadata:
  type: project
---

Script: `C:\Users\admin\Downloads\what_if_your_crush_was_a_boxer_rewritten (1).md` (copy: public/episodes/crush-boxer/script_original.md), sent 2026-12-24.

**Why:** the chunked workflow ([[project-chunked-delivery]]): script → scene plan → storyboards → the user's voices → one chunk at a time.

**How to apply:**
- Generator: `node out/crush-boxer/gen/plan_generator.mjs` then `node tools/episode.mjs draft crush-boxer` (run the pair twice:
  walk chaining reads the draft durations), then `node tools/qa.cjs audit crush-boxer` (0 errors on 2026-12-25).
- New engine pieces made for it: sets eastwing, carters, boxgym, arena, backstage (src/sets/ep5sets.tsx); props in
  src/sets/boxProps.tsx; gloves/wraps/cast/mitts in Stickman.tsx; liveScreen modes fight + bracket; boxing poses `BX` in
  gen/helpers.mjs; new characters coachCarter, luis, tank, mrLewis, principalVance, doctor, blake, mason, ryanBoxer, tankCoach,
  announcer, referee (ryanBoxer is NOT the registered `ryan`).
- Decisions (the user, 2026-12-24): Alex's surname in the winner line is **Matthews** (never the user's real surname,
  see [[feedback-no-real-surname]]); the "missing cat" line is planted visually: a grey gym cat "Jabs" in the gym scenes
  and a MISSING CAT flyer (GYM_PROPS `flyer: true`), no spoken change.
- The announcer's "WELCOME TO THE WESTVIEW VERSUS NORTH HIGH…" line sits in an [SFX] tag in the script; it is planned as a
  recorded announcer line (shot c93-01): the user must record it.
- Defaults kept: Emma's registered look at school, black hoodie for training, right-arm cast after the injury; Alex fights
  in orange vest/black trunks/orange gloves + sweatband, black/gold robe; Tank and North High in black.
- 2026-12-25 storyboard review: ~330 shots were badly framed though the audit passed (arena cameras aimed as if the ring
  canvas were on the floor — it is at y=1.0 — so fighters' heads were cut off; lenses inside bodies; backs of heads).
  `npx tsx out/crush-boxer/framecheck.ts crush-boxer [--fix]` flags near/headcut/back/huge/empty/block per shot and, with
  --fix, picks a corrected camera per shot (lift, pull back, preset) that adds NO audit error, into
  `out/crush-boxer/gen/camfix.json`; plan_generator applies each fix only while the authored camera is unchanged
  (`_skip` lists inserts whose authored camera is meant). Re-run `--fix` after re-authoring cameras. Phone clips:
  `node out/crush-boxer/gen/clips_gen.mjs` → episode `crush-boxer-clips`, rendered (frames 9-188 / 189-440) into
  `public/episodes/crush-boxer/clips/eclipse_viral.mp4` and `tank_reel.mp4`.
- **2026-12-26: resumed after the merge of motion v2 + design v3** (crush-boxer now uses both; the other session
  owns that engine work). Re-ran `framecheck.ts --fix` for the new bodies (281 camfix entries; c13-06 and c67-07 set by
  hand in camfix.json), fixed 13 new audit errors in the parts (wider v3 arms: fighters spaced apart in c86-04/05,
  c96-07, c111-03; hook-ribs reach; ref wave later in c116-06; Emma 4 cm off the locker; Tank's coach 10 cm off the
  ring; day-27 kick spot `dx`; phone held up with `reachR: {to: 'phone'}` when seated). Audit: 1 error left, #176
  c28-01 [phone]: a motion v2 one-frame hand drop at a walk→sit key, reported to the other session (engine side).
  Helpers: `out/crush-boxer/auditslice.ts <i…>`, `trycam.ts <i> '<cam json>'…`, `tryshot.ts <i> '(s,A)=>{…}'…`
  (test an edit on one shot without regenerating), `handprobe.ts <i> <id> t0 t1 step`. Storyboards re-rendering
  (sb_runner, log review/sb_run4.log); then blankcmp.py and the sheet review.
- **2026-12-26 (later): framing pass 2.** #176 was fixed in the engine by the other session, and the audit was clean
  (0 errors). Changes:
  - `framecheck.ts` v5 also flags over-the-shoulder heads (`ots:`), props in the sight line (bags, ring posts,
    the carters trunk: `prop:`) and ropes across a face (`rope`).
  - `--side` flags close-ups whose face is turned more than 50° from the lens. A 56° close-up already reads as the
    back of the head.
  - `faceprobe.ts <id> <i…>` prints where a face points and its angle to the lens.
  - Chunk 10 restaged: Alex at the storage door (`WALL_A` in partA). Corridor cameras must stay at |z| < 1.1, or
    they sit inside the lockers.
  - The coach-at-the-bag camera (partE/partG) was behind Carter; it is now beside Alex.
  - The seated hand-wrapping reach in c88/c91 was at chin height; it is now at the chest.
  - Fixer results that came out worse were reverted: their entry was deleted and the id added to `_skip`, or the
    camera was set by hand (c25-08, c121-06, c88-03).
  - Review tools in out/crush-boxer/review/:
    - `blankcmp.py` + `pairs.py`: the original still against the new one, for every shot whose frame got flatter;
    - `ovpages.py nv`: overview pages of the current stills;
    - `sb_runner.mjs`: `CHUNKS=a,b BATCH=1` limits the run.
  - `framecheck --fix` now also tries face-front cameras: lenses aimed from where the face actually points, 15–38°
    off, at 1.15–2.6 m. These fixed 20 speaker-profile shots. Debug one shot with `DBG=<id>`, which prints its
    ranked candidates.
  - Cameras inside the ring must sit above the canvas: arena y 1.0, boxgym 0.8. Count shots at y 0.35–0.7
    rendered as a blank beige frame.
  - Alex's hoodie read yellow inside the boxgym ring by day: the lit band clipped. Fixed in src (crush-boxer
    only): `gym` palette hemi 1.6 / keyInt 1.1 (was 2.0 / 1.45), daytime ring lamp intensity 2 (was 10).
  - `framecheck` `inwall` check: per-room limits for the two-room sets. The eastwing corridor allows |z| ≤ 1.1;
    the storage room x 6.25–11.35, |z| ≤ 2.35; the backstage corridor |z| ≤ 1.15. A pull-back fix had put 26
    cameras inside walls and lockers, which rendered flat brown or green frames. Score 10, so no fix may land in a
    wall. After every fix pass, check `blankcmp.py` for new WORSE shots before sending sheets.
- **2026-12-26: split into two parts** (the user: the full script is about 60–65 min, too long for retention). The
  scripts are now `Downloads/what_if_your_crush_was_a_boxer_part_1 (1).md` and `…_part_2_revised.md`.
  - Part 1 ends at Luis stepping into the ring. Re-hook: Luis's counter broke Emma's wrist — will he hurt Alex?
  - Part 2 opens with a recap. Plan: two episodes, `crush-boxer` (chunks 1–64) and `crush-boxer-2`.
  - VO folder: `Downloads/box sound`. I generated the lines from "You expected a terrifying lecture" to "Mostly."
    and the 5 missing Beat C lines, all Eleven v4 s50/sim75.
  - Boxing SFX pack + music mood `determined` (public/sfx/el README "Added 2026-12-26"). Punch cues in the plan
    still use the generic `impact`: switch them to punchBag/punchMitt/punchBody/punchJab/bodyFall when re-planning.
- **2026-12-26: the re-plan** follows the final part scripts and, for chunks 1–23, the user's actual recordings:
  - Recorded narrator lines the script lacks are now shots: the vending machine, "Then, her playful expression
    disappears…", "Standing in the harsh yellow light was Emma…", "No one. Except you." The skipped "end up in a
    boxing ring yourself" is a silent beat. The chalk-outline and late-replacement lines are gone.
  - plan_generator.mjs still builds ONE shot list, then writes two episodes: `crush-boxer` (Part 1, chunks 1–64) and
    `crush-boxer-2` (Part 2, from the recap chunk `newChunk(64.5)`). Each part numbers its chunks from 1; shot ids keep
    their old prefixes (c65-…), so one camfix.json serves both.
  - Tools take `SLUG=crush-boxer-2` (sb_runner, auditslice, trycam, tryshot, faceprobe, handprobe, review py). The
    framecheck slug argument shares the camfix.
  - Old full-episode plan: review/ep_full_presplit.json. blankcmp and pairs map the original tiles by shot id from it.
  - Numeric 'impact' cues in fight/training shots become punchJab/punchBag at generation time. Bells are ringBell.
    Music mood `determined` sits in chunks 49, 56 (P1) and 80–81, 106 (P2, the walkout).
  - New cast member `teacher` (the professor Alex called "mom").
  - Part 2's announcer says "Alex Matthews": the user's script has their real surname there; never use it.
- **2026-12-27: storyboards for both parts are done** (P1 436 shots, P2 429; both audits 0 errors).
  - Every still had failed: the validator didn't know the boxing sfx names. They are now in `SFX_NAMES`
    (src/episode/validate.ts). Any new sfx name goes there AND in episode_audio.py LIB. `out/crush-boxer/valcheck.ts`
    runs the validator on both parts.
  - Background renders get stopped for low memory while the session is idle. Run sb_runner in the FOREGROUND, about
    10 chunks per call (`CHUNKS=a,b,… BATCH=1`, ≤ 9 min). After a regeneration, `review/restale.mjs <slug> <old ep>
    <old timing>` keeps the stills of unchanged shots (moved to their new index, touched) and drops changed ones; back
    up episode.json + timing.json before regenerating.
  - **Inserting a shot renumbers the later ids in that chunk** (c13-02 → c13-03…): move their camfix keys and
    `_skip` entries to the new ids, or their fixes silently stop applying (Emma vanished from "CLOSE THE DOOR!").
  - With v3 heads, a close-up ~40° off the face already reads as the back of the head. `SIDE_DEG=34 framecheck
    --side --fix` fixed ~55 shots; another 20 came out worse and were reverted (old entry back + `_skip`). Always
    compare old vs new stills (`review/sidepairs.py`, backup in review/stills_pre_side34) after a fix pass.
  - Hand fixes: the storage-door D_CAMS.hero cameras are now inside the doorway (Alex faces the room); the crinkle beat is
    split into "Marcus leans in" (he walks up to a camera at the door end) + a chip-bag insert; Marcus turns to Alex for
    "RUN!"; storage-room bigface('hero') at angle 28 (not -46); Luis's reveal is filmed from inside the ring; the recap
    Marcus shot is from below the cap brim; c11-03 has an explicit camera (it was a blank wall); Part 2's unreadable
    email insert is a `note` card.
