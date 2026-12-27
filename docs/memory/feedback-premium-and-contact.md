---
name: feedback-premium-and-contact
description: "2026-12-04 (mom-hires-girl): bodies never pass through each other in hugs/kisses (audit [pierce]); parents/older adults clearly taller with grey hair, coats and face age lines; premium cinematic film style (grade + key/shadow lighting); ElevenLabs whoosh/swoosh sfx pack on cuts"
metadata:
  type: feedback
---

The user, 2026-12-04, after the mom-hires-girl storyboards:
- "in many scenes (especially the hug/kiss scenes) the bodies seem to go through each other; make sure that doesn't happen."
- "make the older people (like Mom/Dad) taller + an 'old' look, so they are easily distinguishable by age" (like older Emma/Alex in the crush episode, chunk 12: long coats, bun).
- "make it overall look premium and cinematic" like a reference from another channel (Downloads/videoplayback (4).mp4: warm filmic grade, cool shadows, heavy vignette, grain, glow, strong key light with a real shadow side).
- "add better sfx including whooshes and swooshes (create them in ElevenLabs), just like the reference video."

**Why:** interpenetrating bodies look broken; parents who look like the students confuse who is who; the reference sets the production bar.

**How to apply:**
- Audit `[pierce]` (src/episode/audit.ts `bodyPierce`, self-tested) errors on heads/chests passing through each other or a hand inside another body, EVEN for `contact: true`. The storyboard bugs were reach targets at STANDING height on seated people, which threw arms straight up over the heads. Measured anchors: chair sit (SIT) shoulders ~0.95 m, head centre ~1.08; ground sit (FLOOR) shoulders ~0.57, head ~0.69; standing shoulders ~1.4. Hugs: hands on the partner's near shoulder/upper arm or round the back at the waist, never at head height; heads ≥0.38 m apart (kisses: spacing ~0.6 m, lean ≤8°); turn a kissing pair ±60° toward the lens (side-on the two heads merge into one blob). Walking arm-in-arm: side by side ACROSS the walk direction, ~0.5 m. Always also LOOK at stills of every contact shot: the audit can pass a raised arm.
- Older adults: `older: true` (new look field: fine forehead lines, crow's feet and smile lines on the face decal), grey `hairColor`, `bun` or `hair: 'side'` (receding; its gap now faces the front: it used to cross the eyes like a visor), glasses, long coats, and clearly taller: alexMom/momCoat 1.12, sarah 1.10, alexDad 1.20 (build 1.2). Approved look in src/characters.json.
- Film style `premium` (src/engine/styles.ts): grade + vignette + grain + bloom AND a lighting ratio `light: {fill 0.6, key 1.35, rim 1.3}` (ShotView scales the palette), for the reference's key/shadow split. This episode uses it; offer it for future ones.
- Sounds: public/sfx/el/ holds the ElevenLabs pack generated 2026-12-04 (35 files, ~17 credits each: whoosh×4, swoosh×3, transition×3, whip, impact, zoom, flash, click, riser, subdrop, notify, buzz, push, pop, heartbeat, chime). `el()` in tools/sfx/episode_audio.py uses them in place of the synthesized sound of that name. Automatic cut sounds, one per cut by priority: whip/flash/zoom cuts > chunk start or dip/fade (`transition`) > set or time-of-day change (`whoosh`) > punch-in to a `bigface` (`swoosh`); chips get a swoosh + click. Dialogue reverse-shots stay dry. Cue `riser` into reveals and `subdrop`/`impact` on shocks by name.
- Music (the user, 2026-12-04: "background music by mood from ElevenLabs, with proper instruments, not the usual music"): public/music/el/<mood>_<n>.mp3, 12 instrumental 2-minute tracks from eleven_music_v2_5 (1,800 credits each; the user chose the "balanced" library: two versions each of sad, romance, playful, tension, wonder, one of mystery and action). The mixer merges back-to-back cues of one mood into one stretch, alternates versions and resumes where a track left off, loops with a 3 s crossfade, levels each track (slow leveller, ±12 dB), starts it where it reaches its normal level, and plays it 10 dB above the synthesized bed's level (the user: +6 was "a little" too quiet, 2026-12-04). mystery_1 was regenerated with a continuous drone: the first take faded to silence between plucks. Check a new track for near-silent gaps before using it. A new mood (curious…) has no pack file yet and falls back to the synthesized bed: generate one before an episode needs it.
- Smash cut to black (the user, chunk 2 climax): the `black` card (silent, no auto swoosh) + a `climax` riser cued on it with `end: true` (the sound ENDS on the cut) + music cue `{mood: 'none', hard: true}` so the score stops dead; the next scene's cue is `hard` too, so the music punches back in on its flash cut. In the generator: `M(mood, vol, { hard: true })`.
- Related: [[feedback-solids-and-lipsync]], [[project-mom-hires-episode]], [[feedback-recurring-characters]].


**Superseded in part (2026-12-15):** in v2 episodes, parents are `age: "adult"` with natural hair, a dad's stubble, about 1.03–1.09 tall, and no grey hair, age lines or glasses. Those cues made them look like grandparents. See [[feedback-character-style-v2]].
