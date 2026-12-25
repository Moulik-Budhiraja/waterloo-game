The checker passed ("Spec ready: 4 milestones") at 7,775 words. Everything was traced in code only. I edited only `design\specs\job-model-for-art-class.md`.

**Serious**
- The clock is frozen in captures and after a manual time choice, so a class never advanced: `src/things/game-clock/live.ts`.
- A missing dependency or setup error stops every feature and the map: `src/things/feature-modules/index.ts`.
- The phone and the `pass` service are refused during a pose. `cancel-on-move` does not end one: `src/things/player-activity-state/index.ts`.
- "Straighten" needs a policy to receive hold and release: `src/things/interaction-arbitration`.
- Robin and the artists are not residents, so talk, fear, voice and punch hits miss them: `src/crowd.ts`, `src/connections.ts`.
- The raised test floor needs the physics lab. The studio had no door or place for Robin: `src/things/movement-test-courses/sites.ts`.
- Check 9 used an impossible start time and a mid-capture reload: `tools/things/capture-harness/schema.mjs`, `browser.mjs`.
- Pay arrives 5 February, not at shift end: `work-shifts-and-pay.md`. The undated London rate blocks publishing: `job-catalogue.md`.
- The 3 m leaving rule triggered on the platform, 6 m from the door (draft geometry).

**Medium**
- Check 3 expected speech before its milestone. Check 6 lacked a correction script (draft milestones and arithmetic).
- The arbiter sends no `finish` after a cancel: `interaction-arbitration`.
- Looping clips wrap time, which broke the easing: `character-animation/layers.ts`.
- Raises need three qualifying shifts: `work-shifts-and-pay.md`.
- Added passing before class and during pack-up (chosen). A shift takes about 11 minutes, calculated.
- Saves now hold error samples, not stroke geometry (chosen). Budgets are labelled unmeasured.
- Script time cannot be measured inside a capture: `browser.mjs`.

**Low**
- Site clearances are 17.96 m (building) and 17.38 m (street): `public/assets/campus.json`.
- Feet are about 0.21 m apart: `character-animation/base.ts`.
- Corrected gesture correction counts, the reason for 900 ms, and calls versus events: `sitting-leaning-lying-poses.md`, `button-factory-arts.md`.

**NEEDS A RUNNING GAME**
- Foot placement, sliding and tape fit on the raised platform.
- Terrain height under the studio (read once, not rechecked).
- Whether poses, sagging and the camera views read clearly.
- Whether the sag and correction rates feel fair.
- Frame time, draws and texture cost.
- Actual length of a full shift.
