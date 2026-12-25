The checker passes with "Spec ready: 6 milestones", and the spec is now **9,983 words**. I edited only `design\specs\porches-steps-and-stoops.md`. Nothing was run in the game. Paths below are under the project folder.

**Serious**
- Garden Villas' 72 doors already have porches, so scope is 1,231 doors, not 1,303: `src/west-villa-facade.ts`
- House doors are locked with no room behind, so residents now arrive and leave unseen: `src/things/door-handling/mounts.ts`
- The step limit is 0.2 m, not 0.30 m: `src/things/player-controller/support.ts`
- The enclosure door has a fixed size, opens inward, starts locked and can fail to bind: `src/things/exterior-door-family/fit.ts`, `index.ts`
- Ordinary player position is not saved, so the reload check could not pass: `src/main.ts`
- Height queries ignore foot height, so travel to a deck landed beneath it: `src/physics.ts`
- Decks were not solid to ragdolls and props: `src/things/physics-and-ragdoll/world.ts`
- One failed setup stops every feature: `src/things/feature-modules/index.ts`

**Medium**
- No single-block rebuild exists: `src/buildings.ts`
- Rain cover comes from rendered meshes and refreshes after 13 m of camera movement: `src/shelter.ts`
- There is no wood footstep type: `src/sound.ts`
- The seated pose needs a 0.46 m seat, so step seats stay unused: `src/things/character-animation/base.ts`
- Porch residents cannot talk or witness: `src/yard-life.ts`, `src/things/perception/population.ts`
- The camera arm shortens instantly and recovers gradually: `src/camera.ts`
- Tests must use the harness's own date, weather and seed fields: `tools/things/capture-harness/schema.mjs`
- Recalculated door counts, crowd density and triangle totals after the scope change: `src/west-perimeter.ts`

**Low**
- Door trim, canopy and terrace sill heights: `src/city-homes.ts`
- A missing `citySkin` caller: `tests/albert-392.test.mjs`

To save words, I turned several tables into lists and dropped two unused references and the post-style tallies.

**NEEDS A RUNNING GAME**
- Appearance of porches, doors and enclosures, including mesh flicker and reduced-detail matching
- Frame time, draws and memory
- Fit of the seated pose on the chair
- Camera feel inside enclosures
- Rain and cover refresh on screen
- Whether parked cars or later objects block test positions
- Movement feel on treads, ramps and the 0.65 m side stair
