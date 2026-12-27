---
name: project-short-worst-enemy
description: "9:16 Short 'POV: What If You Accidentally Become Your Crush's Worst Enemy' (crush-worst-enemy), teaser for the gamer episode; planned 2026-12-11, script revised 2026-12-12 (32 shots / 5 chunks); audio in Downloads/Short audios, ASSEMBLED 2026-12-12 → final/POV What If You Accidentally Become Your Crush's Worst Enemy.mp4 (1:20.6, 1080×1920, −14.3 LUFS)"
metadata:
  type: project
---

On 2026-12-11 the user sent the script (C:\Users\admin\Downloads\short 2.5.md) for a second Short, a funnel into the gamer episode ([[project-gamer-episode]]), and asked for the visuals while they record the audio.

**Why:** Shorts send viewers to the long episodes ([[project-shorts-teaser]] was the first one); same chunked workflow ([[project-chunked-delivery]]).

**How to apply:**
- Slug `crush-worst-enemy`, `format: vertical`. Edit the generator `out/crush-worst-enemy/gen.mjs`, then `node out/crush-worst-enemy/gen.mjs` (+ `episode.mjs draft` only before any audio exists).
- It imports the gamer episode's constants (out/gamer-crush/gen/helpers.mjs: bedrooms, monitor cameras `CR`, Vortex lobby, avatars) and copies its hallway spots, so the looks match the full video. Brock stands a step closer to Emma and the pair is opened ±40° so both fit the 9:16 two-shot.
- Voices: narrator, Emma (two lines, as Velvet over the headset), Marcus ("Dude. Seriously?", plain white annoyed eyes).
- The CTA tile names "What If Your Crush Was A Gamer Girl" and shows the long episode's thumbnail (the user's pick: thumbnails/Thumbnail-Final/image (9).webp, copied to final/thumbnails/gamer-crush_thumbnail.jpg and public/episodes/crush-worst-enemy/full_thumb.jpg).
- Music (2026-12-12, final): five ElevenLabs mood tracks (flow IRpZAgL1q1itfo7VgUW0) fitted as public/music/el/short-worst-enemy/mood_1_hook … mood_5_reveal.mp3. The first single-score version was rejected. Plus the impact hit_a on frame 0 and on "humiliated her", and hit_b before "And you choose the crowd" ([[feedback-premium-short-music]]).
- 9:16 lessons: keep faces above the captions (~68% height). For close-ups in the bedroom, use the in-monitor cameras (`CR.mon*`) and lower the `look` point. Preset `bigface` cameras sit behind the monitor. A room already has its own small wall clock (gameroom left wall): to show the time, scale a `clock` prop over it rather than adding a second clock.

- Script revision 2026-12-12: chunk 2 gained three facts about Emma (Mongolian throat singing; the neighbour's award-winning rose garden she dug up for pirate treasure; she calls him "Whiff Lord"), "humiliated"→"bullied" in chunk 3, "She has no idea"→"Not knowing that" in chunk 5. The rose-garden flashback is `emmaKid` (muddy shoes via `outfit`) standing proud in a wrecked bed on the suburb lawn, built from the new garden props (src/sets/gardenProps.tsx: roseBush, dirtPile, hole, shovel, prizeSign).
- In the Vortex arena, dark avatars seen from behind vanish into the dark floor: film avatars from the front (visor lit); an over-the-shoulder game shot reads as first-person.
- Lesson: before calling a cue broken, compute its shot-local time from timing.json `words`. A label cued on a late word may get under a second on screen; start it earlier and carry it into the next shot. In 9:16 the HUD `top` line wraps behind the chat: use the chat alone.
