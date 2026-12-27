---
name: feedback-eyes-lock
description: When the narration says two characters look at each other / lock eyes, turn their bodies and heads to face each other (cheated only ~30° to the lens); pupils sliding sideways in a camera-facing cheat reads as "looking sideways"
metadata:
  type: feedback
---

2026-12-02, gamer-crush chunk 51 ("Their eyes locked."): the user said "make them actually look at each other. Right now they both seem to be looking sideways." The pair was cheated ~50° toward the camera (rot ±130) and `look` turned only their heads ~25% and their pupils; on screen that reads as two people glancing sideways.

**Why:** `look` turns the head only ~25% (max 22°) and the eyes do the rest, so a camera-facing cheat with a sideways glance never sells a mutual stare.

Second round, same day: still "looking sideways" (pupils at the edge of the eye read as a sideways glance). The user's fix, which worked: **remove the pupils (plain white eyes, `pupils: false`) and turn the heads toward each other** (pose `head: [0, ∓28, 0]`; for Emma at rot 118 the turn toward Alex was the NEGATIVE value, check the sign with a still).

**How to apply:**
- Plain white eyes (no pupils) + heads turned toward each other is the look the user wants for a mutual stare.
- Third round (2026-12-03): apply it to EVERY shot where the narration has one character looking at the other ("then at Emma", "she turned toward…", the singles of a stare-down: "No way…", "Velvet?"), not only the two-shot: no sideways pupils anywhere a look at someone is the point. In chunk 51 that meant shots 336–342 (STARE = 20° head turn in the singles).
- For "eyes lock / look at each other / stare at each other" beats, rotate the bodies to face each other, cheated only ~25–30° to the lens (e.g. rot ±118 for a pair on a line across the frame), keep `look` on the partner, and film a tight two-shot from the side they are cheated toward (both faces still read at ~60–65° off camera).
- Keep the ~45° conversation cheat for ordinary dialogue; this is for the moment the story is about the look itself.
- Related: [[feedback-expressive-faces]], [[project-gamer-episode]].
