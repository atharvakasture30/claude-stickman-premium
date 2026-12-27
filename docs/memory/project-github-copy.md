---
name: project-github-copy
description: "This folder is a clone of the owner's read-only GitHub repo: local changes stay local, git pull brings the owner's updates, never push/clean/reset --hard; this person's own memories go in docs/memory/local/"
metadata:
  type: project
---

This project is a clone of the channel owner's private GitHub repository, with read access. The person working here is a collaborator on the SAME channel. "The user" in the other memory files and in CLAUDE.md is the owner, and the owner's rules apply to this work too.

**Why:** the owner keeps one master copy of the engine, style, characters and rules (2026-12-27). Every collaborator works on their own computer without being able to change that copy. Their edits stay on their computer.

**How to apply:**
- **Changes made here stay on this computer.**
  - Never `git push`: GitHub refuses it anyway.
  - Never run `git clean`, `git reset --hard`, `git checkout -- .` or `git stash drop`, and never delete ignored files. Episodes, renders and recordings are git-ignored and exist only here.
- **Updating from the owner:**
  1. Commit this person's tracked changes locally.
  2. `git pull`, then resolve any conflicts: the owner's engine and rules win, and this person's own characters and additions are kept.
  3. `npm ci` if `package-lock.json` changed, then `npm run typecheck` and `npm test`.
  4. `node tools/chunk.mjs status <slug>` for each episode in progress. Full steps: `docs/COLLABORATING.md`.
- **Memory:** `docs/memory/` is the owner's and is tracked, so read it but don't edit it. Save this person's own memories in `docs/memory/local/` (git-ignored) with its own `MEMORY.md` index, and read that index too at the start of every session.
- **Voices:** follow `docs/VOICE_OVER.md`. Never generate a voice-over: the collaborator records it in ElevenLabs.
- **Text cards:** [[feedback-minimal-fullscreen-text]].
- **What this copy lacks:** the owner's voice-overs, renders and episodes. Two episodes are included: the worked example `public/episodes/crush-time-traveler/` (shot list + timing, no audio) and the fixture `pipetest`. The generator files under `out/<slug>/gen/` that CLAUDE.md mentions are the owner's and aren't here; their recipes are written out in CLAUDE.md. `ActionLab` plays sample lines from the owner's recordings, so it may not load here.
- **Ideas for the engine, characters or rules:** write them up for the owner. If the owner adopts one, it comes back with a later pull.
