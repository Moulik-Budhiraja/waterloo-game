The checker passed ("Spec ready: 6 milestones") at 9,979 words. I edited only `design\specs\residential-night-lighting.md`; everything was traced in code and data, nothing was run in the game.

**Serious**
- Painted lamps can't be swapped out or restored once kits load. An instanced fallback mesh replaces them (`src/buildings.ts`).
- `dim()` doesn't exist; milestone 1 now adds it (`src/things/night-light-rendering/index.ts`).
- One missing dependency stops every feature, and one feature can't restart alone. `requires` now lists only built services (feature host, `createHost`).
- Window level changes never reached the ground light (`night-light-rendering/live.ts`).
- Flood sensors relied on perception's `probe`, which sees about 4 m in the dark. They now use their own body lists and sight lines (`src/things/perception/scene.ts`).
- Trees blocked poses W and Y; both moved (tree map data).
- Garages neither open nor have interiors, so check 9 now uses a test barrier (`src/city-homes.ts`).

**Medium**
- Damage, repair and saving now follow the real calls; the game has no gun (damage model, `save-state`).
- Home indexes depended on player position; now fixed (`src/mesh.ts`, `src/buildings.ts`).
- Lamp bodies now appear only while their house is drawn, within 440 m (`src/buildings.ts`).
- Light pages count samples: four per window pane (`night-light-rendering/field.ts`).
- Checks now set time through `when` and clock pins (`capture-harness/schema.mjs`), and probe single lamps by ID (`night-light-rendering/fixture.ts`).
- Check 10 probed underground; now 0.5 m below the lens, 99.92 lux.
- Check 7 ignored walking acceleration; the flood starts at 3.08 to 3.45 s (player physics).

**Low**
- `inferred` is a record field, not evidence (`photometry.ts`).
- The click sound doesn't exist and has no dB(A) setting (`audio-system`).
- Budgets are labelled chosen, with a baseline required first.
- Unbuilt consumers are labelled as planned.
- String poles use `outdoor.circle` and `breached` (`physics-and-ragdoll`).

**NEEDS A RUNNING GAME**
- Baseline frame time, draw calls, light repack cost and window pane count at (−1080, 584).
- Whether drawn crowns or eaves hide lamps. Y has only 0.03 m of clearance over yard 15; S has 0.27 m.
- How lamp glow looks beyond 440 m, where the house isn't drawn.
- How the fallback boxes look, and whether reduced models stay within 1 of 255.
- The click's gain.
