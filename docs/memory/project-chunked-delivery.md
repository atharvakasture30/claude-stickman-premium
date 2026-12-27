---
name: project-chunked-delivery
description: "user's workflow: script → scene plan in small logical chunks → ElevenLabs voices from the folder they name → render ONE chunk at a time (never the whole video in one go), user reviews, re-render only changed chunks"
metadata:
  type: project
---

On 2026-11-18 the user set their working method: "I'll first give you the script. Go through it and plan the scenes. Then, I'll give you Elevenlabs voiceovers in small chunks. You render the video for each small chunk. I manually review the small video chunks, and tell you if any changes are needed."

**Why:** a minor change should not need re-rendering the entire video.

2026-11-22 the user made it strict: "create the video strictly in chunks; never the full render in one go. Take elevenlabs voices from user-defined folder (usually in order), and add captions (in the same format) under every video". They also said not to cap chunk length: "Just overall small chunks that make logical sense and can be edited easily".

**How to apply:**
- Follow CLAUDE.md, "Chunked delivery": `chunk` markers in episode.json, `tools/chunk.mjs plan`, then per chunk `clips.mjs voice <slug> <n> [<folder>]` and `chunk.mjs render`, and finally `chunk.mjs assemble` when asked.
- Order (2026-11-22): "first I'll give the script; it will plan and generate the scenes, and then I'll give it the actual voice." Show the shot list, storyboards and chunks.md, then wait for the audio; render nothing final before it.
- Chunks: small and logical (a scene or story beat), no fixed length; whatever is easiest to review and edit.
- Never render a whole video in one go: `build-episode.mjs` refuses (range previews only) and `assemble` refuses to render stale chunks itself.
- Voices: the folder the user names (remembered per episode in `voice_folder.json`), natural file-name order; check the clips the mapper lists as matching no script line.
- Captions on every chunk, same format: [[feedback-captions]].
- Each chunk's first shot must cut, not flow.
- Send each chunk video when it is done, then wait for their review.
- The user reviews by hand, so skip reviewer subagents unless asked; still check the QA sheet yourself.
- Never voice with Windows TTS or any TTS: wait for the user's ElevenLabs files. When the script changes, put the exact lines to paste (voice per line) in `elevenlabs_todo.md`.
- Never join or assemble until the user asks ("Don't join anything for now"). Leave approved chunks untouched unless the user's request needs them changed.
- Chunk joins must not look like abrupt cuts.
- After each import, read `align`'s `UNSCRIPTED SPEECH` lines and give each one its own shot.
- Related: [[project-fish-pending]], [[project-growkaz-merge]], [[feedback-first-render-quality]].
