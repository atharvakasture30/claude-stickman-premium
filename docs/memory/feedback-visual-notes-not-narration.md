---
name: feedback-visual-notes-not-narration
description: The user's scripts are second person; [VISUAL] lines are staging notes only and must never become narration (vo)
metadata:
  type: feedback
---

The user writes every script in the second person ("you're back in the library with Emma"). Lines tagged `[VISUAL]`
(often third person: "Alex and Emma sit across from each other") are staging guidance for Claude only. Never put them
in a shot's `vo`. The `vo` is always the spoken lines (**NARRATOR:** / **ALEX:** …, plus their untagged continuation
lines), word for word. `[ON-SCREEN TEXT]` is shown on screen, and voiced too when the recording reads it aloud.

**Why:** mom-hires-girl chunks 70–117 were planned with [VISUAL] text as narration (2026-12-21). The recordings didn't
match, chunk 70 had "no clips", and the user had to point out that the script was second person all along.

**How to apply:** when planning or re-planning a chunk, diff the plan's `vo` against the script's spoken lines first.
The diff tool is a word-level difflib comparison of script speaker lines vs episode.json `vo`. Stage each [VISUAL]
note as the shot's action and camera instead. If a scripted line has no recording, tell the user which line, and never
render the chunks whose audio it shifts. Related: [[feedback-captions]], [[project-mom-hires-episode]].
