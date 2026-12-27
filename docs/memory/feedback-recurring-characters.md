---
name: feedback-recurring-characters
description: "2026-11-21: named characters (Alex, Emma, Marcus, Holly...) must look and sound the same in every future video; src/characters.json is the registry, enforced by validate"
metadata:
  type: feedback
---

The user said: "the characters stay consistent. In future videos, characters representing 'Alex', 'Emma', 'Marcus', etc stay consistent."

**Why:** the channel builds recognisable characters. If Emma's jacket, hair or voice changed between videos, she would read as a different person.

**How to apply:**
- `src/characters.json` holds each recurring character: look, aliases, role, voice key + voiceNote, thumbnail description. It started with the crush episode's exact values.
- Characters: Alex (`hero`), Emma, Emma (older), Alex (older), Future Alex, Marcus (the crush episode used id `friend`), Holly.
- In a new episode, use the registered id with no cast entry.
- `validate` refuses an episode cast entry that changes a registered look. A deliberate outfit needs `costume: "<reason>"`.
- The audit's `[cast]` warns about look-alikes.
- Photo cards and thumbnail prompts read the registry.
- Register every new named character who may return.
- Change a registered look only when the user asks, and say that it changes all future episodes.
- Voice each character with the same ElevenLabs voice as before (the voiceNote).

Related: [[feedback-girls-have-hair]], [[feedback-first-render-quality]], [[project-crush-episode]].
