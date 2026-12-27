---
name: feedback-big-face
description: "2026-11-18: face features sized to ~53% of the head front with eyes close together (user-tuned: tiny → 80% → 60% → 53%)"
metadata:
  type: feedback
---

On 2026-11-18, after seeing the demo, the user said the face (eyes, mouth, eyebrows) was "way too small relative to the actual head size" and asked for features covering "at least 80%-85% of the head's total circumference".

**Why:** the old IFOLOGY-faithful tiny face made expressions unreadable; the user wants big, expressive faces.

**Update, same day:** after checking the reference images, the user said 80% was "too big and too wide apart": "Eyes must be closer to each other… try 60% of total face". Now `FACE_K` is 3.3, `FACE_CY` 0.56 and `EYE_DX` 0.05 (was 0.068): brow to brow is about 53% of the width, and brow to open mouth about 60% of the height.

**Final tuning, same day:** at 60% the user said "Nearly perfect", then asked for "about 53%" with the eyes "just a little bit closer". Now `FACE_K` is 2.92 and `EYE_DX` 0.045. This is the approved face.

**How to apply:**
- The face is a planar decal on the head's front. Size it with `FACE_K` and the eye spacing with `EYE_DX` in `src/engine/Stickman.tsx`, and change it only if the user asks, in small steps from 53%.
- Never go back to the tiny features, nor to the 80% wide-set face. Thumbnails also say "big features" (prompt_template.json).
- Related: [[project-ifology-style-channel]].
