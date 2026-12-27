# First-render checklist (read before rendering ANY new video or chunk)

Every rule here is something the user had to send back on "What If Your Crush Was a Time Traveler?"
(2026-11-17 → 11-20). The goal is that the user's first look at any chunk of a new video is
already right. Apply it while planning shots, then check every point before each chunk's first
render. CLAUDE.md, "Hard-won rules", and the engine cheat sheet have the mechanics.

## 1. How the user works (don't deviate)

- **Script → scene plan → the user's ElevenLabs audio, in chunks.** Plan every scene from the
  script first. The user records the audio, so never voice with Windows TTS (or any TTS) unless
  they ask. Render each chunk as its audio arrives. They review it, and you re-render only the
  chunks that changed (`tools/chunk.mjs`, CLAUDE.md "Chunked delivery").
- **Never join or assemble** until the user says so. A chunk they approved stays untouched unless
  their own request needs it changed. Say which approved chunks a change touches.
- **Chunk joins must not look like abrupt cuts.** Use matching staging across the boundary, and
  remember that `assemble` crossfades the audio.
- **Script changes:** write the exact text to paste into ElevenLabs in
  `public/episodes/<slug>/elevenlabs_todo.md` as a table (`# | voice | line`), one row per line, in
  the order it is spoken. A character's line is voiced by that character, not the narrator (Emma
  speaks her own memory scene). New characters get a voice note (age, energy).
- **After every `episode.mjs chunk` / `align`, read its output.** `UNSCRIPTED SPEECH` means the
  recording has a line the shot list doesn't (Marcus's "Then who was the best man?!" sat
  unseen inside Emma's laughing shot). Give every such line its own shot, with `who` set to the
  speaker, the camera on them and a fitting face. Then re-run `align`. Also treat any match below
  100% as a reason to look.
- **The user's audio comes from a folder they name** (usually ordered ElevenLabs clips, one per line
  or paragraph), not one file per chunk. Run `node tools/clips.mjs voice <slug> <n> [<folder>]
  [--glob ElevenLabs_<date>]`: it transcribes the clips, matches them to the script, builds chunk n's
  audio and imports it. The folder is remembered, so later chunks need only the number. Read the
  clips it lists as matching no script line (retakes, out of order). Don't ask the user for paths you
  can match yourself.
- **Strictly in chunks:** small logical chunks (a scene or beat each), rendered one at a time with
  `chunk.mjs render`; never the whole video in one go. Captions stay on, in the same format.
- **The recording beats the script.** When the user's audio says something different ("mint ice
  cream", "No, unfortunately."), the shots, props and captions follow the recording. Tell them
  what differed. The captions follow the recording automatically (`captions_vs_script.md` lists every
  difference); where the words agree they keep the script's spelling ("favourite"). Check the list for
  Whisper mishearings and fix one with `"captionFixes": {"heard": "Shown"}`.
- **Missing audio:** render the chunk with a silent placeholder. Move the line's text from `vo` to
  `voPending` (a parking field the tools ignore) and give the shot a `hold` of about the line's
  length. List the line in `elevenlabs_todo.md`. When the clip arrives, move the text back to `vo`,
  drop the `hold` and re-import the chunk. If the
  narrator voice reads a character's quoted line, say so and offer a re-record in the character's
  voice.
- **One heavy job at a time.** Render chunks one by one. Never run Whisper (`align`, `chunk`,
  `clips`), stills or audits while a render runs: a render timed out that way, and a batch of
  renders was killed for low memory.
- **A file open in the user's player** can't be overwritten: the tool writes `Chunk NN (v2).mp4`.
  Tell the user which file is current and which to delete (assembly uses the clean internal renders).
- **Engine fixes reach rendered chunks only on a re-render.** `chunk.mjs status` shows "older engine" per chunk;
  before assembling, re-render (`--force`) the chunks that should match the rest, so nothing looks
  different across a join.
- **A set change reaches other chunks.** Freeing seats or moving furniture changes every chunk filmed
  in that set: check `chunk.mjs status` and re-render what it marks stale.
