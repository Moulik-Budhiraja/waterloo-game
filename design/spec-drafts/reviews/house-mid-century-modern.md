The checker passes (`Spec ready: 5 milestones`) and the spec is 9,958 words. I traced it in code and ran the real map and collision code offline. No acceptance check was run and no place was seen. Only `design\specs\house-mid-century-modern.md` was edited.

**Serious**
- Hiding the old house by marking walls `breached` would leave balls and cars hitting it. Its barriers must leave the grids (`src/things/physics-and-ragdoll/world.ts`).
- Terrain is not cut under houses, so ground would show inside Browning's garage. Its door stays locked for now (`src/excavation.ts`).
- Several ground, floor and roof heights were wrong, including Central's ridge, now 8.92 (terrain data).
- The door family has no flush, lime or dark green-grey door, and refuses Stanley's low garage opening (exterior-door-family code).
- The kitchen view was blocked by the garden wall and a mapped tree. It is replaced by two new views.
- Check 2 moved the player mid-case, which the harness cannot do. It now walks him out (`src/things/capture-harness/browser.mjs`).
- Check 6 expected a staged house to survive a reload and one unknown part to refuse the whole record. Both are rewritten (save-state code).

**Medium**
- `fixtures` is an object, each case holds one player pose, and overhead pitch 1.5708 is rejected (capture-harness schema).
- `compare.mjs` tests only exact equality, so the item's own command applies the pixel limits.
- Warrior Field is at 16.27, not 16.24, so checks 9 to 12 were recomputed (`src/grounds.ts`).
- Four check 8 cameras look through other buildings, so the probe needs an isolate operation.
- No rooms exist behind either loaded house (`src/interiors.ts`).
- Two window modules did not fit each court wall, so there is now one.

**Low**
- More readers of the old layout are listed (`src/atmosphere.ts`, audio, doors, damage).
- `registerPart` silently treats an unknown profile as masonry (damage-model).
- Walking speed is 1.93 m/s (`src/physics.ts`).
- Cost limits are labelled as chosen, with a baseline to record first.

**NEEDS A RUNNING GAME**
- Whether parked cars block BP or CP, and whether the tree at (1194, −24) hides Central's left end.
- How much the player's body hides in each player view.
- Baseline frame time, triangles and draws, and whether the 1.5 ms and 2.5 ms limits are realistic.
- Which detail levels pass the 2 of 255 limit, by day and night.
- Whether the swap appears in one frame, and within 1.1 s of the player leaving.
- Likeness to the photographs, and night light leaks.
