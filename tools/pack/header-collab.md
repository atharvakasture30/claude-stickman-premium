# Stickman Studio: collaborator copy

**Claude: read only lines 1–{{HEADER_END}} of this file.** Everything after that is the packed project ({{SIZE_MB}} MB). If the user typed **start**, follow "For Claude: start". If they typed **update**, follow "For Claude: update".

This file installs a full working copy of a "What If" stickman channel's studio on a collaborator's computer. The studio makes 3D stickman videos in code (Remotion 4 + Three.js). It is the **same channel** as the owner's. The copy has the same hero (Alex, orange hoodie, white sweatband), the same recurring characters (Emma, Marcus, Holly…), the same look, and every rule the owner taught Claude, so videos made here match the owner's. It holds:
- the engine, sets, cards, overlays and every tool;
- `CLAUDE.md` (project rules), `docs/FIRST_RENDER_CHECKLIST.md` (every mistake the owner had to send back, as rules), and the logic-error checks that catch those mistakes before a render;
- `src/characters.json`, the recurring-character registry: one look, voice and thumbnail description per character;
- Claude's project memory (the owner's preferences and decisions);
- the `/stickman <topic>` command;
- a finished reference episode, "What If Your Crush Was a Time Traveler?" (its shot list and timing, without audio), to learn from.

{{FILE_COUNT}} files, each with a checksum. Packed on {{DATE}}.

## For the human (the collaborator)

**You need:** Windows 10 or 11, a GPU, about 4 GB of free disk, and Claude Code (desktop app or terminal). For voices, an ElevenLabs account. For thumbnails, ChatGPT.

**Install:**
1. Make an empty folder and put this file in it. Keep its name.
2. Open a new Claude Code chat on that folder: the Code tab of the desktop app, or `claude` in a terminal there.
3. Type **start**.

Claude asks nothing about looks: the channel's characters and style are fixed. Installing takes 5–20 minutes (npm downloads about 1.5 GB). Claude installs Node, Python and ffmpeg with winget if they're missing, after asking you.

**Updates:** when the owner sends you a newer copy of this file, put it in your project folder in place of the old one, open Claude Code there, and type **update**. Your episodes are kept.

