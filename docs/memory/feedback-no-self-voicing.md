---
name: feedback-no-self-voicing
description: Never generate missing voice-overs myself; give the user the text to review and record, even though the ElevenLabs MCP is connected
metadata:
  type: feedback
---

When a voice-over is missing, do NOT generate it with the ElevenLabs MCP. Give the user the exact text (a copy-paste .md) and wait for their recordings. The one exception so far was 2026-12-26 (mom-hires-girl chunks 114/125/126), and only after the user had reviewed the shortened text and asked for it.

**Why:** the user often cuts parts of lines while recording, to tighten the script, and forgets to update the script; their recordings are the real script.

**How to apply:** list the missing lines as text, let the user record them, then import with `clips.mjs voice` and read `captions_vs_script.md` (captions follow the recording). Voice IDs, if they ever ask: [[reference-elevenlabs-voices]].
