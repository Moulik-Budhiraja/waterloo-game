**Checker:** passed ("Spec ready: 5 milestones"), 19 checks kept. **Word count:** 9,977. I edited only `design/specs/in-world-atm-and-bank-screens.md`. Everything was traced in code; no game, test or browser was run.

Proof files are under `src/`.

**Serious**
- Slots, keypad and camera lens sat behind the blocker's front, so prompts, PIN watching and camera records always failed: `physics.ts`.
- Nothing walks the player to a machine; steering hook added and times recomputed: `input.ts`, `things/player-controller/drive.ts`.
- Finger presses used `emit`, which saves into witnesses' memories, and bodies don't block sight: `things/perception/index.ts`, `scene.ts`.
- Perception's light may read 0 in that room: `things/night-light-rendering/thing.ts`.
- p0001 has no crowd body and nothing walks residents to a machine: `crowd.ts`.
- Banking is unbuilt, and a missing required feature stops the whole game: `things/feature-modules/index.ts`. Milestones now state their banking dependencies.

**Medium**
- The close view shuts after 8 s and hides the whole player, and the steel keypad is out of view; the PIN pad moved onto the glass: `close-view.ts`, `life.ts`, `people.ts`.
- Controls displays do not consume keys: `things/ui-framework/thing.ts`.
- The map and phone cannot open during a session: `things/player-activity-state/index.ts`.
- A shopper blocks the left machine: `student-rooms.ts`, `crowd.ts`.
- A resident could never see the stranger beside them; a look round was added: `things/perception/senses.ts`.
- `allowance` is a height difference, not extra reach: `things/interaction-arbitration/index.ts`.
- `bankProbe` exists only in banking's test build, and locked cards were missing: `../design/specs/banking-and-cards.md`.

**Low**
- Positions are measured from the machine's centre, and the keypad faces 65 degrees up: `student-rooms.ts`.
- Residents have ages but no birth dates: `things/resident-model/index.ts`.
- Davis has no drawn machine, and no map icons are placed at machines: `student-rooms.ts`, `city-linden.ts`, `things/map-icon-set/`.
- The sign sheet holds the old bank name: `../public/assets/signs.json`.
- Frame time must be timed by the check: `main.ts`.

**NEEDS A RUNNING GAME**
- Perception's light at the three Student Life Centre machines and at V.
- Whether the prompt wins at P, and whether the tap reader can be aimed at.
- Real walk, stop and close-view times with the new steering.
- Frame time, texture memory, and the room's draw count for the camera still.
- Page and button legibility on the glass at all three sizes.
- Whether the moved shopper leaves the left machine usable.
- Bodies and wall positions for Davis and the inferred branches.
