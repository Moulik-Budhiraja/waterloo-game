The checker passed ("Spec ready: 6 milestones"), and the spec is 9,974 words. I edited only `design\specs\tents-and-camping-gear.md`. All 24 checks and 6 milestones remain. Everything was traced in code only; nothing was run.

**Serious**
- A gust lasts 2.2 s, so the 3 s collapse count could not finish. It is now 1.0 s (`wind-field/field.ts`).
- Updating mass every 20 g would grow the permanent journal. Mass is now committed once, before pick-up (`inventory-and-ownership/graph.ts`).
- The health owner already exists. Fumes now take 1 point every 5 s and stop at 25 (`damage-model/model.ts`, `body.ts`).
- There is no fallback grip pose, so nine profiles are required (`held-props-and-grips/registry.ts`).
- Click, hold and line-of-sight rules were missing (`interaction-arbitration/index.ts`, `geometry.ts`).
- Perception has no intrusion or theft action and ignores lanterns (`perception/actions.ts`, `scene.ts`).
- Tent walls needed barriers that the camera passes, with a way to switch them off (`src/physics.ts`, `perception/scene.ts`).
- The raised stage had no floor, and optional services can be absent (`src/physics.ts`, `feature-modules/index.ts`).

**Medium**
- Triangle totals left out the cylinder and shadow passes. They are now 69,328 on a laptop and 49,240 on a phone, with 13 draws (spec arithmetic; `patio-and-outdoor-furniture.md`).
- Test time now uses `when`, `seed` and pins (`capture-harness/run.mjs`).
- Check 2 stood too close to the tent (`src/physics.ts`).
- The closed-tent lantern acts as 15.5 cd, and moving it re-indexes every light (`night-light-rendering`).
- Added past-weather catch-up (`weather-system/index.ts`), real slope data (`ground-surfaces`) and the yard-chore test (`src/yard-life.ts`).
- Events are now queued, and the spec says what players can reach at each milestone.

**Low**
- Wallet mass, satchel and chair conflict, and the cooler's can limit (`inventory-and-ownership/graph.ts`).
- Draw key names (`src/geo.ts`), Laurel Lake and Trail (`campus.json`), and the existing drying model (`temperature-and-comfort/film.ts`).

**NEEDS A RUNNING GAME**
- Cloth look, glow and shadows, and whether tents read at 40 m
- Camera view and object selection from inside a tent
- Whether hands meet each object in the chosen grip modes
- Frame time, memory and the number of shadow passes
- Cost of moving a lit lantern
- Whether the raised stage holds the player, and a reload restores gear on it
- Whether 1.0 s collapse and 5 s fume timing feel right
