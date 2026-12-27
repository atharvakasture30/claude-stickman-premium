---
name: feedback-expressive-faces
description: User wants characters more expressive — exaggerated cartoon faces on comedic/emotional beats, not mild neutral ones
metadata:
  type: feedback
---

On 2026-11-19 (chunk 8 of the crush episode) the user asked for Alex's "Wow, okay, that hurts" to be a funny "> D" face (squinted > < eyes, big open grin) instead of a mild wince, and said: "make the characters a little more expressive in the future".

**Why:** mild/neutral faces read flat; the gag lines land only when the face sells them.

**How to apply:** on every punchline, reaction and emotional beat, pick an exaggerated face and change it within the shot (faces[] keys on word cues) rather than holding one mild expression. Listeners shouldn't sit on "neutral" — give them a reaction (smirk, worried, awe, etc.). Use the cartoon eye glyphs added for this: FACES `xd` (> < + D grin), `lovestruck` (heart eyes), `starstruck` (star eyes), `dizzy` (spiral eyes), or `eyeShape` on a Face object. Pair with body poses (hand to heart, head tilt, shrug). See [[feedback-big-face]], [[project-crush-episode]].

2026-11-20 additions:
- ">:(" (amused-angry mock outrage, Marcus's "who was the best man?!") = angry V-brows, narrowed lidded eyes and a pout, with a smirk and blush on the punch word.
- Flustered = wide eyes with pupils, small open mouth, blush and sweat.
- Laughing = `xd` plus `laugh: true` (continuous motion, never keyed bounces that run out).
Recipes are in docs/FIRST_RENDER_CHECKLIST.md §2.

2026-11-21: the user asked to make characters HIGHLY expressive with star eyes, heart eyes "etc and all other emotions we discussed", in both the main skill and the collaborator copy. Then they added **spoon eyes** for "smirk" / "I know something you don't", corrected to plain white half-moon eyes under a flat lid line, **no pupil** ("the eyeball isn't visible"). Everything is now in `docs/EXPRESSIONS.md` (emotion → preset → pose table, rules) and `docs/expressions_sheet.jpg` (every preset, labelled). New presets: heartEyes, starEyes, spiralEyes, laughing, smirk (now spoon eyes), knowing, spoonEyes, mockAngry, mockAngryPunch, flustered, awkward, panic, pout, happyTears. The audit `[face]` check warns when an emotional line has no expression on the character in focus.

2026-11-21 (later): the user asked for "an expression with a clear sweat drop on the forehead… the same expression Emma gives when she says '…Right, the TRAILER'". It is `sweatSmile` (alias `busted`, the 😅 face), paired with the new `scratchHead` pose. The engine's sweat drop never showed (it sat under the headband line), so `sweat: true` now draws a big outlined light-blue teardrop on the upper forehead, beside the brow, on every face that uses it (flustered, panic, scared, embarrassed, awkward…).
