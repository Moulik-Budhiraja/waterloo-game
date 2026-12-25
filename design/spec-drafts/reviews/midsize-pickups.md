The checker passed ("Spec ready: 12 milestones") on `design/specs/midsize-pickups.md`, at 9,992 words. All 38 checks, 12 milestones and 16 edge cases remain. I trimmed prose to make room. Re-run Node scripts reproduced the parked and traffic counts, stall fits, tested poses and handling figures. Nothing was run in the game.

**Serious**
- **Open tent:** setting `acceleration` to 0 could not stop the truck. The profile is read once on entry and reverse uses a fixed 4.6. It now uses an input gate; checks 27 and 31 rewritten (`src/driving.ts`, `physics-and-ragdoll/cars.ts`).
- **Body swaps:** a runtime change left old walls, chassis and hit data. Swaps now call `resize`, `replace`, `sync` (`world-streaming/local.ts`, `cars.ts`, `damage-model/world.ts`).
- **Stolen trucks:** these count as owned through `taken`, which the draft ignored (`src/city-state.ts`, `src/connections.ts`).
- **Thrown objects:** they could not land in the bed, because the chassis is one closed box. Milestone 7 now replaces it (`physics-and-ragdoll/wheels.ts`, `shapes.ts`).

**Medium**
- Checks 3, 36 and 38 hold files or reload, which the capture tool rejects; they now use a Playwright script (`tools/things/capture-harness/run.mjs`).
- Check 38's 9 s delay exceeded the spec's own 8 s limit; now 5 s.
- Check 29 changed bodies without re-entering the truck, so the new row was never read (`src/driving.ts`).
- `still()` left hidden people active (`src/crowd.ts`, `damage-model/world.ts`).
- The tent offer lacked priority, aim point and eligibility (`interaction-arbitration/index.ts`, `src/main.ts`).
- Check 34 assumed two real reference devices; the ledger is provisional (`performance-budget/ledger.json`).
- An error in `setup` stops the whole game, not just this item (`feature-modules/index.ts`).

**Low**
- Exit door angle is 1.14 rad, not 1.10 (`src/cabins.ts`).
- Notices last 4 s, not 3 s (`src/connections.ts`).
- Moving trucks cast shadows to 69 m; worst view recomputed to 198,600 triangles (`src/motors.ts`).
- `was.matrix` must be plain numbers in the pack (`local.ts`).
- New prompts and notices need text entries (`localized-text-system/messages.ts`).
- 103 trucks is 1.1 standard deviations below the target, not inside one (own arithmetic).
- Five existing features were missing from "Built today" (`src/things`).

The gate, `replace` and `onCar` come from the old-beaters and sports specs, and `resize` from the electric and sports specs. None of these hooks exists in code yet.

**NEEDS A RUNNING GAME**
- Frame time, draw calls and memory on both profiles.
- Whether level switches are invisible, and the final switch distances.
- Recognising trucks by shape, and the look of beds, covers, boats and tents.
- Driven speeds with real suspension and ground (checks 28 and 29).
- A thrown ball coming to rest in the bed.
- Tent prompt selection on screen; I traced only its geometry.

---
Added by the worker, from the first (drafting) subagent's reply: the web search budget was used up, so these could not be sourced: sizes, masses and opening times of tents, covers, cradles and racks; how many Ontario trucks carry them; Ontario's rear-overhang rule; measured acceleration and braking for 2005-2012 trucks; the 2019-2023 Ranger's width without mirrors; Frontier registrations for 2020-2021. Nameplates were inferred from the ministry's unnamed model codes.
