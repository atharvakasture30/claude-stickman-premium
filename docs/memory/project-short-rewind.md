---
name: project-short-rewind
description: "9:16 Short 'POV: You Can Rewind Every Awkward Moment With Your Crush' (pov-rewind-crush), trailer for the rewind episode; scenes planned 2026-12-20 (24 shots / 5 chunks, ~45 s), waiting for the user's ElevenLabs audio"
metadata:
  type: project
---

On 2026-12-20 the user sent a Short script (C:\Users\admin\Downloads\YouTube_Short_Trailer_Script.md, copied to public/episodes/pov-rewind-crush/script_original.md) that funnels viewers into "What If You Could Rewind Time With Your Crush?" ([[project-rewind-episode]]), and asked for the scene plan before they record the audio.

**Why:** Shorts are the channel's funnel ([[project-shorts-teaser]], [[project-short-worst-enemy]]); same chunked workflow ([[project-chunked-delivery]]).

**How to apply:**
- Slug `pov-rewind-crush`, `format: vertical`. Edit the generator `out/pov-rewind-crush/gen.mjs`, then `node out/pov-rewind-crush/gen.mjs` (+ `episode.mjs draft` only before audio exists).
- `look.characters: 'classic'` so Alex/Emma/Marcus match the long episode viewers are sent to (the rewind episode is classic). Switch to v2 with one word if the user prefers.
- Sets/spots from the long episode: cafeteria v3 (Emma on the front bench of the free table at (-1.75, 2.22) facing the hall; Alex in the aisle), school v1 golden (banana peel at (6, 0.1, -4.3)), fair v0 night (dance platform; laughing kids on the platform's LEFT facing the lens on the right; a camera in front of the platform only sees backs), fair v1 night bench (-14.6 / -15.4, 0, 8.6).
- Speakers: narrator (incl. "I hate this guy."), Marcus (the refrigerator shout, split over 2 shots), Emma ("Alex... why are you always trying so hard to impress me?", 2 shots).
- Montage: banana forward → banana `fx.rewind` → phone card with `undoAt` → dance forward → dance rewind (the [BEAT] hold) → the smug "get everything right" walk round the peel.
- The CTA image (public/episodes/pov-rewind-crush/full_thumb.jpg) is the rewind episode's real thumbnail, given by the user 2026-12-20.
- Per-section ElevenLabs music and sfx are done (see Status below, [[feedback-premium-short-music]]).
- Engine change for this Short: the phone card (src/cards/phone.tsx) now centres and scales 1.25× in 9:16 (it was cut off at the right edge).
- The user works on mom-hires-girl in another session at the same time: its renders clear Remotion temp folders (storyboard stills here failed with a missing bundle) and share the GPU. Never render while their chunk render runs; retry stills that fail with "bundle.js ENOENT".

**Status (2026-12-20, 16:10): all 5 chunks rendered from one engine** (final/POV You Can Rewind Every Awkward Moment With Your Crush (chunks)/Chunk 01-05.mp4). Audio in `C:\Users\admin\Downloads\New Short Audios` (5 clips; ElevenLabs file names are meaningless, the user said so: map by transcription). "Click to find out." was never recorded: c5-03 vo is "Watch the full story now." (add it back and re-render chunk 5 if they record it). End card = the rewind episode's thumbnail thumbnails/Thumbnail-Final/image (12).webp (also final/thumbnails/rewind-crush_thumbnail.jpg). Not assembled yet: only when the user asks.
- Music: public/music/el/short-rewind/{hook_2, chaos_2, vhs_2, cold_2, build_2}.mp3 (2 takes each generated; picks by loudness envelope, Whisper-checked). SFX: public/sfx/el/short-rewind/ (hit_a/b, tick_a/b, snap, gulp) + new pack names snap/rewind/gulp/scratch/whooshUp/slip.
- tools/sfx/episode_audio.py: fx.snap, fx.rewind and the overlay sounds (stat, title, hook, chat, tagline, badge, cta) now go through el() (ElevenLabs first, synthesized only as fallback).
- **ASSEMBLED 2026-12-20** → final/POV You Can Rewind Every Awkward Moment With Your Crush.mp4 (0:48.0, 1080×1920, −13.9 LUFS); joins checked.
- 2026-12-20 17:35, the user's "more cinematic + camera swings" pass: look.style 'premium'; explicit camera paths: arc on the hook, crash zoom on "attempt" (fov 40→29), swing Marcus→Alex on "tell", whip-pan in the LAST 0.28 s of c2-03 (a whip that lands early leaves an empty wall on screen), tilt up after the soul (stop at look y≈1.75 so the X-eyes stay in frame), peel→smirk swing, crane down from the fair lights, Emma→Alex ("trying")→Emma ("impress"), face→hand tilt, hand→Emma ("finally"). Swings ≥0.5 s (audit [snap] ≤5°/frame). All 5 chunks re-rendered with --force, one engine. Not assembled.