- **Inserting a shot:** music cues use shot ids (`{"shot": "c09-01-…", "mood": …}`), so nothing
  shifts. If a cue still uses a number, bump the numbers after the insert. Afterwards,
  `chunk.mjs status` must show only the edited chunk as stale.

## 2. Faces and look

- Face features are about 53% of the head front, with the eyes close together (already the engine
  default). Captions are on, with the spoken word in yellow. Orange belongs to the hero alone.
  Never film a face in profile.
- **Every girl or woman has hair, never a bald head:** long let-down hair, a ponytail, a bun, a bob or
  curls. Set `girl: true` plus a `hair` style on each female cast entry (`validate` refuses a bald one),
  draw 2D card figures with `hair`, and name each girl's hairstyle in thumbnail scenes. Give
  different girls different styles.
- **Highly expressive, always: follow `docs/EXPRESSIONS.md`** (the emotion → face → pose guide, with
  every preset on `docs/expressions_sheet.jpg`). Glyph eyes at the peaks: `heartEyes`, `starEyes`,
  `spiralEyes`, `laughing`/`xd` (`> D`), and spoon eyes for "I know something you don't" (`smirk`,
  `knowing`, `spoonEyes`: plain white half-moons, no pupils), and `sweatSmile` 😅 + `scratchHead` for a
  caught-out excuse (a clear sweat drop on the forehead). Listeners react too. The audit's `[face]`
  check warns on an emotional line with no expression.
- **Exaggerate every reaction and punchline.** Change the face on the word cue (`faces[]`), never
  hold a mild neutral face. Faces the user asked for by emoticon:
  - `> D` (laughing it off, "wow that hurts"): `"xd"`;
  - `>:(` (amused-angry, mock outrage): `{eyes: 0.6, lid: 0.3, brow: -0.9, mouth: -0.35, width: 0.75}`,
    then on the punch word `{eyes: 0.55, lid: 0.35, lidTilt: -0.5, brow: -1, mouth: -0.45, width: 0.8, blush: true}`.
    Add a point at the target and `talk: true`;
  - flustered (crush sits next to him): `{eyes: 1.4, pupils: true, open: 0.3, blush: true, sweat: true}`,
    a stiff upright spine, looking at her;
  - laughing: `"xd"` plus `laugh: true` (see §4).

- **Dress for the occasion** (2026-12-06, docs/memory/feedback-occasion-realism.md). At a dance, prom, wedding or other formal event, everyone wears occasion clothes through the per-shot `outfit` (girls: dresses that vary in `dressStyle` / `sleeves` / `sash`; boys: suits; the hero keeps orange + the sweatband; extras `formal: true`). Never put a whole cast in identical everyday clothes at an event. **Legs never show through fabric:** check a walking strip of anyone in a long dress.
- **Crowds react to the drama:** a crowd watching a confrontation looks shocked and scared (`shocked` / 😰 `anxious`, hands to mouths, phones out), never cheerful. Set crowd extras `mood: 'tense'` for those shots.
- **Background workers react to the story:** a photographer shoots only while someone poses, a DJ or waiter turns to watch a scene everyone else is watching. Nobody keeps working on autopilot at an empty spot (no flash at an empty backdrop).
- **Venues and set pieces look real:** an event exterior at night is lit and decorated (string lights, banner, warm windows), not dark and empty. A featured object is shown among real company (a cabinet of varied trophies), with no wrong labels, and isolated by a smooth push-in focus pull plus a `glint`.

