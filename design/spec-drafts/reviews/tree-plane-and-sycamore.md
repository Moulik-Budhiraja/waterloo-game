The checker passed ("Spec ready: 5 milestones"). The spec is 9,990 words and keeps all 17 checks and 5 milestones. All of this was traced in code; nothing was run in the game.

File: `design\specs\tree-plane-and-sycamore.md`. Proof paths below are under the project folder.

**Serious**
- **Blocked views:** the player's body hid the main trunks. Park yaw is now −1.20 and Sycamore 2.75, with distances recomputed in check 1 and the yaw changed in check 16 (`src/camera.ts`).
- **Pitch sign:** positive pitch looks down for the player too. The views that look up now have negative values, including check 16's travel call (`src/camera.ts`).
- **Missing service:** asset-pipeline publishes nothing, so `ctx.get` would throw. The spec now imports its functions (`src/things/asset-pipeline/thing.ts`).
- **Texture loading:** `loadLevel` cannot read compressed maps or share them between files. The two shared maps now load separately (`src/things/asset-pipeline/index.ts`, `src/things/material-library/resources.ts`).
- **Bark finish:** a finish holds one colour and one roughness, so the three bark layers now come from the framework shader as a stated need (`src/things/material-library/index.ts`).

**Medium**
- **Restarts:** a restart clears the fixtures and replaces `window.capture`. The spec now prepares and waits again before comparing (`src/things/capture-harness/thing.ts`).
- **Texture limit:** 11.18 MB is true only with compression. Added the 44.74 MB uncompressed figure, also in check 17 (`src/things/material-library/resources.ts`).

**Low**
- **Sycamore maples:** three Kitchener 'Esk Sunset' rows were missed. The count is now 29 there and 48 in check 8 (`tools/world/findings/spec-seasonal-phenology/groups.ndjson`).
- **Trims:** I cut some repeated description to stay under the word limit.

**NEEDS A RUNNING GAME**
- Whether the new Park and Sycamore views are clear of crowns, people and the player's body.
- Whether Trunk and Under frame the bark and leaves well.
- How the bark, seed balls and winter outlines look.
- Measured shade and bark shares on the exported trees.
- Real triangle counts, mesh size and load time against the chosen 3 MB and 15 second limits.
- Frame time against the 10 percent limit.
- Whether reduced and full-detail images match, including during the flight.
