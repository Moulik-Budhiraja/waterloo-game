The checker passed ("Spec ready: 4 milestones"). The spec has **9,794 words** and keeps all 16 checks and 4 milestones. I rebuilt the prototype on the real data and Node code. No acceptance check was run.

**Serious**
- Down and Escape cannot reach a field while the phone is open. I added a small hook; Enter uses `submit` (`ui-framework/thing.ts`).
- The readiness gate would wait forever for an index built only when the browser opens (`capture-harness/browser.mjs`).
- The test clock is pinned, so check 8 now releases it (`game-clock/live.ts`).
- Reloads and failed requests abort a harness run. Check 13 is rewritten (`capture-harness/run.mjs`).
- `status` needs a service name, and `nextChange` is not closing time: 33 bars stay open past it (`landmark-register/operations.ts`).
- The map moves the pin 1 m and removes it on closing (`travel.ts`, `hud.ts`).
- There is no optional service lookup, and a setup error stops everything. I added attach hooks (`feature-modules/index.ts`).

**Medium**
- The join rule gives 2,639 places, not 2,640. 454 lack hours, and full names score 2,624 first and 15 second (campus registry `inventory.mjs`).
- 571 places are in the playable area, not 556 (`geo.ts`).
- Group names like "V1" were unfindable. They are now aliases.
- Opening-hours lookups made "restaurant" take 54 ms in Node. I added stored open flags (`operations.ts`).
- The registry has no occupation text, and unloaded residents must not count as removed (`resident-model/index.ts`).
- Data needs two bars and a new event ID each time (`carrier.ts`, `routing.ts`).
- Temperature is an invented default unless reported or simulated (`weather.ts`).
- Milestone 1 showed buttons that only milestone 3 delivers.

**Low**
- The test key list also lacks Period, and fixed cameras take angles (`schema.mjs`).
- The pack goes to the build output folder (`tools/build.mjs`).
- Prominence and place positions are now defined.
- The existing `landmarks.search` is now mentioned.

**NEEDS A RUNNING GAME**
- Whether the clock runs on cleanly after release in check 8.
- Pin position in pixels, and timing after the phone closes.
- Search, index and status times on Ralph, and memory use.
- Layout, three-block fit, text scale 2, French, and the system keyboard on touch.
- Whether the `wide` view is clear.
- Contrast and street maps in real stills.