### Character style v2 (2026-12-15)
- Everyone except Alex has coloured hair in v2 episodes; nobody young has white, silver, grey or platinum hair (audit `[hair]`).
- Every one-off character has an `age`. Parents read as adults in their 30s–40s (natural hair, dad's stubble), never as grandparents; kids are tiny with big heads, teens shorter and slim; only the old get white hair, glasses and beards.
- Boys and girls have different bodies (men broad and boxy, women with a waist and hips flaring under it, kids straight): automatic from `girl`; check that every female cast entry has `girl: true`, or she gets the men's shape.
- In a close still, check that the fringe clears the brows on the biggest expressions and that long hair or a braid doesn't cut through a held prop.

## 2b. Framing: the user notices every one of these

- **Every face that matters is visible.** No backs of heads and no profiles in a character's own
  moment. If someone walks over seen only from behind, turn the path toward the camera. Nothing
  blocks a face: another character's head, an arm, a tree, a lamp post or a bin. Fix it in the
  storyboard, not after the render.
- **Narration that says "you"** ("a pretty girl looking at you") gets the character looking into
  the lens (`look: "camera"`).
- **Montage beats are medium shots, side-on or 3/4,** never tiny figures from behind.
- **Text never covers a face.** Speech bubbles hang beside the head. Titles and tags sit inside the
  picture, clear of the cinema bars and the captions.
- **Title cards and new locations need time to register:** at least ~1.5–2 s on screen. Add a short
  pause or `hold` after the word when the narration runs straight on (the title card got +1.3 s,
  the ice-cream van +0.6 s).
- **The subject stays sharp.** Lower `fx.dof` when depth of field blurs the characters a shot is
  about (end-screen and comment shots).
- **No unnecessary blur** (2026-11-23): blur only separates one subject from a noisy background
  (close-ups in busy sets, automatic). No blur on lone subjects against plain backdrops, on mediums
  or wides, or anywhere in crowd/game sets (fair, stadium). No `fx.dof` "for the look".
- **Nothing passes through furniture** (2026-11-23): hands rest on table tops, never inside; the audit's
  `[clip]` check errors on it. Only a ghost/intangible power may pass through (`intangible: true`).
- **Lips only while the voice plays** (2026-11-23): only the shot's speaker (`who`) moves their lips,
  following the recording; no lip-flapping under narration or in pauses.
- **No flicker:** two flat surfaces at the same height z-fight (the schoolyard and lawn both at 8 cm
  flickered). Stack ground layers at least 1 cm apart.
- **Time of day stays consistent** through a scene; a night scene can't flip to dusk between shots.

## 3. Props and objects: check each one in a close still

- **Held props must be upright and held the way a person holds them.** An upside-down ice cream
  and an upside-down lunch tray both went out. Tilted, edge-on or upside-down means it's wrong.
  - **Phones, always (the user's rule, 2026-11-21): ONE hand, upright (portrait), a few inches from
    the face**, beside it so the face stays visible, with the other arm relaxed. Use pose `"phone"`
    (right hand), `"phoneL"` or `"sitPhone"` with `hold: {R: "phone"}` (or `L`). The engine draws the
    phone upright facing the holder. Never `holdBoth: "phone"`, never the phone low at the chest, and
    never the free hand next to the phone hand. The audit's `[phone]` check makes each of those an
    error. Holding a phone out at arm's length to *show* the screen (`holdOut`) is the one exception.
  - Gaming: sit on the sofa with a real controller (`holdBoth: "gamepad"`), not leaning into the screen.
  - Tray or plate carried in both hands: a scene prop with `hands: "<actor>"`, the carrier gets
    `carry: true`, and it is put down with `{t, id: null}`. Never `hold: {R: "tray"}`.
- **Handheld props are built properly and used (the user's rule, 2026-11-30).** Big enough to read at the
  shot's distance (stickman hands are big: Emma's tiny `cup` read as a napkin; use `coffee`), the fist wrapped
  round the part a person holds (never under or beside it), and USED in the story: handed over, drunk from,
  looked at, tapped, given. Crop a full-size still of every held prop before the first render; fix grip offsets
  in `HandPropInner` (props.tsx). No prop pokes into a frame edge without its hand.
- **Props must read as what they are.** Alex's flowers once looked like an ice-cream cone; it's a real
  `bouquet` now. Cones, cups and flowers held in one hand stay upright automatically, but check anyway.
- **Prop continuity across shots:** once the watch turns to dust, every later shot sets `watch: ""`.
  An object that's eaten, dropped or given away stays gone.
- **No hugging an invisible object.** Two empty hands held together in front of the chest read as
  holding something that isn't there (the old phone pose, the old arms-crossed pose, subway riders'
  hands with no desk). Give them the prop, fold the arms properly (`armsCrossed` now crosses the
  forearms flat over the chest), or rest the hands. The audit warns with `[emptyhands]`.
- **Hugs, kisses and arms round someone: bodies touch, never pass through** (the user, 2026-12-04). The
  audit's `[pierce]` errors on heads closer than ~0.38 m, chests overlapping, or a hand inside the other
  body, `contact: true` or not. Aim reach targets at the RIGHT height for the pose: chair sit shoulders
  ~0.95 m / head ~1.08, ground sit ~0.57 / ~0.69, standing ~1.4. A standing-height target on a seated
  pair throws both arms straight up. Hands go on the partner's near shoulder, upper arm or back (waist
  when her head leans on his shoulder); kissing pairs turn ±60° toward the lens. Look at a still of
  every contact shot: the audit can pass a raised arm.
