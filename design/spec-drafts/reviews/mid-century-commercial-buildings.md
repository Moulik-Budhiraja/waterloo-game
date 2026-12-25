The spec checker passes ("Spec ready: 4 milestones") and the draft is 9,555 words, with all 18 checks kept. Everything was traced in code and data; nothing was run or seen in the game.

Spec: `design\specs\mid-century-commercial-buildings.md`

**Serious**
- **Pilot floor levels:** a 7.78 floor buried the front windows and doors, because the ground there is 9.05 to 9.92. Floors are now 6.92, 9.92 and 15.15 (`public/assets/ground.bin`). These levels are my interpretation.
- **Old building returning:** page loads rebuild its barriers, and the skyline copy reappears. I specified one shared suppression set (`world-streaming/local.ts`, `city-skyline.ts`, `buildings.ts`, `aerial.ts`).
- **Startup:** requiring the eight unbuilt services would stop every feature (`feature-modules/index.ts`).
- **Pilot excluded itself:** it has a landmark-register row (register data).
- **Test plate:** the plate at height 0 lay underground. It is now at 60.00, with player support defined (`main.ts`, `physics.ts`).

**Medium**
- **Finishes:** `registerFinish` cannot replace texture maps (`material-library/index.ts`).
- **Canopy:** it needs a registered body to stand on, and only a running jump reaches it (`player-controller/support.ts`, `jump-and-landing/arc.ts`).
- **Pilot outline:** a rear projection, a notch and two of four entrances were missing (`campus.json`).
- **Damage:** old part keys, saved damage and canopy supports were not handled (`damage-model/world.ts`, `model.ts`).
- **Checks 8, 10, 11, 12, 14, 15 and 18:** setup now matches the harness and unbuilt services (`capture-harness/browser.mjs`, `schema.mjs`).

**Low**
- **Cameras:** PA and PB coverage was wrong, and SA stood 0.57 above ground (`camera.ts`, `ground.bin`).
- **Window texture:** the draft cited one the pilot does not use (`city-facades.ts`).
- **Caller and test lists:** wrong entries fixed (`layout.ts`, `city-entries.ts`, `tests/`).
- **Budget:** the pilot estimate falls from 87,000 to 79,800 triangles.

**NEEDS A RUNNING GAME**
- Whether finished ground at the four doors matches the terrain grid.
- Whether terrain shows through the lower-storey rooms.
- Whether PA is clear to stand at, and what PA, VA, SA and FA actually show.
- Whether the player stays supported on the plate and canopy, and the measured jump heights.
- Whether the exchange and restore leave no visible gap.
- Detail-switch distances, frame times, draws and memory.

The pilot's recipe, wing height, floor levels and skylight sizes also need a dated street photograph, which a running game cannot settle.
