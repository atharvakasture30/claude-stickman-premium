---
name: feedback-occasion-realism
description: Dress characters for the occasion (dances, weddings, formal events) with varied, realistic outfits; fabric never pierced by legs; event venues and set pieces must look festive and real, with smooth focus effects and script-tagged sounds
metadata:
  type: feedback
---

The user's notes on the gamer-crush dance (2026-12-06), which apply to every future video:

- **Dress for the occasion.** "The exact same outfit in every scene doesn't look realistic." At a dance, prom, wedding or any formal event, the girls wear dresses and the boys wear suits, each in their own signature colour so they stay recognisable. Use the per-shot actor field `outfit` (engine, 2026-12-06), applied to every shot of that event by one table in the generator (the `DANCE_OUTFIT` pattern in `out/gamer-crush/gen/plan_generator.mjs`). Never use new cast entries for this. Background extras at the event dress up too: `standExtra(..., { formal: true })`.
- **The hero keeps his identity in occasion wear:** an orange suit (or other orange formal piece) plus the white sweatband.
- **No "templated" outfits.** Vary the cut, not just the colour. Dresses use `dressStyle` (flare | gown | short | tiered | mermaid), `sleeves` (none | cap | elbow | long) and an optional `sash`. Suits draw a shirt V, tie and lapels.
- **Legs never come out through fabric.** The cloth may be pushed around, but bare legs must not show through it. Every dress skirt is deformed per frame by the legs (`DressSkirt` in Stickman.tsx). Check a 12-frame strip of anyone walking in a long dress.
- **Event venues look festive, not haunted.** A night exterior for an event needs bright decorations: string lights (`stringLights`), a glowing banner (`sign`), warm windows, searchlights, balloons.
- **Set pieces look real and specific.** A trophy cabinet holds many trophies of different shapes and sizes in rows (`trophyCase`). Don't print one event's name over all of them; a small plate on that trophy's own base is fine. To feature one object, push in and isolate it with a smooth focus pull (`fx.dof` + `dofRange` + `dofFrom` + `dofRamp` ≈ 1.3 s; the blur must ease in, never pop). Add the spinning shine star (`glint`) plus a `glint` sfx.
- **"Taking a photo" at an event means a photo station:** a backdrop, a photographer at a tripod camera with a flash, couples posing (built into `dancehall`). It doesn't mean a phone selfie unless the script says phone.
- **Background workers react to the story** (the user, 2026-12-06): the photographer only shoots (camera to his eye, flash, shutter) while someone is actually posing at the backdrop. When the drama starts and everyone turns to look, he stops, steps beside his tripod and watches too, the posing couple turns to stare, and the flash stops. Never leave a worker on autopilot (shooting an empty backdrop, serving nobody).
- **Crowds react to the drama** (the user, 2026-12-06): when someone starts shouting or humiliating someone, the watching crowd looks shocked and scared — a mix of `shocked` and the 😰 `anxious` face (raised worried brows, small open frown, sweat drop) — with hands over mouths, arms hugged tight and phones out, never smiling, chatting or dancing. Crowd extras take `mood: 'tense'` (`standExtra`); the dance hall sets it for its ringed / outburst variants (2, 6, 16).
- **Sounds the script tags** ([murmuring-crowd], [scattered-laughter], [applause], [heartbeat], [door-slam]…) get cues. Use an ElevenLabs MCP for real sound effects if one is connected; otherwise use the local synthesized ones (murmur, crowdLaugh, laughSoft, applause, shutter, heartbeat, doorSlam, footsteps).

**Why:** the user reviews for realism. Identical everyday clothes at a formal dance, a dark "haunted" school, clipping legs and a popping blur all read as cheap.

**How to apply:** when planning any event scene, list its occasion and pick outfits, venue dressing and set-piece props up front. Check stills of outfits (full body, walking) before the first render. Related: [[feedback-first-render-quality]], [[feedback-recurring-characters]], [[feedback-living-background]], [[feedback-blur-only-busy]].
