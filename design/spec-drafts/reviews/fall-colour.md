The draft at `design\specs\fall-colour.md` is corrected in place. The checker passed ("Spec ready: 4 milestones") at 9,994 words. All 12 checks, 4 milestones and every hook remain. I traced code and recomputed numbers in Node; no acceptance check was run.

**Serious**
- No check can run today, because tree-framework is unbuilt. The checks now say what exists and what each milestone delivers (`src/things/tree-framework` is absent).
- A failed feature stops the whole host, so the fallbacks were rewritten (`src/things/feature-modules/index.ts`).
- The framework's `tint` is a 0–1 fraction and cannot carry a colour, so channel hooks were added (`design/specs/tree-framework.md`).
- Pinned test dates left leaf cover on the live clock (`design/specs/tree-framework.md`).
- Check 3 ignored the 25-hour day on 1 November (`src/things/seasonal-phenology/`).
- Check 8's flight was skipped under reduced motion, and timers read zero under the harness (`tools/world/findings/spec-tree-framework/baseline.mjs`, `src/things/capture-harness/browser.mjs`).
- Harness cases cannot script service calls, so a driver is specified (`tools/things/capture-harness/schema.mjs`).

**Medium**
- 3,360 unidentified trees use the species mix, which changes the citywide table and check 10: 15 October is now 60.0% coloured and 33.8% green (`tools/world/findings/spec-seasonal-phenology/groups.ndjson`).
- Check 4's crown was partly out of frame, so it moved to Street row 7265 (`public/assets/campus.json`, `src/physics.ts`).
- Checks 10–12 needed the unbuilt tree inventory and now have fallbacks (`design/specs/city-tree-inventory.md`).
- Key count after registration, provenance and optional `requires` were corrected (`src/things/seasonal-phenology/profiles.ts`, `thing.ts`).
- Tree-framework must set rain shelter `foliage` (`src/things/surface-weather-layer/film.ts`).

**Low**
- The 2026 shift is computed, not inferred (`temperature-and-comfort` anchors).
- The "ground" extents were tree extents (`public/assets/campus.json`).
- Ginkgo has the fastest leaf fall (phenology dates).
- Removing `autumn` must keep the random draws (`src/trees.ts`).
- `state` accepts only tree IDs, so hedges and vines use `paletteFor` and `calendarKey` (contradiction within the draft).

**NEEDS A RUNNING GAME**
- Whether the chosen colours look right under sun and overcast light.
- Whether other crowns hide any of the seven Street trees.
- Whether the cluster colour program compiles on Ralph.
- Frame, five-minute-step and date-jump costs against the budgets.
- Image parity in flight, and which frames use reduced geometry or impostors.
