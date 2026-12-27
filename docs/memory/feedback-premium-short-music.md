---
name: feedback-premium-short-music
description: Shorts need premium ElevenLabs music with a SEPARATE track per mood (warm → cold → sad…), clearly audible, a first hit that stops the scroll, and the long video's thumbnail in the end card
metadata:
  type: feedback
---

On 2026-12-12 the user asked for the Short's background music to "sound more premium", with ElevenLabs and different instruments such as flute, and said "that first hit of music must make the viewer stop scrolling". They also want the long video's thumbnail in the Short's end card.

**Why:** the synthesized mood beds sound cheap in a Short, and the first second decides whether a viewer scrolls past.

**How to apply:**
- Every Short gets a separate ElevenLabs instrumental track for each mood section, crossfading at the section changes. The user rejected one continuous score ("it feels like you have used a single track throughout") and asked for "warm at first, then cold as the betrayal happens, then sad as she confesses". Add a designed trailer impact on frame 0. The method is in CLAUDE.md under "Premium Short score". Never use the synthesized beds in a Short.
- Loudness: the first score was "barely audible" (~14 dB under the voice). Keep the music ~7–10 dB under the narration and measure it with the stems.
- The first frame is picture, never a fade from black, and the hit lands on it.
- The CTA card takes the long episode's thumbnail (`image`).
- Applied first on [[project-short-worst-enemy]]. Music arcs should still be smooth ([[feedback-elevenlabs-sfx]]).
