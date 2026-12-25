The checker passes ("Spec ready: 6 milestones"), and `design\specs\place-and-drop.md` is 9,997 words. All 26 checks and 6 milestones remain. Everything was traced in code; no check was run.

Paths below are under `src\`; `T` means `things\`.

**Serious**
- A new hands owner would be denied `drop`, and seated drops are denied: `T\player-activity-state\index.ts`
- `Grips.release` causes no fall or `settled`: `T\held-props-and-grips\index.ts`, `flight.ts`
- No drawn-surface query exists. The Turnkey barrier is 1.27 m high, its ledge 1.2295 m: `interiors.ts`, `library.ts`
- Loose items at table height were not drawn or reachable: `T\held-props-and-grips\loose.ts`
- Food must use `dropOrder` and `recoverOrder`: `T\inventory-and-ownership\city.ts`
- Batches across providers are refused, and `take` records a theft: `T\inventory-and-ownership\index.ts`, `rights.ts`
- Staff cannot use the bins: `T\food-and-drink-items\bins.ts`, `journal.ts`
- There are no optional dependencies, and one setup error stops everything: `T\feature-modules\index.ts`
- Witnessing needs its own `transfer` sample, and gossip cannot carry it: `T\perception\senses.ts`, `accounts.ts`
- Kitchener is unreachable today: `geo.ts`, `T\held-props-and-grips\municipality.ts`
- Resident pickup, staff clearing, loose bodies and open containers were described as existing. Milestones 3 to 5 now deliver them.

**Medium**
- A real bench blocked five checks, so they moved south: map data
- T&T is in Waterloo: `orders.test.mjs`
- Test time, seed and frame timing were wrong, and staged supports vanish on reload: `T\capture-harness\browser.mjs`
- The input filter is already taken: `T\ui-framework\thing.ts`
- The Turnkey figures have no duty record: `slc.ts`
- "Too steep" could never appear, and tap behaviour had a gap between milestones: the draft's own rules

**Low**
- `resting` is private and takes two arguments: `T\held-props-and-grips\flight.ts`
- Several items have no grip profile: `T\held-props-and-grips`
- One existing test's 0.20 s press would become a hold: `tools\things\physics-and-ragdoll\throws.mjs`
- Two checks sat exactly on limits, and unmeasured budgets are now labelled.

**NEEDS A RUNNING GAME**
- Views and arm clearance at pose Q, the new wide cameras and Lazeez
- Whether the preview and contact look right on the Turnkey ledge
- Hand reach and pose at table height
- Draw-call, frame-time and processor budgets
- The number of table settings, and whether all accept a phone
- Whether the T&T ground spot is clear
- The feel of the 0.20 s hold and other chosen timings
