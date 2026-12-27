---
name: feedback-lights-off
description: Rooms with the lights off (movie nights) are dark but everything stays visible; palettes lampNight / laptopGlow
metadata:
  type: feedback
---

A scene where people watch a movie (or anything at night with the lights off) must look like the lights are off: dark, but every face, the hoodie and the room still readable. The user, 2026-12-24, on the mom-hires-girl dorm movie night (chunks 102–111).

**Why:** the dorm first rendered with the bright ceiling light on (`interiorNight`), which read as an ordinary lit room, not a movie night.

**How to apply:** use palette `lampNight` (big light off, bedside lamp + screen glow) and `laptopGlow` once even the lamp is off (darker, bluer). Darkness comes from the 3D-only exposure in ShotView (`PAL_EXPOSURE`), because the toon ramp ignores lower light levels. Check stills: dark, never murky. See [[feedback-first-render-quality]].
