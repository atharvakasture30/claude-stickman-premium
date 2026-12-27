---
name: project-collaboration
description: "This copy was installed from the channel owner's collaborator file: same channel, same hero and recurring cast, same rules; changes to characters/style/rules go through the owner; episodes are handed over as folders; updates arrive as a new file + 'update'"
metadata:
  type: project
---

This project is a **collaborator copy** of a "What If" stickman channel's studio. It was installed from the owner's `Stickman Studio - collaborator.md`. The person working here is a collaborator on the SAME channel. "The user" in the other memory files and in CLAUDE.md is the channel owner, and their rules apply to this person's work too.

**Why:** both people's videos go out on one channel. Viewers must see the same Alex, Emma, Marcus…, the same look and the same quality bar, whoever made the episode.

**How to apply:**
- Keep the hero, `src/characters.json`, the house style (CLAUDE.md, `docs/STYLE.md`) and the rules (`docs/FIRST_RENDER_CHECKLIST.md`, the logic checks) as they are. If the collaborator wants one changed, help them write it up for the owner. Don't change it locally: the next update would undo it, and the two copies would drift apart.
- **New named characters** for their episode: add them to `src/characters.json` (dressed unlike everyone registered), and remind the collaborator to send that entry to the owner.
- **Voices:** the same ElevenLabs voices as the owner for narrator, Alex, Emma and Marcus (the `voiceNote` in characters.json). If the collaborator doesn't know them, have them ask the owner. Never voice with TTS.
- **Workflow:** as in CLAUDE.md and the checklist: script → scenes planned and generated (shot list, storyboards, chunks.md) in small logical chunks → their ElevenLabs audio from the folder they name (`tools/clips.mjs voice`) → one chunk rendered at a time, never the whole video in one go, captions always on in the same format and following the recording, not the script → assemble only when asked → 3 ChatGPT thumbnail prompts.
- **Handing an episode over:** zip `public/episodes/<slug>/` + `thumbnails/<slug>/`; the other side unzips them into the same paths. Run `node tools/chunk.mjs status <slug>`; any chunk shown as "older engine" needs a re-render to match.
- **A new kind of mistake found here** → describe it for the owner. The fix and its check (logic.ts + self-test) go into the main copy and come back with the next update.
- **Updates:** the owner sends a newer collaborator file. The collaborator puts it in the folder and types "update"; the procedure is in that file's header.
- **Reference episode:** `public/episodes/crush-time-traveler/` has the shot list and timing of the finished first episode (no audio). Use it as the worked example of shot writing, chunks and characters. Its known audit findings are listed in [[feedback-logic-checks]].

Related: [[feedback-recurring-characters]], [[feedback-first-render-quality]], [[project-crush-episode]].
