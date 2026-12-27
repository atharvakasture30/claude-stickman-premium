---
name: feedback-streets-and-premium-sets
description: 2026-12-20 — town streets have real two-way traffic with irregular gaps (rain visible between cars, a gap to cross); shops look premium per the user's reference photos; show entering/leaving a shop from the street
metadata:
  type: feedback
---

The user (2026-12-20, mom-hires-girl chunks 51+): "Make the overall bookstore look more premium, just like the reference images" (Downloads/Reference Images/19.png interior, 18.png exterior, 20.png checkout counter); "show Alex and Emma entering the bookstore and also when they exit"; "show an actual street with well-rendered cars moving in both directions … enough cars to keep the street lively, but not so many that it feels crowded. Rain should be visible through the gaps … irregular spacing … varying shapes, sizes, and colors … a clear space for Ryan to cross"; for the art book "pull back a bit so the book, its illustrations, and the techniques inside are all visible … wide enough to show the book and Emma's expression, with the camera briefly swinging to Alex … then returning to Emma".

**Why:** sets read cheap next to the references; an empty road behind a street argument breaks real-life logic; a tight insert of a book hides what the narration describes.

**How to apply:**
- Any street scene gets the `traffic` scene prop (src/sets/traffic.tsx); a character crossing gets a lane gap phased to their steps (`gaps: [{lane, x, at: {shot, t}}]`); cameras stay on the pavements.
- When the user gives reference photos for a place, rebuild the set to match them (materials, lighting, furniture), keeping marks/layout so staging survives.
- Entering or leaving a shop = an exterior shot through a real doorway with the lit interior behind it.
- Described pages/art in a held book = a wide shot that shows the spread readably AND the reader's face; swing to the other character on "you", then back.

Related: [[feedback-clothes-by-place]], [[feedback-staging-props]], [[feedback-elevenlabs-sfx]].
