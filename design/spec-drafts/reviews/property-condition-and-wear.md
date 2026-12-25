The checker passed ("Spec ready: 5 milestones"). The draft is 9,984 words, with all 16 checks and 5 milestones kept. Everything was traced in code only; no acceptance check was run.

I edited only `design\specs\property-condition-and-wear.md`. Paths below are relative to the project folder.

**Serious**
- `damage-model` already owns and saves broken glass, so the draft's second flag is gone. Exterior breaks are not drawn today: `src/things/damage-model/world.ts`, `model.ts`.
- One bad evidence page could stop every feature and the map if `setup` rejected: `src/things/feature-modules/index.ts`.
- Lot records leave out non-residential buildings, which now get their own key: `design/specs/residential-lot-layout.md`.
- Checks needing reloads, mid-run actions or real timing could not run in the harness: `src/things/capture-harness/browser.mjs`.
- Check 5 used a house with no new-home permit. It now uses block 222365335 (city permit data).

**Medium**
- Mowing never finishes a pass, so a callback is specified: `src/yard-life.ts`.
- Clock listeners run on every tick, and displayed time is not committed time: `src/things/game-clock/index.ts`, `live.ts`.
- Presenter fields were missing, turf uses millimetres, and stale revisions were unhandled: `design/specs/lawn-grass-system.md`, `roof-kit.md`, `residential-driveways.md`, `residential-window-family.md`.
- Gossip carries only the station shove story: `src/things/reputation-and-gossip`.
- Behaviour for corrupt or newer saves was missing: `src/things/save-state/store.ts`.
- Unknown report kinds now return a reason.
- Unbuilt dependencies are now labelled as unbuilt (`src/things`).

**Low**
- The harness lens is 56 degrees, not 55: `src/things/capture-harness/browser.mjs`.
- Wrong placement folder: `src/things/placement-data/service.ts`.
- Repair receipt IDs are strings: `src/things/offscreen-city-simulation/work.ts`.
- Time and size limits are labelled chosen and unmeasured.

**NEEDS A RUNNING GAME**
- Whether trees or other objects block the Near, Wide and Flight views.
- Whether pane positions stay stable when building detail changes.
- Checkpoint time for a 320,000 byte payload, and the frame, record and memory limits.
- Whether normal and full detail match within 1 code value.
- Whether monthly changes and the 5 second hold go unnoticed.
- A chore window for check 12's mower case. `three` is not installed here, so I could not compute one.
