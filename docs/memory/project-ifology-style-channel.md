---
name: project-ifology-style-channel
description: "Goal and key decisions for the 3D stickman longform channel (IFOLOGY-style hero in an ORANGE hoodie + white sweatband chosen at setup 2026-11-17, Remotion+Three engine, ElevenLabs voice)"
metadata:
  node_type: memory
  type: project
  originSessionId: 02ad560f-9c9c-4dbc-a8d1-5ccfbd6dc36c
  modified: 2026-10-27T00:22:08.313Z
---

The user is building a faceless YouTube channel of 3D stickman "What If" videos. They want it modelled on **IFOLOGY FILMS**, specifically its top videos "What IF You Were 10x Faster?" (y300HjYnHPw), "Stop Time" (YznR5NmI3bc) and "Shapeshift" (RxAhxw6Emec). Their main character must look like IFOLOGY's lead in their own colours. On 2026-11-17 (chosen at setup) the outfit became a **bright orange hoodie** with cream trim, a white sweatband, charcoal joggers and white sneakers. Decided on 2026-10-26:
- They explicitly asked for **Remotion + a 3D drawing kit**, so everything is drawn and animated in code with Three.js and is free per video.
- Sound effects are synthesized in **Python**.
- The voice comes from **ElevenLabs** (chosen at setup 2026-11-17: via an ElevenLabs MCP or audio files the user supplies), not Fish. See [[project-narrator-voice]].
- Fish's AI video models were rejected: too expensive for 10-min videos, since the balance was 250k credits.
- The first deliverable was a 4 s 1080p test: the hero takes a pill and runs 100x faster.

**Why:** they want a repeatable, low-cost system they can prompt from Claude Code to produce longform videos.
**How to apply:**
- Keep the IFOLOGY look: black sphere head with a cream crescent, tiny line-art face, toon low-poly suburb, heavy vignette.
- The hero wears the orange hoodie (`#f07a1f`) and white sweatband in `src/cast.ts` (2026-11-17). Keep orange and amber off the supporting cast so he stands out, and never describe an old outfit (red or purple hoodie) in narration or prompts.
- Finished videos go flat in `final/`, named by title, so the user can browse them in one folder; `thumbnails/` and `archive/` sit inside it.
- Final output is always 1080p.
- See [[feedback-review-and-fix-loop]].
