---
name: project-thumbnails-gpt-image
description: "Thumbnails are 2D GPT Image 2.5 illustrations, made by hand in ChatGPT (chosen at setup 2026-11-17), orange hoodie + white sweatband, locked at 3 variants, only when a video is ~finished"
metadata:
  originSessionId: f27b5c8c-295f-4e62-bbc1-092e91872953
  modified: 2026-11-17T00:00:00.000Z
  node_type: memory
  type: project
---

As of 2026-10-28 the project dropped 3D (Remotion `Thumbnail` still) thumbnails for GPT Image 2.5 illustrations made from the JSON template plus reference images. Since 2026-11-17 (outfit chosen at setup) the mascot wears a bright ORANGE hoodie with cream trim and a white sweatband. The workflow is CLAUDE.md step 10; settings are in `thumbnails/config.json`.

Rules (2026-10-28, kept at setup):
- Two modes must stay available: `fish` (Claude generates via the Fish MCP) and `chatgpt` (Claude hands over prompts + refs for the user to paste into ChatGPT). Mode is `chatgpt` (chosen at setup, 2026-11-17).
- Locked: 3 variants every time, 2K medium. Don't change unless asked.
- Only generate once a video is confirmed finished or ~90% sure to be finalized, never earlier.

**Why:** spend effort only on thumbnails that will ship; `chatgpt` mode is free.

**How to apply:** don't propose thumbnails mid-production; when an episode is near final, write the brief, run `node tools/thumb-prompt.mjs <slug>`, give the user `CHATGPT.md` and the three prompt files, then `--pick` their choice. The packaged example brief is swap-pilot (variant B "SWAPPED."). Related: [[project-ifology-style-channel]].
