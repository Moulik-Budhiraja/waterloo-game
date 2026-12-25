The draft is corrected in place and passes the checker: 6 milestones, 22 checks, 9,995 words. I tightened table spacing with one `sed` command to save words. I traced everything in code only and ran no checks.

**Serious**
- **Missing services:** `ctx.get` throws for an unlisted service, and a setup error stops every feature (`src/things/feature-modules/index.ts`).
- **Bags:** nothing moves a bag to the shoulder or loads it, and the use input reaches only the selected unit (`src/things/inventory-and-ownership/index.ts`).
- **Repairs:** only crafting can change crafted units. Held or stolen garments need an exemption (`graph.ts`, `src/things/crafting-system/index.ts`).
- **Seated sewing:** E offers Stand (`src/main.ts`).
- **Witnesses:** accounts hold no clothes, and the mask flag is never set (`src/things/perception/actions.ts`).
- **Checks 16–18:** observer bodies would stand in the help desk or outside the building (`src/porter-plan.ts`). They now use test poses with real resident IDs.
- **Strap damage:** no strap impact event exists (`src/things/damage-model/`).

**Medium**
- Lost power cancels at the next update, not the next contact (`src/things/crafting-system/index.ts`).
- Appearance points can be read from behind. The limit is 64 rays, not 56 (`src/things/perception/senses.ts`).
- The Halloween signal already exists (`src/things/events-calendar/signals.ts`).
- No general head-turn hook exists (`src/crowd.ts`).
- Store racks have no goods (`src/west-crafts-store.ts`). With tax and cash rounding the purchase costs $7.25, leaving $37.75 (`src/things/economy/prices.ts`).
- Colour, print and the remark seed must be saved here (`src/things/crafting-system/catalogue.ts`).
- Checks 10–18 wait for clothing, which has no code (`design/specs/clothing-layer-system.md`).

**Low**
- Satchels sit in the left hand (`src/things/inventory-and-ownership/live.ts`).
- Kwartzlab has no building ID (no entry in `src`).
- The test clock and harness fields are now stated (`tools/things/crafting-system/check.mjs`, `src/things/capture-harness/browser.mjs`).
- The audio system has no fabric or tool source (`src/things/audio-system/`).
- The mask flag now arrives in Milestone 3, where check 11 needs it.

**NEEDS A RUNNING GAME**
- Clearance around the test table, and room for the six-machine layout at P.
- Clear views for the wide camera and check 15's four pictures.
- Whether the seated pose and hands clear the table and needle.
- Whether seam grades can be told apart at 1.5 m but not at 10 m.
- Indoor light at P and in the store.
- Whether the store entrance and aisle are clear to walk.
- Whether a selected resident stands 6–15 m away on the court.
- Frame time, draw calls and texture memory.
- Whether the reduced models look identical.
