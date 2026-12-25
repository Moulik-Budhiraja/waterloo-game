The spec at `design\specs\careers-and-promotion.md` is corrected. The checker passed ("Spec ready: 4 milestones") at 9,992 words, with all 15 checks and 4 milestones kept. Everything was traced in code; nothing was run in the game. I edited only that file.

**Serious**
- A `setup` error stops every feature and the map, and `requires` can list only installed items: `src/things/feature-modules/index.ts`, `src/main.ts`.
- A refused save loses data and later writes: `src/things/feature-modules/storage.ts`.
- Feelings read inside a time skip are old: `src/things/resident-model/thing.ts`.
- Talking needs a body in `crowd.selected`, and the shift lead has one only in the meal phase: `src/connections.ts`, `src/crowd.ts`.
- Promotion needs an appointment revision command that the shifts spec lacks: `design/specs/work-shifts-and-pay.md`.
- Only a key's original issuer can lend, revoke or rekey it: `src/things/inventory-and-ownership/index.ts`.

**Medium**
- Gossip carries only the shove story: `src/things/reputation-and-gossip/news.ts`.
- Messaging has no `career` topic and needs a resident speaker: `src/things/messaging-backend/topics.ts`, `live.ts`.
- Clock order and `due` were wrong: `src/things/game-clock/index.ts`.
- Vouch and decay rules were wrong: `src/things/relationships/decisions.ts`, `index.ts`.
- Enter and digits submit on key down, and `blur` does not cancel a held press: `src/things/ui-framework/thing.ts`.
- Harness date, seed, camera and timing setup were wrong: `src/things/capture-harness/browser.mjs`, `tools/things/capture-harness/schema.mjs`.
- Staff rights and keyholder connections do not exist yet: `design/specs/property-access-and-keys.md`, `design/specs/business-hours-and-staffing.md`.
- The draft contradicted itself on grade and shift gates, meals splitting a charge, who makes the rota, and door keys after a step down: the draft itself.

**Low**
- `rate` is cents per minute, `lead` applies from the next shift, and opening the Shifts page creates an employment record: `src/shifts.ts`.
- One test name was wrong: `tests/shifts.test.mjs`.

**NEEDS A RUNNING GAME**
- Whether 10,000 `career('player')` reads fit the chosen 2.0 ms limit.
- Whether the longer Shifts page and rota stay readable at 1152 by 720.
- Whether the till pose leaves a clear place within 3 m to talk to Jas.
- Whether attached and detached frames match exactly.
- Whether a dispatched `blur` cancels a held press once the guard is built.
