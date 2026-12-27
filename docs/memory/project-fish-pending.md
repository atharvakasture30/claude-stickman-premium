---
name: project-fish-pending
description: "Voice is ElevenLabs (MCP or user-supplied files), chosen at setup 2026-11-17; narrator not picked yet; Fish is not used"
metadata:
  type: project
---

**Update 2026-11-21:** in practice the user records every line in ElevenLabs with their own narrator, Alex, Emma and Marcus voices and sends the clips in chunks (see [[project-chunked-delivery]], [[feedback-recurring-characters]]). Reuse those same voices for every episode; nobody auditions narrators.

At setup (2026-11-17) the user said they'll voice episodes with **ElevenLabs**, either through an ElevenLabs MCP connection or by handing over audio files themselves. Thumbnails are `chatgpt` mode, so the Fish Audio MCP is not needed at all.

**Why:** the user's own choice of TTS provider at setup.

**How to apply:**
- Before the first voice-over, check whether ElevenLabs tools are available. If so, audition 3–4 calm, warm storyteller narrators with the user and record the pick in [[project-narrator-voice]]. If not, ask the user for one audio file per section in `sections.json`.
- Load the audio with `node tools/episode.mjs fetch <slug> s01=<local path or URL> …` (local paths supported since setup), then `align`.
- `docs/FISH_SETUP.md` applies only if the user switches back to Fish.
- Related: [[project-thumbnails-gpt-image]].
