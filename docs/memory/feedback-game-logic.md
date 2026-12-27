---
name: feedback-game-logic
description: In-game (video game) scenes must follow real game logic: visible enemies, real cover, every shot aimed at a visible target, hits and eliminations shown on screen
metadata:
  type: feedback
---

2026-11-29, the user, while gamer-crush chunks 6–12 were rendering: "in the future scenes (especially in the tournament), make sure you create the game with proper logic mechanics, with real enemies visible and being shot down. Proper covers, proper shooting etc..."

**Why:** game shots that show a player firing at nothing, enemies off-screen, or an elimination only in the kill feed read as fake; the tournament (gamer-crush chunks ~56–65) is the episode's action climax.

**How to apply:**
- Every firefight shot shows both ends: the shooter AND the enemy they hit in frame (or a cut that pairs them), bolts flying from the muzzle to a visible body, `derez` when someone is eliminated, on the line that says so.
- Players take positions behind real cover (the `vortex` COVER crates/walls), crouch behind it (AIM_CROUCH), peek and fire; incoming fire hits the cover (`miss: true` bolts aimed at the cover), not empty air.
- Aim direction matches the target: `rot` and the blaster point at the enemy; nobody shoots toward the camera at an off-screen foe in a key beat.
- Health bars, damage flashes, kill feed and the narration agree (who is hit, how many remain: "two against three", "one against two").
- Spatial logic stays consistent across shots of one fight (sides, cover positions, who is where); establish it with a wide before close-ups.
- Applies to every game scene (Vortex lobby/arena, monitor screens in `game` mode) in this and future episodes. Related: [[project-gamer-episode]], [[feedback-first-render-quality]], [[feedback-scene-continuity]].
