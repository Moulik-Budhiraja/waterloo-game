The checker passed ("Spec ready: 6 milestones"). `design\specs\home-electronics.md` is 9,992 words. All 20 checks remain. Everything was traced in code only; nothing was run in the game.

**Serious**
- Late service lookup is impossible, and one setup error stops every feature. Later owners now attach through `extend` (`src/things/feature-modules/index.ts`).
- `Furniture`, `furniture-interactions` and `pick-up-and-hold` were treated as built. Milestones 2 and 5 now deliver that work (`src/things/interaction-arbitration`, `src/things/held-props-and-grips/loose.ts`).
- Lights need one handle per owner, and each patch repacks all street lights (`src/things/night-light-rendering/index.ts`).
- Taking now uses `detach` + `take`, because `hold` records no theft. Check 2 read grip from `preview`, which lacks it (`src/things/inventory-and-ownership`).
- Test setup now uses the harness `when` and `seed` (`src/things/capture-harness/browser.mjs`).
- Detail limits are half the larger side, so check 19's distances never reached the reduced levels (`src/things/level-of-detail/policy.ts`).

**Medium**
- The 20,000 g limit covers everything carried (`src/things/inventory-and-ownership/graph.ts`).
- Only h0001 and h0002 have homes, and there is no lease data (`public/assets/population.json`).
- An unknown channel must pass `accepts`, or the whole record is lost (`src/things/save-state`).
- Nothing today notices a theft or channel change (`src/things/perception/senses.ts`).
- Curtains do not block TV light (`src/things/night-light-rendering`).
- The study is 55,200 triangles, not 50,000, because cables and power bars were omitted (the draft's own table).
- Check 20 must run outside the harness, which replaces `performance.now` (`src/things/capture-harness/browser.mjs`).

**Low**
- Field of view is 56°, not 55° (`src/camera.ts`).
- P stands on the ground, not the test floor (the spec's own coordinates).
- The small light canvas needs 1/8 scale (`src/west-tv.ts`).
- There is no household phone line (`src/things/phone-network-and-numbers`).
- Salvage uses the existing materials registry (`src/things/crafting-system/catalogue.ts`).
- The player has no satchel, so check 16 issues one (`src/things/inventory-and-ownership/graph.ts`).

**NEEDS A RUNNING GAME**
- Clear standing points and views at the test room and RSH.
- Cost of light patches at four per second.
- Whether TV light visibly reaches room surfaces.
- Frame time, draws and texture memory against the chosen limits.
- Pixel and outline differences between detail levels.
- Load time from registering a furnished home in Inventory.
