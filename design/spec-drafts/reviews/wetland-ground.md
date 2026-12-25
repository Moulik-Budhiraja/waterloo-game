The checker passed ("Spec ready: 6 milestones"). `design/specs/wetland-ground.md` is 9,987 words by `wc -w`. All 22 checks remain, and it is the only file I changed.

**Serious**
- Firm ground can't stream in late: `Plan` grades once at start (`layout.ts`, `main.ts`), and unrecorded heights throw (`world-streaming/ground.ts`). It is now a boot file plus a repack.
- Moving hidden triangles in `Terrain.shape` is undone by `Surfaces.compile` (`ground-surfaces/index.ts`) and redrawn by `level-of-detail/ground.ts`.
- The slope limit ignored the firm layer, which reached 49° against 40° walkable. Rule 6 now covers both layers.
- The controller drops coatings in the air and has no removal call (`controller.ts`, `requests.ts`), so hopping beat the mud. Added an `air` flag and a neutral coating.
- Frozen-crust pieces would be refused as overlapping the ground (`physics-and-ragdoll/service.ts`), and 0.2 m steps could trap a player in a hole.
- The creek sits up to 0.8 m above the cattail beds' level (`campus.json`, `ground.bin`). The strip is now lowered.

**Medium**
- Bogged cars would never sleep, and digging depth was not saved (`cars.ts`, `product.ts`).
- Coasting stops ignored engine drag: now 4.4 and 3.1 m, not 5.2 and 3.5 (`cars.ts`, `road-contact.ts`).
- The bogging check drove into a tree at (756, 414). It now starts at 759.5 (`campus.json`).
- Residents have no glance behaviour (`crowd.ts`), and sight drops below 24 m in shade (`perception`). The glance is now 20 m, tested in the open.
- Pool ice still holds the car on 28 March, so only muck breaks (`curve.ts`).
- Fixtures can't set dates (`capture-harness`), and no empty test world exists (`lab.ts`). Test strips now run in Node.
- `prohibit` bars one person from one link, not an area (`navigation/index.ts`).

**Low**
- No rideable bicycle found in the player code; drivers can't leave cars.
- `landing` already accepts muck (`driving.ts`).
- Hand-picked rain needs `effectiveTotals` (`weather-system/index.ts`).
- Phone memory share is exceeded if the whole firm layer loads (`performance-budget` spec).

I did not re-query the web sources, city areas or lidar pool percentages.

**NEEDS A RUNNING GAME**
- Added start time, slowest tile compile, firm-layer memory and the 960 rain calls
- Swapping muck and bare ground without a visible hole
- Cars grounding on hummocks without shaking
- Crust lowering, breaking and climbing out
- Boot, sock and hand animation
- The look of the views, and frame cost on laptop and phone
