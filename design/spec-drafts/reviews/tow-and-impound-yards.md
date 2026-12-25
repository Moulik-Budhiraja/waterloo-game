The draft is corrected in place and `node tools/world/spec.mjs` passes ("Spec ready: 7 milestones"). It is 9,988 words by `wc -w`. All 26 checks and 7 milestones remain. No other project file changed.

**Serious**
- **Towed cars returning to the street:** the physics save already restores every moved car, and the streaming list lasts one session (`physics-and-ragdoll/cars.ts`, `world-streaming/local.ts`).
- **Yard cars for sale:** every parked car offers "Get keys $12" and a phone listing (`src/connections.ts`).
- **Invisible worker car:** only the player's car and traffic are drawn (`src/main.ts`).
- **Yard dogs:** punches reach only residents, and dog bites need a numeric ID (`src/connections.ts`, `src/encounters.ts`).
- **Barks:** perception has no such sound, so the event needs its own range (`perception/senses.ts`).
- **Yard geometry:** two Victoria rows crossed the fences, and a worker's car could not turn to the kit pickup place. Both moved (my scratch scripts).

**Medium**
- "It never dies" was false: a sedan leaves the dog critical at 12.08 m/s (`damage-model/body.ts`).
- Animal bodies have no movable mass, so the momentum claim is gone (`damage-model/animals.ts`).
- "Repay" shows only city debts, so yard debts are paid at the hatch (`economy/city.ts`).
- Fines need a witness. A camera clip alone can lead to a later fine (`src/connections.ts`, `security-cameras.md`).
- `setup` errors stop every feature, and a refused save is discarded whole (`feature-modules/index.ts`).
- The harness holds the game clock, starts only on whole minutes and never reloads (`capture-harness/schema.mjs`, `run.mjs`). Checks 5, 7, 12–15 and 21 were rewritten.
- Parking-deck cars cannot be towed (`src/stalls.ts`).

**Low**
- The game's sedan needs 10.07 m/s to break the latch, not 10.
- 73 places lie within 25 m, not 68. The aisle is 133.7 m.
- At zero health the player is `unconscious` for 4 s, not "down".
- Left and right keys, `Car` yaw and test names were wrong.
- City lookup and public holidays now name the existing calls.

**NEEDS A RUNNING GAME**
- Appearance: wrecks, dust, detail changes, sign legibility.
- Lux at the hatch and gate, and camera and witness views of the driver.
- Frame time, draws and memory. All limits are chosen.
- Worker driving, blocking and gate contact.
- Dog movement, bites and car hits.
- Cars surviving a reload.
- Latch break, once `chain-link-fences` is built.

Turns at the four real yards are not computed; Milestone 7 now requires them.

Spec: `design/specs/tow-and-impound-yards.md`
