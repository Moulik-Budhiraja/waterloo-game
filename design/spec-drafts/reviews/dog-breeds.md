`design\specs\dog-breeds.md` is corrected. The checker passed ("Spec ready: 8 milestones") at 9,988 words. All 24 checks remain. They were traced in code; none was run.

**Serious**
- Dog, pet and park code cannot call `ctx.get`; `setup` now hands it a drawing provider (`src/dog-walk.ts`, `src/pet-walk.ts`, `src/park-dogs.ts`).
- Registering record mass as health could stop old saves from starting. Walked dogs stay at 20 kg (`damage-model/model.ts`, `population.ts`).
- A failed load must not throw in `setup`, which would stop every feature (feature host).
- The rig's `bind` takes no per-dog profile; its owner must add one. Required rig milestones are now listed (`animal-rigs-and-locomotion.md`).
- Detail levels used withers height; the code measures the projected box. Limits are now 340 and 100 px, with one `batch` per dog (`level-of-detail/policy.ts`).
- Checks 19, 20 and 23 ran at noon, when most walkers have no dog. They now run at 08:00 with a `bring` control (`dog-walk.ts`).
- Check 20 expected the pet and park dogs together; they are over 400 m apart.
- Check 21: a saved walk reloads as `pending` and interrupted (`pet-walk.ts`).
- Checks 10 and 12 could not set parent colours; `fix.parentColours` added.

**Medium**
- The capture harness lacks the views needed; `walk.dogs.camera` supplies them.
- `Lead_loop` must be a mesh (`pet-walk.ts`).
- The material library has no eye, nose or wet surfaces (`catalog.ts`).
- Snow gives depth, not cover (`surface-weather-layer`).
- Pinned clocks send no midnight event (`game-clock/live.ts`).
- Drawn ages now count from a fixed date; Fern's and Moss's ages are fixed (`care.ts`).
- Fetch acceleration exceeds rig grip.
- Missing callers and the `rebuild.mjs` recipes added.
- Check 1's row spacing overlapped dogs.
- Kitchener's `walk.go` rejects its promise (`main.ts`).
- Budget caps are labelled chosen and untimed.

**Low**
- Share divisor is 1.0474, Labrador 10.64%, check 22 581.
- Random streams no longer overlap (`geo.ts`).
- Prose trimmed for length, including one unused reference.

**NEEDS A RUNNING GAME**
- Frame time, draws, memory and pixel evidence for level switches.
- Framing and occlusion at the pitch, Coutts steps, Waterloo Park and Lester Street.
- The route count, and which routes pass (388.976, 421.801).
- Whether the kneeling palm reaches the new collar rings.
- How visibly feet slide during the fetch.
- Whether Kitchener is open.
