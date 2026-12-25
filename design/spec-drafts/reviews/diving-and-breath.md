The checker passed: "Spec ready: 7 milestones". The spec is 9,961 words by `wc -w`. I traced the draft in code only and ran no acceptance check. Paths are under `src\` unless shown.

**Serious**
- Damage runs before movement, so a loss due in the frame where the player reaches air still lands. Rewrote check 9 (`main.ts`).
- Every breath loss would have knocked held things away. Milestone 3 now exempts breath (`things\damage-model\thing.ts`, `things\held-props-and-grips\impact.ts`).
- A missing required module or a `setup` error stops the whole game, and features cannot be stopped singly. Fixed the edge cases and checks 9, 21 and 23 (`things\feature-modules\index.ts`).
- Rejected saved practice would block all later saves. Loading is now lenient, then corrected (`things\save-state\store.ts`).
- Reloading while drowned left the player unconscious for up to 4 s (`things\damage-model\thing.ts`).
- `resident-model` gives guards only an identity. This module must make their bodies, and the player cannot talk to them (`things\resident-model\`, `crowd.ts`).
- E and T are denied while swimming, so new permission rules are needed (`things\player-activity-state\index.ts`).

**Medium**
- Sight is 4 + 36q m, about 4 m on an unlit night, not a flat 40 m (`things\perception\senses.ts`).
- "Housemate" cannot be read, so friend, close friend or partner is used (`things\relationships\`).
- The breath row is hidden while the phone is open. The low-breath warning now closes the phone, which is my design choice (`things\hud-core-readouts\thing.ts`).
- Health returns 5.5 s after the last loss, not 5 (`things\damage-model\model.ts`).
- Check 11 omitted the load factor: 2.8 s, not 2.5.
- Collision uses an upright cylinder, not a sphere (`physics.ts`), and three pitch limits need changing (`camera.ts`, `input.ts`).
- The harness rejects the C key (`tools\things\capture-harness\schema.mjs`).
- Skipping the drowning scene needs its own key reader (`input.ts`).

**Low**
- Corrected test names. The `pac-swim` and `pac-interrupt` courses do not exist yet (`things\movement-test-courses\sites.ts`).
- Added the Silver Lake wake (`main.ts`), touch sink button and wet-place drop refusal (`encounters.ts`).
- `loose.ts` handles only the phone, food orders and the pack.
- The rescuer's question is one line of text, not a conversation.

**NEEDS A RUNNING GAME**
- Feel of swim speeds, strokes, reach and dive timing.
- Camera near the surface and under decks, murk and bubbles.
- True depth of the PAC pool (1.6 m) and WMRC deep section (3.8 m).
- Indoor light at the pool decks, which decides who can see.
- Real clearance at guard posts and wake points.
- Baseline frame cost, then the added cost.
