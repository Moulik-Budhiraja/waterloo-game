`design\specs\change-clothes.md` is corrected. The checker passes ("Spec ready: 7 milestones") at 9,994 words. All 22 acceptance checks remain. Two search-summary references were cut for length. Everything was traced in code, not run.

**Serious**
- The clothes list must not take focus or use `installFilter`: `src/input.ts`, `src/things/ui-framework/thing.ts`
- Jump, punch and phone are refused during a clothes action: `src/things/player-activity-state/index.ts`, `src/connections.ts`
- A garment held in the hand would be cleared: `src/main.ts`, `src/things/held-props-and-grips/loose.ts`
- Nothing recognises the player's face in live play, so check 14 is rewritten: `src/things/reputation-and-gossip/news.ts`
- Covering the face removes every witness from existing incidents: `src/things/perception/actions.ts`
- Converted rooms can read light 0: `src/things/night-light-rendering/thing.ts`
- Door handling cannot take a new interior door: `src/things/door-handling/providers.ts`
- Checks 8 and 9 needed events from a later milestone. They now arrive in milestone 3.
- A missing requirement or setup error stops every feature: feature host

**Medium**
- H is already used on bus shifts: `src/duty.ts`
- Pack pickup already exists: `src/things/held-props-and-grips/pack.ts`
- Building windows block sight: `src/cabins.ts`
- Rejected saved data blocks later saves, with no warning: `src/things/save-state/store.ts`
- Temperature returns a value, not a band: temperature service
- No staff-on-duty service, `unpaid` mark or gamepad input exists: searched `src`
- Change-room, washroom and door counts and sizes: `src/pac-rooms.ts`, `src/city-wmrc-gym.ts`, `src/icefield.ts`, `src/library.ts`
- Capture times ending in Z are refused: `tools/things/capture-harness/schema.mjs`

**Low**
- PAC floor is 1.485, not 1.460: `src/pac.ts`
- Witness heights, the WASH camera and observer, and check 21 positions: ground and room data
- Prompt aim is compared before priority: interaction arbitration
- Pocket and pack limits: inventory code
- Budgets are now labelled chosen and unmeasured.

**NEEDS A RUNNING GAME**
- Light level in the PAC change rooms
- Look and feel of the chosen street timings
- Framing of the ROOM, WASH and COURT views
- Frame time, draw calls and memory
- Whether the new closed door matches the drawn one within 2/255
- People or movable objects crossing the COURT sight lines
