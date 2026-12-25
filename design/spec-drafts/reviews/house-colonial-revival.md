The checker passed ("Spec ready: 4 milestones") at 9,996 words. All 14 checks remain. Everything was traced in code and map data; nothing was run or seen.

**Serious**
- **Old house removal:** no adopted-house set exists. The draft now adds one, read by drawing, collision, solver, damage and aerial code (`src/buildings.ts`, `src/physics.ts`, `physics-and-ragdoll/world.ts`, `damage-model/world.ts`, `src/aerial.ts`).
- **Damage:** wrong registration fields and a duplicate save (`damage-model/model.ts`, `parts.ts`).
- **Startup:** one failing feature stops the map (`feature-modules/index.ts`, `src/main.ts`).
- **Test setup and check 9:** could not run as written; the reload now uses a page outside the harness (`capture-harness/thing.ts`, `browser.mjs`).
- **Check 14:** the harness replaces `performance.now`, so timing moved to a separate page (`capture-harness/browser.mjs`).
- **Form C porch:** wrong deck height and too steep a roof; two hooks added (`porches-steps-and-stoops.md`).

**Medium**
- **Brick:** colours mix within each wall, not per house (`facade-material-palettes.md`).
- **Door paint:** only five paints exist, and white needs a hook (`exterior-door-family/fit.ts`).
- **Form C length:** now limited, so the Beechwood totals are 16 A, 2 B and 2 C (`campus.json`).
- **Removal counts:** now 33, 9, 4 and 5 (`campus.json`).
- **Rear patio door:** becomes a window where the ground drops away (`ground.bin`).
- **Floor height:** must be sent explicitly (`building-shell-generator.md`).
- **Assets:** must be modular pieces (`asset-pipeline/index.ts`).
- **Caller and test lists:** completed from a search of `src/` and `tools/`.

**Low**
- Field of view is 56 degrees (`src/camera.ts`), and walking speed is 1.93 m/s (`src/physics.ts`).
- Windows have two grids each (`residential-window-family.md`).
- Neighbour counts and the garage width at 298 Old Post Road were corrected (`campus.json`).
- `referenceFor` has no code yet, and no house registers for detail levels (searched `src/`).

**NEEDS A RUNNING GAME**
- Whether both player positions are clear, and whether planting or objects block the camera views.
- Whether the chase camera and physics solver behave once adopted houses are skipped.
- Real frame time, draw and memory costs, including check 14's baseline.
- Whether reduced detail looks identical to full detail.
- How the finishes look in game light.

Three files in `design/wishlist/` also show uncommitted changes that weren't there when I started. I edited only the spec.
