---
name: feedback-blur-only-busy
description: "Lens blur only to pull one subject out of a noisy background; never on lone subjects on plain backdrops, mediums/wides, or crowd/game sets (fair, stadium)"
metadata:
  type: feedback
---

Blur (depth of field) applies ONLY when the background is too noisy and the shot is about one specific subject. No blur when Alex is the only one on screen against a plain backdrop (the void shots in chunk 3 of rewind-crush were blurred all over), and none in crowd or game sets (school fair, stadiums, games), where the crowd is the point of the shot.

**Why:** the user saw "unnecessary blur on the whole screen" in rewind-crush chunks 1–5 (2026-11-23). They want the world readable; blur is a tool for separating one subject, not a house look.

**How to apply:**
- `autoDof` (src/engine/Cinema.tsx) now blurs only close-ups (camera within ~1.6 m) in sets marked `blur: 'busy'` (classroom, cafeteria, corridor, subway, cafe, city). Every other shot is sharp.
- Crowd and game sets carry `blur: false` (fair, stadium); give every new arena, game or crowd set the same.
- Don't add `fx.dof` "for the look".
- Written into `.claude/commands/stickman.md` (both copies), CLAUDE.md "Lens", and FIRST_RENDER_CHECKLIST.md.
- Related: [[project-rewind-episode]].
