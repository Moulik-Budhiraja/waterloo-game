# Resting poses across the city, 25 December 2026

Use Node 24 from the repository root. Supply fresh output paths outside the checkout. Use plain Node for the court because transforming TypeScript changes the localization shell's serialized function.

```
d=tools/things/sitting-leaning-lying-poses
node --experimental-transform-types "$d/census.mjs" ../seats.json
node --experimental-transform-types "$d/catalogue.mjs" ../holds.json
node --experimental-transform-types "$d/budget.mjs"
node --experimental-transform-types --test src/things/sitting-leaning-lying-poses/seat.test.mjs
node "$d/court.mjs" --case 0 --out ../earlier
node "$d/court.mjs" --case 8 --out ../inventory
node "$d/court.mjs" --case 9 --out ../glance
node "$d/court.mjs" --case 10 --out ../cost
node "$d/court.mjs" --case 11 --out ../pixels
```

## Reading the evidence

The census records one row per point identity in each grid. Keys for fitted pieces use collection, piece and slot. Other stationary rows use the smart provider's key including floor and co-located ordinal. Across 346 storeys and the outdoor grid there were 32,145 indoor and 3,195 exterior seats, including 2,479 shop seats. The original census retained totals only. This cannot detect replacement in kind at an old location. The 105 MultipliCITY places have an owner plane and the other 170 board records have an authored surface. The remaining 35,065 point records lack independent bearing and swept contact proof. None of the rows implies permission, availability or a new action. A live owner still decides arrival, reservations, collision and clearance.

The [Waterloo project](https://www.landscapeforms.com/ideas/univsersity-of-waterloo) and [local survey](../model-campus-bench/README.md) identify the 0.457 m high seat, inclined with the paving. The neutral fallback uses the legacy 0.461 m plane at unmarked points. Assignments to a chair or a bench from row links and terminal radius are inferred. Cabs, transit, work hands and the existing sit-anywhere posture clock retain their own controls. Continuous ground, full couch spans, jacket deployment, railings, walls and counters require an explicit surface, reservation and clearance from their respective owners. The court provides those records in isolation. No additional public prompts, population, placements or independent save were added.

The inventory checks 37 tracks on each registered skin. The 216 neutral, 216 alternate and 12 prone runs are forced coverage counts. They do not predict daily usage. For wall and supine poses, measure the back of the dressed chest in bind space. The student pack extends 0.346 m. A bare back needs less arch and a larger shift toward the wall. The fitted samples use dominant-weight skin extrema and local clothing corrections. A patch minimum is a normal distance. It does not establish full mesh nonintersection, finger or attachment clearance, or absence of tangential motion. Swept boxes are conservative and can deny an otherwise usable gap.

The optional glance uses frames 48, 59 and 71 of the [sofa reference](https://media1.tenor.com/m/sXYWWNPgv64AAAAC/gta-couch.gif) at 20 fps. The 550 ms dip and 600 ms rise are measured. Ten degrees is a chosen amplitude. The browser holds the same transforms between renders and hides the actor for the coverage control. There is only one sampling rate and no proposed lower detail. The two GLB control exports are budgeted once. The runtime shares the generated key tables. The jacket belongs to the court fixture.
