---
name: feedback-girls-have-hair
description: "2026-11-21: every girl or woman, in videos, cards and thumbnails, ALWAYS has hair (let down, ponytail, bun, bob...), never a bald stickman head"
metadata:
  type: feedback
---

The user said: "for all girl characters; they either need to have long let down hair, bun, ponytail, etc; But NEVER bald." It came up on the crush-episode thumbnail prompts, whose generic stickman rule ("no hair") would have drawn Emma bald.

**Why:** a bald round head reads as a boy. Viewers have to recognise a girl at a glance, in the video and above all in a thumbnail.

**How to apply:**
- In 3D, give every female cast entry `girl: true` plus a `hair` style (`long`, `ponytail`, `bun`, `bob`, `curly`, `afro`). `validate` errors on a girl without hair. The default cast (sister, mom, teacher, extraB, extraC) is already marked.
- 2D card figures get `hair`.
- In thumbnails, `tools/thumb-prompt.mjs` puts the rule in every prompt. Also name each girl's hairstyle in the scene text.
- Vary the styles between girls. Classic style: boys and men stay bald or wear a cap or hat. Since 2026-12-15 (v2, the default for new episodes) everyone except Alex has coloured hair: see [[feedback-character-style-v2]].

Related: [[feedback-first-render-quality]], [[feedback-expressive-faces]].
