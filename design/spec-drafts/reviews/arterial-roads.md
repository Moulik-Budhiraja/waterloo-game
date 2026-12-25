I've corrected `design/specs/arterial-roads.md` in place. The checker passes at 9,992 words, with all 12 checks and 3 milestones kept. Everything was traced in code and map data; no check was run in the game.

**Serious**
- **Columbia median:** it ends at the ION crossing, about 270 m before Phillip, not at Phillip (`campus.json`).
- **Speed limits:** `Traffic` and `Lane` are built before features start, so limits must be baked into `Drive` data (`src/main.ts`, `src/traffic.ts`).
- **Check 6 could not pass:** the car crossed Phillip at 14.38 m/s, braking at 4.50 m/s². The limit now falls at the stop bar, with matching expected values (offline run of `src/traffic.ts`).
- **Unbuilt services:** the four road services, curbs and terrain elevation don't exist. `stageGround` and navigation `change` can't move an edge or add a lane (`src/things`).
- **Startup:** one failed or missing feature stops them all, so "remove a provider" was impossible (`feature-modules/index.ts`).
- **Bad pages:** the streamer never retries a bad page, and its 45 s limit is wall-clock time (`world-streaming/index.ts`).
- **Triangles:** the worst tile needs 11,424, not 4,592. Curbs, markings and intersections already use the full 65,536 (dependency specs).

**Medium**
- **Widths:** they came from a 0.5 m grid. The boulevard is now 21.83 m, the town street 16.86, Phillip 20.06, University 14.75 and Bridgeport 10.62. Tapers and Pair A are recomputed.
- **Limits:** Erb west of University is 60, and the University and Westmount conflict stretches are corrected.
- **Timing:** the harness freezes `performance.now`; check 12 now saves the native timer first (`capture-harness/browser.mjs`).
- **Saves:** no car position is saved, and staged edits vanish on reload (`city-state.ts`).
- **`drives` readers:** three wrong files removed, the missing ones and pack rebuilds added.

**Low**
- The existing 3.8 m grass/concrete rule replaces the invented 3.0 m (`tools/streets.mjs`).
- Camera tilt is 0.106 rad; chase and observer fields of view differ (`src/camera.ts`).
- Today's curb is 0.145 m high (`src/streets.ts`).
- Entry volume differs by direction (`src/traffic.ts`).

**NEEDS A RUNNING GAME**
- Whether cars, poles or trees block the views.
- How the images look, including whether a viewer can tell Pair A from Pair B.
- Matching of full and reduced detail.
- Frame times and baselines on Ralph.
- Real triangle counts on curves and junctions, and real record sizes.
- Page loading at 60 km/h, and wheel contact at the median.

**Open, needs outside evidence:** photographs for Fairway and Bridgeport lanes, schedule 17 limits, and the ground owner's agreement on a triangle share.
