# Motion logic: what characters DO (motion v2)

Added 2026-12-26, after the user approved motion v2's walking and asked for better motion logic: "What do the
characters do when they're talking... where do their hands go? How do they pull out chairs and sit? In a '1000x
gravity' video, how would you make them kneel, and what are their faces?"

Three parts, all motion v2 only (classic episodes are untouched):

1. **Acts** (`src/episode/acts.ts`): an actor lists what they do, and the engine builds the whole performance:
   footsteps, real contacts (the hand on the backrest, the knee on the floor), the props they move, gaze, faces.
   Never hand-key a physical action that an act covers.
2. **Talk gestures, listening, mood, idle hands** (`src/engine/perform.ts`): automatic on every v2 shot.
3. **New faces and poses** (`src/engine/rig.ts`): effort, pain and body-reaction faces, everyday poses.

## Writing acts

```json
{ "id": "emma", "pos": "aisle", "acts": [
  { "do": "sitDown", "at": "@sat", "chair": 0 },
  { "do": "wave", "at": 3.1, "to": "hero" },
  { "do": "standUp", "hit": "@leaves", "push": true }
] }
```

- `at` = when the act starts (seconds or a word cue). `hit` = when its KEY moment lands (the seat contact, the knee
  hitting the floor, the high five's slap); the act starts early enough for that.
- `speed` scales the timing (2 = twice as fast). `to` = who/what they face or aim at (an actor id, a mark, [x,y,z]).
  `with` = the partner of a two-person act (they must be in the shot; the act writes keys on both).
- Acts chain: each one leaves the actor in a state (standing, seated on a chair, kneeling, on the floor, all fours,
  pressed flat, lying) and the next act starts from it. A shot that STARTS seated (`pose: "sit"`) is seated; give
  `standUp` the chair (`"chair": 0`) so the chair slides back with them.
- Chairs that move are `libChair` props (`{"type": "libChair", "pos": [...], "rot": <the way the sitter faces>}`)
  in a set variant that leaves the set's own chair out (library 4, flat 1). Fixed seats: `"seat": "<seat name or
  mark>"` (benches, sofas, the set's own chairs) with `facing` when the seat has no orientation.
- Acts own the body while they run: don't also key `poses`/`path` for the same actor at the same time. Faces and
  `look` written on the actor still apply before and after; an act sets its own faces while it runs (pass `face` to
  change an act's default face).
- `validate` refuses an unknown act, a partner who is not in the shot, a missing chair prop, an act with no
  `at`/`hit`. The audit sees the expanded keys (it checks the performance the renderer draws).
- Suggested sounds go in the shot's `sfx` at the act's key moment (ElevenLabs files only): chair scrape on the pull,
  a thud on a knee impact, the slap of a high five, a knock.

## The performance grammar every act follows

Eyes first (the gaze reaches the target, then the head, then the body) → anticipation (a dip before rising, a wind-up)
→ the action with a REAL contact (feet planted with leg IK, the hand on the object, the knee on the floor) →
follow-through and a settle → a rest pose that matches the new state. Bodies move where physics says: hips go back and
the chest forward when sitting or rising (nose over toes), people push up off a table they are sitting at, keep their
arms in when squeezing between a chair and a table, step back keeping their facing when a short repositioning is
behind them, and turn on the spot by stepping round (180° ≈ 1.1 s).

## Automatic layers (no authoring)

- **Talking** (`words` come from the aligned recording): each hand gesture is picked from the WORDS. "I/me/my" = a
  hand to the chest; "you" = an open palm toward the listener; "he/she/they/that/there" = presenting to the side;
  "we/together/everyone" = a sweep; "no/never/don't/can't" = a palm-down wipe + a head shake; "big/huge/all" = hands
  wide; "little/just/only" = a small pinch; "up/high" and "down/low" = the hand rises / presses; "think/maybe/guess"
  = hand to the chin, eyes up and aside; "wait/stop" = palm out; "please/sorry/help" = palms up; "love/heart/feel" =
  hand on the heart; "wow/amazing/insane" = hands out; "come/here" = beckon; "first/second/then" = a list counted
  along a line; a question ends palms up with a head tilt and raised brows. Plain stressed words get beats from the
  voice's loudness peaks. Gestures come in units (prepare → stroke on the stressed syllable → hold → back to rest only
  in a real pause), with the dominant hand, never with a hand that holds something, below the chin. Heads nod on the
  strokes, brows lift; on a long line the eyes drift away for a moment while the thought is found.
- **Listening**: a named character who isn't speaking nods a beat after the speaker's phrase ends (synced to the
  recording), not on a timer.
- **Mood body language**: read from the face (or set `mood`): happy chin up, sad slumped and head down, angry forward
  with fists, nervous hunched with self-touch, scared hunched and knees soft, confident chest out, shy head down,
  tired sagging. It also sets gesture energy (excited gestures big and often, sad ones small and rare). It blends
  over the last 0.6 s of faces, so quick face changes move the body smoothly.
- **Idle hands**: a quiet, still, empty-handed character's hands rest in a way that fits the mood (pockets / hoodie
  pouch, clasped low, holding a wrist, on the hips, arms crossed, behind the back), changing now and then on the
  episode clock (so it carries across cuts). `rest: "pockets"` (or `down`, `clasp`, `hips`, `crossed`, `behind`,
  `wrist`) fixes it; `rest: "down"` turns it off.
