The checker passes ("Spec ready: 7 milestones") and the spec is 9,977 words. Only that file was edited. All 27 checks and 7 milestones remain. Nothing was run in the game: I traced code and ran the room code in Node.

**Serious**
- One old chair could not be hidden, because room boxes merge into one mesh and pedicure seats are instanced. Added a replacement hook (`src/room.ts`, `src/shops-west.ts`).
- An error in `setup` stops every feature and the map. Errors are now caught per fixture (`src/things/feature-modules/index.ts`).
- Seated patrons cannot speak, leave or react to touch. These are now events for a later item (`src/crowd.ts`, `src/things/perception/`).
- Check 20 could not pass: a punch passes over a low chair and cannot cross the wide counter (`src/connections.ts`).
- Save protection covers the whole feature record, not one fixture (`src/things/feature-modules/storage.ts`).
- Checks 9, 16 and 22 lost their clock pin and test object after a stop or reload (`src/main.ts`, `src/things/game-clock/live.ts`).

**Medium**
- Old seats and barriers already have damage records. Added a required `suspend(key)` call (`src/things/damage-model/catalogue.ts`).
- Holds need a `policy` (`src/things/interaction-arbitration/index.ts`).
- A pinned clock stands still, so motion uses `frame.dt` (`src/things/game-clock/live.ts`).
- Seeds work only in harness cases (`src/things/capture-harness/browser.mjs`).
- Four listed dependencies offer no service (their `thing.ts` files).
- Detail levels are selected only for the `eye` pass (`src/things/level-of-detail/court.ts`).
- `breached` shapes still block sight (`src/things/perception/scene.ts`).
- The existing-code table missed several files, including `src/dining.ts` and `src/things/localized-text-system/messages.ts`.

**Low**
- Pedi N Nails patrons sit at x = −3.857 m, not −3.890 m (`src/room.ts`).
- One contact gives at most 200 damage, so a steel column needs two (`src/things/damage-model/parts.ts`).
- Budgets are now labelled chosen and unmeasured.

**NEEDS A RUNNING GAME**
- Whether a punch reaches the slim station's mirror and the raised headrest.
- Whether room and stage camera views are clear.
- Body contact and gaps for seated and lying people.
- Frame time, memory and draw calls, including the separate fallback meshes.
- Which phones lack `WEBGL_multi_draw`; without it the 16-call phone limit is exceeded.
- Pixel equality of reduced detail.
- Sound levels and timing.
