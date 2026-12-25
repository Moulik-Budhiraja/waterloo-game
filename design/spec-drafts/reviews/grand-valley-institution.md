The checker passed ("Spec ready: 10 milestones") at 9,994 words. I edited only `design\specs\grand-valley-institution.md`. Everything was traced in code and map data; nothing was run.

**Serious**
- Any `restraint` except `free` stops walking: `src/things/player-activity-state/index.ts`, `src/main.ts`.
- `talk` refuses seated people, a stored phone still opens, and waits stop only for registered `interrupt` events: `src/connections.ts`, `src/things/game-clock/live.ts`.
- Residents need numeric IDs in `crowd.selected`: `src/crowd.ts`.
- Perception treats mesh as a wall and reads no light outside the active room, so counts have their own rule: `src/things/perception/scene.ts`, `rooms.ts`.
- Gossip carries only the station shove: `src/things/reputation-and-gossip/index.ts`.
- Climbing has no controller support: `src/things/player-controller/controller.ts`.
- One setup error stops every feature: feature host, `src/things/feature-modules`.

**Medium**
- Items and cash cannot move in one write: `src/things/inventory-and-ownership/index.ts`, `src/things/economy/ledger.ts`.
- The economy `work` call raises pay to $17.95: `src/things/economy/accounts.ts`.
- The register importer allows one part per row: `tools/things/landmark-register/city.mjs`.
- Vehicle hits would leave mesh standing: `src/things/damage-model/parts.ts`.
- A bad save is refused whole: `src/things/save-state/store.ts`.
- The harness refuses poses outside the map: `src/things/capture-harness/thing.ts`.
- The cart path crossed a building, and the minimum unit had no open exit: OpenStreetMap data fetched 24 December.

**Low**
- The public gate was 1.36 m off the fence, and the front door 1.74 m outside its wall: same map data.
- The weather field is `storm`, not lightning: `src/things/weather-system/sample.ts`.
- Fence triangles and gate counts were wrong: recomputed from the map data.
- The check 15 camera stood between two rooms: the draft's own room table.

**NEEDS A RUNNING GAME**
- How much of `src/main.ts` the inspection page can reuse.
- Frame time, memory, draw and texture limits, all chosen and unmeasured.
- Whether trees, mesh and the sign hide the prison from the road as intended.
- Whether the camera views are unblocked, and colours match the photographs.
- Whether room layouts, stairs and doors work with the real walker.
- Cart lap time with gate stops, and climb timing against the cart.
- Whether four work rounds take about 12 minutes, and arrival about 3.
- Whether sound levels, detail changes and the seated conversation work in play.