- **Effort tremor**: `strain: [[from, to, amount]]` (acts set it: gravity, shivering, wind).
- **Gaze over time**: `looks: [{t, at, blend}]` (`at` = an actor, a point, `camera` or null); the eyes get there in
  ~0.12 s, the head follows.
- **Feet**: `plant: [[from, to, "L"|"R"|"both"]]` keeps feet planted with leg IK even when seated or kneeling;
  posed legs never go through the floor (the hips lift instead).

## The walk, tuned to the user's reference (2026-12-26)

The user found motion v2's walk "still wobbly" and gave a reference video by another channel in nearly our style
(`Downloads/videoplayback (8).mp4`: the mom with grocery bags ~4:01, the man walking toward the camera on the track
~11:45, the boots close-up ~23:16). Frame by frame, their walk reads solid because the weight-bearing leg is STRAIGHT,
only the swinging leg bends, the shoes land flat with the toes forward (the heel lifts a little, late), steps are short
and quick (~2.2–2.5 steps/s at a stroll) so the head barely bobs, and the arms hang close with a small swing. A big
heel-first landing appears only on deliberate close-up stomps. Ours measured (1.2 m/s): stance knee 16–37°, hip/head
bob 4.7 cm, foot rock 39° per step (heel strike +12°, toe-off −28°), toes 11–13° out.

Retuned (motion2.ts, walk only; runs keep their push-off): cadence 2.0 + 0.4·v (max step 0.52 m), stance leg reaching
full length at mid-stance (reach target 1.0035 × leg, tighter soft-mins, no extra walk bob, a less blurred hip curve),
walk foot roll +4° / −9° with a late heel lift, the plant starting at the swing's own landing pitch (it used to snap to
the run's 12°: a rock on every step), toes forward (plant yaw ±1.5°, knee pole no longer splayed), calmer hip yaw /
shoulder twist / arm swing, swing clearance 6 cm. Now at 0.9 m/s: stance knee 2–8°, bob 1.9 cm, foot pitch −9…+4°,
toes ±3°; feet still planted (0.09 m slide over a 4 m walk) and as smooth as before. Background crowd walkers got the
same look. Comparison: `out/walk_compare.mp4`, `out/walklab.mp4` (composition WalkLab).

