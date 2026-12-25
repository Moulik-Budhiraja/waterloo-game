The checker passed: "Spec ready: 5 milestones", 9,867 words. Everything was traced in code or calculated. No game, browser or repository test was run.

**Serious**
- `water-bodies-system` is a spec with no code. Its needed milestones are now named: nothing in `src/things`.
- Opening the PAC pool breaks the required `pac-pad` route. Adding this module also fails movement-course coverage: `movement-test-courses/routes.mjs`.
- Swimming runs in frame-divided steps, not the 1/120 s controller step: `main.ts`, `physics.ts`.
- No player position is saved, so check 16 could not pass: `main.ts`.
- Features cannot stop or fail alone: `feature-modules/index.ts`.
- `grab` never runs from water, and the swim pose hides the climb: `physics.ts`, `life.ts`.
- Opening the pools also needs floor cuts, terrain cuts, beds and side barriers: `union-floors.ts`, `city-wmrc-room.ts`, `excavation.ts`, `room.ts`.

**Medium**
- PAC starting blocks stop the swimmer early. Check 8 is now 21.44 m: `aquatics.ts`.
- Carried mass double-counted bags and included the car. Library books are two-handed. Commits answer at once: `inventory-and-ownership`.
- The phone menu does open while swimming, and dropping items is refused: `player-activity-state/index.ts`.
- Painted water and ropes are solid to walkers: `physics-and-ragdoll/world.ts`.
- The camera would shorten over a pool deck: `camera.ts`.
- WMRC diving boards have no collision over the water: `city-wmrc-pool.ts`.
- The harness has fixed 56° views, one frame rate and no mouse input. Checks 7 and 9 were rewritten: `capture-harness`.
- Starting to swim could jump the feet by about 0.09 m, so a rise limit was added: `physics.ts`.

**Low**
- `life-pac` and `city-wmrc` never expect solid pools: `tests/`.
- Silver Lake's −5.286 m is foot height, not the beach top: `physics.ts`.
- The `jump-and-landing/qa.ts` hook was missing.
- Performance limits are now marked as chosen, with what to measure first.

**NEEDS A RUNNING GAME**
- The deepest hand and foot in a dive, against a 1.35 m bed.
- Whether the breaststroke surge passes `free-roam` (needs above 2.4 m/s; the surge can dip to 2.38).
- All listed tests after the changes.
- Look of the breaststroke, blends, rope dip, wet clothes and foam.
- Feel of the turn rate, dive buffer, climb delay and load factors.
- PAC and WMRC camera views, and check 9's framing.
- Whether reloading a pool room at startup is seamless.
- Present pose, draw and frame costs.

The real pool depths still need a better source, which the game cannot settle.
