The checker passes: 9,756 words, 8 milestones and all 28 checks kept. Everything was traced in code or computed in Node, not run in the game.

Spec: `design\specs\alarm-and-security-hardware.md`. Proof paths are under `src\` unless marked.

**Serious**
- Neighbours can't be optional, and a setup error stops every feature: `things\feature-modules\index.ts`
- Evacuation used a hook fixed to one shop; it now uses navigation's `guide`: `crowd.ts`, `things\navigation\thing.ts`
- `walk.go` leaves the level, so the setup order failed; `walk.alarmTest` needs adding: `main.ts`
- Saved start times break because simulation time restarts on load: `physics.ts`
- A properly borrowed Davis book would have beeped: `things\inventory-and-ownership\providers.ts`
- Shop closing work, lift recall and Michaels posts don't exist; fallbacks and test controls added: `interiors.ts`, `design\wishlist\`
- Shop checks began with the automatic door already open: `buildings.ts`
- The kitchen fire starts only when the player orders inside: `repairs.ts`

**Medium**
- Davis gate posts have no blockers: `davis-atrium.ts`
- Stations W and F sat inside their walls, and the library's ceiling is partly lowered: room geometry via `interiors.ts`
- Unloaded floors can't be path-planned: `things\navigation\index.ts`
- A 300 s perception stream would flood memory: `things\perception`
- Staff start 7–25 s after the signal, not 2–20 s: the draft's own rule
- Performance timing must run outside the harness, and limits are now labelled unmeasured: `things\capture-harness`
- Unknown kinds now throw, and listeners are queued: chosen rules

**Low**
- The normal E prompt does appear: `things\interaction-arbitration\index.ts`
- `library-gate` needs class `prop`: `things\asset-pipeline`
- Placement confidence words corrected: `things\placement-data`
- No reduced-flashing setting exists: `atmosphere.ts`
- Only the Davis test covers gates, so a Porter test is now required: `tests\davis.test.mjs`

**NEEDS A RUNNING GAME**
- Whether W, F and the keypad sit flush on the visible walls, with clear views from every pose
- Whether devices clash with lights, beams or signs
- Whether the pull reaches the lever and feels right
- Muffling, captions and sound balance
- Queues at the library doors, and the 75 s limit
- Whether evacuees gather off the roadway
- Whether the shop motion sensor sees the test path
- Whether Davis lanes stay walkable with blockers
- Baseline and added frame time, draws and memory
- Whether detail switches stay within 2/255
