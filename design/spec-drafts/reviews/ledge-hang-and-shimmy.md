The checker passed ("Spec ready: 5 milestones"). `wc -w` gives 9,988 words. All 27 checks and 5 milestones remain. Nothing was run in the game.

File: `design\specs\ledge-hang-and-shimmy.md`. Proof paths are under `src/` unless noted.

**Serious**
- Setup failure stops every feature and the map: `things/feature-modules/index.ts`
- Building walls add 0.105 m, so the roof hang offset, lip, corner path and checks 6 and 13 changed: `physics.ts`, `campus.json`
- F's slab covered the side edge in check 12, and blocked check 21's lowering: spec geometry
- `grab` is refused on the ground, so lowering asks `jump`: `things/player-activity-state/live.ts`
- Lowering would send a false `gripAccepted`: `things/jump-and-landing/flight.ts`
- People below could push a hanging student: `main.ts` 773–777
- A full touch stick counts as running, and the release key would steer the fall: `input.ts`

**Medium**
- No tile pin exists, and suspending F's tile stops the controller; check 21 rewritten: `things/physics-and-ragdoll/regions.ts`, `things/player-controller/safety.ts`
- Ordinary hits do not cause a fall today; check 21 now gives exact calls: damage-model, `tools/things/jump-and-landing/high-falls.mjs`
- Phone, map and travel can open mid-hang: `things/player-activity-state/live.ts`
- Look input has no timestamp: `camera.ts`
- An indefinite hold needs a looping layer: `things/character-animation/layers.ts`
- Shelf load point and height: `design/specs/storage-and-shelving-home.md`
- The ledge item is unbuilt; its required milestones are now stated: `design/specs/ledge-grab-and-mantle.md`

**Low**
- `airOrigin` is just `launchY`: `things/player-controller/step.ts`, `readMotion()`
- `spend` is a new request: `design/specs/carry-heavy-objects.md`
- Automatic-camera setting does not exist: `design/specs/control-and-comfort-options.md`
- Check 22 needs frame-aligned presses: `input.ts`
- Shimmy distance needs a rounding tolerance: check 12 arithmetic

To stay under the limit I also shortened prose, removed two landing-table rows and turned four tables into text.

**NEEDS A RUNNING GAME**
- Catch, lowering and shimmy times against footage
- Torso fold, palm fit and corner reach on the real skeleton (scripted longest arm 0.638 m of 0.652 m)
- The 0.008 m corner clearance at the real roof
- HC wide camera and sight lines
- Camera turn and boom near walls
- Wall offset and barrier stop at B
- Solver cost and detail-image comparison
- City counts: the collision scripts could not be rerun here because `three` is not installed, so they remain the draft's own results
