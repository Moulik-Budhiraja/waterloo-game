The draft is corrected in place and the checker passes ("Spec ready: 5 milestones"). It is 9,969 words by `wc -w`, up from 9,301. I edited only `design/specs/ambience-roads-and-highways.md`. To fit the limit I cut some reference and descriptive text, but no check, edge case, milestone or hook.

**Serious**
- **Fallbacks:** they assumed one service could fail alone. A missing or failing one stops the host or releases this item (`src/things/feature-modules/index.ts`). Rewrote them and check 7.
- **Dependencies:** `ambience-director`, `traffic-driver-ai` and `traffic-population-mix` read as built, but have no code in `src/things`.
- **Vehicle data:** `Drivers.near` returns no position or body (`design/specs/traffic-driver-ai.md`). Now uses `Traffic.cars` through `src/things/navigation/thing.ts`.
- **Acceleration and braking:** `Driver.acceleration` is a maximum, and cars held at red have `braking` set (`src/traffic.ts`).
- **Wet roads:** `current().wetness` is 0 once rain stops, and surface reads broke the cost limit (`src/things/environment-state/service.ts`, `design/specs/ambience-director.md`).
- **Silent arterials:** those without simulated cars were silent under 300 m (`public/assets/campus.json`).
- **Milestones 1 and 2:** they would have dropped the director's rain and snow effect.

**Medium**
- **Live-traffic checks:** 7, 12 and 19 ran with traffic frozen (`src/things/audio-system/qa.ts`).
- **Event gains:** they ignored obstruction (`src/things/audio-system/index.ts`).
- **Event timing:** ignored the director's 0.25 s evaluation (`design/specs/ambience-director.md`).
- **Check 19:** green repeats every 80 s (`src/things/junction-control-and-signal-timing/fixed.ts`).
- **Check 22:** used a Node-only recording fixture (`tools/things/sound-asset-pipeline/fixture.mjs`).
- **Check 24:** needed a 7.4 km run inside a 1.3 km circle (`src/geo.ts`).
- **Recalculated from the draft's formulas and a new OpenStreetMap download:** Kitchener levels, the seam values in check 12, and the night wall formula, which omitted its distance factor.

**Low**
- Field count, map snapshot date, nearest and farthest Parkway distances, level rounding, and the director's gain threshold for quiet layers.

**NEEDS A RUNNING GAME**
- All cost limits, including the 0.4 ms surface read.
- Obstruction from U to a point 100 m and 200 m east.
- Whether `engine` rises at every green with three waiting cars (check 19).
- Live agreement within 0.2 dB (check 7) and roar change across a page border (check 12).
- The 600 s Ring Road run.
- Core-recording trims, whether five layers from one recording sound distinct, and the listening check.