**The leg "vibrating jerk" (fixed the same day, the user: "the walk still gives the leg a little vibrating jerk").**
Cause: exact two-bone IK near full extension. The hips aimed past the leg's length (1.0035×), so the knee hit the
IK's end stop at straight (2°) every step, and near straight the knee angle swings ~3° per mm of hip height, so the
stance leg fluttered (knee jerk spikes 21). Fix (motion2.ts `solveLeg` + actor.ts FK): above 99.3 % of the leg the
knee follows a smooth tanh curve down to a nearly straight 3° and the thigh and shin stretch by the tiny amount
(≤ 2.5 %, invisible) that keeps the ankle exactly on its target (a 6th leg value carries the stretch; FK scales the
drawn segments). Walks aim the hips at 1.012 × the leg (runs 1.0), heel-off starts at 45 % of the step, the hip
envelope is P 1.6 / blur ±6 (σ 9 samples), and a lifting foot stops holding the hips up quickly (load window 0.12).
Result at 0.9 m/s: planted-knee jerk 0.06 rms (max 0.1, was 5.1 / 21), stance knee 3–11° (mid-stance ~8°), no
twitches (0 double reversals), the foot never floats (0.2 mm), bob 1.0 cm. Classic episodes unchanged.

**Walk → `sit` key hand-over (fixed 2026-12-26, crush-boxer c28-01: a keyed phone hand dropped ~10 cm for one frame).**
In a `sit` step motion v2 hands the root to the classic locomotion. That locomotion reports the walk it "settles out
of" (w 0.35 → 0 over 0.2 s), and the v2 actor blended the whole classic walk cycle over the keyed pose with it, arms
included and ignoring `carry`. A sit step, or the hold after one, that follows a stride gait (walk, jog, run, sneak) no
longer blends the classic cycle: motion v2 already settled the walk at the stop. Crowds, and the settle after
sprint / dash / glide / float, are unchanged.

## New faces

`strain` 😣 (screwed-shut eyes, gritted teeth `mouthShape: "grit"`, 💢 `vein`, sweat, red), `strainLook` (straining,
looking up), `effort`, `grimace`, `crushed`, `wince`, `gasp` 😮, `relief` 😌, `exhausted`, `yawn` 🥱, `sneezeBuild`,
`sneeze`, `disgust` 🤢, `cold` 🥶 (chattering), `pleading` 🥺, `hopeful`, `proud`, `grit`, `furiousVein` 💢, `dazed`,
`thinking` 🤔.

## New poses

Rest hands `pockets`, `clasp`, `wristHold`, `behind`, `hipsHands`, `hugSelf`, `heart`, `palms`; gestures `stopHand`,
`thinkChin`, `shush`, `phoneEar`, `checkWatch`, `rubNeck`, `wipeBrow`, `salute`, `shieldEyes`, `coverMouth`, `gasp`,
`clap`/`clapOpen`, `beckon`/`beckonIn`, `flinch`, `cower`, `armsOpen`, `presentL`, `pointBack`, `laughBack`,
`laughDouble`, `sneezeBuild`, `sneeze`, `cough`, `pushHeavy`; chairs `sitLower`, `sitPerch`, `sitGrip`, `sitLap`,
`riseLean`, `riseUp`; kneeling and floor `kneelOne`, `kneelDown`, `kneelBoth`, `seiza`, `squat`, `squatReach`,
`allFours`, `handsKnees`, `prone`; crushing gravity `heavy`, `buckle`, `crushKnee`, `crushHands`, `crushForearms`,
`pushUpTry`.

## "What if gravity was 1000x?"

`{"do": "gravity", "at": "@heavier", "g": 1000, "over": 4}`: the body sags (effort face), the knees buckle with the
hands on the knees (strain: gritted teeth, sweat, vein), one knee slams to the floor with a hand down (straining to
look up), both hands, the forearms, and at 1000x the whole body is pressed flat (crushed face), trembling with effort
the whole way. `g` picks how far it goes (2x sag, 10x buckle, 100x one knee, 500x hands, 1000x flat), `stage` stops
earlier, `struggle: n` tries to push up and falls back, and `relief` lifts it (exhale, back up through all fours and
one knee). Pair the impacts with ElevenLabs thuds and a camera shake.

