---
name: feedback-render-speed
description: 2026-12-09 — render chunks on the NVIDIA RTX (not the AMD iGPU), reuse the audit + soundtrack between chunks, never overlap renders; all automatic in chunk.mjs
metadata:
  type: feedback
---

The user (2026-12-09, gamer-crush full re-render): "Can you use the NVIDIA RTX GPU… it's the faster and more premium one", then
"save these rendering method and GPU changes… so I don't have to repeat the instructions on future episodes".

**Why:** the machine has two GPUs (AMD Radeon 780M integrated, 512 MB; NVIDIA GeForce RTX 5050 Laptop, 8 GB) and Remotion's
headless Chrome rendered on the AMD chip. And each chunk render spent ~170 s of ~250 s rebuilding the same whole-episode
audit and 47-minute soundtrack before drawing a single frame.

**How to apply (built into tools/chunk.mjs, so it happens by itself):**
- `preferDiscreteGpu()` sets the Windows per-app "high performance" GPU preference on every `chrome-headless-shell.exe`
  under `node_modules/.remotion` before each render. Remotion runs Chrome from a versioned folder
  (`chrome-headless-shell/<version>/win64/...`); the first fix missed it by targeting an older copy. Check the running
  exe with Get-Process, and confirm with `nvidia-smi` WHILE frames render (≈3–6 GB in use). Task Manager showing the AMD
  chip busy is the desktop/terminal and the between-chunk steps (CPU), not the render.
- The audit (`out/<slug>/audit.json`) and soundtrack (`mix.wav`) are reused when no input changed; any edit to the
  episode, timing, audio, src/ or sound code rebuilds them for the next chunk. Result: a 41 s chunk in ~2.6 min.
- One render at a time: two chunks at once don't fit (one render peaks ~6 GB of the 8 GB VRAM, free RAM drops to ~5 GB)
  and they clobber the shared mix.wav/audit.json. Stills during a batch made chunks fail too. Do all edits and still
  checks first, then one sequential background batch with a retry pass.
- The frame render itself is CPU-bound at concurrency 4 (RTX ~7–17% busy), so more GPU won't speed it up further.

Related: [[project-gamer-episode]].

**2026-12-16 check (the user: "why does it keep switching back to the AMD GPU?"):** it doesn't. `node tools/gpu_probe.cjs` asks Remotion's headless Chrome which GPU WebGL runs on and prints `ANGLE (NVIDIA, NVIDIA GeForce RTX 5050 Laptop GPU … Direct3D11)`; both versioned chrome-headless-shell.exe paths carry GpuPreference=2, and the RTX holds ~1–1.5 GB while frames render. Task Manager's AMD (Radeon 780M) activity is the desktop/display, which the iGPU always drives. The RTX's utilisation looks low because a chunk render is mostly CPU-bound (React/three scene building per frame, frame capture, x264 encoding), not because it is unused. Run the probe whenever the question comes up again.
