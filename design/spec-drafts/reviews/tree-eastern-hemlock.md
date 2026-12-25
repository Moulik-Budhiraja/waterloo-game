The draft is corrected in place. The checker passed ("Spec ready: 4 milestones") at 8,481 words. All 17 checks are kept.

File edited: `design\specs\tree-eastern-hemlock.md`

**Serious**
- Cone fall used `release`, a rate that rises and then falls. It now uses `seeds[0]`, 15 November to 5 December (`src/things/seasonal-phenology/curves.ts`).
- There is no "leaves" or "bark" finish family. Leaves need `finishes.track`, and a bound copy drops out of the ambient rays (`src/things/material-library/index.ts`, `world.ts`).
- Ambient light ignores shader movement and reads whichever detail level is drawn (`src/things/ambient-light-and-occlusion/scene.ts`).
- Ambient light covers only 96 m around the player and reads fully open elsewhere, so it cannot place forest floor (`atlas.ts`, `read.ts`).
- The 23 cm tree on a 35 degree bank needs a 40.0 degree turn, above the draft's 35 degree cap. The cap is now 55, with a new rule for buried needles (recomputed).
- Homer Watson evidence offered as a species list could be ignored. It is now a direct identification (`private-and-woodlot-trees.md`).

**Medium**
- An unreadable leaf mask turns off ambient light for the whole view. Texture sizes were recalculated (`scene.ts`, `thing.ts`).
- Check 10 now waits on the ambient generation, not its revision (`thing.ts`).
- Check 5's faults must be set before the page loads (`src/main.ts`).
- Sun-shadows has no code. Today's shadow map reaches 42 m from the player (`src/main.ts`).
- The new-shoot fade ignored the yearly offset (`curves.ts`).
- Bench light needed its own ray path (`src/things/ambient-light-and-occlusion/thing.ts`).
- `stageTree` has no `growth` field (`tree-framework.md`).

**Low**
- Harness time, seed and wait rules added (`tools/things/capture-harness/schema.mjs`).
- Arm angles are now defined per whorl.
- Check 8 has exact sample points.

**Confirmed:** the ten map rows match `public/assets/campus.json`. Pose heights match the ground data. The 82 and 11 standing trees, the 2.35 m nearest pair and the 14 and 36 neighbour counts match the live city data.

**NEEDS A RUNNING GAME**
- Whether each pose is accepted and has a clear view, especially Young Wide, where map row 1948 may cover the tree's lower edge.
- Whether the shade limits hold with real models at every detail level.
- Whether full and automatic detail match within 1 of 255.
- Frame cost against the fallback, and actual texture memory.
- Whether the tree looks soft and drooping, and the shade looks natural.
