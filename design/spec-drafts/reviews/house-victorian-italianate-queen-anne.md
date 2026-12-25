The checker passed on `design\specs\house-victorian-italianate-queen-anne.md`, at 9,992 words. All 12 checks remain. Everything was traced in code or map data; nothing was run in the game. I did not repeat the 10/23/34 house density search.

(1) = earlier pass, (2) = this pass.

**Serious**
- (2) `breached` alone leaves the old house solid to the player; `replaceWorld` is also needed: `physics-and-ragdoll/world.ts`, `service.ts`. The Berlin spec has the same error, which I did not edit.
- (2) Nothing can hide one building today, so Milestone 1 now delivers that: `buildings.ts`, `aerial.ts`.
- (2) The corner deck and rear stair had no walkable floor: `player-controller/support.ts`.
- (1) Kitchener street checks are blocked: `geo.ts`, capture-harness `schema.mjs`.
- (1) Probe calls, reloads and failed files cannot be harness inputs: `schema.mjs`, `run.mjs`.
- (1) Startup, `update` and streaming failure rules: `feature-modules/index.ts`, `world-streaming/index.ts`.
- (1) Save contract and restore: `feature-modules/index.ts`.

**Medium**
- (2) `ready` finishes before tick 0; a `stand` operation was missing: `run.mjs`, `browser.mjs`.
- (2) Check 9 needed 12 cameras; the limit is 8: `schema.mjs`.
- (2) Check 5's reflected view passes a tall tree; new camera poses: `campus.json`.
- (2) Check 12's sites are 252 m apart, too far for one 60 s walk: `campus.json`.
- (2) Trim damage is also saved by the damage model: `damage-model/model.ts`.
- (1) Porch slope, clearance and width limits: `porches-steps-and-stoops.md`.
- (1) Walking speed is 1.93 m/s, not 1.4: `drive.ts`.
- (1) Eight outlines are too narrow or wide; Maynard turret conflict; 54 Margaret is outside the 78: register `0.json`.
- (1) Check 10 poses moved clear of trees: `campus.json`.
- (1) Check 12 cannot use `prime`: `browser.mjs`.

**Low**
- (2) `interior-shell-kit` has a different `planShell`: `plan.ts`.
- (2) Incomplete list of files using the old drawing: `src` imports.
- (1) 54 Albert's block and four likely matches: `campus.json`.
- (1) Fixed cameras are 56 degrees; `when` cannot end in Z: `browser.mjs`, `schema.mjs`.

**NEEDS A RUNNING GAME**
- Whether tree crowns or parked cars hide fronts, the rear stair or the eave view.
- Whether the player crosses the deck corner and climbs the stair smoothly, and how fast.
- Whether masking and restoring a house leaves no visual or collision gap.
- Level-of-detail pixel differences and qualifying sizes.
- Frame time, for which no baseline exists.
- Likeness to the dated photographs.
