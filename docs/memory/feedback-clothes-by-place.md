---
name: feedback-clothes-by-place
description: "2026-12-16: every character changes clothes with the place: home clothes at home, outside clothes outside, uniforms at work, occasion clothes at events; Alex's hoodie is fine everywhere"
metadata:
  type: feedback
---

The user, reviewing mom-hires-girl in the v2 look: "The mom shouldn't be wearing an overcoat AT HOME... It should be like home clothes. Alex's hoodie is fine at home." Then: "that clothes-change rule applies to every character... Ryan's outside clothes will be different than his at-apartment clothes and so on."

**Why:** a registered look is that character's going-out outfit. Wearing a coat on your own sofa, or a jacket and cap in your own room, reads wrong.

**How to apply:**
- Plan an outfit per place for every character who appears in more than one kind of place. Use the per-shot actor `outfit`, applied in the generator from ONE table keyed by character and set. See `OUTFITS` / `outfitFor` in out/mom-hires-girl/gen/plan_generator.mjs; keys are set names or `set:vN+`.
- **At home:** loungewear (tee or cardigan, comfy trousers, no hat).
- **At work:** a uniform (Emma at the coffee shop wears the café tee).
- **At events:** occasion clothes ([[feedback-occasion-realism]]).
- **In hospital:** a gown.
- **Outdoors and visiting someone:** the registry look.
- Alex keeps his orange hoodie and sweatband everywhere (except formal events, where he still keeps the orange).
- Apply it to dream bubbles, split screens and photo scenes too.
- Never add cast entries for it (that makes every chunk stale); use `outfit`.

Related: [[feedback-recurring-characters]], [[feedback-character-style-v2]], [[feedback-occasion-realism]].
