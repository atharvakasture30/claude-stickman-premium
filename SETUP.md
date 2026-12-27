# Setting up Stickman Studio from GitHub

## For you (the collaborator)

**You need:**
- Windows 10 or 11 and a GPU;
- about 6 GB of free disk;
- Git for Windows and Claude Code (desktop app or terminal);
- an ElevenLabs account for voices, and ChatGPT for thumbnails.

**Install:**
1. **Accept the owner's invitation** to the GitHub repository (email, or github.com/notifications). It gives you read access: you can download the project and every update, but you can't change the owner's copy.
2. **Download the project.** In a terminal, in the folder where you want it:
   `git clone <the repository URL> stickman-studio`
   Git asks you to sign in to GitHub the first time.
3. **Open Claude Code on the new `stickman-studio` folder** and type:
   **Set up this project from SETUP.md**
   Claude installs everything (5–20 minutes), runs the checks and shows you two test pictures of the cast.

Then read `docs/COLLABORATING.md` (updates, and what stays on your computer) and `docs/VOICE_OVER.md` (voices).

## For Claude: set up a fresh clone

The project files are already here; you are installing what they need. Never rewrite or "improve" a project file during setup. Keep a task list, and run the long installs in the background.

**Shell.** Use the Bash tool (Git Bash) with forward slashes: `.venv/Scripts/python`, `--props='{"view":"close"}'`. In PowerShell:
- write `.venv\Scripts\python`;
- pass `--props` as the path of a small JSON file, because PowerShell 5.1 strips the inner quotes of inline JSON.

### 1. Check the prerequisites
- `node --version`: 20 or newer (the owner uses v24);
- Python 3.11 or newer (`py -3.14 --version`, `py --version` or `python --version`);
- `ffmpeg -version` and `ffprobe -version`;
- `git --version`.

If something is missing, ask once, then install it with winget:
- `winget install -e --id OpenJS.NodeJS.LTS`
- `winget install -e --id Python.Python.3.14`
- `winget install -e --id Gyan.FFmpeg`

A new install isn't on PATH until a new shell starts. Find its full path (for example under `%LOCALAPPDATA%\Microsoft\WinGet\Packages\`), or ask the person to restart Claude Code and ask for the setup again.

### 2. Install
1. **`npm ci`** (in the background). It installs the exact versions in `package-lock.json`, about 1.5 GB.
   - npm reports some "high severity vulnerabilities" in dependencies; that is expected.
   - Never run `npm audit fix`: it changes the pinned versions.
2. **`npx remotion browser ensure`**: the headless Chrome that Remotion renders with.
3. **The Python environment at the project root** (the tools call `.venv/Scripts/python.exe`):
   - `py -3.14 -m venv .venv`, or use whichever Python 3.11+ you found;
   - then `.venv/Scripts/python -m pip install numpy==2.5.4 scipy==1.18.1`. If those versions have no wheel for that Python, install the latest `numpy scipy` and say so.
4. **`.venv/Scripts/python -I tools/sfx/pill_sprint.py`**: writes the `PillSprint` reference composition's soundtrack (git-ignored).

The Whisper model that `episode.mjs align` uses downloads by itself (about 1 GB) the first time an episode is aligned.

### 3. Read the rules
Read these now; this session started before they were loaded:
- `docs/memory/project-github-copy.md` first, then `CLAUDE.md` and the rest of `docs/memory/` (`MEMORY.md` links every file);
- `docs/FIRST_RENDER_CHECKLIST.md`;
- `docs/EXPRESSIONS.md` (look at `docs/expressions_sheet.jpg`);
- `docs/STYLE.md`, `docs/MOTION_LOGIC.md`, `docs/VOICE_OVER.md`, `docs/COLLABORATING.md`.

"The user" in them is the channel owner. The person you are talking to is a collaborator on the same channel, and the same rules apply to their work. Their own memories go in `docs/memory/local/` (create it with a `MEMORY.md` index), never into the owner's files.

**Editing files.** Many files use CRLF line endings. Keep each file's endings as they are: the Edit tool does this, but `sed -i` in Git Bash silently converts a file to LF.

### 4. Run the gates
All of these must pass:
- `npm run typecheck`
- `npm test`: every engine self-test prints PASS.
- `node tools/qa.cjs audit pipetest`: 0 errors. `pipetest` is the small fixture episode the compositions default to. It has no audio, which is expected, and one framing warning (feet out of frame) is expected too.
- `node tools/textcheck.mjs crush-time-traveler`: it runs and lists the worked example's text cards. That episode was made before the minimal full-screen text rule, so it reports some; new episodes report none.

### 5. Look at the cast
Render the recurring characters. This proves the GPU render path works and that the cast matches the channel:
- `npx remotion still CharacterLab out/lab/hero_close.png --props='{"view":"close"}'`
- `npx remotion still CharacterLab out/lab/cast.png --props='{"view":"lineup","ids":["hero","emma","marcus","holly","alexOld","emmaOld","futureAlex"]}'`

Check: Alex wears the orange hoodie with the white sweatband, Emma has long hair and a teal jacket, and Marcus has a green jacket and a navy cap. Every girl has hair.

### 6. Report
Tell the person:
- what was installed, with versions;
- the gate results;
- the two stills (send them with SendUserFile, or give their paths);
- anything that failed or was skipped.

End with three lines from `docs/COLLABORATING.md`: your work stays on this computer, `git pull` brings the owner's updates, and voices follow `docs/VOICE_OVER.md`. Then offer next steps:
- "Plan a new video from my script";
- `/stickman What If …`;
- "Show me the reference episode's storyboard for chunk 1" (`node tools/storyboard.mjs crush-time-traveler --chunks 1`; its shots render without audio).
