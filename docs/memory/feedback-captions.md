---
name: feedback-captions
description: "2026-11-18: user wants burned-in word-by-word captions on their videos (white rounded text, outline, spoken word yellow) like their GrowKaz test video"
metadata:
  type: feedback
---

On 2026-11-18 the user approved chunk 1 of the crush episode ("looks perfect, do not change anything") and asked only to add captions like those in their earlier GrowKaz test (`C:\Users\admin\Videos\GrowKaz\growkaz-stickman-studio\projects\c01\out\c01.mp4`).

**Why:** that's their channel look: bottom-centre captions, 3–5 words at a time, the spoken word highlighted yellow.

**How to apply:**
- Set `"look": {"captions": true}` in `episode.json` (`src/overlays/Captions.tsx`). Captions follow the aligned word times and sit above the letterbox bars; taglines and badges move up to clear them.
- Keep captions on for every chunk and every future episode unless the user says otherwise. 2026-11-22 the user repeated it: "add captions (in the same format) under every video". Captions are now ON by default (`look.captions` unset = on) and `validate` refuses `captions: false`; never restyle them.

2026-11-22, also: "the audios aren't blindly copied down from the script. They are transcribed; compared, if there's any changes, the captions stay concurrent to the audio and NOT the script". `align` builds the caption text from the transcript (`tools/spoken.mjs`, `timing.json` `shots[].spoken`): changed, skipped and added words follow the recording; agreeing words keep the script's spelling; Whisper sound-alike mishearings ("When he" heard as "Honey") keep the script. Read `captions_vs_script.md` after each import; fix a real mishearing with `"captionFixes"` in episode.json.
- When the user approves a chunk, don't change anything else in it.
- Related: [[project-crush-episode]].
