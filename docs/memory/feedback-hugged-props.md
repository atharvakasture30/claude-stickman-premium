---
name: feedback-hugged-props
description: 2026-12-20: a book "held to the chest" is a real hug (book flat on the chest, forearms wrapped across its front); no hand ever inside a held book; cloudy, not rain, unless asked; reaction swings
metadata:
  type: feedback
---

The user (mom-hires-girl chunks 55–63): "Alex's hand is again going through the book"; "when the narrator says she holds the book to her chest, it should appear as a hug" (reference Downloads/Hug.png: a girl hugging a pillow, both forearms wrapped across its front, eyes shut, smiling); "the hand holding the book is going through it, which should not happen at all"; "there is also rain… I didn't ask for it, show a cloudy atmosphere instead"; "when the narrator says Ryan looks at you with a smirk, the camera swings to him and shows the smirk (😏), then swings back to Alex".

**Why:** a book glued to the wrist always ends up with the fist inside it; weather nobody asked for changes the mood; a described reaction must be SEEN.

**How to apply:**
- Hugged books (`artBookHug`/`artBookHugBack`) ride the chest (`CHEST_HUG` in src/sets/ep4props.tsx, mounted on the spine bone), with pose `bookHug` (both forearms across its front, one above the other, hands past the far edges) or `bookHugOne` (one forearm across). Walking with one: `carry: true`. Hand-overs: the `monograph` scene prop glides between carriers (`'hero:chest'` → `'hero'` (palms) → `'emma'`; a state change with `dur: 0.3` at the same time keeps its facing), then CUT to the hug close-up.
- Never add rain/drizzle unless the script or the user asks; overcast = palette `overcast`, no particles.
- When the narration describes someone's expression ("the smirk on his face"), swing to their face on that word, hold it, swing back to the hero. Ryan's smirk = face `smirkEmoji` (😏: heavy lids, side glance, one mouth corner curled up).
- Related: [[feedback-staging-props]], [[feedback-sea-life]].
