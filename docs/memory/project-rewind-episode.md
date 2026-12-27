---
name: project-rewind-episode
description: "Episode 2: 'What If You Could Rewind Time With Your Crush?' (rewind-crush), 368 shots, 41 chunks; scene plan done, audio in Downloads/What_If_Time, chunk 1 rendered 2026-11-23"
metadata:
  type: project
---

On 2026-11-23 the user sent the script (C:\Users\admin\Downloads\new 7.txt, copied to public/episodes/rewind-crush/script_original.txt) and asked to plan and prepare the scenes, and NOT to render any chunk until they provide the audio. The script's [VISUAL] lines are cues, "not strict boundaries": staging beyond them is welcome.

**Why:** the chunked workflow ([[project-chunked-delivery]]): script → scene plan → the user's ElevenLabs voices → one chunk render at a time.

**How to apply:**
- Source of truth is `public/episodes/rewind-crush/episode.json` (edit it directly). The generator in `out/rewind-crush/gen/` (helpers + partA–D + fix1–5) is history only; re-running it would wipe later hand edits.
- `chunks.md` lists each chunk's lines by speaker for ElevenLabs. Speakers: narrator, alex, emma, marcus (voices from the crush episode, [[feedback-recurring-characters]]).
- Emma has no time-travel watch in this story: every Emma actor carries `watch: ""`.
- Episode extras in its cast: kid1 (Jake), kid2 (Priya, bob hair), kid3 (Sam), dancer (curly hair).
- vo text keeps the user's wording; two spelling-only fixes: "comming" → "coming", and the Alex lines either side of the record scratch (chunk 5) are separate shots.
- Engine additions for this episode are listed in CLAUDE.md ("Added 2026-11-23"): rewind fx, snap, soul overlay, phone card, corridor/school/fair sets, camera.base "pair".
- When audio arrives: `node tools/clips.mjs voice rewind-crush <n> <folder>`, read captions_vs_script.md and UNSCRIPTED SPEECH, re-check the chunk's audit warnings (several "frozen" end-holds depend on real timing), then `node tools/chunk.mjs render rewind-crush <n>`.
- Related: [[project-crush-episode]], [[feedback-first-render-quality]].

**Audio (2026-11-23):**
- All 45 clips are in `C:\Users\admin\Downloads\What_If_Time` (remembered in voice_folder.json), recorded in order as multi-voice dialogue generations named after the first voice (Morgan = narrator, Will = Alex, Laura = Emma, Harry = Marcus).
- Many clips span two chunks; clips.mjs now splits them.
- The recording rewords some lines (e.g. chunk 5: "he always freezes. However, the next day, Emma gives him…"); captions follow the recording.
- Two lines were in no clip; the user recorded them on 2026-11-23 as separate files in Downloads (`--add`, remembered in voice_folder.json):
  - chunk 20: "Alex is convinced this is going to be the perfect date, and he's determined not to make a single mistake."
  - chunk 36: "But then he looks at Emma. She's laughing… He doesn't need to fix this."
- Chunk 4 vo now reads "whenever his crush Emma is nearby"; chunk 5 shots 31–32 vo match the recording ("…he always freezes." / "However, the next day,").
- 2026-11-23, second pass:
  - The user flagged unnecessary blur and a grass flicker in chunk 2. Blur rule: [[feedback-blur-only-busy]].
  - The flicker was the schoolyard and lawn both topped at 0.08; the yard is now at 0.09.
  - Chunks 1–5 re-rendered with the new lens; chunks 6–9 rendered.
  - Chunk 7: "Wait, I actually did it. I rewound time." is Alex's line (who: alex), with captionFixes "re whelmed" → "rewound".
  - Chunk 9: "Nah." added to Alex's line.
- 2026-11-23, third pass:
  - Solids, lip sync and silent-beat rules: [[feedback-solids-and-lipsync]].
  - Chunks 1–13 rendered.
  - Chunk 12's three "rewind." narrator lines are "Undo!" as recorded.
  - Freeze-frame desaturation lowered 0.55 → 0.3 (it turned the hoodie brown). Chunk 1's freeze (shot 4) was rendered before that change.
  - The washed-out grade was replaced with cool episode-wide.
- Still open in later chunks: audit errors #115 c13-05-more-time (Emma laughing face, needs `laugh`) and #231 c27-04-marcus-watches (phone held low).
- Chunk 1 has a 1 s pause after "wrong name." (clips_pauses.json) so the freeze beat doesn't cut into the line. Chunk 1 rendered 2026-11-23.
- 2026-11-24: chunks 34–37 voiced and rendered. Chunk 35's recording holds an ElevenLabs-generated fall thud (Whisper: "*gunshot") between "banana peel." and "Oh my god"; muted via clips_mutes.json (new clips.mjs option), the engine's slip/thud sfx play on the fall. Fixed a spin-at-shot-start engine bug (pos ≠ t:0 path key); chunk 7 (c07-04 Emma) re-rendered for it. Chunks 29–34 + 1–28 are now "older engine": --force them before assembly.
- 2026-11-24: chunks 38–41 voiced and rendered; all 41 chunks rendered. The recording reads the script's [VISUAL] cues "Emma laughs again. Alex playfully pushes Marcus." (c38-07) and "Then, Emma reaches for Alex's hand… dramatically looks away." (c39-01) as narration, so those shots are now narrator lines. New outro shot c41-16-see-you ("See you in the next one!", unscripted in the recording). Before assembly: --force every "older engine" chunk, one at a time.
- 2026-11-26: the user reported characters vanishing (Marcus, c34) and walkers stopping mid-scene. Added the `[vanish]`/`[walkstop]` audit ([[feedback-scene-continuity]]). Re-staged walk-and-talk in c15–18, c34, c35, c39 and c40, and the dance-game audience in c24–25 (Emma front-left, Marcus front-right). Moved the school set's lane extras onto the lawn. Re-rendered chunks 10, 15–18, 24, 25, 29, 34, 35 and 39–41.