## Every act
- `sitDown`: Sit on a chair prop ({chair: <prop index or name>}: walks to its back corner, pulls it out by the backrest, steps in front of it, glances back, lowers with the chest forward and the feet planted, scoots in) or on a fixed seat ({seat: <seat name | mark | [x,y,z]>, facing}). Options: pull (false = the chair is already out), scoot, side (1 = approach on the chair's left, -1 right), then (the seated pose to settle into), speed.
- `standUp`: Get up from the seat the actor is on (after sitDown): scoots the chair back with both hands, leans forward over the feet (hands on the thighs), rises, then steps out to the side ({away: false} stays in front of the seat; {push: true} pushes the chair back in).
- `kneel`: Go down on one knee ({knee: "R" | "L"}, the knee that touches the floor; default R): a small dip, the front foot reaches forward and plants, the back knee lowers to the floor, a hand rests on the front knee. {to} = who/what they face; {then} = a pose to hold (e.g. offering a ring).
- `kneelBoth`: Go down on both knees (a plea, a defeat, relief): a dip, one knee then the other, sitting up tall on the knees. {then}: a pose to hold, {sink: true} sits back on the heels.
- `rise`: Stand back up from kneeling, a crouch, the floor or all fours: through one knee, the hands pushing on the front knee, the chest coming up last.
- `crouch`: Squat down on the heels (looking at something low, talking to a child, hiding): knees forward, feet planted, forearms on the knees. {to}: what they look at; {reach: [x,y,z]}: the right hand reaches to that world point.
- `sitFloor`: Sit down on the floor: down on one knee, a hand to the floor, then round onto the bottom with the knees up ({style: "knees"} default, "seiza" kneeling back on the heels, "legs" legs out in front).
- `lieDown`: Lie down on the back (on the floor, or on a bed: {bed: true} keeps the hips at mattress height).
- `collapse`: Faint / collapse: the eyes roll, a wobble, the knees give, down to the knees, then over onto the back.
- `gravity`: Gravity gets heavier ({g: multiplier}, 1000 = "1000x gravity"): the body sags, the knees buckle (hands on the knees), one knee slams to the floor, then the hands, the forearms, and at ~1000x the whole body is pressed flat, trembling with effort the whole way (strain tremor, gritted-teeth faces, sweat, a popping vein). {over}: seconds for the whole collapse (default 4); {stage}: stop at heavy | buckle | knee | hands | forearms | flat; {struggle: n} tries to push up n times and falls back.
- `relief`: The weight lifts (after gravity): the trembling stops, a long exhale, the body sags with relief then rises (from the floor stages through all fours and one knee).
- `wave`: Wave hello/goodbye: the hand comes up beside the head and waves from the elbow ({n} waves, default 3), the eyes on {to}; works while walking (the arm leaves the swing).
- `point`: Point at {to} (an actor id, a mark or [x,y,z]): the eyes find it, the arm swings up nearly straight along the line, held {hold} s.
- `shrug`: Shrug ("I don't know"): palms up and out, the head tilts, brows up, held briefly.
- `facepalm`: Facepalm: the hand comes up to the face, the head drops into it, a slow shake, then back.
- `scratchHead`: Sheepish head scratch: the hand to the side of the head, a few small scratches, an awkward smile.
- `crossArms`: Fold the arms across the chest (stubborn, waiting, unimpressed). {hold} s or "forever".
- `handsOnHips`: Hands on the hips (annoyed, confident, "well?").
- `thinkChin`: Hand to the chin, the other arm across, eyes up and aside (thinking it over).
- `shush`: Finger to the lips ("shh!").
- `coverMouth`: A hand over the mouth (shock, holding in a laugh, oops).
- `handOnHeart`: A hand flat on the heart (touched, sincere, "I promise").
- `salute`: A salute at the brow.
- `shieldEyes`: A hand flat over the eyes like a visor (looking far off, bright light).
- `stopHand`: A flat palm out toward the camera / listener ("stop", "wait").
- `palmsUp`: Both palms up and open (pleading, "come on", presenting).
- `hugSelf`: Arms wrapped round the body (cold, scared, lonely).
- `rubNeck`: Rub the back of the neck (awkward, embarrassed).
- `checkWatch`: Raise the wrist and look at the watch (late, waiting).
- `wipeBrow`: Wipe the sweat off the brow with the back of the hand (phew).
- `clap`: Clap {n} times (default 4) in front of the chest.
- `beckon`: Beckon someone over ("come here"): palm up, the hand curls in twice.
- `nod`: Nod yes ({n} nods, default 2).
- `shakeHead`: Shake the head no ({n} shakes, default 3).
- `bow`: Bow from the hips, a beat down, back up.
- `laughBig`: A big laugh: the head goes back, then doubled over with a hand on the belly, shoulders bouncing ({dur} s), back up.
- `chuckle`: A small laugh behind the hand.
- `sob`: Crying into the hands, shoulders heaving ({dur} s).
- `sigh`: A sigh: a breath in (chest up, chin up), then a long breath out (shoulders and head drop), and settle.
- `gasp`: A gasp: a sharp breath in, both hands fly to the mouth, eyes wide.
- `startle`: Startled (a jump scare): a hop and flinch back with the arms up, a step back, then recovering.
- `doubleTake`: A double take: a glance at {to} (default: the camera), away again, then the head snaps back with wide eyes.
- `cheer`: Cheer: a quick crouch, then a jump with both fists up, landing soft ({jump: false} stays on the ground).
- `shiver`: Shivering with cold: arms wrapped round the body, hunched, teeth chattering, trembling ({dur} s).
- `yawn`: A big yawn with a stretch: arms up, the mouth wide, eyes shut, then arms down.
- `sneeze`: A sneeze: "ah… ah…" (the head goes back twice, the hand comes up), then the sudden "CHOO" forward, then a sniff.
- `cough`: A few coughs into the fist ({n}, default 2).
- `stretch`: A stretch: arms up overhead, then relax.
- `handshake`: Shake hands {with} someone: walks up to them (they turn to face), both right hands meet in the middle, three pumps, let go.
- `hug`: Hug {with} someone: arms open on the way in, step close, wrap the arms round (one high round the shoulders, one low round the back), heads to the side, two pats ({dur} s), let go and step back.
- `highFive`: High five {with} someone: both right hands go up, slap at the top (the key moment), bounce off and drop.
- `handOver`: Hand {item} (a hold name) to {with}: the giver holds it out between them, the taker reaches for it, it changes hands at the contact, both bring their hands back.
- `pickUp`: Pick up {item} (a hold name) from {from} ([x,y,z] world point) or {prop} (a scene prop index that disappears as it is taken): walks up, looks at it, squats for the floor (lifting with the legs) or leans for a table, grips, lifts it to the chest.
- `putDown`: Put down what is in the right hand at {to} ([x,y,z]); {prop}: a scene prop index that appears there as it is let go.
- `drink`: Drink from what is in the right hand (cup, drink, can): up to the mouth, the head tips back a little for a sip ({dur}), back down.
- `phoneOut`: Take the phone out of the pocket and look at it (the right hand to the pocket, the phone appears in it, up beside the face). {keep: false} lowers it again.
- `phoneAway`: Put the phone back in the pocket.
- `phoneCall`: A call: the phone comes up to the ear (taken out of the pocket first unless {held}); {dur} s on the call, then back down.
- `knock`: Knock on a door at {on} ([x,y,z] on the door, ~1.4 m up): walks up to it, three knocks with the knuckles, the hand drops, waits.
- `throw`: Throw what is in the right hand toward {to}: wind up (arm back, chest turned), the release on the key moment with a step onto the front foot, follow through. {prop}: a scene prop index flown from the hand to {to} on an arc.
- `turn`: Turn round to face {to} (degrees, an actor or a point): the eyes go first, the head, then the body and the feet step round.
- `lookAround`: Look around (lost, searching, suspicious): the head and eyes scan to one side, the other, and back.
- `backAway`: Back away from {from} (scared): facing it, steps backward ({dist} m, default 0.9), hands up in front.
- `jump`: Jump on the spot: crouch (arms back), spring up (arms up), land soft (knees bend), settle.
- `trip`: Trip while walking: the body pitches forward with the arms thrown out, a stumbling step, recovers upright (shocked, then embarrassed).
- `wind`: Leaning into a strong wind: the body tips forward into it, an arm shielding the face, the feet planted, straining ({dur} s).
