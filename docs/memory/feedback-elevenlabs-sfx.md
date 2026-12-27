---
name: feedback-elevenlabs-sfx
description: 2026-12-07/12-20 — NEVER synthesize sfx in code; every new sound comes from the ElevenLabs MCP. Real ElevenLabs sound effects for every script-tagged sound, and diegetic DJ music at dances (loud between lines, ducked under voices, lowered when the narration says so)
metadata:
  type: feedback
---

The user (2026-12-07, gamer-crush): "use ElevenLabs MCP to add sfx across all chunks (mostly as mentioned in the script)", and
"where it says 'The DJ lowers the music': add some loud DJ music at the start (voices still clearly heard), then lower it as that line is said".

**Why:** the synthesized library sounded cheap next to the ElevenLabs voices and music; the script's bracketed tags
([gunfire], [crowd-cheering], [locker-slam]…) are the user's sound design.

**How to apply:**
- Sounds live in `public/sfx/el/<name>.mp3` / `<name>_<n>.mp3` (README lists the prompts); `el()` in tools/sfx/episode_audio.py
  replaces the synthesized sound of that LIB name everywhere, loudness-matched. Generate new ones with the ElevenLabs MCP
  (`creative_generate_in_flow`, node_type `sfx`, model `eleven_text_to_sound_v3`, ~17 credits each; flow "Gamer Crush SFX").
  The user declined a burst of 9 parallel generations once, then approved after a one-line credit question: ask before a paid batch.
- Every script [tag] needs a cue on its shot: match each tag to its shot (script line → shot vo) and add missing cues
  (gamer-crush: `EXTRA_SFX` table in out/gamer-crush/gen/plan_generator.mjs).
- Diegetic music (a DJ, a party, a radio) = a bed in `public/episodes/<slug>/audio.json` (levels full/mid/low/muffled keyed to
  shot ids + word cues, gated to the bed's sets, ducked ~13 dB under every line, score lowered under it). Kept out of episode.json
  so rendered chunks don't go stale. Track: `public/music/el/dance_1.mp3` (eleven_music_v2_5, instrumental — check a generated
  track for vocals with Whisper before using it under dialogue).
- Soundtrack-only changes reach rendered chunks with `node tools/chunk.mjs remux <slug> [n|a-b] [--restamp]` (rebuilds mix.wav,
  re-muxes each kept silent video; `--restamp` marks chunks whose shots only gained sfx cues as up to date). No video re-render.

**Never synthesize sound effects in code (the user, 2026-12-20):** "don't synthesize sounds & sfx using Python or anything. I
synthesize them using the ElevenLabs MCP. It sounds more premium." Every NEW sound (a ding, doors, a whoosh the pack lacks) is
generated with the ElevenLabs MCP (`creative_generate_in_flow`, node_type `sfx`, model `eleven_text_to_sound_v3`; 4 takes, pick
the cleanest by its waveform/loudness), saved to `public/sfx/el/<name>.mp3` and listed in its README. Never numpy/scipy/ffmpeg
tones, even as a placeholder. The old synthesized LIB sounds in tools/sfx/ stay only as a fallback when no ElevenLabs MCP is connected.

Related: [[feedback-occasion-realism]], [[project-gamer-episode]].
