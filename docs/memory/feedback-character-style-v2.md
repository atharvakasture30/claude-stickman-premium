---
name: feedback-character-style-v2
description: "2026-12-15: character style v2 is the default for new videos: coloured sculpted hair on everyone EXCEPT Alex, layered clothes, male/female body shapes, clear age cues (parents = adults, not grandparents); white hair only for the old; classic kept as a switch + backup"
metadata:
  type: feedback
---

The user asked to add coloured hair and better clothes, studied from their reference `Downloads/videoplayback (5).mp4`, while keeping our own look for uniqueness, and to save it so future videos use it, with a backup to revert. Mid-build they added:
- "No need to give Alex hair... rest everyone... fine." Alex, older Alex and Future Alex stay bald with the sweatband.
- "The parents look like grandpas." The second reference, `Downloads/videoplayback (6).mp4`, shows how kids, teens, late teens, adults and old people differ.
- "No one young should have white hair (unless explicitly mentioned). White hair is reserved for old people."

Later the same day (2026-12-15): Peyton's small curls looked like a boy's haircut, so curly is now a big shoulder-length mass of curls; Holly's ponytail gets side hair falling in front of the ears like Emma's (applies to every ponytail); and "give different body shapes to boys and girls, just like in the reference videos": men are broad and boxy with square shoulders, women have a waist and hips, kids stay straight (`figure`, docs/style/v2_bodies.jpg).

**Why:** the coloured hair and layered clothes make characters easier to tell apart and richer, without losing the ink-head identity. Grey hair, age lines and glasses on the parents read as grandparents.

**How to apply:**
- New episodes are v2 automatically (`src/engine/charstyle.ts` `DEFAULT_CHAR_STYLE`). Episodes rendered before 2026-12-15 are pinned classic in `CLASSIC_EPISODES`. An episode can choose with `look.characters`.
- Registry looks for v2 live in `characters.json` `look2`, with `thumb2` for thumbnails. One-off characters get an `age`.
- Parents are `age: "adult"`: natural hair colour, dads with `beard: "stubble"`, no grey hair, lines or glasses. Only `age: "old"` gets white or silver hair, glasses and a full beard. Audit `[hair]` warns on a young white-haired character; `whiteHair: "<reason>"` only when the script says so.
- Spec: docs/STYLE.md "Character style v2". Comparison: docs/style/v2_comparison.jpg.
- To revert: set `DEFAULT_CHAR_STYLE = 'classic'`. Full pre-v2 sources are in `backups/style-classic-2026-12-15/` (README there).

Related: [[feedback-girls-have-hair]], [[feedback-premium-and-contact]], [[feedback-recurring-characters]], [[project-ifology-style-channel]].
