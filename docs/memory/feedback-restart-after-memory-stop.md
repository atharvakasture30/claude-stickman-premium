---
name: feedback-restart-after-memory-stop
description: When Claude Code's low-memory guard stops a render batch, restart it on my own without waiting for the user
metadata:
  type: feedback
---

If a render (or render batch) is stopped because the system ran low on memory, restart it myself and keep going; do not stop and wait for the user's go-ahead. The user, 2026-12-25: "If the memory runs out; restart on your own; do not wait for me to give the command."

**Why:** long multi-chunk batches stalled for hours waiting on a reply after each low-memory stop.

**How to apply:** batch runners skip chunks already finished (a done list), so a restart resumes where it stopped; tell the user afterwards what was stopped and restarted. Renders still run one at a time. See [[feedback-render-speed]].