- **Older adults read as older at a glance:** parents are 1.1–1.2× tall with `older: true` (age lines),
  grey hair and coats (characters.json).
- **Nothing appears from nowhere.** If an object turns up (ice cream), show where it came from
  (a beat at the ice-cream truck).
- **Screens and gadgets show exactly what the narration says, once and clearly:**
  - the watch year changes once (2026 → 2036), not a rapid flicker;
  - a countdown said minute by minute jumps minute by minute (`countdown.rate: 0` + `steps` on the
    word cues; each step lands with a pop). Never tick seconds between spoken values (that gave a
    stray "4:59");
  - give gadgets detail (odd buttons, rings) so they read as sci-fi.
- **Lists in the narration** ("embarrassing moments", "things he'd say") become a collage of 5–6+
  panels sliding in, not one full-screen card.

## 4. Motion: smooth, steady, simple

- **Physical actions are acts** (motion v2, 2026-12-26, `docs/MOTION_LOGIC.md`): sitDown / standUp / kneel /
  gravity / hug / handshake / pickUp…, never hand-keyed poses. Chairs people sit on at a table are `libChair`
  props in a set variant that leaves the set's own chair out. The audit and validate run on the expanded acts:
  read every [snap], [clip] and [slide] warning on an act. Talking hands, listener nods and idle rest hands are
  automatic; don't key them.
- **Furniture is solid.** No walking through benches, poles or tables. Sitting rests on the seat:
  approach it, stop in front, turn, then sit back with the `sit` gait (CLAUDE.md). Feet on the floor,
  ground picnics on the ground, a person in bed on top of the mattress.
  - **Cafeteria benches** (fixed to the table) are stepped over from behind:
    1. stand behind the bench;
    2. move forward with gait `carried` while keying a step pose (hipY −0.12, one knee up
       `[75,8,95]`, standing leg `[30,6,60]`);
    3. then the sit pose on the bench mark.
  - **Standing on furniture:** set `pos.y` to the surface top (cafeteria bench 0.47). Never use the
    `celebrate` preset there: its hipY lift makes them float. Use `{arms up, head back}` with no hipY.
- **Walks must be possible at walking pace.** Path distance ÷ time stays ≤ about 1.35 m/s. Alex once
  "sprinted through the bench" because he had 4 m to cover in 2.5 s. Start the walker closer, or let
  the cut do the travelling.
- **No sideways slides, no sudden fast moves.** Walks follow the straight line of the aisle or path
  and end facing where they need to (`rot` on the last key). Characters don't glide sideways into
  place. A camera move is a steady pan (`ease: "cruise"`) or a gentle push-in. Skip camera shake
  except for one big impact the user would expect.
- **No frozen characters.** Keyed poses that end early leave a still frame for the rest of the shot
  (the laughing shot froze after 1.5 s of a 4.6 s shot). Every character on screen keeps moving for
  the whole shot: `talk` for whoever speaks, `laugh: true` for laughing (crowds too), a looping
  dance, or keys spread to the end of the shot.
- **Physical gags read in three beats: setup, action, result.** For "jumps onto his seat": stand
  up, step back, crouch, an arc up through the air (`carried` path points on a parabola), land with
  bent knees, arms up. Film it at 3/4 or from the side with the full body and the jump's top in
  frame. Ease pose transitions (blend ≥ 0.15–0.25) so the audit's snap check stays quiet.
