---
name: feedback-solids-and-lipsync
description: "Solid objects never pass through each other (except a ghost/intangible power); lips move only while that character's voice plays; no abrupt cuts from squeezed shots"
metadata:
  type: feedback
---

The user's review of rewind-crush chunks 1–9 (2026-11-23) set three rules:
1. **Solid objects never pass through each other.** Emma's hand went through the cafeteria table in chunk 9. The only exception is a story whose superpower is passing through things: walking through walls, being invisible, or being a ghost.
2. **Lips move ONLY while the voice audio is playing.** No flapping in pauses, under the narrator, or on characters who aren't speaking.
3. **No abrupt camera cuts.** In chunk 4 a line was squeezed to 0.5 s and cut away mid-sentence.

**Why:** these read as glitches. The user wants every chunk right on its first render ([[feedback-first-render-quality]]).

**How to apply:**
- Engine: `restOnSurfaces` (actor.ts) rests hands on furniture tops. The audit's `[clip]` check (limbs.ts) errors on limbs inside furniture. A ghost or wall-walker gets `intangible: true`.
- Lip sync: `timing.json` `shots[].voice` (loudness per frame) drives only the speaker's (`who`) mouth. Never fake chatter with `talk` in narrator shots.
- Silent `hold` beats must sit in real silence. Align places them after the previous line ends, and `clips.mjs voice` adds missing pauses. Check that no shot holding a line is under ~1 s.
- Written into `.claude/commands/stickman.md` (both copies), CLAUDE.md and FIRST_RENDER_CHECKLIST.md.
- **Seamless assembly (the user's rule, 2026-11-23):** the stitched episode must look as if it was generated in one go, with no chunk-by-chunk seams.
  - Chunks are exact frame ranges of one timeline, and the final soundtrack is one continuous mix.
  - Before `assemble`, re-render every "older engine" chunk with `--force`, one at a time. `assemble` refuses mixed engines and frame drift.
  - Then check `out/<slug>/joins.png`.
- Related: [[feedback-blur-only-busy]], [[project-rewind-episode]].

**2026-12-16 (the user, mom-hires-girl chunk 3: "Alex's hand goes through his laptop... Remember the primary rule: solid objects do not pass through each other unless explicitly mentioned. Since this episode has nothing to do with superpowers, passing through solids should not happen at all"):** props are solid too, not only furniture. The audit's `[clip]` now includes scene props through `propSolids()` (src/episode/limbs.ts; laptop screen + base so far) and checks the wrist and palm as well as the fingertips; typing poses reach the KEYBOARD (≈0.5 m forward, y 0.8 over a 0.75 desk), not the screen. Add any new prop that hands work on (keyboard, book stack, register) to `propSolids`.
