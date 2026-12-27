---
name: feedback-scene-continuity
description: "Nobody vanishes between shots of one scene; walk-and-talk scenes keep everyone walking through every shot (the user's rule, 2026-11-26)"
metadata:
  type: feedback
---

The user's review of rewind-crush (2026-11-26) set two rules:
1. **Characters never vanish between shots of one scene.** In chunk 34 Marcus disappeared from one shot while the camera looked right at where he was walking.
2. **When the narration has them walking, they keep walking.** Characters stopped in walk-and-talk scenes, standing for the close-ups, even though the story has them walking on.

**Why:** both read as glitches in the stitched episode ([[feedback-first-render-quality]], [[feedback-solids-and-lipsync]]).

**How to apply:**
- The audit's `[vanish]` / `[walkstop]` checks (`src/episode/scenecont.ts`, with a self-test) run at every cut inside one scene. A scene is the same set, time and variant, with no dip/fade, chip, rewind or flashback.
  - `[vanish]` errors when someone is left out while their spot is in frame; it warns on a pop-in.
  - `[walkstop]` warns when walkers stop dead at a cut, or park and restart.
- Walk-and-talk staging:
  - Every walker gets a path through every shot, continuing from where the last shot left them (~0.85–0.9 m/s; the walk stride is fixed at 1.3 m, so slower looks like slow-mo). Face the walk direction and keep `look` on the partner.
  - Add `carry: true` when there is a gesture pose.
  - Preset close-ups follow their target. Put the camera in front, on the side the face turns to; for two-shots use `base: "pair"` with angle −20.
  - Explicit cameras travel with the walkers.
  - Someone talking to a person walking behind them faces forward; the head can't turn that far, so it would read as a profile.
  - Short carried steps (a kiss lean) need `strafe: true`.
- Put background extras off the walking lane. The school set's chatting groups were moved onto the lawn.
- Related: [[project-rewind-episode]].
