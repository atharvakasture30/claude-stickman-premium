---
name: project-premium-direction
description: 2026-12-26 premium animation direction adopted from doorlessai/stickman-video-director into /stickman (action cards, gaze leads, overlapping settle, camera motive + landing, depth relay, prop ledger, contact-frame sfx)
metadata:
  type: project
---

On 2026-12-26 the user asked to analyse github.com/doorlessai/stickman-video-director and add its best techniques to /stickman "for extremely premium-looking animations". The result is the section "Premium animation direction" in `.claude/commands/stickman.md` (copied to `tools/pack/fresh/stickman.md`); the full type-by-type analysis and comparison table are in `docs/research/stickman-video-director_analysis.md`.

**Why:** the user wants every chunk to look premium on the first render; the repo's reference films get their quality from causality and staging (anticipation → contact → consequence → settle, eyes leading, staggered reactions, depth layers in camera travel), not from extra effects.

**How to apply:** for every new episode, plan an action card per physical beat, a camera motive per shot and a prop state ledger in the generator; the user's own rules still win where they seem to clash ([[feedback-blur-only-busy]], [[feedback-elevenlabs-sfx]], [[feedback-staging-props]]). Engine audit checks ported from the repo (same-axis-push, repeated-frontality, zoom-only) are NOT built yet: building them changes the src hash and marks rendered chunks stale, so ask first. The clone lives OUTSIDE the project at `C:\Users\admin\Videos\stickman-video-director` (2.3 GB; the packer walks every project folder).