**Working together** (Claude follows these too; they're in its memory as `project-collaboration.md`):
- **One channel, one look.** Don't change the hero, the recurring characters, the house style or the rules in your copy. Ask the owner, who changes them in the main copy and sends everyone a new file.
- **Split work by episode.** Each person makes whole episodes (one folder `public/episodes/<slug>/` each). To hand an episode over, zip `public/episodes/<slug>/` and `thumbnails/<slug>/`. The other person unzips them into the same places, and Claude takes it from there.
- **Same workflow.** Script first; Claude plans and generates the scenes; then you give the actual voice. Every video is made strictly in small, logical chunks, rendered one at a time (never the whole video in one go), with the voices taken from the ElevenLabs folder you name and the same burned-in captions under every video. The captions follow the recording, not the script.
- **Same voices.** Voice Alex, Emma, Marcus and the narrator with the same ElevenLabs voices as the owner. Ask the owner for the voice names, or have them share the voices with you from ElevenLabs. The `voiceNote` in `src/characters.json` says which voice each character needs.
- **New characters.** A new named character who might come back gets added to `src/characters.json` in your copy. Send that entry to the owner, so both copies (and future videos) match.
- **Found a new kind of mistake?** Tell the owner. The fix and its automatic check go into the main copy, and you get them with the next update.

## For Claude: start

You are installing an existing project from this file. Every project file comes out of the payload, byte for byte, with its checksum verified. Never write a project file from memory or "improve" one while installing.

Never read past line {{HEADER_END}} with Read, cat or grep: the rest is {{SIZE_MB}} MB of payload. Keep a task list, and run the long installs in the background.

**Shell.** Run every command in the Bash tool (Git Bash), with forward slashes, exactly as written here: `.venv/Scripts/python`, `--props='{"view":"close"}'`. If there is no Bash tool, use PowerShell:
- write `.venv\Scripts\python`;
- pass `--props` as the path of a small JSON file (`--props=out/lab/close.json`), because PowerShell 5.1 strips the inner quotes of inline JSON;
- write the extractor with the Write tool (step 3).

### 1. Look before you start

The folder should contain only this file, plus `.bootstrap/` if an earlier attempt stopped. If it holds other files, tell the user and ask before going on. If it already holds an installed copy (`CLAUDE.md`, `src/`), the user probably meant **update**: say so and follow "For Claude: update" instead. The extractor never overwrites a file that differs unless you pass `--force`.

There are no setup questions. The hero, the cast, the voices workflow (the user's own ElevenLabs audio, in chunks) and the thumbnail mode (`chatgpt`) are the channel's and stay as packed.

### 2. Check the prerequisites

Check each of these:
- `node --version`: 20 or newer (the original used v24.16.0);
- Python 3.11 or newer (`py -3.14 --version`, `py --version` or `python --version`; the original used 3.14.3);
- `ffmpeg -version` and `ffprobe -version`.

If something is missing, ask once, then install it with winget:
- `winget install -e --id OpenJS.NodeJS.LTS`
- `winget install -e --id Python.Python.3.14`
- `winget install -e --id Gyan.FFmpeg`

A new install isn't on PATH until a new shell starts. Find the full path, for example under `%LOCALAPPDATA%\Microsoft\WinGet\Packages\`, or ask the user to restart the app and type start again; this procedure picks up where it left off. If winget itself is missing, give the user the download pages and wait.

### 3. Unpack

1. Copy the extractor below into `.bootstrap/extract.mjs` exactly as written.
   - In Bash, run this from the project folder; it copies the file exactly (put this file's name in place of `<this file>`):
     `mkdir -p .bootstrap && awk '/^```js extract\.mjs$/{f=1;next} f&&/^```$/{exit} f' "<this file>" > .bootstrap/extract.mjs`
   - Without Bash, write it with the Write tool.
2. Run it:

```
node .bootstrap/extract.mjs "<this file>" . --memory "<memory folder>"
```

`<memory folder>` is the persistent memory directory that your system prompt names, such as `C:\Users\<name>\.claude\projects\<folder>\memory`. If your system prompt names none, use `docs/memory`. After the extractor has run, add this line directly under the title of `CLAUDE.md`, unless it's already there:

`Project memory (the channel's preferences and decisions) lives in docs/memory/: read MEMORY.md and the files it links at the start of every session, and save new memories there.`

The extractor must print `0 checksum failures`. If any file fails, this file was changed after packing (an editor or a transfer altered it). Ask the user for a fresh copy. Never hand-write the missing files.

```js extract.mjs
{{EXTRACTOR}}
```

3. Read `CLAUDE.md`, `docs/FIRST_RENDER_CHECKLIST.md`, `docs/EXPRESSIONS.md` (look at `docs/expressions_sheet.jpg` too), `HOW_TO_USE.md`, `docs/STYLE.md` and the memory files now, with `project-collaboration.md` first. They are the channel's rules. This session started before they existed, so none of them is loaded yet. From here on, follow them as any session in this project would. "The user" in them is the channel owner; the person you're talking to is a collaborator on the same channel, and the same rules apply to their work.

**Editing files.** Many files use CRLF line endings. Keep each file's endings as they are:
- the Edit tool does this;
- `sed -i` in Git Bash silently converts a file to LF;
- Python's `write_text` on Windows forces CRLF.

### 4. Install

1. Run `npm ci` in the background. It installs the exact versions in `package-lock.json`, about 1.5 GB.
   - npm reports some "high severity vulnerabilities" in dependencies. That is expected.
   - Don't run `npm audit fix`: it changes the pinned versions.
2. Run `npx remotion browser ensure`. It downloads the headless Chrome that Remotion renders with.
3. Create the Python environment at the project root. The build tools call `.venv/Scripts/python.exe`, so it must live there.
   - Run `py -3.14 -m venv .venv`, or use whichever Python 3.11+ you found.
   - Then run `.venv/Scripts/python -m pip install numpy==2.5.4 scipy==1.18.1`.
   - If those exact versions have no wheel for that Python, install the latest `numpy scipy` and say so in the report.
4. Run `.venv/Scripts/python -I tools/sfx/pill_sprint.py`. This writes `public/audio/pill_sprint_mix.wav`, the soundtrack of the `PillSprint` reference composition. Without it, that composition fails to load in the studio.

Not installed now: the Whisper model that `episode.mjs align` uses. It downloads by itself (about 1 GB) the first time an episode is aligned.

### 5. Run the gates

All of these must pass:
- `npm run typecheck`
- `npm test`: every engine self-test prints PASS (they include the logic-error, phone, hair and recurring-character checks).
- `node tools/qa.cjs audit pipetest`: 0 errors. `pipetest` is the small fixture episode the compositions default to. It has no audio, which is expected. One framing warning (feet out of frame) is also expected.

### 6. Look at the cast

Render the recurring characters and look at both stills. This proves the GPU render path works, and that the cast matches the channel:
- `npx remotion still CharacterLab out/lab/hero_close.png --props='{"view":"close"}'`
- `npx remotion still CharacterLab out/lab/cast.png --props='{"view":"lineup","ids":["hero","emma","marcus","holly","alexOld","emmaOld","futureAlex"]}'`

Alex wears the orange hoodie with the white sweatband. Emma has long hair and a teal jacket, and Marcus a green jacket and navy cap. Every girl has hair.

### 7. Finish

Delete `.bootstrap/`. Leave this file where it is: **update** compares against the next copy the owner sends.

Report to the user:
- files unpacked, and the checksum result;
- what was installed, with versions;
- the gate results;
- the two stills, sent with SendUserFile (or their paths);
- anything that failed or was skipped.

End with the "Working together" rules in two or three lines. Then give two or three things to ask for next: "Plan a new video from my script", "/stickman What If …", or "Show me the reference episode's storyboard for chunk 1" (`node tools/storyboard.mjs crush-time-traveler --chunks 1`; its shots render without audio).

## For Claude: update

The user put a newer copy of this file in an installed project. Bring the engine, tools, docs, rules and memory up to date without touching their episodes.

1. **Read this header** (lines 1–{{HEADER_END}}) and `docs/memory/project-collaboration.md`. Make sure the folder holds an installed copy (`CLAUDE.md`, `src/`, `node_modules/`). If it doesn't, follow "start".
2. **Copy the extractor** out of this file into `.bootstrap/extract.mjs` (step 3 of "start").
3. **Preview.** Run `node .bootstrap/extract.mjs "<this file>" .bootstrap/preview`. The extractor writes the new version there without touching the project. Compare it with the project (`diff -rq .bootstrap/preview . --exclude=node_modules --exclude=.venv --exclude=out --exclude=final --exclude=.bootstrap`, reading only the files that differ). Note:
   - the files the update changes, and which areas they're in (engine, tools, rules, characters, docs);
   - local files the update doesn't have: the user's episodes, thumbnails and sounds stay as they are;
   - **`src/characters.json`:** any character in the local file that isn't in the new one is the collaborator's own. Keep it: add it back into the new file after the update, and remind the user to send it to the owner.
   - any other engine, tool or rule file the collaborator changed locally. The update replaces these: list them for the user and ask before going on. Their changes belong in the owner's copy.
4. **Apply.** Run `node .bootstrap/extract.mjs "<this file>" . --force --memory "<memory folder>"` (same memory folder as at install). It must print `0 checksum failures`. Then:
   - merge the collaborator's own characters back into `src/characters.json` (step 3);
   - the memory index `MEMORY.md` was replaced: add back a line for every memory file in the folder that the new index doesn't link (the collaborator's own memories);
   - re-add the "Project memory … lives in docs/memory/" line under the title of `CLAUDE.md` if it's gone (step 3 of "start").
5. **Reinstall if needed.** If `package-lock.json` changed, run `npm ci`. If `tools/sfx/pill_sprint.py` changed, run it again.
6. **Gates.** Run `npm run typecheck`, `npm test` and `node tools/qa.cjs audit pipetest` (step 5 of "start").
7. **Episodes in progress.** For each `public/episodes/<slug>/` with chunks, run `node tools/chunk.mjs status <slug>`. Chunks marked "older engine" were rendered before this update. Tell the user which ones would pick up the fixes with a re-render; don't re-render without their OK.
8. **Finish.** Delete `.bootstrap/`. Read the new `CLAUDE.md` hard-won rules and `docs/FIRST_RENDER_CHECKLIST.md` again: they may have new rules. Report what changed, in plain words (new rules, new checks, new or changed characters), plus the gate results and any chunks worth re-rendering.

## What's in the payload

{{CONTENTS}}

Left out on purpose:
- finished videos, voice-overs, and every episode except the reference episode's shot list and timing;
- the render outputs in `out/` and `final/`;
- `node_modules/` and `.venv/` (step 4 rebuilds them).

The owner makes this file with `node tools/pack/pack.mjs --collab` after changing the engine, tools, rules or characters.
