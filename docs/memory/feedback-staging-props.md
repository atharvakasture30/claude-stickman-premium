---
name: feedback-staging-props
description: "The user's standing staging rules from 2026-12-17/18: kisses, arms round, level books, no pop-in objects, earbuds, clock swings, exits, smooth motion"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 96c0cca7-a0e9-4f9c-8df0-b9f48aa15f28
  modified: 2026-12-18T10:05:52.019Z
---

- Kisses in every future chunk: a cheek kiss = the kisser leans IN, turns his face fully to her, 😘 face (`kissy`), a tiny heart floats up (`heartPop`). On the lips = both turn toward each other with 😘 faces and the tiny heart floats. Never leaning away.
- An arm round someone goes across the back to the far shoulder; a hand on a shoulder uses the hand on that side (never through the character's own head).
- Books are never carried vertically: level in both hands, or level on one forearm when the other hand holds a phone; seated, they go on the table.
- Nothing appears or vanishes: a bag stays on the shoulder until taken off; a book comes out of the bag (unzip, take out, place) and goes back in; food is shown inside its open box.
- Earbuds are white AirPods; shared = one each; later scenes stay consistent.
- "Hours later" = camera swings to a wall clock, hands spin, swings back (+ a corner card summary).
- A list a character orders = a growing speech bubble over their head while they act it out, not a full-screen card.
- Leaving a building = through an open exit with the outdoors visible, then the exterior shows them coming out and turning; never an indoor→outdoor jump cut. Rooms through doorways are real 3D rooms with people.
- "Slowly turns the phone (or any prop) toward her": the prop turns IN THE HAND over ~1 s on the word (holds stepping `phoneShow:k`, or the prop's own `Show:k` variant), the arm carries it toward her, a trembling hand trembles, a prop on a table is picked up first, and later shots keep it turned. Never a snap.
- A door someone walks through swings open AWAY from their path (door prop `hinge: 'L'|'R'`, the jamb on the side they don't turn toward) and stays open until they are clear; a bag worn in one place stays on through every later place (set the outfit on each shot) until a shot takes it off.
- A video someone watches = a phone in their hand (fingers wrapped round it) over the real place behind, showing a video-app watch page (player, channel, Subscribe, like/dislike, comments, recommendations), never a chat UI on a plain background (`handPhone`). Possibilities the narration lists ("maybe he's busy… overwhelmed… struggling") = three live panels sliding in one by one on the words, each with the matching emoji face (`panels`; `confounded` 😖, `woozy` 🥴, `drained` 🫩).
- Chairs: pull the chair out by its backrest before sitting and scoot in with it; slide back with it, stand in front of it and step out past it when getting up; nobody passes through or sinks into a chair (`libChair` + `movingSeats`). Looking at someone's phone = walk over and lean over their shoulder from behind; the phone POV shot then shows only their hand and the desk.
- Clothes follow the story's logic: someone who 'takes off their coat' is wearing it first (Alex: charcoal coat open over a plain orange T-shirt, never over the hoodie), and after giving it away they are in the layer underneath; someone who goes straight from home to another place keeps the home clothes (Emma shivering on the bench in her thin home tee, not a hoodie). Faces at shelves, doors and desks: put the camera where the face points (at the shelf, beside the door, in the wall), never behind a character who faces a shelf or door; dialogue pairs turn toward each other, opened toward the camera. Props held up to a phone sit BESIDE the face, never over it; 'the drawing' or any described artwork is shown for real in a close-up (a detailed page), never a text card.
- Motion must look smooth like the user's reference video (motion blur is on); falls and hand-overs are cut on the action.

**Why:** the user flagged each of these in chunk reviews (chunks 20–38), several more than once, and asked (2026-12-18) for all of them to be saved for future chunks.

**How to apply:** follow the /stickman skill's "Staging rules from the user's chunk reviews" and FIRST_RENDER_CHECKLIST §4b; check stills of every such moment before rendering. Related: [[feedback-walk-and-marcus]]

**Floor sitting (2026-12-20):** legs never go through the floor. Kneeling on the heels (seiza: knees bent, calves under the thighs, feet back) or knees drawn up to the chest with the feet beside the body; compute the leg angles from the 0.43 m thigh/shin and check `[grounding]` warnings (CLAUDE.md has the numbers).

**Show prop actions (2026-12-20):** taking a book off a shelf is seen (wide enough for the shelf + book, the hand reaching, the book sliding out); pages visibly turn; a price check swings to the label and pushes in until it reads, then the reaction, then the book goes back on the shelf. Shelves get section headers; shops show their name at the entrance and exit.

**Open books (2026-12-20):** an open book is never a flat sheet: both halves rise ~20° from the spine (a shallow V), the pages tilt TOWARD the reader (from the front you see the covers and the price on the back), and the reader turns the pages one by one with the hand on the side the page starts from, along the page's arc, never through the paper.
