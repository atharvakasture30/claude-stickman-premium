---
name: feedback-living-background
description: Background people are never static NPCs and look exactly like the main cast (same stickman, varied heights/builds/outfits); they chat, laugh, nod, glance, scroll, clap and walk; focus comes from blur
metadata:
  type: feedback
---

2026-11-30, the user (reviewing gamer-crush chunks 1–22): "throughout all chunks, background people appear as non-moving NPCs. No; just like in any real situation, they should appear as real people, laughing, talking, walking, etc. If we want to focus on someone in particular, we use blur; but we don't keep other people as static NPCs."

**Why:** frozen extras read as a cheap game cutscene; the reference look is a living school.

Same day, after seeing the first version: "the background people look... different. They look like big blocks of rectangle... They should look exactly like the main cast; with different shapes and sizes; short, tall, big, thin, small etc."

**How to apply (built 2026-11-30):**
- Set crowds are drawn by src/sets/crowd.tsx with the cast's own Stickman (evalActor + Stickman): `crowdCast` gives each a seeded body (height 0.86–1.1, build 0.8–1.4) and outfit (tee/hoodie/jacket, some caps/beanies/glasses, girls' hairstyles), and `unlike()` keeps them from looking like a recurring character. Renders ~30% slower; fine.
- Sets describe crowds with `standExtra`, `seatedExtra`, `walkExtra` (src/sets/roomkit.tsx → CrowdSpec); they are posed every frame on the episode clock (`AmbientClock`, provided by ShotView), so the motion runs on across cuts: ambient 'chatter' (talk in turns with mouth, laughs, nods), phones, clap/cheer. `quiet: true` = an audience that reacts but never chats. `walkExtra(b, {a, b, speed, pause})` = a walker strolling a lane, pausing and turning back; lanes must stay clear of the cast's marks (corridor: 4 lanes in |x| > 6.2, z ±0.95).
- Episode actors: `ambient` is set automatically in resolveShotActors: unregistered extras 'chatter' (talk gestures + mouth + laughs + nods; scripted `poses`/`hold` keep their hands), named characters who aren't the speaker 'listen' (nods, weight shifts, lips shut, per the lip-sync rule). Explicit `talk`/`laugh` take over; `ambient: false` turns it off.
- New busy sets: build their crowds with these functions (never merged static figures) and give them walkers where a lane is free.
- Same day, chunk 11: "the classroom scene has 2 Emma's. Even if they are slightly different, they look the same from a distance" (a curly-haired extra in a teal top). Hairstyle changes aren't enough: an extra's TOP COLOUR must never be a recurring character's signature colour. `unlike()` uses `clash()` (RGB-close, or the same saturated hue at a similar lightness) and recolours such a top from `SAFE_TOPS` (lime, mint, pale yellow, greys, rose, cream, mauve, charcoal, pale blue, lilac-white, khaki). New extras' palettes: pick from those, not teal/green/pink/crimson/lavender/navy.
- Related: [[feedback-solids-and-lipsync]], [[feedback-blur-only-busy]], [[feedback-scene-continuity]].
