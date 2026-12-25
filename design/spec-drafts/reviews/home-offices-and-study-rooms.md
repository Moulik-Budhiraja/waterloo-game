The checker passed ("Spec ready: 6 milestones"). The spec is 9,990 words and still has all 22 acceptance checks. Everything was traced in code; nothing was run in the game.

**Serious**
- **Residents:** nobody has a body at home. Milestone 4 now delivers fixture actors, who are outside `crowd.selected`, so "asks once" is one line of text (`src/crowd.ts`).
- **Dates:** `waterloo.set` changes no date. Checks 12 and 14 now use the item's own session clock (`src/weather.ts`, capture harness).
- **Harness cases:** they lacked `pose` and four required waits (capture harness).
- **Inventory:** added consecutive revisions, a saved last revision, whole grams, and `move` for household members, because `take` records them as thieves (`inventory-and-ownership/graph.ts`, `rights.ts`).
- **Camera positions:** the player overlapped F5's desks and stood over F4's floor edge. Added C5 and C4 (`src/physics.ts`, `src/camera.ts`).
- **Printed pages:** computer screens draw text only as bars, so this item supplies the words (`home-electronics.md`).
- **Level of detail:** `select` runs only for the Arts court. Milestone 6 adds its own call, with one batch per room (`level-of-detail/court.ts`).
- **Test-room mounts:** floor and collision had no method, and frozen updates never reach features (`src/physics.ts`, `door-handling/qa.ts`, `feature-modules/index.ts`).

**Medium**
- W cancelling must be done by this item (`interaction-arbitration`, `player-activity-state`).
- Carrying pages and printers needs new grip profiles and pickups (`held-props-and-grips/thing.ts`).
- The `study` pose is for campus patrons only (`src/academic-space.ts`).
- Closed doors weaken sound but do not silence it (`audio-system`).
- Damage parts need `kind` and `source` (`damage-model/parts.ts`).
- After a reload, the fixture is gone, so this item must draw the stolen printer itself (check 16).
- Performance limits are labelled chosen, and the empty bay is measured first.

**Low**
- Player lens is 55°, not 56° (`src/camera.ts`).
- `src/math-community.ts` has no desk.
- Unit tests moved to `tests/`, the only folder `npm test` runs (`package.json`).
- I shortened some reference and descriptive text to stay under the limit.

The population, printer, webcam, 2:00 and 961-room counts were recomputed and all matched the draft.

**NEEDS A RUNNING GAME**
- Whether C, C3, C4, C5, I and V are unobstructed and well framed.
- Printer sound at 5 m through open and closed doors.
- How the two-handed printer grip looks, and how a pushed printer falls.
- Whether the 120 and 24 pixel detail switches are visible.
- Frame time of the empty bay and the added cost, draws and texture memory.
- Whether a stolen printer survives a real save and reload.
