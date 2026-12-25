I corrected `design/specs/hills-and-slopes.md` in place. The checker passed ("Spec ready: 6 milestones") at 9,949 words. All 20 checks and 6 milestones remain. Nothing was run in the game. I recomputed the Algonquin and Hickory car and ball figures by running the real car and physics classes in Node.

**Serious**
- No resident traffic uses Algonquin Drive (`campus.json`, `src/traffic.ts`). The traffic check moved to Hickory Street West.
- The lab's traffic car only faces north, and level cars are refused on the hill as overlapping it (`car-lab.ts`, `service.ts`).
- Car power depends on its ID, and `sedan` is an 8.59 m/s² electric car (`road-contact.ts`). The checks now use `car-58`.
- One Space press clears itself at rest and sleeping cars are skipped (`cars.ts`). I added a `held` state and wake rules.
- `useWheels`, ice grip and resident cyclists don't exist (`cars.ts`, `cycles.ts`). They are now marked unbuilt.
- The crowd stops at 43 people, 26 on phones (`src/crowd.ts`). The 50-person check is rewritten, and sledders now use `crowd.guidance`.
- One failed setup stops every feature, and there is no event bus (`feature-modules/index.ts`).
- Test dates now use the harness `when` and `seed` (`capture-harness/schema.mjs`).

**Medium**
- Past snowfall and pooled water have no source (`environment-state`), so I added a saved snow record and a stand-in rule.
- The top-speed clamp would have braked cars downhill (`cars.ts`).
- Physics knows only turf, road and hard ground, and missing `resistance` defaults to 3 (`world.ts`, `body.ts`).
- The `rolling` hook clashed with the ground spec, so it is now `connectRolling`.
- The sled launch point is a 39% slope, so riders must hold the sled (`ground.bin`).
- E-bike and motorcycle rules now match `src/cycles.ts`.
- Weather pins vanish on reload.
- The sign catalogue has no closed-hill face (`entries.mjs`).
- The material library has no packed snow.

**Low**
- Height cells are 2 m, not 1.425 m (`height.ts`).
- Harness cameras use a 56° lens.
- `tests/hills.test.mjs` already exists, and `streaming.test.mjs` was missing from the list.
- The 0.5 ms limit is now labelled chosen, to be measured first.

**NEEDS A RUNNING GAME**
- Whether the climb feels like effort, and whether creeping from 3% surprises players.
- Clear camera views with leaves and buildings drawn.
- Whether `bodyLab.reset` finds the park ball mesh at the Algonquin poses.
- The sled's look, speed and chosen feel values.
- Crowd flow over an afternoon, and frame time.
