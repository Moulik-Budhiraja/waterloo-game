The checker passed ("Spec ready: 5 milestones") at 9,982 words. All 5 milestones and 21 checks remain. Everything was traced in code and data; nothing was run.

**Serious**
- One feature failing at setup stops every feature and the map: `feature-modules/index.ts`
- Hiding the old house needs a new hook covering `arch.live` and its barriers: `src/buildings.ts`, `physics-and-ragdoll/world.ts`
- Checks 13 and 14 needed houses 1.4 km apart loaded together; check 13 also had the wrong side of the road: `src/buildings.ts`, `campus.json`
- Check 12's garage was out of view, and check 21's empty view contained one-storey homes; both have new poses: `campus.json`, `src/camera.ts`
- Harness fixtures are prepared once, and this item's adapter does not exist yet: `capture-harness/browser.mjs`, `thing.ts`, `schema.mjs`
- Damage needs a solver body as well as a walker barrier: `damage-model/model.ts`, `physics-and-ragdoll/service.ts`

**Medium**
- `ctx.get` throws for three services, which must be imported: their `thing.ts` files
- Side door stock, size and garage clearances: `exterior-door-family/fit.ts`
- Landings need side barriers and steps of at most 0.31 m: `src/physics.ts`
- Detail is chosen by pixels, not metres: `level-of-detail/index.ts`
- Classification answers only for loaded pages: `building-classification/index.ts`
- Flight view must skip the whole block: `src/aerial.ts`
- The existing house number plate would have vanished: `src/city-homes.ts`
- Check 16 missed a window: `campus.json`
- Check 17's comparison also reports the changed fixture: `tools/things/capture-harness/compare.mjs`
- Check 20's fast travel must be done by hand: `schema.mjs`

**Low**
- Footsteps follow the ground surface, not raised steps: `src/sound.ts`
- Walking distances in checks 3, 11 and 13 include start-up loss: `src/physics.ts`
- Check 6 walking distances: `ground.bin`
- `referenceFor` is not in the code; the unbuilt `art-reference-set` is to supply it: code search

**Not rechecked:** counts from online city data, including the 8,358 Kitchener rows and Belmont Avenue densities. I checked only that the draw totals add up.

**NEEDS A RUNNING GAME**
- Whether trees or buildings hide named parts at each pose
- Exact stopping distance at the front door
- Clear walking routes in checks 3, 11 and 13
- The handover between flight and street views
- Whether detail changes are visible
- Frame time, memory and draw totals, including today's street and the navigation cache
- Whether lawn footsteps on concrete steps sound acceptable
