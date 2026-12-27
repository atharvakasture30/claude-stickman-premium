# Voice-overs

Every voice in a video is recorded by a person in ElevenLabs. **Claude never generates a voice-over,** even with an ElevenLabs connection. It prepares exactly what to record, then fits the video to the recording. The recording is the real script: lines cut or changed while recording are what the video shows and captions.

Three things make the voices right: **every line has a named speaker**, **every character always has the same voice**, and **the pauses are planned**.

## The channel's voices

A character has one voice in every video, whoever records it.

| Character | id in `src/characters.json` | voice key (`who`) | ElevenLabs voice |
|---|---|---|---|
| Narrator | none | *(no `who`)* | Morgan |
| Alex, the hero | `hero` | `alex` | Will |
| Emma | `emma` | `emma` | Laura |
| Marcus | `marcus` | `marcus` | Harry |
| Alex's mom | `alexMom` | `mom` | Kayla |
| Alex's dad | `alexDad` | `dad` | Richard Hall |
| Emma's mom, Sarah | `sarah` | `sarah` | Abigail |

- **Voice IDs:** `docs/memory/reference-elevenlabs-voices.md`. Find each voice in the ElevenLabs Voice Library by name, check its ID, and add it to your account. If a voice isn't in the public library, ask the owner to share it with you.
- **Settings (the owner's, every line):** model Eleven v4, Stability 50, Similarity 75. Default v3 settings sounded robotic to the owner.
- **Everyone else** (Holly, Peyton, Ivy, Brock, Ryan, Coach Carter, Luis, Tank…) has a `voiceNote` in `src/characters.json` that describes their voice. Ask the owner which ElevenLabs voice each one uses before recording them, and keep using that voice from then on.

## 1. Before recording (Claude)

1. **Name every speaker.** Go through the script line by line and decide who says each line.
   - **Character names:** match each name to `src/characters.json` (`name`, `aliases`). A registered character uses its id and its `voice` key, with no cast entry.
   - **Second-person scripts** ("You walk into the library…"): the narrator says those lines. Only dialogue that Alex speaks aloud is Alex's voice.
   - **Quoted speech inside narration** ("She says, 'We don't have much time.'") is spoken by whoever the script's speaker label says. If there is no label, ask the person.
   - **`[VISUAL]` lines** are staging notes. They are never recorded.
2. **One voice per character, checked.**
   - Every speaker is in the table above or has a `voiceNote`.
   - A new named character who may come back gets a `characters.json` entry (look, `voice` key, `voiceNote` with age, tone and energy) and ONE voice, picked once. It must sound unlike every recurring character, and unlike everyone else in its scenes.
   - Older or future versions (`alexOld`, `emmaOld`, `futureAlex`) use the voice their `voiceNote` names.
   - Two characters never share a voice in the same scene.
3. **Set `who` on every spoken shot** to the speaker's voice key; narration has none. Lips move only for the voice that is playing, and the import matches clips to speakers by it.
4. **Plan the pauses** (section 3) in the shot list: silent `hold` beats, plus any dramatic pause.
5. **Give the person the recording sheet.**
   - Run `node tools/chunk.mjs plan <slug>`. It writes `chunks.md`: each chunk's lines in order, each under its **SPEAKER**.
   - For each chunk, list: speaker → ElevenLabs voice → the exact text with its `[delivery]` tags → the pauses to leave.
   - Name any line the person must not skip because a shot is built on it.

## 2. Recording (the person)

- **Record chunk by chunk,** lines in the order of `chunks.md`, each in its character's voice with the channel settings.
- **Keep the bracketed tags** (`[whispers]`, `[excited]`, `[sighs]`…): ElevenLabs reads them as direction.
- **Clips can hold more than one line.** Several lines of one speaker can be one generation, and a dialogue can be one generation per line or a whole exchange. The import cuts a clip at its pauses so each chunk gets only its own lines.
- **Don't rename the downloads.** ElevenLabs file names start with a time stamp, which keeps them in recording order. Put one episode's recordings in one folder, or tell Claude the folder plus a name filter.
- **A retake:** record it into the same folder. The import picks the take that matches the script and lists the others.
- **A line recorded later or saved elsewhere:** Claude adds it with `--add <file>`.

## 3. Pauses and silences

How a chunk's audio is built: each clip is trimmed of its edge silence, then the clips are joined with 0.45 s between the narrator's paragraphs and 0.6 s where the speaker changes. On top of that:

- **Silent beats.** A `hold` shot never plays over a line, so plan one wherever the picture needs a moment without words. These lengths are a guide:
  - after a reveal or a punchline: 0.6–1.2 s;
  - a reaction before the reply: 0.5–1 s;
  - a time skip or scene change: 0.8–1.5 s;
  - a dramatic stare: 1.5–2.5 s.

  The import measures the recorded gap at every hold beat and adds the missing silence itself.
- **A dramatic pause by hand,** for example right before the twist line: `public/episodes/<slug>/clips_pauses.json` = `{"<chunk>": [[at, length]]}`. Times are seconds in the joined chunk audio.
- **Pauses inside a line** belong in the recording. Commas, full stops and an ellipsis (…) make ElevenLabs breathe. For a long pause, record two generations, or split the line over two shots; don't type the silence into one line.
- **Stray sounds** that ElevenLabs generated inside a clip (a thud, a laugh, a music sting) are silenced with `clips_mutes.json` = `{"<part of the file name>": [[from, to]]}`. Times are seconds in that clip. The engine's own sound effect then plays on the action.
- **Never squash or speed up the audio to fit the plan.** The video is timed to the recording.

## 4. Import and check (Claude)

`node tools/clips.mjs voice <slug> <n> "<folder>" [--glob <filter>] [--add <file>]`

The folder and filter are remembered per episode, so later chunks need only the number. Then check:

- **`clips_map.md`** lists every clip with its chunk, the **speaker** it matched, the match % and the file name. This is the voice consistency check:
  - the speaker must be the one the script gives that line;
  - where the file name carries the ElevenLabs voice name, it must be that speaker's voice from the table.

  A line in the wrong voice needs a re-record; never cover it up in the video.
- **Clips that matched no script line** (retakes, out of order, a line added while recording): check where they were placed.
- **`captions_vs_script.md`:** the captions follow the recording. Fix a real mishearing with `"captionFixes": {"heard": "Shown"}` in `episode.json`.
- **`UNSCRIPTED SPEECH`:** each such line gets its own shot on its speaker.
- **Uncovered script spans** (a line that wasn't recorded): tell the person which line. Don't generate it.

Then `node tools/chunk.mjs render <slug> <n>`. Listen and watch for: the right voice on each mouth, the pauses where they were planned, and nothing spoken over a silent beat.

**One file for the whole episode instead of chunks?** Use the voiceover-first flow in `CLAUDE.md`. The video is still split into chunks and rendered chunk by chunk.
