**The checker passed** ("Spec ready: 7 milestones"). The spec is 9,994 words by `wc -w`, with all 25 checks kept. Everything was traced in code; nothing was run or seen.

**SERIOUS**
- Later features can't be looked up, and one setup error stops every feature and the map. Added `Plumbing.connect` and caught load errors: `src/things/feature-modules/index.ts`
- The draft missed six toilets and four basins: `src/city-gallery-service.ts`
- Durations relied on a clock that stops at a manual time: `src/things/game-clock/live.ts`
- Nothing can hit a fixture yet, so hits come from the test control: `src/things/damage-model/impacts.ts`
- Breaking the tank with the bowl must wait for the next update: `src/things/damage-model/model.ts`
- Resident sight, hearing and waking rules were wrong, and homes have no occupants to react: `src/things/perception/senses.ts`, `scene.ts`
- The player's test position was blocked: `src/physics.ts`, `src/camera.ts`
- The lower test room was underground, so the stage is now raised.
- The stage overlapped another test bay: `src/things/interior-shell-kit/qa.ts`

**MEDIUM**
- Test time and setup: `src/things/capture-harness/thing.ts`
- Repair steps: `src/things/damage-model/parts.ts`
- Items lodged in toilets: `src/things/inventory-and-ownership/rights.ts`
- Save behaviour: `src/things/save-state/store.ts`
- Sound gains and failed recordings: `src/things/audio-system`
- Reduced-detail limit: `design/specs/level-of-detail.md`
- Kitchen counts: `design/specs/kitchens-generator.md`
- Check 17 (stairs) expected the wrong volume, and check 18 exceeded the home supply; both contradicted the draft's own flow rules.
- Checks 5, 10, 14, 19, 20, 21, 22 and 25 were rewritten because they relied on unbuilt features or unworkable setups.

**LOW**
- Camera is 56°, not 55°: `src/camera.ts`
- `registerFinish` already exists: `src/things/material-library`
- Only two later items depend on this one: `design/wishlist`
- Added shower tray inside sizes and a clear aim point for the small valve.

**NEEDS A RUNNING GAME**
- Whether the three camera views are clear on the stage
- Whether the long hall's floor clears the terrain
- Whether the small valve can be selected past the bowl
- Sound balance and clipping
- Frame, water-step and clock-jump times, and full save size
- The look of water and glaze, and reduced-detail pixel differences
