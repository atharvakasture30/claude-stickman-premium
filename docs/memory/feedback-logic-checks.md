---
name: feedback-logic-checks
description: "2026-11-21: user wants logic errors (upside-down props, frozen laughs, too-fast walks, inconsistent chunks) caught automatically before they see a render; src/episode/logic.ts does it inside the audit"
metadata:
  type: feedback
---

The user asked for a "logic-error check engine" so that mistakes like the upside-down lunch tray, the frozen chunk 9.5 laugh, inconsistent rendering and Emma walking too fast never reach them again.

**Why:** they found each of these by watching a render, and each one cost a review round. Checking numbers catches them before any render.

**How to apply:**
- `src/episode/logic.ts` runs inside `node tools/qa.cjs audit <slug>` and before every chunk render. Its errors block the render. Its checks: `[prop]`, `[frozen]`, `[speed]`, `[slide]`, `[profile]`, `[continuity]` and `[countdown]`; `[phone]` lives in audit.ts.
- Fix the errors, and read the warnings, before reporting a chunk.
- Proven on the pre-fix 9.5 backup: it caught the upside-down tray, Emma's 4 m/s walk and the frozen laugh.
- When the user reports a NEW kind of mistake, add a check to logic.ts with a self-test that fires on the mistake and passes on the fix.
- Chunks record their engine version. Re-render older-engine chunks before assembling, so joins look consistent.

Related: [[feedback-first-render-quality]], [[feedback-phone-grip]].
