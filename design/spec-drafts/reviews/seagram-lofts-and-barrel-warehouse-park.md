The spec checker passed ("Spec ready: 5 milestones"). The spec is 9,950 words, with all 21 checks kept. I only traced it through code and data; no check or test was run.

**Serious**
- `stageGround` cannot add paths or a mound. These now go through the map source and a stream repack (`world-streaming/ground.ts`, `tools/map.mjs`, `pack.mjs`).
- `replaceWorld` works on single wall spans, not blocks. A shared block set replaces it (`physics-and-ragdoll/world.ts`, `src/physics.ts`).
- An error in `setup` stops every feature, so loading now starts after it and catches its own errors.
- Harness cases cannot call page functions, reload, or survive a failed request. Checks 5, 9, 15, 16 and 18 are rewritten (`capture-harness/schema.mjs`, `run.mjs`).
- The damage model has no single bricks, and there is no stone to throw. The sign is now 16 patches (`damage-model/catalogue.ts`, `physics-and-ragdoll/throws.ts`).
- The sign generator only makes flat road signs, so it is removed (`sign-face-generator/catalogue.ts`).
- Moving the first lane end also shifts two stops and lane 34's join (`campus.json`, `tests/streets.test.mjs`).

**Medium**
- The asset pipeline accepts only PNG, so the texture budget rises from 25.2 MB to 67.1 MB (`asset-pipeline/measure.mjs`).
- The name wall was on the sidewalk and one tree was on a path. The vessel and rough wall overlapped paths. All are moved (`campus.json`).
- The steps rise 0.45 m, but the ground there rises only 0.20 m (`ground.bin`).
- No metal footstep or struck-steel sound exists, and audio has no decibel scale (`src/sound.ts`).
- Wall lights take candela: 31.8 cd each (`night-light-rendering`).
- Number 3 would be missing from the drawn map (`src/hud.ts`, `src/main.ts`).
- Tree heights were missing. The chosen ones keep the painted sign clear in a sight-line script.

**Low**
- Three edge callers were missing: `park-choice.ts`, `park-gym.ts` and `park-stadium.ts`.
- The lane limit is 1,816 m, not 1,820 m.
- The door leaf height is fixed at 2.284 m (`exterior-door-family/fit.ts`).
- Residence zones are named `public` but have kind `conditional` (`landmark-register/city.mjs`).
- Only one ornamental grass season profile exists (`seasonal-phenology/catalogue.ts`).

**NEEDS A RUNNING GAME**
- Frame time, triangles, draws and texture memory, today and with the site.
- The full test suite after the map rebuild. `three` is not installed here.
- Whether the sign, plaque and "SEAGRAM" can be read at the stated distances.
- Real tree crowns in the sign and gable views.
- Water loudness and the grating step tone.
- Swap, release and return without a visible gap, including in fixed cameras.
- Sliding along the new edge, and sitting height on the benches.
- Identical images between `full` and `auto` detail.

Not settled here: whether any resident's walking route crosses either building. Milestone 1 now includes a check on the packed map.
