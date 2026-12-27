# Working from the GitHub copy

The owner keeps the master copy of the studio on GitHub. You have **read access**: you can download it and its updates, and you can change anything on your own computer. **Nothing you do changes the owner's copy:** GitHub refuses a `git push` from you.

## What stays on your computer
- **Your episodes** stay out of git entirely, so git never touches them. That covers `public/episodes/<slug>/`, `out/`, `final/` and `thumbnails/<slug>/`.
- **Changes to the engine, tools or rules** are changes to tracked files. They stay local too. If you change one, commit it locally before you update (below).
- **Your own Claude memories** go in `docs/memory/local/`, which is git-ignored. The rest of `docs/memory/` is the owner's.

## Getting the owner's updates
Ask Claude to "update from GitHub". It does this:
1. `git status`. If tracked files changed, it commits them locally first: `git add -A` then `git commit -m "my local changes"`. Your episodes are ignored and safe either way.
2. `git pull`. If git reports a conflict (you and the owner changed the same lines), Claude merges it by hand:
   - the owner's engine, rules and style win;
   - your own additions are kept (your characters in `src/characters.json`, for example).
3. `npm ci` if `package-lock.json` changed. If `tools/sfx/pill_sprint.py` changed, run it again.
4. `npm run typecheck` and `npm test`.
5. For each episode in progress, `node tools/chunk.mjs status <slug>`. Chunks marked "older engine" were rendered before the update. Claude says which would pick up the fixes with a re-render, and re-renders only with your OK.
6. Reread what changed in `CLAUDE.md` and `docs/FIRST_RENDER_CHECKLIST.md`: an update can bring new rules.

**Never** run `git push`, `git push --force`, `git clean`, `git reset --hard`, `git checkout -- .` or `git stash drop`. The first two are refused anyway; the others can wipe your local work.

## Same channel, same look
- **Keep the shared things as they are:** the hero, the recurring characters, the house style and the rules. Viewers see one channel. A local change also means a conflict on the next update.
- **Ideas for the engine, characters or rules:** send them to the owner (a short description, or the changed file). If the owner adopts one, it comes back to you with a pull.
- **New named characters** for your episode: add them to `src/characters.json` in your copy, dressed unlike everyone registered, with a `voiceNote`. Send the entry to the owner so the master copy matches.
- **Full-screen text:** minimal. A good visual always beats a text card; full-screen text is for end cards only (`docs/memory/feedback-minimal-fullscreen-text.md`, `node tools/textcheck.mjs <slug>`).
- **Voices:** `docs/VOICE_OVER.md`. Same voice for each character every time; you record, Claude never generates.

## Handing an episode over
Zip `public/episodes/<slug>/` (plus `thumbnails/<slug>/` and the episode's generator folder `out/<slug>/gen/` if it has one) and send it. The other person unzips them into the same places and runs `node tools/chunk.mjs status <slug>`.

## Your own online copy (optional)
To keep your work on GitHub too, fork the owner's repository (the fork stays private). Push only to your fork, never to the owner's repository.
