`design\specs\vegetable-and-community-gardens.md` is corrected. The spec checker passed ("Spec ready: 7 milestones"), at 9,704 words. I only traced the code and map data, and ran nothing in the game. No other file in the repo was edited.

**Serious (proof under `src` unless noted)**
- Luther plants are baked in before features exist, so beds could not hand positions to the service: `west-lawn-plots.ts`
- Registered produce cannot become saved food: `things/food-and-drink-items/state.ts`
- The feature cannot level the V1 pad: `height.ts`, `layout.ts`
- A pick needs `issue` then `take`, plus explicit witness sampling: `things/inventory-and-ownership`, `things/perception`
- The walking slowdown would be refused: `things/player-controller/requests.ts`
- Checks relied on missing controls. Milestone 1 now delivers `walk.gardens` and a capture adapter.
- Relaxed plots damaged on 10 June would replant on 1 July, not before it. The check now uses 8 June.

**Medium**
- Frost times were an hour early on the clock: `things/temperature-and-comfort/curve.ts`
- Garlic cannot be a phenology record, and `plant` takes a snapshot: `things/seasonal-phenology`
- The Patchwork viewpoint was across the mapped fence: `public/assets/campus.json`
- The worst Luther view is about 148,000 triangles, not 172,300. The 180,000 ceiling stays, with large crops limited to a third: `west-lawn-plots.ts`
- Garden sounds, soft-soil grip and board damage entries do not exist: `public/assets/sound`, `cars.ts`, `things/damage-model`
- One failed cell rejects a whole placement query, and a setup error stops the map: `things/placement-data`, `things/feature-modules`

**Low**
- V1 gaps and slope, Patchwork overlaps and distance (766 m), camera heights and angles, the full test name, and labels for limits that were chosen rather than measured.

**NEEDS A RUNNING GAME**
- Outdoor collision at V1, Patchwork and the Luther gate. I checked buildings, streets, trees, props and ground, but could not build the physics world here.
- Whether the views are clear and the crops recognizable.
- Exact match at detail switches.
- Draws, texture bytes, and GPU and CPU time.
- Car damage to boxes at 3, 5 and 8 m/s, and whether the car stops within its length.
- Walking the 1.07 m gaps and climbing the boxes.
- Pick contact on frame 21 and hand on frame 36.
- Streaming without visible changes or leaked memory.
