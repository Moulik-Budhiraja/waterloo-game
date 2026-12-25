`design/specs/underpasses-and-tunnels.md` is corrected in place. The checker passed ("Spec ready: 5 milestones") at **9,986 words**. All 25 checks, 5 milestones and every edge case remain. I only traced code and ran the photometry offline; no spec check was run.

**Serious**
- The fixture origin was inside Dana Porter Library. It is now Lot C, (320, 300) (`public/assets/campus.json`).
- Navigation, physics, perception, environment, phone and messages would have called a feature that requires them. They now read two small plain modules (`feature-modules/index.ts`).
- The "navigation or audio missing" fallbacks were impossible: one missing ID stops everything (same file).
- `registerNetwork` edges are ignored when a trip touches an unloaded page, and portal link edges were missing (`navigation/index.ts`, `search.ts`).
- `prohibit` re-plans a live trip and does not cancel it. The second quote now uses its own actor name (`navigation/index.ts`).
- Only meeting trips send residents through navigation today (`messaging-backend/travel.ts`).

**Medium**
- The chase pitch was 0, not 0.22 (`src/camera.ts`), and harness pitch signs were reversed (`capture-harness/browser.mjs`).
- Westmount's jump limit was in the wrong place (`player-controller/step.ts`, `cast.ts`).
- Hurrying needs `profile.pace`, because an edge limit only slows people (`navigation/index.ts`).
- Pinning `light` also overrides the lamps, so the dusk check uses a QA control (`environment-state/service.ts`).
- Rain is cut at the roof edge, so this item must draw the wet strip (`src/shelter.ts`).
- The time limits were never measured, and the budget tool knows only its own two scenes (`performance-budget/cases.mjs`).
- Thrown food would have broken lamps under the 20 J rule (`physics-and-ragdoll/product.ts`).
- The King Street lamp offset was missing, so its light figures could not be reproduced (`photometry.ts`).
- The reload check needs its own browser (`capture-harness/run.mjs`).

**Low**
- Ear height is 1.6 m (`src/sound.ts`).
- Fixed: the wall-stop tolerance, the wind sign, Westmount's `E` (3.65), save `version`/`accepts`, synchronous listeners, and missing files in the change list.

**NEEDS A RUNNING GAME**
- Every rendered view, and whether the live world fully disappears at Lot C.
- Whether drawn light matches the computed lux below the bank, including shadows.
- Baseline and added frame times, draw counts and memory.
- Pixel comparison of the distance models.
- Collision and camera feel in the curved Westmount barrel.
- How the echo and drips sound.
- The visible rain edge against the drawn wet floor.
