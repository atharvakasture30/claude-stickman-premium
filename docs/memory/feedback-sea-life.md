---
name: feedback-sea-life
description: 2026-12-20: aquarium life built to the user's references (eagle rays, reef fish, whale shark); nothing in a tank ever shows beyond its glass
metadata:
  type: feedback
---

The user sent reference images for the aquarium (Downloads/Stingray.png, Fish 1–4.png) and asked for sea life that looks real: spotted eagle rays with flapping swept wings and whip tails, a reef tank packed with blue/yellow/powder tangs, anthias, clownfish and neon tetras, silver jacks, a grouper and a whale shark. Then: "make sure the fish aren't visible beyond the viewable glass window".

**Why:** flat boxes and cones read as cheap; fish floating against a dark gap or past the frame read as outside the tank.

**How to apply:**
- Use `Stingray` (src/sets/stingray.tsx) and `Fish` (src/sets/fish.tsx); never draw a sea creature as a flat box. Fill a tank's window: small groups of every species spread along the whole tank, one depth band per species so nothing swims through anything.
- Clip all tank life to the tank's box (`clip` planes, `clipMat`) so it swims in/out through the walls, and paint the tank's whole inside (back, side walls, the water surface overhead) as water. Check a wide still for anything that seems outside the glass.
- Jellyfish (later, Downloads/Jellyfish.png, "show their vivid colours"): `Jelly` (src/sets/jelly.tsx): painted ribbed bells that pulse, camera-facing wavy tentacles and frilly oral arms, five vivid colourways (moon pink/red, violet, sea-nettle orange, magenta, amber), glowing in a deep-blue column; kept inside the column, tentacles included.
- Hands in water (same day): "depict it as if truly submerged … the water covering the fingers … slightly blurry and translucent". Water is a real transmissive surface (IOR 1.33, rippling normal map, light roughness), the pool has a visible floor and walls, and rays swim UNDER it. A hand that goes in reaches ~10 cm under the surface; the `waterRings` prop at the entry adds spreading rings and a soft teal haze, so what is under the water reads tinted and translucent while the arm above stays crisp. Never let a touch-pool collider block hands (round collider `hole`). Film the hands going in from over the water.
- Related: [[feedback-streets-and-premium-sets]], [[feedback-elevenlabs-sfx]], [[feedback-hugged-props]].
