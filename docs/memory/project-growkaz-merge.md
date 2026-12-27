---
name: project-growkaz-merge
description: "2026-11-17: user asked to combine this project with the GrowKaz Stickman skill for best-quality animation, styled like their reference video; 3D engine kept, GrowKaz craft merged in"
metadata:
  type: project
---

On 2026-11-17, right after setup, the user asked to "combine this skill with the existing GrowKaz skill to create the best quality stick-figure animations", in the style of their reference video `C:\Users\admin\Downloads\videoplayback (3).mp4`.
- The reference is 12:46 long. It is an IFOLOGY-style 3D episode with an orange-hoodie hero (brown hair, jeans), low-poly suburbs, strong background blur, glowing lamps, rain, navy note cards with pill tags, white time chips and slanted yellow taglines.
- The user picked all four upgrades: the cinematic camera look, the reference-style graphics, GrowKaz's editing vocabulary, and the voiceover-first pipeline. All four are built; see CLAUDE.md, "Cinematic look".

**Why:** the user wants the best quality and that look. GrowKaz draws in 2D canvas, while the reference is 3D, so the 3D engine stays and GrowKaz contributes its craft: grade styles, lens, freeze/bigface/transitions, its voiceover-first intake and the style grid.

**How to apply:**
- Default to `look.style: "house"`. Offer `node tools/styles.mjs` when starting a new episode.
- Shoot like the reference (bigface reactions, note cards, chips, rain and haze).
- Don't copy the reference channel's hero: keep our sweatband and charcoal joggers, not brown hair and jeans.
- Leave the GrowKaz plugin itself untouched.
- Related: [[project-ifology-style-channel]], [[project-fish-pending]].
