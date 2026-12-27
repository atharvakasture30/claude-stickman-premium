---
name: project-mom-hires-episode
description: "Episode 4: 'What If Your Mom Hires a Girl to Date You?' (mom-hires-girl): 648 shots / 106 chunks planned 2026-12-03 from the user's script; waiting for the user's ElevenLabs audio"
metadata:
  type: project
---

On 2026-12-03 the user ran /stickman with the title "WHAT IF YOUR MOM HIRES A GIRL TO DATE YOU?" and their script (C:\Users\admin\Downloads\gf-hire-script.md, copied to public/episodes/mom-hires-girl/script_original.md), and asked to plan the scenes before sending the ElevenLabs recordings.

**Why:** the chunked workflow ([[project-chunked-delivery]]): script → scene plan → the user's voices → one chunk render at a time.

**How to apply:**
- Source of truth: the generator in `out/mom-hires-girl/gen/` (helpers.mjs with the `scene()` staging helper, stages.mjs, partA–J). Edit the part files, then `node out/mom-hires-girl/gen/plan_generator.mjs`; never hand-edit episode.json. `scene().set(k, {field: undefined})` REMOVES a field (empty hands); the generator adds `laugh: true` to any actor with a laughing/xd face.
- The script is ~6,800 spoken words: ~45 minutes, not the 12–15 the header says.
- Voices (episode `voices`): narrator, alex, emma, marcus, mom, dad, ryan, sarah, peyton, holly, woman. New ElevenLabs voices the user must pick: Mom (Alex's mom, also the woman in the overcoat), Dad, Ryan, Sarah (Emma's mom), the woman on Ryan's couch (voiceNote in src/characters.json).
- Registered characters added: alexMom, alexDad, ryan, sarah; variants momCoat (Mom in the long overcoat), emmaKid (age 10), emmaTeen (hospital), emmaCoat (Alex's coat on the cold bench), emmaHoodie (his grey hoodie on the hill date: grey, not orange, so orange stays the hero's).
- Text messages (Mom's "Have you met anyone…", Marcus's "Bro, where are you?", the payment message, Emma's 26-missed-call texts, "Meet me at the garden at five") are ON-SCREEN only (phone cards), not in the vo. If the user records them anyway, align prints UNSCRIPTED: give them the phone-card shot.
- The payment texts come from a phone number "(555) 014-7723" (Mom's number), so the cold open and the reveal don't name Mom before Alex works it out.
- New sets (src/sets/ep4sets.ts): library, campus, town, bookstore, aquarium (palette `aquarium`), loft (Ryan's flat + hallway, `aptDoor` prop), alexroom, flat, kitchen10, hospital, studio, dining, hill; café variant ≥2 = The Daily Grind with a barista behind the counter. Props in src/sets/ep4props.tsx (art book closed/open/hug, takeout bag, pastry bag, tea mug, sketchbook, pencil portrait, FINAL NOTICE, textbook stack, containers, bills, laptopShut).
- Script quirks kept verbatim (the user's wording): "somehow kept crossing paths" (no "they"), "Emma wraped", "The streetlights casted", Alex's "replayed in his head" (should be "my head"). Mention them when the audio arrives in case the user re-recorded them.
- Related: [[project-gamer-episode]], [[feedback-first-render-quality]], [[feedback-eyes-lock]].

**2026-12-04 status:** the user's ElevenLabs folder is `C:\Users\admin\Downloads\What_If_Hire` (remembered in voice_folder.json). The clips are dialogue-mode generations: one file holds narrator + character lines in their own voices, and the file name shows only the first voice (Morgan, Will, Laura, Chris, Kayla). The user is still recording; 10–15 chunks' worth existed on 2026-12-04. Chunk 1 rendered that day. 13 clips matched no script line (retakes/out of order): check clips_map.md when those chunks come up. Walk-and-talk paths are computed from timing.json: after an align, regenerate (plan_generator) and align again so walkers don't jump at flows.

**2026-12-16 re-plan (v2 look + new script):** the user rewrote the script as `C:/Users/admin/Downloads/gf-hire-script_humour-and-emotion-balance.md` (second-person narration, "you"; snapshot in public/episodes/mom-hires-girl/script_v2_snapshot.md) and re-recorded everything in `C:/Users/admin/Downloads/New_What_If_Hire` (voice_folder.json). They keep editing the script while recording, so the RECORDING is the source of truth: match each shot's `vo` to the transcript (clips_words.json / out/mom-hires-girl/new_transcripts.txt), not to the latest script file. The episode now uses character style v2 (removed from CLASSIC_EPISODES), so every chunk re-renders. Old generator + episode.json backed up in out/mom-hires-girl/gen_backup_2026-12-16/. Parts A-D re-planned (cold open to Scene 7, chunks 1-38); parts E+ (Scene 8 on) still carry the OLD third-person narration and must be rewritten to the recordings before their chunks are voiced. clips_skip.json skips the retake 2026-12-15T10_28_22; clips_mutes.json mutes a doubled "Unfortunately." in 10_38_53. Daily Grind barista mark moved to x=-4.0 (the pastry case hid Emma). Game liveScreen `enemies` must be an array of {x, at?, die?}.

## 2026-12-17 (the user's notes on chunks 11/12/19)
- Chunk 11 shove reworked (wind-up, two-handed push on "him", Marcus slides along the bench flailing, grabs the seat on "falls").
- The Daily Grind rebuilt to the user's reference photo (dark, warm, amber pendants): src/sets/grind.tsx, palettes cafeMood/cafeMoodNight.
- Scene 5 (meme, crash, meet, walk away, run) moved into the new indoor `collegehall` set; Marcus's raccoon meme image shows in a phone card (public/episodes/mom-hires-girl/img/raccoon_meme.jpg).
- Encounter 2 (chunk 29) starts in the hallway (lecture hall doors open, variant 2), cuts outside at "Brutal".
- Pizza scene (chunk 33): Emma was seated inside table 4; now at its -x chair, pair cheated toward the camera.
- Open: two audit errors outside chunks 1–24 (c36 Ryan's hand in Emma, c99 jump cut) to fix before those chunks render.

## 2026-12-17 (later): user fixes
- Corridor round the corner (chunk 19) ended in a plain white wall → glass EXIT doors, sign, poster, extinguisher.
- Ryan's apartment must FEEL premium luxury (user's reference: white glossy bedroom, chandelier, mirror wall, drapes) → loft rebuilt white + palette luxeNight; his building hallway brightened (ceiling no longer casts), walnut/brass door.
- Backpacks on EVERYONE in the college hallway incl. Alex, Emma, Marcus (also kept on the campus v2 walk that continues out of the hallway).
- Batch note: chunk 17 hung 7 h overnight (Chrome target closed, likely laptop sleep) but recovered intact.

## 2026-12-17 (evening): chunk 16 / 20 notes
- c16 options card → real visuals: extra shift at the Daily Grind (hands coffee, bows), grocery list with treats + art supplies scribbled out, books sold to a small freshman for cash (courtyard), triangle collage + NOT ENOUGH stamp.
- c20: coffee spill away from the books, Alex 😨 apologetic (fearful preset), wider collision mediums, wide "disaster" shot while Emma laughs, art textbook titled CHROMATIC DIALECTICS, books carried flat in both hands (user: vertical one-hand stack looked like "a marshmallow on a stick"); Alex sets the last book on top of her pile.
- Walking close-ups looked like gliding → walk cycle upper-body motion + camera bob compensation (engine-wide).
- Open: chunk 36 now also has a head-pierce error (Ryan/Emma hug) besides the hand one; booksHug (one-hand vertical) is still used in later chunks (25+): convert to bookStack+hands when we get there.

## 2026-12-17 (night): chunks 25–39 voiced + staged
- Audio imported for 25–39 (all ≥98.9% script match; c32 "Oh." not said; c34 adds "And").
- Books in 29–31 now the flat two-hand stack (`STACK_D` + `hands`): takes-books is a real both-hands handover on the quad, Alex carries it level (CARRY2) through chunk 30, hands it back on the pavement (pair opened ~45°, camera on the road side), Emma carries it away in 31. One-arm `booksHug` stays only where she also holds a phone (hallway) or leans on a table (library).
- c36 hug: Ryan's hand on Emma's NEAR shoulder (reach [0.36,1.32,0]); a wrap-around reach landed inside her.
- Framing fixes: c32-01 Emma cam from her other side (Alex's head was OTS-blocking), c32-04 wide keeps counter + Alex's seat, c34-02 geese = hands thrown up + front cam, c39 desk close-ups: camera at face height (1.17–1.22) with small head tilts (a high cam + looking down = only hair).
- Walk-stops removed: Ryan walks right up to the cut (c34→35), the pavement pair arrives walking (c30-05), Marcus starts closer (c37-03).
- Remaining accepted warnings: short 'frozen' (2–3 s) in c26-05/c30-05/c31-02/c36-01/c37-03 (slow emotional beats), small sit-down collide/snap in c25-06, c32-04. Chunk 99 jumpcut error still open (later).
