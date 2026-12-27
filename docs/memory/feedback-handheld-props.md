---
name: feedback-handheld-props
description: "Handheld props must be modelled to read as what they are (right size, gripped by the fist, not floating) AND be used for their purpose in the story; check each in a close still before any render (2026-11-30)"
metadata:
  type: feedback
---

The user's rule (2026-11-30, chunk 1 of the Short "Dumped By Your Future Wife"): every handheld prop is built and rendered properly and put to its proper use, in every future video.

**Why:** Emma's coffee was the old `cup` prop: a tiny pale cylinder floating beside her fist. The user read it as a napkin that was "too small, her hand just below it", and asked that a prop she holds be used for something.

**How to apply:**
- **Size:** a prop must read at the shot's distance; the stickman's mitten hands and big heads need props larger than life. The new `coffee` (takeaway cup with sleeve and lid) replaced `cup` for exactly this reason.
- **Grip:** the fist wraps the prop where a person holds it (cup: round the sleeve; bouquet: the stems), never under it or beside it. Check a close still of every held prop (crop a frame at full size) before the first render; fix the offset in `HandPropInner` (props.tsx), not per shot.
- **Use:** a prop that appears is used on screen: a coffee is handed over or drunk, a phone is looked at, a watch is checked or tapped, a bouquet is given. Plant it, then pay it off; don't leave a prop idle in hand for the whole scene, and nothing floats at a frame edge without its hand.
- See [[feedback-first-render-quality]] and [[feedback-phone-grip]].
