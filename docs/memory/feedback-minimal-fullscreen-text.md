---
name: feedback-minimal-fullscreen-text
description: "Minimal full-screen text (the owner, 2026-12-27): a good visual always beats a text card; full-screen text only on end cards; as little on-screen text as possible; tools/textcheck.mjs"
metadata:
  type: feedback
---

The owner's rule (2026-12-27): **minimal full-screen text.** If a beat can be shown with a good visual, the visual always takes priority. Full-screen text is used only on end cards. Everywhere else, use as little on-screen text as possible.

**Why:** the owner wants the story told in pictures. A full-screen text card stops the 3D world and turns the video into slides.

**How to apply:**
- Plan every beat as a visual first. Replacements for the text cards:
  - **An aside or a fact** ("she knows your name, your favourite food, your pet"): the characters act it, an insert of the object, a `dream` thought bubble, `panels` (live scenes sliding in on the words), or a `photo`/`collage` of live scenes.
  - **A list:** `panels`, or a speech `bubble` with `lines` while the character does the action, or a list object in the world (a notepad, a phone screen). A small `cornerCard` over the live shot is the fallback.
  - **Numbers and comparisons** (`stat`, `compare`, `speed`, `distance`): show the scale in 3D (a race, two characters side by side, a `split` screen, a pile, a `liveScreen` in the set). Put the number in a small `stat` or `label` over that picture only if it must be read.
  - **Time** (`clock` card): a swing to the set's wall clock (`clock: {from, to, at}`), or a `chip` over the changed scene.
  - **Cause → effect** (`chain`): quick inserts, one per link, or `panels`.
  - **Rules** (`rules`): each rule acted in its own quick shot.
  - **The episode title** (`title`): open on action. If the title must show, lay it over the 3D opening (`bg: false`).
- **Not text cards:** in-world screens and objects (the `phone` card, `handPhone`, `post`, `watch`, `photos`, `grocery`) are visuals. Use them freely when the story has that screen or object.
- **End card:** the episode's closing shots (and a Short's `cta`) may be full-screen text.
- **Text over the picture counts too** (`chip`, `label`, `tagline`, `badge`, `stat` callout, `cornerCard`): as few as possible, a few words each, only where the image can't say it.
- **Check:** `node tools/textcheck.mjs <slug>` lists every full-screen text card with its replacement and exits 1 while one sits outside the end card. Plan with none. If one truly can't be replaced, write why in `chunks.md` and keep it to a few words.

Related: [[feedback-big-face]], [[project-premium-direction]].
