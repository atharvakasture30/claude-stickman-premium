---
name: feedback-phone-grip
description: "2026-11-21: phones are ALWAYS held in one hand, upright, a few inches from the face, never like hugging an invisible object; engine poses + audit enforce it"
metadata:
  type: feedback
---

The user said: "For all scenes where characters hold phones, they hold it properly; with one hand, a few inches apart from their face; upright. The characters should not appear as if they're hugging an invisible object."

**Why:** the crush episode's phone shots raised both hands together at chest height, with the phone tipped nearly flat (a dark blob). Viewers read that as hugging something invisible. The old arms-crossed pose and the subway riders (hands together with no desk) gave the same look.

**How to apply:**
- Use pose `phone` (right hand), `phoneL` or `sitPhone` plus `hold: {R: "phone"}`. The phone sits beside the face so the face stays visible; the free arm is relaxed.
- The engine always draws the hand-held phone portrait, facing the holder.
- Never use `holdBoth: "phone"`.
- The audit's `[phone]` errors and `[emptyhands]` warnings must be fixed, or explained, before rendering.
- Showing the screen to someone at arm's length (`holdOut`) is fine.

Related: [[feedback-first-render-quality]].
