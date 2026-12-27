---
name: feedback-phone-screens
description: Phone/post cards behave like the real app, synced to the narration; the phone slides in ONCE per sequence (enter false after); chat bubbles never overlap
metadata:
  type: feedback
---

2026-12-01, the user on gamer-crush chunks 26 and 28:
- Chunk 26: "First the phone shows; then a few secs later the video (in the phone) does (without the caption). Then as the narrator says '...caption', the caption appears with a typewriter animation synced to the audio. Then once the audio says 'mean comments', the mean comments appear."
- Chunk 28: "'scrolled through a few comments': show only the comments page, and Emma's hand scrolling down as more comments appear, the video is hidden; just like while scrolling a real comments section." And: "the girls gc messages overlap each other", "no need to slide in the phone again and again; once is enough".

**Why:** a screen in the story should behave like the real app and follow the narration word by word; a phone re-entering at every cut, or bubbles on top of each other, looks broken.

**How to apply:**
- Post card (src/cards/post.tsx): `videoAt` (loading spinner until the video lands), `captionAt` + `typed` (one cue per caption word, typing in its final centred layout), `commentsAt` + `thread` + `swipes` + `hand` (comments sheet over the post, the character's thumb in their sleeve colour scrolling it), compact `comments`.
- Phone card (src/cards/phone.tsx): bubbles laid out in flow (never estimated heights); a dark bubble's sender name goes light.
- Both cards: `enter: false` on every continuing shot of the same phone, so it slides in once.
- Anything the narrator reads off a screen appears/types on those words; "scrolls / opens / taps" gets the matching on-screen action.
- Related: [[project-gamer-episode]], [[feedback-phone-grip]], [[feedback-first-render-quality]].
