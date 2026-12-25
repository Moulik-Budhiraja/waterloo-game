`design\specs\firearms.md` is corrected and the **checker passed** ("Spec ready: 8 milestones").

**Word count:** 9,610, not counting table bars and lone symbols. `wc -w` counts those too and gives 10,836, so a strict `wc -w` limit needs about 840 more cut.

(Added by the coordinating thread: a later pass removed the spaces around table bars, with no text changed, and the final `wc -w` count is 9,884. Reformatting the tables with spaces would put it over 10,000 again.)

Everything was traced in code only; no check was run.

## Errors corrected
Paths are under `src/things/` unless shown.

**Serious**
- Separate shotgun pellets could never knock down or kill at once; one shot's hits are now summed per target: `damage-model/model.ts`
- A save entry per shot would grow the journal forever, and outside commits end the grip: `inventory-and-ownership/index.ts`, `held-props-and-grips/index.ts`
- Locked containers do not block moves or hide contents: `inventory-and-ownership/rights.ts`
- T, pickup, falling and muzzle pitching were assumed to exist: `src/connections.ts`, `held-props-and-grips/loose.ts`
- One bad saved row would block all firearms saves: `save-state/store.ts`
- Perception does not listen to other features; firearms must emit: `perception/index.ts`
- New sounds cannot play until the rights review: `sound-asset-pipeline/`

**Medium**
- Held guns block vehicle entry, and long guns block doors: `player-activity-state/index.ts`
- No inventory view exists; H is now the temporary draw key: `src/input.ts`
- Only the item's provider can seize it: `inventory-and-ownership/index.ts`
- Textures need 20.97 MB, not 5.24, without a compressed loader; caching and instancing are also missing: `asset-pipeline/`
- Checks 12, 17, 18, 20–23, 25 and the shared setup were rewritten; resident 100064 stood on the test spot: `capture-harness/thing.ts`
- Clothing cover has no code: no `clothing-layer-system` folder

**Low**
- Pocket fits, missing container and magazine sizes: `inventory-and-ownership/graph.ts`
- Small-case triangle budget: `asset-pipeline/`
- Material family names: `material-library/`
- Existing 512 m gunshot hearing range: `perception/senses.ts`
- Test file location: `package.json`

## NEEDS A RUNNING GAME
- Frame cost of the worst scene, and of `regrip`
- Whether the new pistol and long-gun poses, sling and wall pitching look right and keep hands on target
- Whether poses P, W and S have clear views
- Whether the 0.34 s fall looks natural
- Recoil feel, sound balance and part timing
- Lower-detail pixel comparisons
- Hand timings against the GTA V videos (needs a person who can play them)
