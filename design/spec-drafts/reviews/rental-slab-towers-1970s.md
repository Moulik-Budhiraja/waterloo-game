The checker passed (5 milestones). The spec is 9,597 words with all 20 checks. Everything was traced in code and map data; nothing was run.

**Serious**
- Test time ended in `Z`, which is refused; the readiness event did not exist: `tools/things/capture-harness/schema.mjs`, `src/things/capture-harness/thing.ts`
- Three towers have entrances on end walls the draft kept blank. Added an end-entrance rule: `public/assets/campus.json`
- Shell, facade, window and roof services were described as existing. They are specs only: no code in `src`
- No hook hides an old building, and its walls return on page reload: `src/buildings.ts`, `src/city-skyline.ts`, `src/physics.ts`, `src/things/world-streaming/local.ts`
- One setup error stops every feature and the map: `src/things/feature-modules/index.ts`
- Check 9's walk never reached the door; Check 13's cameras could not see 19 storeys; Check 7 named a nonexistent middle panel: `src/main.ts`, `src/camera.ts`, spec geometry

**Medium**
- Checks 5, 10, 14 and 17 had blocked or out-of-view subjects: map and camera geometry
- Check 15 assumed a free-flight mode: `src/aerial.ts`
- The sensor door does not fit, and doors are not locked by default: `src/things/exterior-door-family/`
- Live patio doors would exceed the draw limit; now at most 4, a chosen figure: same folder
- Tower ceilings exceed a new owner's allowance of 32 calls and 100,000 triangles: `tools/things/performance-budget/ledger.mjs`
- No shared recovery record exists: `src/things/save-state/store.ts`
- Breaks do not spread between parts: `src/things/damage-model/model.ts`
- "7 stalls" was 7 records holding 76; 29 tall blocks were unlisted; 383 Albert's west end is buried: `campus.json` and terrain data
- Two wall colours were hash-picked, not observed: `tools/city-map.mjs`

**Low**
- Field of view is 56, not 55; dependent angles recomputed: `src/camera.ts`
- Two "bespoke" towers are shared facade styles: `src/city-facades.ts`
- No gravel or form-joint material exists: `src/things/material-library/catalog.ts`
- The laser tool has no style list: `tools/city-laser.mjs`
- The four-draw far merge is now labelled as unproven: `building-shell-generator.md`

**NEEDS A RUNNING GAME**
- Real frame time, triangles and draws, for old and new towers
- Draw cost of one live door
- Whether the four-draw merge and the 1/255 detail match hold
- How much trees hide the test views
- Whether the doorway walk clears the frame

Listing years, 383 Albert's possible south entrance and unphotographed balcony layouts need outside evidence, not a running game.

Corrected file: `design\specs\rental-slab-towers-1970s.md`
