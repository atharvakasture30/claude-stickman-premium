---
name: project-crush-episode
description: "Episode 1: 'What If Your Crush Was a Time Traveler?' (crush-time-traveler), 312 shots, 22 chunks; FINISHED and assembled 2026-11-20 (thumbnails not made yet)"
metadata:
  type: project
---

On 2026-11-18 the user sent the script (C:\Users\admin\Downloads\message (2).txt) and asked for careful scene planning before sending ElevenLabs audio in small chunks. They said not to use Windows TTS for the real video.

**Why:** chunked delivery (see [[project-chunked-delivery]]); they review each chunk video by hand.

**How to apply:**
- The plan lives in `public/episodes/crush-time-traveler/`: `episode.json` (271 shots, 20 chunks, source of truth, edit directly), `chunks.md` (lines per chunk with speakers, to voice), `scene_plan.md` (shot table), and storyboards in `out/crush-time-traveler/storyboard/`.
- The original generator is kept at `out/crush-time-traveler/plan_generator.mjs`, for reference only; don't regenerate over manual edits.
- When "chunk N: <path>" arrives, run `node tools/episode.mjs chunk crush-time-traveler N <path>`, then `node tools/chunk.mjs render crush-time-traveler N`. Check the QA sheet, then send `final/What If Your Crush Was a Time Traveler (chunks)/Chunk NN.mp4`.
- Cast: Alex (hero), Emma (teal jacket, long hair, glowing watch), older Alex/Emma, Future Alex (lab coat, orange trim).
- Planned length is about 14 minutes at a calm pace (script target 12–14).

**Progress (2026-11-19):**
- Audio arrives as ordered ElevenLabs clips in Downloads (mapped by `tools/clips.mjs`); chunks 1–8 and 10–20 rendered from them. Chunk 1 approved ("do not change anything").
- The user added a new **chunk 8.5** (Emma explains the machine sends the mind: younger Emma wakes with future memories + the watch; Emma's own voice) and the chunk 9 line "Not just any girl, but his future wife." Episode is now 280 shots.
- Outstanding audio is listed in `public/episodes/crush-time-traveler/elevenlabs_todo.md` (chunk 3 "cute girl" clip, chunk 9 addition, chunk 8.5, chunk 16 ending). Silent placeholders use `voPending` + `hold` on shots; restore `vo` (and `fadeAtPending` → `fadeAt`) when the clip arrives.

**Status (2026-11-20): finished.**
- All audio arrived; 22 chunks (1–20, 8.5, 9.5) rendered.
- Assembled into `final/What If Your Crush Was a Time Traveler.mp4` (15:49, −14 LUFS); the joins are checked.
- The "best man" line got its own shot (c095-09-best-man), and music cues are shot ids now.
- Thumbnails are not made yet; offer them next.
- Everything learned is in docs/FIRST_RENDER_CHECKLIST.md ([[feedback-first-render-quality]]).