- **Background extras serve the scene.** When a scene is about the cast at a table, that table and
  the line of sight to it are clear (cafeteria `variant: 2`). Crowds react when the narration says
  they do.
- **Staging the user wanted for a "joins them" beat:** the others are already mid-conversation
  (alternating `talk` intervals, looking at each other). The newcomer walks in from a clear
  direction and sits right next to them. Then the reaction.

## 4b. The user's chunk-24–38 notes (2026-12-17/18): check each before rendering

- [ ] Motion blur is on (default). Falls, catches and hand-overs are cut on the action (setup → tight blurred insert → result).
- [ ] Kisses: the kisser leans IN and turns his face to her, `kissy` 😘 face, `heartPop` overlay. On the lips, both turn to each other with 😘 faces. Heads ≥ 0.39 m apart.
- [ ] Arm round someone: across the back to the far shoulder. A hand on someone's shoulder uses the hand on their side (positive spine side-bend / head turn = the character's left).
- [ ] Books level (both hands, or one forearm with `hands: '<id>:L'`), never vertical; on the table when seated.
- [ ] No object appears or vanishes: bags stay on until taken off, books come out of and go back into the bag on screen, food sits inside its open box.
- [ ] Accessories (earbuds, bags, outfits) match the previous scene.
- [ ] "Hours later": the camera swings to a wall clock with spinning hands and back; a `cornerCard` if the narration lists results.
- [ ] Lists a character orders or says: a growing speech `bubble` (`lines`) over their head, with them doing it, not a full-screen card.
- [ ] Leaving a building: through an open exit with the outdoors visible, then the exterior shows them coming out and turning. No indoor-to-outdoor jump cut.
- [ ] Doorways show a real 3D room with people; nothing in the set crosses an open doorway.
- [ ] Media the narration names are shown for real (phone video `videoSrc`, image messages); absurd ideas get a thought bubble.
- [ ] "Turns the phone / the photo / the box toward her": the prop turns IN THE HAND over ~1 s on the word (holds stepping `phoneShow:k` or the prop's own `Show:k`), the arm carries it toward her at the same time, a trembling hand trembles; a prop on a table is picked up first; later shots keep it turned.
- [ ] Sitting down / getting up: the chair is pulled out / pushed back on screen (`libChair` with a `path`), the sitter rests ON the seat (crop a still: no hips or hair inside the chair), nobody backs through a chair.
- [ ] Cameras never sit inside set furniture (a display case on the fourth wall blanked a whole shot): look at a still of the FIRST frame of every moving camera.

## 5. Story clarity

- **Recurring characters are the same people in every video.** Alex, Emma, Marcus, Holly and their
  older/future versions come from `src/characters.json` (look, hair, voice, thumbnail description). Use their
  ids with no cast entry, voice them with the same ElevenLabs voices, and register any new named character
  who might return. Nobody new is dressed like a registered character.
- Don't use a word the viewer can't place yet. Before Emma is introduced she is "a cute girl", not
  "the crush".
- Introduce side characters by name with a label, and tie setups back ("remember that girl from the
  subway? That's Emma"). Plant early what pays off later.
- Dialogue gags stay engaging: cut to each speaker on their line, show the listener's reaction, and
  keep the pacing quick. A flat exchange improves with a little friction ("Are you calling me old?")
  and a button joke at the end ("It was a very confusing Tuesday"). Offer such lines as script
  suggestions, marked as yours.
- When a chunk opens a new scene, start it with `cut: "dip"` (the previous chunk fades out into it).
  Joins in the same scene are a plain cut to a new angle.

## 6. Sound

- The user's own sound files go to `public/sfx/` and play as
  `{"t": "@word+0.3", "file": "sfx/x.mp3", "vol": -8}`.
- Place laughs, crowd noise and stingers in gaps in the speech. Check where the next spoken line
  starts (`timing.json` words, or the `UNSCRIPTED` output) so nothing covers dialogue.
- Every scripted beat (beep per countdown step, whoosh on a jump, thud on landing) is cued to its
  word or its frame.
- Every sound the script tags in brackets ([murmuring-crowd], [scattered-laughter], [applause], [heartbeat], [door-slam], [footsteps]…) has a cue at its moment. Use the ElevenLabs MCP for real recordings when connected, else the synthesized library (`murmur`, `crowdLaugh`, `laughSoft`, `applause`, `shutter`…).
- Cut sounds are automatic (ElevenLabs pack in `public/sfx/el/`): a transition swell at scene changes, a
  whoosh on location/time changes, a swoosh on punch-ins to a giant face and on chips. Add a `riser` into
  a reveal and a `subdrop`/`impact` on the shock, like the reference.

## 7. Before each chunk's first render, check:

1. `npm test` passes, and `node tools/qa.cjs audit <slug>` shows 0 errors, including the logic checks
   (`[prop]` upside-down objects, `[frozen]`, `[speed]`, `[slide]`, `[profile]`, `[continuity]`, `[countdown]`, `[phone]`). Every warning in the
   chunk is either fixed or intended (a mid-air jump "float"), and you say which.
2. Stills (`tools/stills.cjs`) of every shot at its start, its action peak and its end, tiled and
   looked at (`tools/storyboard.mjs` for a whole chunk). Check:
   - held props;
   - faces visible, not blocked and not in profile;
   - every girl has hair;
   - phones in one hand, upright, beside the face; no empty hands clasped in front of the chest;
   - anyone inside furniture, and frozen actors;
   - a camera inside a head or a wall, and a cropped jump top;
   - anything spawning;
   - text over faces;
   - time of day, and every wall clock showing the scene's time;
   - each speaker's face matching the voice, and everyone looked at reacting (§8);
   - crowds without twins, and no flickering edges on props (coplanar surfaces).
3. Screen and card values against the narration (years, countdowns, names).
4. Sound cues against the speech timeline.
5. After the render, look at the chunk's QA sheet before reporting.

## 8. General principles from the user's gamer-crush notes (2026-12-08/09)

Each rule below is a correction the user had to ask for. Apply them on every episode, before the first render.

**Who is on screen**
- **The face on screen matches the voice.** When two extras speak (a boy and a girl), check the recording: the boy's
  voice plays over the boy, the girl's over the girl. Read `captions_vs_script.md` and listen to who actually says each line.
- **Groups the narration counts are framed together.** "Two students were looking at them" = a couple standing
  together, and the camera pushes in on them. If two people stand on opposite sides of a room, give each their own shot.
- **Every member of a team is on screen when the team is shown** (five players at a match start, not four), and a
  scoreboard/roster screen shows BOTH sides (`liveScreen` roster `vs`: two columns and a big VS).
- **Introduce named characters with a name tag over each head** (overlay `nameTag`), never a corner label, and every
  named character is inside the frame when their name is said.
- **Officials and adults look like adults:** taller (height 1.12–1.2), `older: true`, glasses or grey hair, a suit,
  dressed through `outfit` on a declared extra (never a new cast entry mid-episode).
- **Crowds are varied:** no twins. Extras built in a loop need a unique seed each (`i*4+group`, not `i*3+group`).
  Look for repeated outfits side by side in a wide still.

**How people move and react**
- **A look-around is natural:** the eyes lead (face `look: [±0.8, 0]`), the head follows ±25–30° (more and the face
  disappears), the spine turns a little, with small holds between, over ~2 s. The camera faces the character square on.
  If one turn needs more than ~30°, the camera has to be on that side.
- **"X looks around… two people look at them" is shot/reverse-shot, never one frame (the user's note 2026-12-10):** the
  looker's look-around shot doesn't show the watchers (put them behind that lens, a few metres away); then the camera flips
  to the other side, with the looker out of frame, and shows the watchers doing something of their own first (chatting), then
  slowly turning to react; then cut back to a close-up of the looker's reaction.
- **Every character who is looked at reacts, and the reaction fits the moment:** an early, awkward moment gets an
  awkward smile and a small chest-level wave; once the room has turned against someone, it gets an angry glare (arms
  crossed, hands on hips). Don't reuse a reaction from one beat in a different one.
- **Talk TO people: turn the body toward the person addressed** (within ~30°); the head and eyes do the rest. A head
  glance across 90° reads as looking sideways.
- **Background workers and crowds react to the story** (the photographer is shocked during the confrontation; the
  station players are determined during the match; the losing team slumps, sad and teary).
- **Eating is eating:** a snack in one hand, the other hand dips in, takes a piece, brings it to the mouth, the piece
  is gone, repeat (`eat`). Never a hand moving to the mouth and back with the same chip.
- **Gestures at the face** (🤫, a hand over the mouth) aim the WRIST below and in front of the lips (`mouth` offset
  ≈ [-0.1, 0.08, 0.09]) and drop `look`. Check the still: the finger must cross the lips, not the chin or cheek.
- **Effects have weight:** a flashbang blinds for seconds (a lingering white-out `flash` with `dur`, and the body
  blinking with `blinded`), not one frame.
- **Purposeful walking:** people walk toward a real destination (classroom doors), never into a window or a wall.
  Entrances come round corners or through doors. Don't re-show an entrance an earlier chunk already showed.

**Silent action beats**
- When the user describes action with no narration (a door opens, he stops dead, walks back in and sits), give it real
  screen time: silent `hold` shots, plus a pause in the recording (`clips_pauses.json` at a measured quiet gap, then
  `clips.mjs voice <n>`). Never cram the action under the next line. Prefer extending the start of the next chunk over
  adding a new chunk (adding renumbers every later chunk).

**Music and transitions (the user's notes 2026-12-10)**
- **Music follows story arcs, not chunks:** one cue per arc, running 1–5 chunks (1–5 minutes), so the joined episode
  never switches music every few seconds. A brief mood inside an arc (a joke in a sad stretch) rides on the arc's music.
  Plan it as a list in the generator (gamer-crush: `MUSIC_PLAN` in plan_generator.mjs, ~35 cues for 49 min), never
  one `M()` per chunk. Mood changes crossfade over ~4 s (episode_audio.py).
- **Changing layouts transitions smoothly:** entering a split screen from a full-screen shot uses `split.enter`
  (the right scene starts full-screen on the previous shot's framing and pose, then the divider glides in); no dip to
  black at that join.

**Sets and props**
- **Wall clocks show the scene's time** (shot `clock`, set from the script's [TIME OF DAY] markers in the generator's
  `CLOCK` table): morning at school, lunch, evening, late night at home. A montage that "goes from 11:20 PM to 1:06 AM"
  sweeps the hands (`clock: {from, to, at}`). Where a monitor shows a clock, the wall clock agrees.
- **Notifications and screen events appear in the chunk whose narration describes them** ("students were sharing
  it" = chunk 27, not before).
- **Gaming chairs are racing chairs** (`gamingChair()`): coloured wing bolsters, a black shoulder section with harness
  slots, headrest + neck pillow, armrests, 5-star base on casters.
- **No two surfaces share a plane (z-fighting).** Coloured trim on a coloured part flickers. Every overlay sits ≥4 mm
  proud or inset; side faces never line up exactly.
- **Players wear headsets while the game is on** (station extras `headphones`, cast `headset`).
- **Celebrations are staged:** a trophy is handed over by an official, with happy tears; a camera flash and a photo
  (`photo`) mark the moment.

## Scene continuity (2026-11-26)
- Nobody vanishes at a cut: anyone in the previous shot whose spot is in this frame is in this shot (audit `[vanish]`).
- Walk-and-talk: if the narration has them walking, every shot keeps them walking, continuing from the last shot's position, with cameras that follow (audit `[walkstop]`). No background extras on the walking lane.

## Minimal full-screen text (2026-12-27, the owner's rule)
- **A visual first, every time.** Every beat that could be a text card is shown in 3D instead:
  - the action, or an insert of the object;
  - `dream`, `panels`, or a `photo`/`collage` of live scenes;
  - an in-world screen;
  - a wall-clock swing, or a `split` screen.
- **Full-screen text cards only on the end card.** These are `title`, `note`, `rules`, `icon`, `stat`, `chain`, `compare`, `distance`, `speed` and `clock`. `node tools/textcheck.mjs <slug>` must list none outside it.
- **Text over the picture stays tiny:** a `chip` or `label` of a few words, and only where the image can't say it.
