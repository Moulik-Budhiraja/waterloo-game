The spec checker passed ("Spec ready: 5 milestones"). The draft is now 9,966 words. All corrections were traced in code or computed in Node; no game check was run.

Edited file: `design\specs\tree-colorado-and-norway-spruce.md`

**Serious**
- **Blocked cameras:** Skirt sat inside another tree's crown. Neighbours hid most of the target in Grove, Grove Wide, Small and Craigleith. I moved all but Grove, which stays as the group view with its hidden share stated (map crowns, `src/canopy.ts`, `src/camera.ts`).
- **Flight:** today's flight draws one plain sphere per tree, so check 14 needs framework milestone 3 (`src/aerial.ts`).
- **`published` timeout:** its 10-second limit could never fire because the harness holds page timers. The driver now times it (`src/things/capture-harness/browser.mjs`).
- **`hold`:** holding a fetch would hang the harness. It now holds the asset after its fetch finishes (same file).

**Medium**
- **Cone scales:** they open from 15 November to 5 December, not from 26 October (`seasonal-phenology/catalogue.ts`, `curves.ts`).
- **Calendar keys:** `colorado-spruce` and `spruce` were missing (`seasonal-phenology/municipal.ts`).
- **Framework calls:** `setSeason` takes no owner argument. Real cuts use `updateTree`; `cut` is only a test control (`tree-framework.md`).
- **Shared setup:** added exact fixtures, `stills`, `level`, `ticks`, `?qa`, the conditions stub and saved native timers (`baseline.mjs`, `schema.mjs`).
- **Check 3:** expected a walking player in a frozen capture. It now uses observable calls (`src/main.ts`).

**Low**
- `spruceQA` also needs an export and an import (`src/main.ts`).
- Restarting one item needs its own code, because the host starts and stops everything together (`feature-modules/index.ts`).
- Three built features were missing from the list: wind-field, placement-data and surface-weather-layer (`src/things/`).
- `w-10306321` is partly hidden in both Thin views, so its numbers are read with `observe`.

The tree counts, sizes, check-tree values and flight distance I rechecked were correct.

**NEEDS A RUNNING GAME**
- Whether every view looks clear. Hidden shares are estimates from simple crown outlines.
- Whether 480 sprays hide the trunk on 25 m trees, and whether the fringe reads from 30 m.
- Whether the chosen colours, bark and thinning look right in game light.
- Current draw calls, frame time and texture memory on Ralph.
- The 0.5 ms season update, 10 percent frame allowance and 6 MB download limit.
- Whether reduced levels match full detail from the ground and in flight.
